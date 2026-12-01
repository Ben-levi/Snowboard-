import { expect, it } from 'vitest';
import { mapView } from './SkiMap.jsx';

it('crops the map to the runs and lifts, inside the relief, leaving out the far east', () => {
  const meta = { near: { cols: 100, rows: 100, cell: 100 } }; // 10 km square, -5000..5000
  const f = {
    pistes: [{ line: [[-1000, 0], [0, 1000]] }, { line: [[4000, 0], [4200, 100]] }],
    lifts: [{ line: [[-6000, -500], [-2000, -400]] }],
  };
  const v = mapView(meta, f, 100);
  expect(v.x0).toBe(-5000); // clipped to the relief
  expect(v.x0 + v.w).toBe(100); // the run at x 4000+ is left out
  expect(v.z0).toBe(-600);
  expect(v.z0 + v.h).toBe(1100);
  expect(v.full.w).toBe(10000);
});
