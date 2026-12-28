import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/he.js';
import { SNOW_FORECAST } from '../lib/maps.js';
import { PAS_DE_LA_CASA, TOWN_LOW_POINT } from '../lib/weather.js';

const w = t.trip.weather;
const dayName = (iso, i) => (i === 0 ? w.today : new Intl.DateTimeFormat('he-IL', { weekday: 'short' }).format(new Date(`${iso}T12:00:00`)));
const clock = (ms) => new Intl.DateTimeFormat('he-IL', { hour: '2-digit', minute: '2-digit' }).format(new Date(ms));

// snow-forecast.com's own widget for Pas de la Casa at mid-mountain, under the Open-Meteo forecast,
// with a link to its full 6-day page (also the way in if the widget doesn't load).
// The widget is a fixed 469 x 330 page, so on a narrow phone it is scaled down to the box instead of cut off.
const WIDGET_W = 469;
const WIDGET_H = 330;

function SnowForecast() {
  const frame = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = frame.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const fit = () => setScale(Math.min(1, el.clientWidth / WIDGET_W) || 1);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="snow-forecast">
      <div className="card-head">
        <b>
          {w.more} · <bdi dir="ltr" className="site-name">{w.moreSite}</bdi>
        </b>
        <a className="btn btn-small" href={SNOW_FORECAST.page} target="_blank" rel="noreferrer">{w.moreOpen}</a>
      </div>
      <p className="muted small">{w.moreHint}</p>
      <div className="snow-forecast-frame" ref={frame} style={{ height: Math.round(WIDGET_H * scale) }}>
        <iframe
          src={SNOW_FORECAST.widget}
          title={w.moreAria}
          loading="lazy"
          scrolling="no"
          style={{ transform: `translateX(-50%) scale(${scale})` }}
        />
      </div>
    </div>
  );
}

// Live conditions and a 7-day outlook for Pas de la Casa (Open-Meteo, refreshed every 30 minutes).
export default function WeatherCard({ weather, id }) {
  const { data, error } = weather;
  return (
    <section className="card weather-card" id={id}>
      <div className="card-head">
        <h2>{w.title}</h2>
        {data?.fetchedAt && <span className="muted small">{w.updated(clock(data.fetchedAt))}</span>}
      </div>
      {!data ? (
        <p className="muted small" aria-busy={!error}>{error ? w.error : w.loading}</p>
      ) : (
        <>
          <div className="weather-now">
            <span className="weather-emoji" aria-hidden>{data.now.emoji}</span>
            <div className="weather-temp" dir="ltr">{data.now.temp}°</div>
            <div className="weather-meta">
              <b>{data.now.label}</b>
              <span className="muted small">
                {[w.feels(data.now.feels), w.wind(data.now.wind), data.days[0] && w.snowToday(data.days[0].snow)].filter(Boolean).join(' · ')}
              </span>
              <span className="muted small">{PAS_DE_LA_CASA.name}</span>
            </div>
          </div>
          {data.snowDepth != null && (
            <div className="snow-depth">
              <div>
                <b>{w.depthTitle}</b>
                <span className="muted small">{w.depthWhere(TOWN_LOW_POINT.elevation.toLocaleString('en-US'))}</span>
              </div>
              <span className="snow-depth-value">{w.depth(data.snowDepth)}</span>
            </div>
          )}
          <ul className="weather-days">
            {data.days.map((d, i) => (
              <li key={d.date} title={d.label}>
                <span className="small">{dayName(d.date, i)}</span>
                <span aria-hidden>{d.emoji}</span>
                <b dir="ltr">{d.max}°</b>
                <span className="muted small" dir="ltr">{d.min}°</span>
                <span className={`snow-amt${d.snow >= 1 ? ' on' : ''}`}>{d.snow >= 1 ? `${Math.round(d.snow)} ס״מ` : '–'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <SnowForecast />
    </section>
  );
}
