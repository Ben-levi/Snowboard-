// Pure helpers for the webcam stills (tools/webcams/capture.mjs). Unit tested in lib.test.js.

const RAD = Math.PI / 180;

// The sun's height above the horizon in degrees (a standard low-precision solar position, good to ~0.5°).
export function sunElevation(date, lat, lon) {
  const d = date.getTime() / 86400000 - 10957.5; // days since 2000-01-01 12:00 UTC
  const g = (357.529 + 0.98560028 * d) * RAD; // mean anomaly
  const q = 280.459 + 0.98564736 * d; // mean longitude, degrees
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD; // ecliptic longitude
  const e = (23.439 - 0.00000036 * d) * RAD; // obliquity
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24; // hours
  const hourAngle = (gmst * 15 + lon) * RAD - ra;
  const sinEl = Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(hourAngle);
  return Math.asin(sinEl) / RAD;
}

// Below this the cameras show dusk or darkness, so no new stills are taken.
export const MIN_SUN_ELEVATION = 5;

export const isDaylight = (date, { lat, lon }) => sunElevation(date, lat, lon) >= MIN_SUN_ELEVATION;

// The manifest the app reads: every camera, with the newest still we have for it (fresh, else the previous one).
// fresh: { [id]: { file, takenAt } } from this run; previous: last published manifest (or null).
export function mergeManifest(cams, fresh, previous, now = new Date()) {
  const before = new Map((previous?.cams ?? []).map((c) => [String(c.id), c]));
  return {
    updatedAt: now.toISOString(),
    cams: cams.map((cam) => {
      const shot = fresh[cam.id] ?? (before.get(String(cam.id))?.file ? before.get(String(cam.id)) : null);
      return { ...cam, file: shot?.file ?? null, takenAt: shot?.takenAt ?? null };
    }),
  };
}
