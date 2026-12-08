import { t } from '../i18n/he.js';

// What the crew sees on a tab the admin hasn't opened yet.
export default function LockedView({ onHome }) {
  return (
    <section className="card locked-view">
      <h2>{t.locked.title}</h2>
      <p className="muted">{t.locked.text}</p>
      <button className="btn btn-primary" onClick={onHome}>{t.locked.back}</button>
    </section>
  );
}
