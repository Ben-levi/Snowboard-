// snow-crew-photos: keeps the trip's photos in Cloudflare R2 and serves them (README "Photos on Cloudflare R2").
//
//   POST /upload?trip=CODE   body: the photo (JPEG, PNG or WebP, up to 5 MB)
//                            Authorization: Bearer <Firebase ID token>  ->  201 {"url": "<origin>/p/<key>"}
//   GET  /p/<key>            the photo, cached for a year (a key is never reused)
//
// Anyone signed in to the app can upload, the same check Firestore makes for writes. Keys are random,
// so a photo's address is only known to the trip that saved it.
import { verifyIdToken } from './firebaseToken.js';

export const MAX_BYTES = 5 * 1024 * 1024;
const CACHE = 'public, max-age=31536000, immutable';
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const TRIP_CODE = /^[A-Z0-9-]{3,24}$/; // as in firestore.rules
const KEY = /^trips\/[A-Z0-9-]{3,24}\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

// The type the bytes really are, so a renamed file can't pass as a photo.
function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  const ascii = (from, to) => String.fromCharCode(...b.subarray(from, to));
  if (b.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

// Lets the app's pages (ALLOWED_ORIGINS in wrangler.toml) call /upload from the browser.
function cors(request, env) {
  const origin = request.headers.get('origin');
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim());
  if (!origin || !allowed.includes(origin)) return {};
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-max-age': '86400',
    vary: 'origin',
  };
}

const reply = (body, status, headers) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

async function upload(request, env, url, headers) {
  if (!env.FIREBASE_PROJECT_ID) return reply({ error: 'FIREBASE_PROJECT_ID is not set' }, 503, headers);
  const trip = url.searchParams.get('trip') ?? '';
  if (!TRIP_CODE.test(trip)) return reply({ error: 'bad trip code' }, 400, headers);

  let claims;
  try {
    const token = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    claims = await verifyIdToken(token, env.FIREBASE_PROJECT_ID);
  } catch {
    return reply({ error: 'not signed in' }, 401, headers);
  }

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return reply({ error: 'photo too big' }, 413, headers);
  const body = new Uint8Array(await request.arrayBuffer());
  if (body.length > MAX_BYTES) return reply({ error: 'photo too big' }, 413, headers);
  const type = sniff(body);
  if (!type) return reply({ error: 'not a JPEG, PNG or WebP photo' }, 415, headers);

  const key = `trips/${trip}/${crypto.randomUUID()}.${EXT[type]}`;
  await env.PHOTOS.put(key, body, {
    httpMetadata: { contentType: type, cacheControl: CACHE },
    customMetadata: { uid: claims.sub },
  });
  return reply({ url: `${url.origin}/p/${key}` }, 201, headers);
}

async function photo(request, env, ctx, key) {
  if (!KEY.test(key)) return new Response('not found', { status: 404 });
  const cache = globalThis.caches?.default; // Cloudflare's edge cache; absent in tests
  const hit = cache && (await cache.match(request));
  if (hit) return hit;
  const obj = await env.PHOTOS.get(key);
  if (!obj) return new Response('not found', { status: 404 });
  const res = new Response(obj.body, {
    headers: {
      'content-type': obj.httpMetadata?.contentType ?? 'application/octet-stream',
      'cache-control': CACHE,
      'x-content-type-options': 'nosniff',
      etag: obj.httpEtag,
    },
  });
  if (cache) ctx.waitUntil(cache.put(request, res.clone()));
  return res;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const headers = cors(request, env);
    try {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
      if (request.method === 'POST' && url.pathname === '/upload') return await upload(request, env, url, headers);
      if (request.method === 'GET' && url.pathname.startsWith('/p/')) return await photo(request, env, ctx, url.pathname.slice(3));
      return new Response('not found', { status: 404, headers });
    } catch (e) {
      console.error(e);
      return reply({ error: 'something went wrong' }, 500, headers);
    }
  },
};
