import { describe, expect, it } from 'vitest';
import { isDaylight, mergeManifest, sunElevation } from './lib.mjs';

const PDC = { lat: 42.5428, lon: 1.7336 };

describe('sun elevation at Pas de la Casa', () => {
  it('peaks around 24° at the winter solstice and 71° at the summer one', () => {
    expect(sunElevation(new Date('2026-12-21T11:53:00Z'), PDC.lat, PDC.lon)).toBeCloseTo(24, 0);
    expect(sunElevation(new Date('2026-06-21T11:53:00Z'), PDC.lat, PDC.lon)).toBeCloseTo(71, 0);
  });

  it('is below the horizon at night', () => {
    expect(sunElevation(new Date('2026-12-21T23:00:00Z'), PDC.lat, PDC.lon)).toBeLessThan(-40);
  });

  it('allows the two daily captures in midwinter but not dusk or night', () => {
    expect(isDaylight(new Date('2026-12-21T09:30:00Z'), PDC)).toBe(true); // 10:30 in Andorra
    expect(isDaylight(new Date('2026-12-21T14:30:00Z'), PDC)).toBe(true); // 15:30
    expect(isDaylight(new Date('2026-12-21T16:30:00Z'), PDC)).toBe(false); // 17:30, sunset
    expect(isDaylight(new Date('2026-12-21T03:00:00Z'), PDC)).toBe(false);
  });
});

describe('mergeManifest', () => {
  const cams = [{ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: 'c' }];
  const previous = { cams: [{ id: 1, file: '1.jpg', takenAt: 'old1' }, { id: 2, file: '2.jpg', takenAt: 'old2' }] };

  it('prefers fresh stills, keeps the previous ones, and lists cameras without one', () => {
    const m = mergeManifest(cams, { 1: { file: '1.jpg', takenAt: 'new1' } }, previous, new Date('2026-12-01T10:00:00Z'));
    expect(m.updatedAt).toBe('2026-12-01T10:00:00.000Z');
    expect(m.cams.map((c) => [c.id, c.takenAt])).toEqual([[1, 'new1'], [2, 'old2'], [3, null]]);
    expect(m.cams[2].file).toBeNull();
  });

  it('works with no previous manifest', () => {
    expect(mergeManifest(cams, {}, null).cams.every((c) => c.file === null)).toBe(true);
  });
});
