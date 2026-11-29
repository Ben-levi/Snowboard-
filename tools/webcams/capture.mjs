#!/usr/bin/env node
// Takes one still per webcam from its latest short video (feratel), in daylight only, for the home page.
// Runs in the deploy workflow before the build (scheduled twice a day, see .github/workflows/deploy.yml).
//
//   node tools/webcams/capture.mjs --out public/webcams [--previous https://<site>/] [--force]
//
// Writes <out>/<id>.jpg and <out>/webcams.json. In the dark, or when a camera fails, it keeps the
// still from the last deploy (downloaded from --previous). It never fails the build.
//
// For testing: WEBCAM_VIDEO_URL / WEBCAM_PICTURE_URL override the addresses ({id} is the camera id),
// and WEBCAM_NOW sets the clock (an ISO date).

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { isDaylight, mergeManifest, sunElevation } from './lib.mjs';

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const PAS_DE_LA_CASA = { lat: 42.5428, lon: 1.7336 };
// The same addresses feratel's own camera pages use (the server answers 400 without dcsdesign).
const VIDEO_URL = process.env.WEBCAM_VIDEO_URL || 'https://stsfc001.feratel.com/streams/latest/1/{id}.mp4?dcsdesign=WTP_feratel.com';
// The camera's still picture, used when the video can't be read.
const PICTURE_URL =
  process.env.WEBCAM_PICTURE_URL || 'https://wtvpictfc.feratel.com/picture/37/{id}.jpeg?design=noxdesign&dcsdesign=WTP_feratel.com';

function args() {
  const a = process.argv.slice(2);
  const get = (name) => {
    const i = a.indexOf(name);
    return i >= 0 ? a[i + 1] : undefined;
  };
  return { out: get('--out') ?? 'public/webcams', previous: get('--previous'), force: a.includes('--force') };
}

async function download(url, file) {
  const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  await fs.writeFile(file, Buffer.from(await res.arrayBuffer()));
}

// One frame from 40% into the clip (the panorama cameras pan, so the start is often a fixed view), 1280 px wide.
async function grabFrame(video, jpg) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]);
  const duration = Number(stdout.trim()) || 0;
  // Seeking into a single picture leaves ffmpeg with nothing to encode, so only seek into real clips.
  const seek = duration > 1 ? ['-ss', (duration * 0.4).toFixed(2)] : [];
  await run('ffmpeg', ['-y', '-loglevel', 'error', ...seek, '-i', video, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '4', jpg]);
  const { size } = await fs.stat(jpg);
  if (size < 5_000) throw new Error('frame looks empty');
}

async function previousManifest(base, out) {
  if (!base) return null;
  try {
    const res = await fetch(new URL('webcams/webcams.json', base), { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return null;
    const manifest = await res.json();
    // Bring the old stills along so the new deploy still has them.
    for (const cam of manifest.cams ?? []) {
      if (!cam.file) continue;
      try {
        await download(new URL(`webcams/${cam.file}`, base), path.join(out, cam.file));
      } catch {
        cam.file = null;
      }
    }
    return manifest;
  } catch {
    return null;
  }
}

async function main() {
  const { out, previous, force } = args();
  const cams = JSON.parse(await fs.readFile(path.join(here, 'cams.json'), 'utf8'));
  await fs.mkdir(out, { recursive: true });
  const before = await previousManifest(previous, out);

  const now = process.env.WEBCAM_NOW ? new Date(process.env.WEBCAM_NOW) : new Date();
  const elevation = sunElevation(now, PAS_DE_LA_CASA.lat, PAS_DE_LA_CASA.lon).toFixed(1);
  const fresh = {};
  if (force || isDaylight(now, PAS_DE_LA_CASA)) {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'webcams-'));
    for (const cam of cams) {
      const video = path.join(tmp, `${cam.id}.mp4`);
      const file = `${cam.id}.jpg`;
      try {
        await download(VIDEO_URL.replace('{id}', cam.id), video);
        await grabFrame(video, path.join(out, file));
        fresh[cam.id] = { file, takenAt: now.toISOString() };
        console.log(`webcam ${cam.id}: new still from the video`);
      } catch (e) {
        console.warn(`webcam ${cam.id}: video failed (${e.message}), trying the picture`);
        try {
          const picture = path.join(tmp, `${cam.id}.jpeg`);
          await download(PICTURE_URL.replace('{id}', cam.id), picture);
          await grabFrame(picture, path.join(out, file));
          fresh[cam.id] = { file, takenAt: now.toISOString() };
          console.log(`webcam ${cam.id}: new still from the picture`);
        } catch (e2) {
          console.warn(`webcam ${cam.id}: kept the previous still (${e2.message})`);
        }
      }
    }
    await fs.rm(tmp, { recursive: true, force: true });
  } else {
    console.log(`webcams: sun at ${elevation}° in Pas de la Casa, keeping the last daylight stills`);
  }

  const manifest = mergeManifest(cams, fresh, before, now);
  await fs.writeFile(path.join(out, 'webcams.json'), JSON.stringify(manifest, null, 2));
}

main().catch((e) => {
  console.warn(`webcams: skipped (${e.message})`);
});
