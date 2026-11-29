import { useState } from 'react';
import { t } from '../i18n/he.js';
import { WEBCAMS } from '../data/webcams.js';

const C = t.trip.webcams;

// feratel's live player for one camera at a time; the chips switch cameras.
export default function WebcamsCard({ id }) {
  const [camId, setCamId] = useState(WEBCAMS[0].id);
  const cam = WEBCAMS.find((c) => c.id === camId);

  return (
    <section className="card webcams-card" id={id}>
      <div className="card-head">
        <h2>{C.title}</h2>
        <a className="btn btn-small" href={cam.page} target="_blank" rel="noreferrer">{C.fullScreen}</a>
      </div>
      <div className="filter-row" role="group" aria-label={C.title}>
        {WEBCAMS.map((c) => (
          <button key={c.id} className={`filter${c.id === camId ? ' on' : ''}`} aria-pressed={c.id === camId} onClick={() => setCamId(c.id)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="webcam-frame">
        <iframe key={cam.id} src={cam.player} title={C.alt(cam.name)} loading="lazy" allow="fullscreen; autoplay" allowFullScreen />
      </div>
      <p className="muted small webcam-credit">{C.credit}</p>
    </section>
  );
}
