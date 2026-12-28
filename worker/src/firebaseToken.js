// Checks a Firebase Auth ID token. The app signs everyone in anonymously, so every app user has one,
// and Firestore's rules ask for the same thing (signedIn()). Tokens are RS256, signed by Google's
// securetoken service account:
// https://firebase.google.com/docs/auth/admin/verify-id-tokens#verify_id_tokens_using_a_third-party_jwt_library

const KEYS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const SKEW_S = 300; // allowed clock difference, seconds

let cached = { keys: null, until: 0 };

// Google's current public keys (JWK), kept for as long as Google says they're good.
export async function googleKeys(fetchImpl = fetch, now = Date.now()) {
  if (cached.keys && now < cached.until) return cached.keys;
  const res = await fetchImpl(KEYS_URL);
  if (!res.ok) throw new Error(`keys: HTTP ${res.status}`);
  const { keys } = await res.json();
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') ?? '')?.[1] ?? 3600);
  cached = { keys, until: now + maxAge * 1000 };
  return keys;
}

const bytes = (part) => Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const json = (part) => JSON.parse(new TextDecoder().decode(bytes(part)));

// The token's claims, or throws if it isn't a current token for this Firebase project.
export async function verifyIdToken(token, projectId, { keys = googleKeys, now = Date.now() } = {}) {
  if (!projectId) throw new Error('no Firebase project id');
  const parts = String(token ?? '').split('.');
  if (parts.length !== 3) throw new Error('malformed token');
  const [head, body, sig] = parts;
  const header = json(head);
  const claims = json(body);
  const t = Math.floor(now / 1000);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('unexpected token header');
  if (claims.aud !== projectId || claims.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('token is for another project');
  }
  if (typeof claims.exp !== 'number' || claims.exp + SKEW_S < t) throw new Error('token expired');
  if (typeof claims.iat !== 'number' || claims.iat - SKEW_S > t) throw new Error('token issued in the future');
  if (typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128) throw new Error('token has no user');

  const jwk = (await keys()).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('token signed with an unknown key');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(sig), new TextEncoder().encode(`${head}.${body}`));
  if (!ok) throw new Error('bad token signature');
  return claims;
}
