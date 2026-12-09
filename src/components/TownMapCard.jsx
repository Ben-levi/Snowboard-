import { t } from '../i18n/he.js';
import { googleMapsSearch, osmEmbedUrl, osmPageUrl } from '../lib/maps.js';

const T = t.trip.town;

// The town of Pas de la Casa on OpenStreetMap (streets, shops, hotels), with links out for navigation.
export default function TownMapCard({ trip, id }) {
  const lodging = trip.info?.lodging?.trim();
  return (
    <section className="card town-card" id={id}>
      <div className="card-head">
        <h2>{T.title}</h2>
        <a className="btn btn-small" href={osmPageUrl()} target="_blank" rel="noreferrer">{T.fullScreen}</a>
      </div>
      <div className="town-frame">
        <iframe src={osmEmbedUrl()} title={T.aria} loading="lazy" />
      </div>
      <div className="row-actions town-links">
        {lodging && (
          <a className="btn btn-small" href={googleMapsSearch(`${lodging}, Pas de la Casa, Andorra`)} target="_blank" rel="noreferrer">
            {T.toLodging}
          </a>
        )}
        <a className="btn btn-small" href={googleMapsSearch('Pas de la Casa, Andorra')} target="_blank" rel="noreferrer">{T.google}</a>
      </div>
      <p className="muted small">{T.credit}</p>
    </section>
  );
}
