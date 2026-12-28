import { describe, expect, it } from 'vitest';
import { LINKS, RESORTS, SECTORS, runCount, totalKm } from './andorraSki.js';

describe('andorra ski reference', () => {
  it('adds up to the official totals', () => {
    const gv = RESORTS.find((r) => r.id === 'grandvalira');
    expect(runCount(gv.runs)).toBe(142);
    expect(runCount(RESORTS.find((r) => r.id === 'pal').runs)).toBe(48);
    expect(Math.round(totalKm())).toBe(309);
  });

  it('lists the seven Grandvalira sectors, starting at Pas de la Casa', () => {
    expect(SECTORS).toHaveLength(7);
    expect(SECTORS[0].name).toBe('Pas de la Casa');
  });

  it('links only to https pages', () => {
    for (const r of RESORTS) expect(r.site).toMatch(/^https:\/\//);
    for (const l of LINKS) expect(l.href).toMatch(/^https:\/\//);
  });
});
