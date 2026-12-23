import { describe, expect, it, vi } from 'vitest';
import { canUpload, uploadPhoto } from './media.js';

const BASE = 'https://snow-crew-photos.example.workers.dev';
const photo = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' });
const token = async () => 'id-token';

const answer = (status, body) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe('canUpload', () => {
  it('needs both the Worker address and a Firebase store', () => {
    expect(canUpload({ idToken: token }, BASE)).toBe(true);
    expect(canUpload({ idToken: token }, '')).toBe(false);
    expect(canUpload({}, BASE)).toBe(false); // demo mode: the local store has no idToken
    expect(canUpload(null, BASE)).toBe(false);
  });
});

describe('uploadPhoto', () => {
  it('posts the photo with the user token and returns its address', async () => {
    const url = `${BASE}/p/trips/ANDORRA-27/abc.jpg`;
    const fetchImpl = answer(201, { url });
    await expect(uploadPhoto(photo, 'ANDORRA-27', token, { base: BASE, fetchImpl })).resolves.toBe(url);
    const [target, init] = fetchImpl.mock.calls[0];
    expect(target).toBe(`${BASE}/upload?trip=ANDORRA-27`);
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ authorization: 'Bearer id-token', 'content-type': 'image/jpeg' });
    expect(init.body).toBe(photo);
  });

  it("passes on the Worker's reason when it refuses", async () => {
    const fetchImpl = answer(413, { error: 'photo too big' });
    await expect(uploadPhoto(photo, 'ANDORRA-27', token, { base: BASE, fetchImpl })).rejects.toThrow('photo too big');
  });

  it('fails without an address in the reply, or without the Worker set up', async () => {
    await expect(uploadPhoto(photo, 'X1Y', token, { base: BASE, fetchImpl: answer(200, {}) })).rejects.toThrow('upload failed (200)');
    await expect(uploadPhoto(photo, 'X1Y', token, { base: '' })).rejects.toThrow('not set up');
  });
});
