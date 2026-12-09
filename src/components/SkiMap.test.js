import { expect, it } from 'vitest';
import { mapView } from './SkiMap.jsx';

const meta = { near: { cols: 100, rows: 100, cell: 100 } }; // 10 km square, -5000..5000
const f = {
  pistes: [{ line: [[-1000, 0], [0, 1000]] }, { line: [[4000, 0], [4200, 100]] }],
  lifts: [{ line: [[-6000, -500], [-2000, -400]] }],
};

it('crops the map to the sector: runs and lifts between minX and maxX, plus the town', () => {
  const v = mapView(meta, f, { pad: 100, sector: { minX: -1500, maxX: 2500, town: { x0: 200, x1: 600, z0: -300, z1: 300 } } });
  expect(v.x0).toBe(-1100); // the lift at x -6000..-2000 (another sector) is left out
  expect(v.x0 + v.w).toBe(700); // the town; the run at x 4000+ (the French resort) is left out
  expect(v.z0).toBe(-400);
  expect(v.z0 + v.h).toBe(1100);
  expect(v.full.w).toBe(10000);
});

it('stays inside the relief', () => {
  const v = mapView(meta, f, { pad: 100, sector: { minX: -Infinity, maxX: 2500 } });
  expect(v.x0).toBe(-5000);
  expect(v.z0).toBe(-600);
});
