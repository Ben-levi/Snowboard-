import { expect, it } from 'vitest';
import { bakeRelief } from './relief.js';

const grid = { x0: 0, z0: 0, width: 100, depth: 100, cols: 20, rows: 20 };

it('lights slopes facing the north-west and shades the others', () => {
  // Rising to the east: the slope faces west, towards the light.
  const west = bakeRelief({ ...grid, heightAt: (x) => 2000 + x * 0.5, interval: 1e9 });
  const east = bakeRelief({ ...grid, heightAt: (x) => 2000 - x * 0.5, interval: 1e9 });
  expect(west.data[210]).toBeGreaterThan(east.data[210]);
  expect(west.width).toBe(20);
  expect(west.data).toHaveLength(400);
});

it('draws contour lines where the height crosses an interval', () => {
  const flatish = bakeRelief({ ...grid, heightAt: (x) => 2000 + x * 0.1, interval: 5 });
  const values = new Set(flatish.data);
  expect(values.size).toBeGreaterThan(1); // contour pixels are darker than the plain slope
});
