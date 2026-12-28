import { useEffect, useState } from 'react';
import { t } from '../i18n/he.js';

const G = t.trip.grandvalira;
const SITE = 'https://www.grandvalira.com/en/resort/open-slopes';

// Open km and open slopes from Grandvalira's own report. The deploy workflow fetches it once a day
// (tools/grandvalira/report.mjs) into grandvalira.json; without it the card is just the link.
export default function GrandvaliraCard({ id }) {
  const [report, setReport] = useState(null);

  useEffect(() => {
    let live = true;
    fetch(`${import.meta.env.BASE_URL}grandvalira.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => live && setReport(data))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const stat = (label, value, unit) =>
    value && (
      <div className="gv-stat">
        <b dir="ltr">{value.open}<span className="gv-total">/{value.total}</span></b>
        <span>{label}{unit ? ` ${unit}` : ''}</span>
      </div>
    );

  return (
    <a className="card grandvalira-card" id={id} href={SITE} target="_blank" rel="noreferrer">
      <div className="card-head">
        <h2>{G.title}</h2>
        <span className="btn btn-small">{G.site}</span>
      </div>
      {report?.km || report?.slopes ? (
        <>
          <div className="gv-stats">
            {stat(G.km, report.km)}
            {stat(G.slopes, report.slopes)}
          </div>
          {report.updated && <p className="muted small">{G.updated(report.updated)}</p>}
        </>
      ) : (
        <p className="muted small">{G.noData}</p>
      )}
    </a>
  );
}
