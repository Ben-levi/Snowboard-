import { t } from '../i18n/he.js';
import CAMS from '../../tools/webcams/cams.json';
import { useWebcams } from '../hooks/useWebcams.js';

const C = t.trip.webcams;
const inAndorra = (opts) => new Intl.DateTimeFormat('he-IL', { timeZone: 'Europe/Andorra', ...opts });
const dayKey = (d) => inAndorra({ year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

// "היום 10:31", "אתמול 15:30" or "27 בנובמבר 10:30", in Andorra time.
export function takenLabel(iso, now = new Date()) {
  const d = new Date(iso);
  const time = inAndorra({ hour: '2-digit', minute: '2-digit' }).format(d);
  if (dayKey(d) === dayKey(now)) return `${C.today} ${time}`;
  if (dayKey(d) === dayKey(new Date(now.getTime() - 864e5))) return `${C.yesterday} ${time}`;
  return `${inAndorra({ day: 'numeric', month: 'long' }).format(d)} ${time}`;
}

// Stills from the resort's webcams, taken twice a day in daylight, each with a link to the live view.
export default function WebcamsCard({ id }) {
  const manifest = useWebcams();
  const shots = new Map((manifest?.cams ?? []).map((c) => [c.id, c]));
  const base = import.meta.env.BASE_URL;

  return (
    <section className="card webcams-card" id={id}>
      <div className="card-head">
        <h2>{C.title}</h2>
        <span className="muted small">{C.when}</span>
      </div>
      <ul className="webcam-row">
        {CAMS.map((cam) => {
          const shot = shots.get(cam.id);
          return (
            <li key={cam.id} className="webcam">
              <a href={cam.page} target="_blank" rel="noreferrer" className="webcam-img">
                {shot?.file ? (
                  <img src={`${base}webcams/${shot.file}?t=${encodeURIComponent(shot.takenAt)}`} alt={C.alt(cam.name)} loading="lazy" />
                ) : (
                  <span className="webcam-empty muted small">{C.noShot}</span>
                )}
              </a>
              <div className="webcam-meta">
                <b>{cam.name}</b>
                {shot?.takenAt && <span className="muted small">{takenLabel(shot.takenAt)}</span>}
              </div>
              <a className="btn btn-small" href={cam.page} target="_blank" rel="noreferrer">{C.live}</a>
            </li>
          );
        })}
      </ul>
      <p className="muted small webcam-credit">{C.credit}</p>
    </section>
  );
}
