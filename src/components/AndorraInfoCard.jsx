import { t } from '../i18n/he.js';
import AbarsetPhotos from './AbarsetPhotos.jsx';
import { ABARSET, ABARSET_CHECKED, ABARSET_EVENTS, CHECKED, LINKS, RESORTS, SECTORS, runCount, totalKm } from '../data/andorraSki.js';

const A = t.trip.andorra;
const COLOURS = ['green', 'blue', 'red', 'black'];
const B = A.abarset;
const DAY = new Intl.DateTimeFormat('he-IL', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });
const dayLabel = (iso) => DAY.format(new Date(`${iso}T12:00:00Z`));

// L'Abarset: what it is, its programme for our week, and links to its own agenda and photo gallery.
function Abarset({ trip, tripCode, isAdmin, onToast }) {
  return (
    <details className="ai-more ai-abarset" open>
      <summary>{B.title}</summary>
      <p className="small">{B.about}</p>
      <AbarsetPhotos trip={trip} tripCode={tripCode} isAdmin={isAdmin} onToast={onToast} />
      <ul className="ai-list">
        {B.facts.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <h3 className="ai-sub">{B.weekTitle}</h3>
      <ul className="ai-events">
        {ABARSET_EVENTS.map((e) => (
          <li key={`${e.date}-${e.name}`} className={e.free ? '' : 'ai-paid'}>
            <span className="ai-ev-day">{dayLabel(e.date)}</span>
            <b dir="ltr">{e.name}</b>
            <span className="muted" dir="ltr">{e.time}</span>
            <span className={`ai-ev-tag ${e.free ? 'free' : 'paid'}`}>{e.free ? B.free : B.paid}</span>
          </li>
        ))}
      </ul>
      <div className="ai-links">
        <a className="btn btn-small" href={ABARSET.agenda} target="_blank" rel="noreferrer">{B.agenda} ↗</a>
        <a className="btn btn-small" href={ABARSET.gallery} target="_blank" rel="noreferrer">{B.gallery} ↗</a>
      </div>
      <p className="muted small">{B.checked(ABARSET_CHECKED)}</p>
    </details>
  );
}

function Runs({ runs }) {
  return (
    <span className="ai-runs" aria-label={A.runsAria}>
      {COLOURS.map((c) => (
        <span key={c} className={`ai-run ai-${c}`} title={A.colour[c]}>{runs[c]}</span>
      ))}
    </span>
  );
}

// General reference on skiing in Andorra at the bottom of the trip page: the three resorts, Grandvalira's
// sectors, the practical basics and the emergency numbers. Static, with the date it was checked.
export default function AndorraInfoCard({ id, trip, tripCode, isAdmin, onToast }) {
  return (
    <section className="card andorra-info" id={id}>
      <h2>{A.title}</h2>
      <p className="ai-lead">{A.lead(Math.round(totalKm()))}</p>

      <div className="ai-resorts">
        {RESORTS.map((r) => (
          <a key={r.id} className="ai-resort" href={r.site} target="_blank" rel="noreferrer">
            <div className="ai-resort-head">
              <b dir="ltr">{r.name}</b>
              <span className="ai-km">{A.km(r.km)}</span>
            </div>
            <p className="muted small">{r.where}</p>
            <div className="ai-facts">
              <span>{A.runs(runCount(r.runs))}</span>
              <Runs runs={r.runs} />
              {r.lifts && <span>{A.lifts(r.lifts)}</span>}
              {r.altitude && <span>{r.altitude}</span>}
            </div>
          </a>
        ))}
      </div>
      <p className="muted small ai-legend">
        {COLOURS.map((c) => (
          <span key={c}><span className={`ai-dot ai-${c}`} /> {A.colour[c]}</span>
        ))}
      </p>

      <details className="ai-more" open>
        <summary>{A.sectorsTitle}</summary>
        <p className="small">{A.sectorsLead}</p>
        <ol className="ai-sectors">
          {SECTORS.map((s) => (
            <li key={s.name}><b dir="ltr">{s.name}</b>{s.note && <span className="muted"> · {s.note}</span>}</li>
          ))}
        </ol>
      </details>

      <Abarset trip={trip} tripCode={tripCode} isAdmin={isAdmin} onToast={onToast} />

      <details className="ai-more">
        <summary>{A.practicalTitle}</summary>
        <ul className="ai-list">
          {A.practical.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </details>

      <details className="ai-more">
        <summary>{A.safetyTitle}</summary>
        <ul className="ai-list ai-phones">
          {A.phones.map(([num, label]) => (
            <li key={num}><a href={`tel:${num}`} dir="ltr">{num}</a> · {label}</li>
          ))}
        </ul>
        <ul className="ai-list">
          {A.safety.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </details>

      <div className="ai-links">
        {LINKS.map((l) => (
          <a key={l.href} className="btn btn-small" href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>
        ))}
      </div>
      <p className="muted small">{A.checked(CHECKED)}</p>
    </section>
  );
}
