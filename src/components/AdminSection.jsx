import { t } from '../i18n/he.js';

// One collapsible block of the admin panel.
export default function Section({ title, children, open: initial = false }) {
  return (
    <details className="card admin-section" open={initial}>
      <summary>
        <h2>{title}</h2>
        <span className="chevron" aria-hidden>▾</span>
      </summary>
      <div className="admin-body">{children}</div>
    </details>
  );
}

// Firestore refuses writes the published rules don't know yet: say so plainly.
export const saveError = (e, onToast) =>
  onToast(e?.code === 'permission-denied' ? t.admin.rulesNeeded : t.toast.failed(e?.message ?? String(e)));

export const copyText = (text, onToast) =>
  navigator.clipboard
    ?.writeText(text)
    .then(() => onToast(t.admin.copied))
    .catch(() => onToast(t.toast.failed('clipboard')));
