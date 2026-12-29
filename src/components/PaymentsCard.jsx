import { t } from '../i18n/he.js';
import { SPLITWISE } from '../data/splitwise.js';

const P = t.trip.payments;

// Who paid what: the crew keeps shared costs in Splitwise; this card links to the app stores.
export default function PaymentsCard({ id }) {
  return (
    <section className="card payments-card" id={id}>
      <div className="card-head">
        <h2>{P.title}</h2>
      </div>
      <p className="small">{P.text}</p>
      <div className="pay-links">
        <a className="btn btn-small" href={SPLITWISE.appStore} target="_blank" rel="noreferrer">{P.iphone} ↗</a>
        <a className="btn btn-small" href={SPLITWISE.googlePlay} target="_blank" rel="noreferrer">{P.android} ↗</a>
        <a className="btn btn-small btn-quiet" href={SPLITWISE.web} target="_blank" rel="noreferrer">{P.web} ↗</a>
      </div>
    </section>
  );
}
