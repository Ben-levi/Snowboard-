// Shaded relief for the ski map, baked at build time (tools/resort/prepare.mjs -> relief.png).
// A grayscale image: classic cartographic hillshade (light from the north-west, 45° up), lifted
// towards white so the snow reads bright, with a thin contour line every `interval` metres.

const AZIMUTH = (315 * Math.PI) / 180;
const ALTITUDE = (45 * Math.PI) / 180;
const LIGHT = [Math.sin(AZIMUTH) * Math.cos(ALTITUDE), Math.sin(ALTITUDE), -Math.cos(AZIMUTH) * Math.cos(ALTITUDE)];

export function bakeRelief({ heightAt, x0, z0, width, depth, cols, rows, interval = 100 }) {
  const dx = width / cols;
  const dz = depth / rows;
  const h = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) h[j * cols + i] = heightAt(x0 + (i + 0.5) * dx, z0 + (j + 0.5) * dz);
  const at = (i, j) => h[Math.min(rows - 1, Math.max(0, j)) * cols + Math.min(cols - 1, Math.max(0, i))];

  const data = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      // Surface normal from central differences (x east, y up, z south).
      const gx = (at(i + 1, j) - at(i - 1, j)) / (2 * dx);
      const gz = (at(i, j + 1) - at(i, j - 1)) / (2 * dz);
      const len = Math.hypot(gx, 1, gz);
      const shade = Math.max(0, (-gx * LIGHT[0] + LIGHT[1] - gz * LIGHT[2]) / len);
      let v = 95 + 160 * shade; // shadows stay a light-mid grey: it is a snow map
      // Contour where this cell and its east or south neighbour fall in different bands.
      const band = Math.floor(at(i, j) / interval);
      if (band !== Math.floor(at(i + 1, j) / interval) || band !== Math.floor(at(i, j + 1) / interval)) {
        v *= band % 5 === 4 ? 0.72 : 0.84; // every fifth line (500 m) a little stronger
      }
      data[j * cols + i] = Math.round(Math.min(255, v));
    }
  }
  return { width: cols, height: rows, data };
}
