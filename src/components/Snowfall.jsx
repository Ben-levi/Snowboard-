import { useEffect, useRef } from 'react';

// Falling snow drawn as real six-armed crystals, in three shapes, turning slowly as they fall. Big flakes
// fall faster than small ones, so the field has depth. Wind pushes them sideways.
//   tone 'page': pale blue crystals behind the whole page (fixed to the window)
//   tone 'hero': white crystals and small soft flakes inside the banner (fills its parent)
// Intensity (0..1) sets how many flakes are falling. With reduced motion, one still frame is drawn.

const TONES = {
  page: { color: '#9fc3ec', count: 34, sizes: [[0.55, 10, 18], [0.33, 20, 34], [0.12, 44, 76]], alpha: [0.75, 0.5], dots: 0 },
  hero: { color: '#ffffff', count: 16, sizes: [[0.6, 8, 16], [0.3, 18, 30], [0.1, 34, 52]], alpha: [0.95, 0.6], dots: 50 },
};

// Branches along each arm: [distance from the centre, branch length] in a 128 px sprite.
const SHAPES = [
  { branches: [[20, 13], [33, 15], [45, 8]], hex: 9, tip: false },
  { branches: [[28, 21], [43, 10]], hex: 7, tip: true },
  { branches: [[15, 9], [26, 16], [37, 13], [47, 6]], hex: 15, tip: false },
];

const rand = (a, b) => a + Math.random() * (b - a);

function makeCrystal(shape, color) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.translate(64, 64);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const line = (x1, y1, x2, y2, w) => {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
  const s60 = Math.sin(Math.PI / 3);
  const c60 = Math.cos(Math.PI / 3);
  for (let k = 0; k < 6; k++) {
    g.save();
    g.rotate((k * Math.PI) / 3);
    line(0, -4, 0, -55, 6);
    for (const [at, len] of shape.branches) {
      line(0, -at, len * s60, -at - len * c60, 4.5);
      line(0, -at, -len * s60, -at - len * c60, 4.5);
    }
    if (shape.tip) {
      g.beginPath();
      g.arc(0, -55, 4.5, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  g.lineWidth = 4;
  g.beginPath();
  for (let k = 0; k <= 6; k++) {
    const a = (k * Math.PI) / 3;
    g[k ? 'lineTo' : 'moveTo'](Math.sin(a) * shape.hex, -Math.cos(a) * shape.hex);
  }
  g.stroke();
  return c;
}

function makeDot() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  return c;
}

function pickSize(sizes) {
  let r = Math.random();
  for (const [share, min, max] of sizes) {
    if ((r -= share) <= 0) return rand(min, max);
  }
  const last = sizes.at(-1);
  return rand(last[1], last[2]);
}

export default function Snowfall({ intensity = 0.35, wind = 0.15, tone = 'page', className = 'snowfall' }) {
  const canvasRef = useRef(null);
  const live = useRef({ intensity, wind });
  live.current = { intensity, wind };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;
    const T = TONES[tone] ?? TONES.page;
    const contained = tone !== 'page';
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const sprites = SHAPES.map((s) => makeCrystal(s, T.color));
    const dot = makeDot();
    const biggest = Math.max(...T.sizes.map((s) => s[2]));
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = contained ? canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawnFlake = (y = rand(-80, h)) => {
      const size = pickSize(T.sizes);
      const near = size / biggest; // 0..1: bigger flakes are nearer, faster and more see-through
      return {
        x: rand(0, w), y, size, near,
        v: 14 + near * 46 + rand(0, 8),
        rot: rand(0, Math.PI * 2),
        spin: rand(-0.5, 0.5) * (1.2 - near),
        phase: rand(0, Math.PI * 2),
        sway: rand(8, 24),
        sprite: sprites[Math.floor(Math.random() * sprites.length)],
        alpha: T.alpha[0] + (T.alpha[1] - T.alpha[0]) * near,
      };
    };
    const spawnDot = (y = rand(-10, h)) => ({ x: rand(0, w), y, r: rand(1.2, 3), v: rand(20, 45), phase: rand(0, 6.3) });
    const flakes = Array.from({ length: T.count }, () => spawnFlake());
    const dots = Array.from({ length: T.dots }, () => spawnDot());

    let raf = 0;
    let last = 0;
    let t = 0;
    const draw = (dt) => {
      t += dt;
      const { intensity: inten, wind: wnd } = live.current;
      const push = (wnd * 60 + 4) * (0.6 + 0.4 * Math.sin(t * 0.35));
      const active = Math.max(4, Math.round(T.count * (0.5 + 0.5 * inten)));
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f, i) => {
        f.y += f.v * dt;
        f.x += (Math.sin(t * 0.6 + f.phase) * f.sway * 0.4 + push * (0.4 + f.near)) * dt;
        f.rot += f.spin * dt;
        const m = f.size;
        if (f.y > h + m || f.x > w + m || f.x < -m) Object.assign(f, spawnFlake(-m), push > 0 && Math.random() < 0.4 ? { x: rand(-m, w * 0.6) } : {});
        if (i >= active) return;
        ctx.globalAlpha = f.alpha;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(f.sprite, -m / 2, -m / 2, m, m);
        ctx.restore();
      });
      for (const d of dots) {
        d.y += d.v * dt;
        d.x += (Math.sin(t + d.phase) * 6 + push * 0.6) * dt;
        if (d.y > h + 4 || d.x > w + 4) Object.assign(d, spawnDot(-4));
        ctx.globalAlpha = 0.7;
        const s = d.r * 3;
        ctx.drawImage(dot, d.x - s / 2, d.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (ms) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) {
        last = ms;
        return;
      }
      const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
      last = ms;
      draw(dt);
    };

    const ro = contained && 'ResizeObserver' in window ? new ResizeObserver(() => { resize(); if (still) draw(0); }) : null;
    ro?.observe(canvas.parentElement);
    const onResize = () => { resize(); if (still) draw(0); };
    window.addEventListener('resize', onResize);
    if (still) draw(0);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [tone]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
