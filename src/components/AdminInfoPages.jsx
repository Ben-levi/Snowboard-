import { useState } from 'react';
import { t } from '../i18n/he.js';
import { cleanPage, MAX_PAGE_BODY, MAX_PAGE_TITLE, movePage, nextOrder, sortPages } from '../lib/infoPages.js';
import { store } from '../lib/store/index.js';
import Section, { saveError } from './AdminSection.jsx';

const A = t.admin;

function PageEditor({ page, onSave, onCancel, onDelete, submitLabel = t.save }) {
  const [draft, setDraft] = useState(() => ({ title: '', emoji: '', body: '', ...page }));
  const [busy, setBusy] = useState(false);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  return (
    <form
      className="page-editor"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!draft.title.trim()) return;
        setBusy(true);
        try {
          await onSave(cleanPage(draft));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="fields-grid">
        <label className="field third">
          <span>{A.pageEmoji}</span>
          <input value={draft.emoji} maxLength={8} placeholder="🎫" onChange={(e) => set({ emoji: e.target.value })} />
        </label>
        <label className="field page-title-field">
          <span>{A.pageTitle}</span>
          <input autoFocus value={draft.title} maxLength={MAX_PAGE_TITLE} onChange={(e) => set({ title: e.target.value })} />
        </label>
      </div>
      <label className="field">
        <span>{A.pageBody}</span>
        <textarea rows={8} value={draft.body} maxLength={MAX_PAGE_BODY} placeholder={A.pageBodyPlaceholder} onChange={(e) => set({ body: e.target.value })} />
      </label>
      <div className="form-actions">
        {onDelete && <button type="button" className="btn btn-danger" onClick={onDelete}>{t.delete}</button>}
        <button type="button" className="btn" onClick={onCancel}>{t.cancel}</button>
        <button className="btn btn-primary" disabled={!draft.title.trim() || busy}>{submitLabel}</button>
      </div>
    </form>
  );
}

// The pages in the "info" tab: getting there, ski pass, apartment rules...
export default function InfoPagesSection({ tripCode, pages, onToast }) {
  const [editId, setEditId] = useState(null); // a page id, 'new', or null
  const sorted = sortPages(pages);
  const run = (p) => p.then(() => setEditId(null)).catch((e) => saveError(e, onToast));

  async function move(id, dir) {
    try {
      for (const { id: pid, order } of movePage(sorted, id, dir)) await store.updatePage(tripCode, pid, { order });
    } catch (e) {
      saveError(e, onToast);
    }
  }

  return (
    <Section title={A.infoPages}>
      <p className="muted small">{A.infoPagesHint}</p>
      <ul className="admin-teams">
        {sorted.map((p, i) =>
          editId === p.id ? (
            <li key={p.id}>
              <PageEditor
                page={p}
                onCancel={() => setEditId(null)}
                onSave={(data) => run(store.updatePage(tripCode, p.id, data))}
                onDelete={() => window.confirm(A.confirmDeletePage(p.title)) && run(store.deletePage(tripCode, p.id))}
              />
            </li>
          ) : (
            <li key={p.id} className="person-row">
              <span className="team-emoji" aria-hidden>{p.emoji || '📄'}</span>
              <div className="person-main">
                <b>{p.title}</b>
                <span className="muted small page-preview">{p.body}</span>
              </div>
              <button className="btn btn-small" disabled={i === 0} onClick={() => move(p.id, -1)} aria-label={A.moveUp}>↑</button>
              <button className="btn btn-small" disabled={i === sorted.length - 1} onClick={() => move(p.id, 1)} aria-label={A.moveDown}>↓</button>
              <button className="btn btn-small" onClick={() => setEditId(p.id)}>✏️ {t.edit}</button>
            </li>
          ),
        )}
      </ul>
      {editId === 'new' ? (
        <PageEditor
          submitLabel={A.addPage.replace('+ ', '')}
          onCancel={() => setEditId(null)}
          onSave={(data) => run(store.addPage(tripCode, { ...data, order: nextOrder(sorted) }))}
        />
      ) : (
        <button className="btn new-group-btn" onClick={() => setEditId('new')}>{A.addPage}</button>
      )}
    </Section>
  );
}
