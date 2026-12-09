import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../i18n/he.js';

// Ski map of the Pas de la Casa sector of Grandvalira, drawn from the OpenStreetMap runs and lifts baked
// for the ride game (public/resort/pas-de-la-casa) over a shaded relief made at build time.
const M = t.trip.map;
const DIR = `${import.meta.env.BASE_URL}resort/pas-de-la-casa/`;
const OFFICIAL = 'https://www.grandvalira.com';

export const RUN_COLORS = { novice: '#2f9e44', easy: '#1c6dd0', intermediate: '#e03131', advanced: '#1b1f24', expert: '#1b1f24', freeride: '#e8590c' };
const runColor = (d) => RUN_COLORS[d] ?? '#868e96';
const TOWNS = [{ name: M.towns.pas, x: 430, z: -340 }];

const path = (pts) => `M${pts.map(([x, z]) => `${Math.round(x)} ${Math.round(z)}`).join('L')}`;
const ring = (pts) => `${path(pts)}Z`;
const mid = (pts) => pts[Math.floor(pts.length / 2)];
const length = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
const isName = (n) => n && !/^\d+$/.test(n.trim());
const meanX = (pts) => pts.reduce((sum, p) => sum + p[0], 0) / pts.length;

// The Pas de la Casa sector, in the baked map's metres (x east, z south of the bake centre):
// its runs and lifts lie east of the Coma Blanca col (x > -1950; Grau Roig and the sectors beyond are
// further west), the French resort's runs start past x 2500, and the town sits at x 220-630, z -260-350.
export const PAS_SECTOR = { minX: -1950, maxX: 2500, town: { x0: 200, x1: 650, z0: -280, z1: 360 } };

// The part of the baked area to show: the sector's runs and lifts plus the town, inside the relief,
// with a margin.
export function mapView(meta, f, { pad = 260, sector = PAS_SECTOR } = {}) {
  const w = meta.near.cols * meta.near.cell;
  const h = meta.near.rows * meta.near.cell;
  const lines = [...f.pistes.map((p) => p.line), ...f.lifts.map((l) => l.line)].filter((line) => {
    const x = meanX(line);
    return x >= sector.minX && x < sector.maxX;
  });
  const town = sector.town;
  const xs = [...lines.flat().map((p) => p[0]), ...(town ? [town.x0, town.x1] : [])];
  const zs = [...lines.flat().map((p) => p[1]), ...(town ? [town.z0, town.z1] : [])];
  const x0 = Math.max(-w / 2, Math.min(...xs) - pad);
  const x1 = Math.min(w / 2, Math.max(...xs) + pad);
  const z0 = Math.max(-h / 2, Math.min(...zs) - pad);
  const z1 = Math.min(h / 2, Math.max(...zs) + pad);
  return { x0, z0, w: x1 - x0, h: z1 - z0, full: { x0: -w / 2, z0: -h / 2, w, h } };
}

function MapSvg({ view, f, detail, selected, onPick }) {
  const { x0, z0, w, h } = view.full;

  // Everything but the selection is static, so build it once.
  const base = useMemo(() => {
    const peaks = [];
    const seen = new Set();
    for (const p of f.peaks) {
      if (!isName(p.name) || seen.has(p.name)) continue;
      seen.add(p.name);
      peaks.push(p);
    }
    return (
      <>
        <rect className="map-paper" x={x0} y={z0} width={w} height={h} />
        <image href={`${DIR}relief.png`} x={x0} y={z0} width={w} height={h} preserveAspectRatio="none" className="map-relief" />
        <rect className="map-tint" x={x0} y={z0} width={w} height={h} />
        {f.forests.map((r, i) => <path key={`f${i}`} d={ring(r)} className="map-forest" />)}
        {f.pisteAreas.map((a) => <path key={a.id} d={ring(a.ring)} fill={runColor(a.difficulty)} className="map-area" />)}
        {f.roads.filter((r) => ['trunk', 'primary', 'secondary'].includes(r.type)).map((r, i) => <path key={`r${i}`} d={path(r.line)} className="map-road" />)}
        {f.buildings.map((b, i) => <path key={`b${i}`} d={ring(b.ring)} className="map-building" />)}
        {f.pistes.map((p) => (
          <g key={p.id} className="map-run">
            <path d={path(p.line)} className="map-run-casing" />
            <path d={path(p.line)} stroke={runColor(p.difficulty)} className="map-run-line" />
          </g>
        ))}
        {f.lifts.map((l) => (
          <g key={l.id} className="map-lift">
            <path d={path(l.line)} />
            <circle cx={l.line[0][0]} cy={l.line[0][1]} r="22" />
            <circle cx={l.line.at(-1)[0]} cy={l.line.at(-1)[1]} r="22" />
          </g>
        ))}
        {peaks.map((p) => (
          <g key={`${p.name}${p.x}`} className="map-peak" transform={`translate(${p.x} ${p.z})`}>
            <path d="M0 -38 L33 20 L-33 20 Z" />
            <text y="85">{p.name}{p.ele ? ` ${Math.round(p.ele)}` : ''}</text>
          </g>
        ))}
        {TOWNS.map((town) => (
          <text key={town.name} x={town.x} y={town.z} className="map-town">{town.name}</text>
        ))}
      </>
    );
  }, [f, w, h, x0, z0]);

  return (
    <svg viewBox={`${view.x0} ${view.z0} ${view.w} ${view.h}`} className={`ski-map${detail ? ' detail' : ''}`} role="img" aria-label={M.aria}>
      {base}
      {detail &&
        f.pistes.filter((p) => isName(p.name) && length(p.line) > 250).map((p) => {
          const [x, z] = mid(p.line);
          return <text key={`n${p.id}`} x={x} y={z} className="map-run-name" fill={runColor(p.difficulty)}>{p.name}</text>;
        })}
      {selected && (
        <path d={path(selected.line)} className="map-run-selected" stroke={selected.kind === 'lift' ? '#1b1f24' : runColor(selected.difficulty)} />
      )}
      {/* Wide invisible strokes make thin runs and lifts easy to tap. */}
      {f.pistes.map((p) => <path key={`h${p.id}`} d={path(p.line)} className="map-hit" onClick={() => onPick({ ...p, kind: 'run' })} />)}
      {f.lifts.map((l) => <path key={`hl${l.id}`} d={path(l.line)} className="map-hit" onClick={() => onPick({ ...l, kind: 'lift' })} />)}
    </svg>
  );
}

function Picked({ item }) {
  if (!item) return <p className="muted small map-pick">{M.tapHint}</p>;
  const km = (length(item.line) / 1000).toFixed(1);
  if (item.kind === 'lift') {
    return (
      <p className="map-pick">
        <b>{item.name || M.unnamedLift}</b> · {M.liftTypes[item.type] ?? M.lift} · {M.km(km)}
      </p>
    );
  }
  return (
    <p className="map-pick">
      <i className="run-dot" style={{ background: runColor(item.difficulty) }} />
      <b>{item.name || M.unnamedRun}</b> · {M.levels[item.difficulty] ?? ''} · {M.km(km)}
    </p>
  );
}

function Legend() {
  return (
    <div className="map-legend">
      {['novice', 'easy', 'intermediate', 'advanced'].map((d) => (
        <span key={d}><i style={{ background: RUN_COLORS[d] }} /> {M.levels[d]}</span>
      ))}
      <span><i className="lift" /> {M.lift}</span>
    </div>
  );
}

// Full screen: the same map, zoomable with buttons and scrolled to pan, with run names.
function FullMap({ view, f, selected, onPick, onClose }) {
  const ref = useRef(null);
  const scroller = useRef(null);
  const [zoom, setZoom] = useState(2);
  useEffect(() => ref.current?.showModal(), []);
  // Start (and stay, when zooming) centred on the same spot.
  const setZoomKeepCentre = (z) => {
    const el = scroller.current;
    const cx = el ? (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth : 0.55;
    const cy = el ? (el.scrollTop + el.clientHeight / 2) / el.scrollHeight : 0.55;
    setZoom(z);
    requestAnimationFrame(() => {
      if (!el) return;
      el.scrollLeft = cx * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = cy * el.scrollHeight - el.clientHeight / 2;
    });
  };
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // Start in the middle of the sector.
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [view]);

  return (
    <dialog ref={ref} className="map-dialog" onClose={onClose}>
      <div className="map-dialog-bar">
        <b>{M.title}</b>
        <div className="map-zoom">
          <button className="btn btn-small" disabled={zoom <= 1} onClick={() => setZoomKeepCentre(zoom - 1)} aria-label={M.zoomOut}>−</button>
          <button className="btn btn-small" disabled={zoom >= 5} onClick={() => setZoomKeepCentre(zoom + 1)} aria-label={M.zoomIn}>+</button>
          <button className="btn btn-small" onClick={() => ref.current?.close()}>{M.close}</button>
        </div>
      </div>
      <div className="map-scroll" ref={scroller}>
        <div style={{ width: `${zoom * 100}%`, aspectRatio: `${view.w} / ${view.h}` }}>
          <MapSvg view={view} f={f} detail={zoom >= 2} selected={selected} onPick={onPick} />
        </div>
      </div>
      <div className="map-dialog-foot">
        <Picked item={selected} />
        <Legend />
      </div>
    </dialog>
  );
}

export default function SkiMap({ id }) {
  const section = useRef(null);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState(null);
  const [full, setFull] = useState(false);
  const view = useMemo(() => (data ? mapView(data.meta, data.f) : null), [data]);

  // Load the map data only when the card comes near the screen.
  useEffect(() => {
    const el = section.current;
    if (!el) return undefined;
    let cancelled = false;
    const load = () =>
      Promise.all([fetch(`${DIR}meta.json`).then((r) => r.json()), fetch(`${DIR}features.json`).then((r) => r.json())])
        .then(([meta, f]) => !cancelled && setData({ meta, f }))
        .catch(() => !cancelled && setFailed(true));
    if (!('IntersectionObserver' in window)) {
      load();
      return () => { cancelled = true; };
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        load();
      }
    }, { rootMargin: '400px' });
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  return (
    <section className="card map-card" id={id} ref={section}>
      <div className="card-head">
        <h2>{M.title}</h2>
        {data && <button className="btn btn-small" onClick={() => setFull(true)}>{M.fullScreen}</button>}
      </div>
      <div className="map-frame" style={view ? { aspectRatio: `${view.w} / ${view.h}` } : undefined}>
        {data ? (
          <MapSvg view={view} f={data.f} selected={selected} onPick={setSelected} />
        ) : (
          <p className="muted small">{failed ? M.failed : M.loading}</p>
        )}
      </div>
      {data && <Picked item={selected} />}
      <Legend />
      <p className="muted small map-credit">
        {M.credit}{' '}
        <a href={OFFICIAL} target="_blank" rel="noreferrer">{M.official}</a>
      </p>
      {full && data && <FullMap view={view} f={data.f} selected={selected} onPick={setSelected} onClose={() => setFull(false)} />}
    </section>
  );
}
