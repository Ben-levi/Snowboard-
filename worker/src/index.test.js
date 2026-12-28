import { describe, expect, it, vi } from 'vitest';

vi.mock('./firebaseToken.js', () => ({
  verifyIdToken: async (token, projectId) => {
    if (token !== 'good-token' || projectId !== 'snow-crew-test') throw new Error('nope');
    return { sub: 'anon-user-1' };
  },
}));

const { default: worker, MAX_BYTES } = await import('./index.js');

const ORIGIN = 'https://ben-levi.github.io';
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]);

// An in-memory stand-in for the R2 binding.
function makeEnv(over = {}) {
  const objects = new Map();
  const PHOTOS = {
    objects,
    async put(key, body, opts) {
      objects.set(key, { body: new Uint8Array(body), ...opts });
    },
    async get(key) {
      const o = objects.get(key);
      return o && { body: o.body, httpMetadata: o.httpMetadata, httpEtag: '"etag"' };
    },
  };
  return { PHOTOS, FIREBASE_PROJECT_ID: 'snow-crew-test', ALLOWED_ORIGINS: `${ORIGIN},http://localhost:5173`, ...over };
}

const call = (env, path, init = {}) =>
  worker.fetch(new Request(`https://snow-crew-photos.example.workers.dev${path}`, init), env, { waitUntil() {} });

const upload = (env, { trip = 'ANDORRA-27', token = 'good-token', body = JPEG, headers = {} } = {}) =>
  call(env, `/upload?trip=${trip}`, {
    method: 'POST',
    body,
    headers: { origin: ORIGIN, authorization: `Bearer ${token}`, 'content-type': 'image/jpeg', ...headers },
  });

describe('photo worker', () => {
  it('answers the browser preflight for the app only', async () => {
    const env = makeEnv();
    const ok = await call(env, '/upload', { method: 'OPTIONS', headers: { origin: ORIGIN } });
    expect(ok.status).toBe(204);
    expect(ok.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    expect(ok.headers.get('access-control-allow-headers')).toContain('authorization');
    const other = await call(env, '/upload', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } });
    expect(other.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('stores an upload under the trip and returns its address', async () => {
    const env = makeEnv();
    const res = await upload(env);
    expect(res.status).toBe(201);
    expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    const { url } = await res.json();
    expect(url).toMatch(/^https:\/\/snow-crew-photos\.example\.workers\.dev\/p\/trips\/ANDORRA-27\/[0-9a-f-]{36}\.jpg$/);
    const [[key, stored]] = [...env.PHOTOS.objects];
    expect(url.endsWith(key)).toBe(true);
    expect(stored.body).toEqual(JPEG);
    expect(stored.httpMetadata).toEqual({ contentType: 'image/jpeg', cacheControl: 'public, max-age=31536000, immutable' });
    expect(stored.customMetadata).toEqual({ uid: 'anon-user-1' });
  });

  it('keeps the real type of the bytes, whatever the upload says', async () => {
    const env = makeEnv();
    const { url } = await (await upload(env, { body: PNG })).json();
    expect(url.endsWith('.png')).toBe(true);
  });

  it.each([
    ['no token', { token: '' }, 401],
    ['a bad token', { token: 'forged' }, 401],
    ['a bad trip code', { trip: 'not a code' }, 400],
    ['something that is not a photo', { body: new TextEncoder().encode('<html>hi</html>') }, 415],
    ['an empty body', { body: new Uint8Array() }, 415],
    ['a body over 5 MB', { body: new Uint8Array(MAX_BYTES + 1).fill(0xff) }, 413],
    ['a declared length over 5 MB', { headers: { 'content-length': String(MAX_BYTES + 1) } }, 413],
  ])('refuses %s', async (_, opts, status) => {
    const env = makeEnv();
    const res = await upload(env, opts);
    expect(res.status).toBe(status);
    expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN); // so the app can read the error
    expect(env.PHOTOS.objects.size).toBe(0);
  });

  it('says so when FIREBASE_PROJECT_ID was not set at deploy', async () => {
    const res = await upload(makeEnv({ FIREBASE_PROJECT_ID: '' }));
    expect(res.status).toBe(503);
  });

  it('serves a stored photo with long caching', async () => {
    const env = makeEnv();
    const { url } = await (await upload(env)).json();
    const res = await call(env, new URL(url).pathname);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
    expect(res.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(JPEG);
  });

  it('serves nothing outside the trip photos', async () => {
    const env = makeEnv();
    await env.PHOTOS.put('private/notes.txt', new Uint8Array([1]), {});
    for (const path of ['/p/private/notes.txt', '/p/trips/ANDORRA-27/00000000-0000-0000-0000-000000000000.jpg', '/', '/upload']) {
      expect((await call(env, path)).status).toBe(404);
    }
  });

  it('turns an unexpected failure into a 500 the app can read', async () => {
    const env = makeEnv();
    env.PHOTOS.put = async () => {
      throw new Error('R2 is down');
    };
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await upload(env);
    expect(res.status).toBe(500);
    expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN);
  });
});
