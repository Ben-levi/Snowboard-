import { beforeAll, describe, expect, it } from 'vitest';
import { verifyIdToken } from './firebaseToken.js';

const PROJECT = 'snow-crew-test';
const NOW = Date.UTC(2026, 11, 23, 6, 0, 0);
const t = NOW / 1000;
const b64url = (data) => Buffer.from(data).toString('base64url');

let keyPair;
let jwk;
beforeAll(async () => {
  keyPair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  );
  jwk = { ...(await crypto.subtle.exportKey('jwk', keyPair.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
});

async function sign(claims, header = { alg: 'RS256', kid: 'k1', typ: 'JWT' }) {
  const head = b64url(JSON.stringify(header));
  const body = b64url(JSON.stringify(claims));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keyPair.privateKey, new TextEncoder().encode(`${head}.${body}`));
  return `${head}.${body}.${b64url(new Uint8Array(sig))}`;
}

const good = (over = {}) => ({
  aud: PROJECT,
  iss: `https://securetoken.google.com/${PROJECT}`,
  sub: 'anon-user-1',
  iat: t - 60,
  exp: t + 3000,
  ...over,
});
const check = (token) => verifyIdToken(token, PROJECT, { keys: async () => [jwk], now: NOW });

describe('verifyIdToken', () => {
  it('accepts a current token for the project', async () => {
    expect((await check(await sign(good()))).sub).toBe('anon-user-1');
  });

  it.each([
    ['another project', { aud: 'other' }],
    ['a different issuer', { iss: 'https://securetoken.google.com/other' }],
    ['an expired token', { exp: t - 3600 }],
    ['a token from the future', { iat: t + 3600 }],
    ['no user', { sub: '' }],
  ])('refuses %s', async (_, over) => {
    await expect(check(await sign(good(over)))).rejects.toThrow();
  });

  it('refuses a changed payload, an unknown key and a non-RS256 header', async () => {
    const [head, , sig] = (await sign(good())).split('.');
    await expect(check(`${head}.${b64url(JSON.stringify(good({ sub: 'someone-else' })))}.${sig}`)).rejects.toThrow('signature');
    await expect(check(await sign(good(), { alg: 'RS256', kid: 'nope' }))).rejects.toThrow('unknown key');
    await expect(check(await sign(good(), { alg: 'none', kid: 'k1' }))).rejects.toThrow('header');
  });

  it('refuses garbage and a missing project id', async () => {
    await expect(check('not-a-token')).rejects.toThrow('malformed');
    await expect(check(undefined)).rejects.toThrow('malformed');
    await expect(verifyIdToken(await sign(good()), '', { keys: async () => [jwk], now: NOW })).rejects.toThrow('project id');
  });
});
