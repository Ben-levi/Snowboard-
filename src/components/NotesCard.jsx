import { useState } from 'react';
import { t } from '../i18n/he.js';
import { sortMessages } from '../lib/tripInfo.js';
import { store } from '../lib/store/index.js';
import Avatar from './Avatar.jsx';
import { NOTE_NAME_KEY } from '../lib/liveTrip.js';

function savedName() {
  try {
    return localStorage.getItem(NOTE_NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

const N = t.trip.notes;
const when = (ms) => new Date(ms).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' });

// Shared notes: anyone can post; the admin's messages (no author) show here too.
export default function NotesCard({ tripCode, messages, me, members, isAdmin, onToast, id }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  // Without a person (the live site), a note is signed with a name typed once and kept in this browser.
  const [name, setName] = useState(savedName);
  const trimmed = text.trim();
  const signer = me ? me.id : name.trim().slice(0, 40);

  async function post(e) {
    e.preventDefault();
    if (!trimmed || !signer) return;
    setBusy(true);
    try {
      if (!me) {
        try {
          localStorage.setItem(NOTE_NAME_KEY, signer);
        } catch {
          /* storage blocked: the name just isn't remembered */
        }
      }
      await store.addMessage(tripCode, { text: trimmed, pinned: false, by: signer });
      setText('');
    } catch (err) {
      onToast(t.toast.failed(err.message));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card notes-card" id={id}>
      <h2>{N.title}</h2>
      <form className="note-form" onSubmit={post}>
        {!me && (
          <input className="note-name" maxLength={40} value={name} aria-label={N.yourName} placeholder={N.namePlaceholder} onChange={(e) => setName(e.target.value)} />
        )}
        <textarea rows={2} maxLength={500} value={text} placeholder={N.placeholder} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary btn-small" disabled={!trimmed || !signer || busy}>{N.post}</button>
      </form>
      {!messages.length && <p className="muted small">{N.empty}</p>}
      <ul className="note-list">
        {sortMessages(messages).map((m) => {
          const author = members.find((x) => x.id === m.by);
          const canEdit = isAdmin || (m.by && m.by === (me ? me.id : name.trim()));
          return (
            <li key={m.id} className={m.pinned ? 'pinned' : ''}>
              <p>{m.text}</p>
              <div className="note-meta">
                {author ? (
                  <span className="person-chip"><Avatar member={author} size={18} /> {author.name}</span>
                ) : m.by ? (
                  <span>{m.by}</span>
                ) : (
                  <span>{N.admin}</span>
                )}
                <span>· {when(m.createdAt)}</span>
                {m.pinned && <span className="pin-tag">{N.pinned}</span>}
                {canEdit && (
                  <span className="note-actions">
                    {isAdmin && (
                      <button className="btn-text" onClick={() => store.updateMessage(tripCode, m.id, { pinned: !m.pinned })}>
                        {m.pinned ? N.unpin : N.pin}
                      </button>
                    )}
                    <button className="btn-text danger" onClick={() => store.deleteMessage(tripCode, m.id)}>{t.delete}</button>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
