import { useState } from 'react';
import { t } from '../i18n/he.js';
import { MEMBER_FIELDS, TRIP_FIELDS } from '../data/infoFields.js';
import { adminKeyOf, hashPassword, MIN_PASSWORD } from '../lib/admin.js';
import { newId } from '../lib/groups.js';
import { sortMessages } from '../lib/tripInfo.js';
import { MAX_TEXT, MAX_TITLE, moveSlide, nextOrder, sortSlides } from '../lib/banner.js';
import { DEFAULT_COUNTDOWN } from '../lib/countdown.js';
import { preparePhoto } from '../lib/media.js';
import { store } from '../lib/store/index.js';
import { LOCKABLE_PAGES, isPageOpen, withPage } from '../lib/pages.js';
import { CHECK_KINDS, checkKind, checklistCounts } from '../lib/reminders.js';
import Avatar from './Avatar.jsx';
import FieldsForm from './FieldsForm.jsx';
import Section, { saveError } from './AdminSection.jsx';
import RemindersSection from './AdminReminders.jsx';
import TeamsSection from './AdminTeams.jsx';
import InfoPagesSection from './AdminInfoPages.jsx';
import { PERSONAL_TABS } from '../lib/liveTrip.js';

function TripSection({ tripCode, trip, onToast }) {
  const fields = [{ id: 'name', type: 'text', label: t.admin.tripName }, ...TRIP_FIELDS];
  return (
    <Section title={t.admin.trip}>
      <FieldsForm
        key={trip.updatedAt}
        fields={fields}
        values={{ ...trip.info, name: trip.name, countdownAt: trip.info?.countdownAt || DEFAULT_COUNTDOWN }}
        onSave={async ({ name, ...info }) => {
          await store.updateTripInfo(tripCode, info);
          if (name && name !== trip.name) await store.updateTrip(tripCode, { name });
          onToast(t.toast.saved);
        }}
      />
    </Section>
  );
}

// Trip-wide items for everyone: to buy or to arrange. They show on everyone's trip page, each person
// ticks their own, and the reminders list who hasn't yet.
function ChecklistSection({ tripCode, trip, members, onToast }) {
  const [text, setText] = useState('');
  const [kind, setKind] = useState('buy');
  const list = trip.checklist ?? [];
  const counts = checklistCounts(trip, members);
  const save = (next) => store.updateTrip(tripCode, { checklist: next }).catch((e) => saveError(e, onToast));
  return (
    <Section title={t.admin.checklist} open>
      <p className="muted small">{t.admin.checklistHint}</p>
      <form
        className="check-add"
        onSubmit={(e) => {
          e.preventDefault();
          const clean = text.trim().slice(0, 60);
          if (!clean || list.length >= 30) return;
          save([...list, { id: newId(), text: clean, kind }]);
          setText('');
        }}
      >
        <select value={kind} aria-label={t.admin.checkKind} onChange={(e) => setKind(e.target.value)}>
          {CHECK_KINDS.map((k) => (
            <option key={k} value={k}>{t.admin.checkKinds[k]}</option>
          ))}
        </select>
        <input value={text} maxLength={60} placeholder={t.admin.checklistPlaceholder} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary btn-small" disabled={!text.trim()}>{t.list.add}</button>
      </form>
      <ul className="check-list">
        {list.map((x) => (
          <li key={x.id} className="check-row">
            <label>
              <span>{t.admin.checkKinds[checkKind(x)].split(' ')[0]} {x.text}</span>
              <small className="muted">{t.admin.checkedBy(counts[x.id] ?? 0, members.length)}</small>
            </label>
            <button type="button" className="icon-btn" aria-label={t.list.remove} onClick={() => save(list.filter((y) => y.id !== x.id))}>✕</button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

// Which background tabs the crew can open.
function PagesSection({ tripCode, trip, live, onToast }) {
  return (
    <Section title={t.admin.pages}>
      <p className="muted small">{t.admin.pagesHint}</p>
      <div className="page-locks">
        {LOCKABLE_PAGES.filter((id) => !live || !PERSONAL_TABS.includes(id)).map((id) => (
          <label key={id} className="toggle">
            <input
              type="checkbox"
              checked={isPageOpen(trip, id)}
              onChange={(e) =>
                store.updateTripInfo(tripCode, { openPages: withPage(trip, id, e.target.checked) }).catch((err) => saveError(err, onToast))
              }
            />
            <span>{isPageOpen(trip, id) ? '🔓' : '🔒'} {t.tabs[id]}</span>
          </label>
        ))}
      </div>
    </Section>
  );
}

function MessagesSection({ tripCode, messages }) {
  const [text, setText] = useState('');
  const [pinned, setPinned] = useState(false);
  const trimmed = text.trim();
  return (
    <Section title={t.admin.messages}>
      <form
        className="message-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!trimmed) return;
          await store.addMessage(tripCode, { text: trimmed, pinned });
          setText('');
          setPinned(false);
        }}
      >
        <textarea rows={3} maxLength={500} value={text} placeholder={t.admin.messagePlaceholder} onChange={(e) => setText(e.target.value)} />
        <div className="form-actions">
          <label className="toggle">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
            <span>📌 {t.admin.pin}</span>
          </label>
          <button className="btn btn-primary" disabled={!trimmed}>{t.admin.post}</button>
        </div>
      </form>
      {!messages.length && <p className="muted small">{t.admin.noMessages}</p>}
      <ul className="message-list admin">
        {sortMessages(messages).map((m) => (
          <li key={m.id} className={m.pinned ? 'pinned' : ''}>
            <p>{m.text}</p>
            <div className="row-actions">
              <button className="btn btn-small" onClick={() => store.updateMessage(tripCode, m.id, { pinned: !m.pinned })}>
                📌 {m.pinned ? t.admin.unpin : t.admin.pin}
              </button>
              <button className="btn btn-small btn-danger" onClick={() => store.deleteMessage(tripCode, m.id)}>{t.delete}</button>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function PeopleSection({ tripCode, members, me, onToast }) {
  const [editId, setEditId] = useState(null);
  return (
    <Section title={t.admin.people}>
      <ul className="admin-people">
        {members.map((m) => (
          <li key={m.id} data-member={m.name}>
            <div className="person-row">
              <Avatar member={m} size={30} />
              <div className="person-main">
                <b>{m.name}</b>
                <span className="muted small">
                  {[m.info?.phone, m.info?.instructor].filter(Boolean).join(' · ')}
                </span>
              </div>
              <button className="btn btn-small" onClick={() => setEditId(editId === m.id ? null : m.id)}>✏️ {t.edit}</button>
            </div>
            {editId === m.id && (
              <div className="person-edit">
                <FieldsForm
                  fields={MEMBER_FIELDS}
                  values={m.info}
                  onCancel={() => setEditId(null)}
                  onSave={async (info) => {
                    await store.setMemberInfo(tripCode, m.id, info);
                    setEditId(null);
                    onToast(t.toast.saved);
                  }}
                />
                {m.id !== me.id && (
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => window.confirm(t.admin.confirmRemove(m.name)) && store.deleteMember(tripCode, m.id)}
                  >
                    {t.admin.removeMember}
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

// Picks a photo and prepares it (src/lib/media.js): uploaded to R2 when that's set up, otherwise shrunk
// into a data URL. Reports the image (or an error toast).
function PhotoPicker({ tripCode, label, onPick, onToast }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className={`btn btn-small photo-pick${busy ? ' busy' : ''}`}>
      {busy ? t.admin.shrinking : label}
      <input
        type="file"
        accept="image/*"
        hidden
        disabled={busy}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          setBusy(true);
          try {
            onPick(await preparePhoto(file, tripCode, store));
          } catch {
            onToast(t.admin.imageFailed);
          } finally {
            setBusy(false);
          }
        }}
      />
    </label>
  );
}

function SlideRow({ tripCode, slide, first, last, onMove, onToast }) {
  const [title, setTitle] = useState(slide.title ?? '');
  const [text, setText] = useState(slide.text ?? '');
  const changed = title.trim() !== (slide.title ?? '') || text.trim() !== (slide.text ?? '');
  const update = (patch) => store.updateSlide(tripCode, slide.id, patch).catch((e) => saveError(e, onToast));

  return (
    <li className="slide-row">
      <div className="slide-thumb">{slide.image ? <img src={slide.image} alt="" /> : <span aria-hidden>🏔️</span>}</div>
      <div className="slide-fields">
        <input value={title} maxLength={MAX_TITLE} placeholder={t.admin.slideTitle} aria-label={t.admin.slideTitle} onChange={(e) => setTitle(e.target.value)} />
        <input value={text} maxLength={MAX_TEXT} placeholder={t.admin.slideText} aria-label={t.admin.slideText} onChange={(e) => setText(e.target.value)} />
        <div className="row-actions">
          {changed && (
            <button className="btn btn-small btn-primary" onClick={() => update({ title: title.trim(), text: text.trim() })}>{t.save}</button>
          )}
          <PhotoPicker tripCode={tripCode} label={slide.image ? t.admin.changePhoto : t.admin.choosePhoto} onPick={(image) => update({ image })} onToast={onToast} />
          {slide.image && <button className="btn btn-small" onClick={() => update({ image: '' })}>{t.admin.removePhoto}</button>}
          <button className="btn btn-small" disabled={first} onClick={() => onMove(-1)} aria-label={t.admin.moveUp}>↑</button>
          <button className="btn btn-small" disabled={last} onClick={() => onMove(1)} aria-label={t.admin.moveDown}>↓</button>
          <button
            className="btn btn-small btn-danger"
            onClick={() => window.confirm(t.admin.confirmDeleteSlide) && store.deleteSlide(tripCode, slide.id).catch((e) => saveError(e, onToast))}
          >
            {t.delete}
          </button>
        </div>
      </div>
    </li>
  );
}

function BannerSection({ tripCode, trip, banner, onToast }) {
  const slides = sortSlides(banner);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = title.trim() || text.trim();

  async function move(id, dir) {
    try {
      for (const { id: sid, order } of moveSlide(slides, id, dir)) await store.updateSlide(tripCode, sid, { order });
    } catch (e) {
      saveError(e, onToast);
    }
  }

  return (
    <Section title={t.admin.banner}>
      <p className="muted small">{t.admin.bannerHint}</p>
      <label className="toggle banner-photos-toggle">
        <input
          type="checkbox"
          checked={trip.info?.bannerPhotos !== 'off'}
          onChange={(e) => store.updateTripInfo(tripCode, { bannerPhotos: e.target.checked ? 'on' : 'off' }).catch((err) => saveError(err, onToast))}
        />
        <span>{t.admin.bannerPhotos}</span>
      </label>
      {!slides.length && <p className="muted small">{t.admin.noSlides}</p>}
      <ul className="slide-list">
        {slides.map((s, i) => (
          <SlideRow
            key={s.id}
            tripCode={tripCode}
            slide={s}
            first={i === 0}
            last={i === slides.length - 1}
            onMove={(dir) => move(s.id, dir)}
            onToast={onToast}
          />
        ))}
      </ul>
      <form
        className="slide-new"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!ok) return;
          setBusy(true);
          try {
            await store.addSlide(tripCode, { title: title.trim(), text: text.trim(), image, order: nextOrder(slides) });
            setTitle('');
            setText('');
            setImage('');
            onToast(t.toast.saved);
          } catch (err) {
            saveError(err, onToast);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="slide-thumb">{image ? <img src={image} alt="" /> : <span aria-hidden>🏔️</span>}</div>
        <div className="slide-fields">
          <input value={title} maxLength={MAX_TITLE} placeholder={t.admin.slideTitle} aria-label={t.admin.slideTitle} onChange={(e) => setTitle(e.target.value)} />
          <input value={text} maxLength={MAX_TEXT} placeholder={t.admin.slideText} aria-label={t.admin.slideText} onChange={(e) => setText(e.target.value)} />
          <div className="row-actions">
            <PhotoPicker tripCode={tripCode} label={image ? t.admin.changePhoto : t.admin.choosePhoto} onPick={setImage} onToast={onToast} />
            <button className="btn btn-small btn-primary" disabled={!ok || busy}>+ {t.admin.addSlide}</button>
          </div>
        </div>
      </form>
    </Section>
  );
}

function PasswordSection({ tripCode, onChanged, onToast }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const short = pw.length > 0 && pw.length < MIN_PASSWORD;
  const mismatch = pw2.length > 0 && pw !== pw2;
  return (
    <Section title={t.admin.password}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (pw.length < MIN_PASSWORD || pw !== pw2) return;
          const adminHash = await hashPassword(tripCode, pw);
          // The rules check the change against the old password, then this browser registers the new one.
          await store.updateTrip(tripCode, { adminHash });
          await store.registerAdmin(tripCode, adminKeyOf(tripCode, pw)).catch(() => {});
          onChanged(adminHash);
          setPw('');
          setPw2('');
          onToast(t.admin.passwordChanged);
        }}
      >
        <div className="fields-grid">
          <label className="field half">
            <span>{t.admin.newPassword}</span>
            <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          </label>
          <label className="field half">
            <span>{t.create.password2}</span>
            <input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          </label>
        </div>
        {short && <p className="error">{t.create.passwordShort}</p>}
        {mismatch && <p className="error">{t.create.mismatch}</p>}
        <div className="form-actions">
          <button className="btn btn-primary" disabled={pw.length < MIN_PASSWORD || pw !== pw2}>{t.admin.changePassword}</button>
        </div>
      </form>
    </Section>
  );
}

export default function AdminPanel({ tripCode, trip, members, groups, messages, banner, teams, pages, me, setAdmin, onLogout, onToast }) {
  // The live site has no per-person pages, so the sections about people stay out.
  const live = store.mode !== 'demo';
  return (
    <div className="admin">
      <div className="admin-top">
        <h1>{t.admin.title}</h1>
        <button className="btn btn-small" onClick={onLogout}>{t.admin.logout}</button>
      </div>
      {!live && <RemindersSection tripCode={tripCode} trip={trip} members={members} groups={groups} teams={teams} onToast={onToast} />}
      {!live && <ChecklistSection tripCode={tripCode} trip={trip} members={members} onToast={onToast} />}
      {!live && <TeamsSection tripCode={tripCode} teams={teams} members={members} onToast={onToast} />}
      <InfoPagesSection tripCode={tripCode} pages={pages} onToast={onToast} />
      <TripSection tripCode={tripCode} trip={trip} onToast={onToast} />
      <BannerSection tripCode={tripCode} trip={trip} banner={banner} onToast={onToast} />
      <MessagesSection tripCode={tripCode} messages={messages} />
      <PagesSection tripCode={tripCode} trip={trip} live={live} onToast={onToast} />
      {!live && <PeopleSection tripCode={tripCode} members={members} me={me} onToast={onToast} />}
      <PasswordSection tripCode={tripCode} onChanged={setAdmin} onToast={onToast} />
    </div>
  );
}
