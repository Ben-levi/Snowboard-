import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { t } from './i18n/he.js';
import { GEAR_BY_ID } from './data/gearCatalog.js';
import { useTrip } from './hooks/useTrip.js';
import { DEMO_TRIP, store } from './lib/store/index.js';
import { checkPassword, hashPassword, MIN_PASSWORD, adminKeyOf } from './lib/admin.js';
import { canOpenPage, isPageOpen } from './lib/pages.js';
import { PERSONAL_TABS } from './lib/liveTrip.js';
import { celebrate } from './lib/celebrate.js';
import { isFullyGeared } from './lib/stats.js';
import AdminPanel from './components/AdminPanel.jsx';
import Avatar from './components/Avatar.jsx';
import CrewView from './components/CrewView.jsx';
import GearView from './components/GearView.jsx';
import HomeView from './components/HomeView.jsx';
import InfoView from './components/InfoView.jsx';
import LockedView from './components/LockedView.jsx';
import MyListsView from './components/MyListsView.jsx';
import { CreateTrip, PickMember, TripCodeForm } from './components/JoinScreen.jsx';
import RequestsInbox from './components/RequestsInbox.jsx';
import ShoppingList from './components/ShoppingList.jsx';
import Snowfall from './components/Snowfall.jsx';
import Hero from './components/Hero.jsx';
import SnowflakeMark from './components/SnowflakeMark.jsx';
import { useWeather } from './hooks/useWeather.js';
import { snowIntensity, windFactor } from './lib/weather.js';

// The first tab is the trip itself, then the admin's info pages. Gear, the leaderboard, the game and
// requests are background pages, locked for the crew until the admin opens them (src/lib/pages.js).
const TABS = [
  { id: 'home' },
  { id: 'info' },
  { id: 'mine' },
  { id: 'crew' },
  { id: 'game', href: './ride.html' },
  { id: 'requests', whenUsed: true },
  { id: 'admin', adminOnly: true },
];

function Dialog({ children, onClose }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog ref={ref} className="dialog" onClose={onClose}>
      {children(() => ref.current?.close())}
    </dialog>
  );
}

function RequestDialog({ draft, members, onSend, onClose }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const owner = members.find((m) => m.id === draft.ownerId);
  const gear = GEAR_BY_ID[draft.itemId];
  return (
    <Dialog onClose={onClose}>
      {(close) => (
        <form
          method="dialog"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            await onSend(message.trim());
            close();
          }}
        >
          <h3>{t.requestDialog.title(owner?.name ?? t.someone)}</h3>
          <p className="big-item">{gear?.emoji} {gear?.label}</p>
          <label className="field">
            <span>{t.requestDialog.message}</span>
            <input autoFocus maxLength={200} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.requestDialog.placeholder} />
          </label>
          <div className="dialog-actions">
            <button type="button" className="btn" onClick={close}>{t.cancel}</button>
            <button className="btn btn-primary" disabled={busy}>{t.requestDialog.send}</button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

// Unlock admin mode with the trip password (or set one, for trips created before passwords existed).
function AdminDialog({ tripCode, trip, onUnlock, onClose }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const hasPassword = Boolean(trip.adminHash);
  const ok = hasPassword ? pw.length > 0 : pw.length >= MIN_PASSWORD && pw === pw2;

  return (
    <Dialog onClose={onClose}>
      {(close) => (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!ok) return;
            setBusy(true);
            if (hasPassword) {
              if (await checkPassword(tripCode, pw, trip.adminHash)) {
                await store.registerAdmin(tripCode, adminKeyOf(tripCode, pw)).catch(() => {});
                onUnlock(trip.adminHash);
                close();
              } else {
                setWrong(true);
                setBusy(false);
              }
            } else {
              const adminHash = await hashPassword(tripCode, pw);
              await store.updateTrip(tripCode, { adminHash });
              await store.registerAdmin(tripCode, adminKeyOf(tripCode, pw)).catch(() => {});
              onUnlock(adminHash);
              close();
            }
          }}
        >
          <h3>{t.adminLogin.title}</h3>
          {!hasPassword && <p className="muted small">{t.adminLogin.noPassword}</p>}
          <label className="field">
            <span>{t.adminLogin.password}</span>
            <input
              type="password"
              autoFocus
              autoComplete={hasPassword ? 'current-password' : 'new-password'}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                setWrong(false);
              }}
            />
          </label>
          {!hasPassword && (
            <label className="field">
              <span>{t.create.password2}</span>
              <input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
            </label>
          )}
          {wrong && <p className="error">{t.adminLogin.wrong}</p>}
          {trip.demo && <p className="hint">{t.demoPassword}</p>}
          <div className="dialog-actions">
            <button type="button" className="btn" onClick={close}>{t.cancel}</button>
            <button className="btn btn-primary" disabled={!ok || busy}>
              {hasPassword ? t.adminLogin.submit : t.adminLogin.setSubmit}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

// The live site has no person menu: just the admin's way in and out.
function AdminButton({ isAdmin, onAdmin, onAdminLogout }) {
  return (
    <button className="me-btn admin-btn" onClick={isAdmin ? onAdminLogout : onAdmin}>
      {isAdmin ? t.menu.adminLogout : t.menu.adminLogin}
    </button>
  );
}

function MeMenu({ tripCode, me, isAdmin, onAdmin, onAdminLogout, onSwitch, onLeave, onToast }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const inviteLink = `${window.location.origin}${window.location.pathname}?trip=${tripCode}`;
  // On a phone the menu covers the banner, so a tap anywhere outside it, or Escape, closes it.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div className="me-menu" ref={box}>
      <button className="me-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Avatar member={me} size={30} />
        <span className="me-name">{me.name}</span>
        {isAdmin && <span className="admin-badge" aria-hidden>🔐</span>}
      </button>
      {open && (
        <div className="menu" onClick={() => setOpen(false)}>
          <button onClick={() => store.updateMember(tripCode, me.id, { rider: me.rider === 'ski' ? 'snowboard' : 'ski' })}>
            {me.rider === 'ski' ? t.menu.toSnowboard : t.menu.toSki}
          </button>
          <button
            onClick={() =>
              navigator.clipboard
                ?.writeText(inviteLink)
                .then(() => onToast(t.toast.inviteCopied))
                .catch(() => onToast(inviteLink))
            }
          >
            {t.menu.invite}
          </button>
          {isAdmin ? (
            <button onClick={onAdminLogout}>{t.menu.adminLogout}</button>
          ) : (
            <button onClick={onAdmin}>{t.menu.adminLogin}</button>
          )}
          <button onClick={onSwitch}>{t.menu.switchPerson}</button>
          <button onClick={onLeave}>{t.menu.leave(tripCode)}</button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const {
    tripCode, trip, members, requests, groups, messages, banner, teams, pages, me, isAdmin, error,
    joinTrip, leaveTrip, chooseMe, setAdmin,
  } = useTrip();
  const [tab, setTab] = useState('home');
  const [show3d, setShow3d] = useState(false);
  // Opening the 3D view adds it under a long list, so scroll to it; on a phone it is otherwise off screen.
  const gear3d = useRef(null);
  const [focus3d, setFocus3d] = useState(0);
  const open3d = () => { setShow3d(true); setFocus3d((n) => n + 1); };
  useEffect(() => {
    if (!focus3d) return undefined;
    const id = requestAnimationFrame(() => gear3d.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return () => cancelAnimationFrame(id);
  }, [focus3d]);
  const [draft, setDraft] = useState(null);
  const [adminDialog, setAdminDialog] = useState(false);
  const [toast, setToast] = useState(null);
  const weather = useWeather();

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  // Confetti when *you* go from missing gear to Fully Geared (not on first load or when switching person).
  const geared = me ? isFullyGeared(me) : false;
  const lastGeared = useRef({ id: null, geared: false });
  useEffect(() => {
    const prev = lastGeared.current;
    if (me && prev.id === me.id && !prev.geared && geared) {
      celebrate('big');
      setToast(t.toast.geared);
    }
    lastGeared.current = { id: me?.id ?? null, geared };
  }, [me, geared]);

  const demo = store.mode === 'demo';
  const pendingIn = me ? requests.filter((r) => r.toId === me.id && r.status === 'pending').length : 0;

  async function sendRequest(message) {
    try {
      await store.createRequest(tripCode, { itemId: draft.itemId, fromId: me.id, toId: draft.ownerId, message });
      setToast(t.toast.requestSent);
    } catch (e) {
      setToast(t.toast.requestFailed(e.message));
    }
  }

  function logoutAdmin() {
    setAdmin(null);
    setTab('home');
    setToast(t.toast.adminOff);
  }

  let body;
  if (!tripCode) {
    body = <TripCodeForm onJoin={joinTrip} />;
  } else if (error) {
    body = (
      <div className="card join-card">
        <h2>{t.loadError}</h2>
        <p className="muted">{error}</p>
        <button className="btn" onClick={leaveTrip}>{t.back}</button>
      </div>
    );
  } else if (trip === undefined || !members) {
    body = <div className="loading">{t.loading}</div>;
  } else if (trip === null && demo) {
    body = <CreateTrip tripCode={tripCode} onBack={leaveTrip} onCreated={setAdmin} />;
  } else if (trip === null) {
    // The live site holds one trip only: new trips can't be created (firestore.rules), so a code with no
    // trip behind it is simply wrong.
    body = (
      <div className="card join-card">
        <h2>{t.join.notFoundTitle}</h2>
        <p className="muted">{t.join.notFound}</p>
        <button className="btn" onClick={leaveTrip}>{t.back}</button>
      </div>
    );
  } else if (!me && demo) {
    body = <PickMember tripCode={tripCode} members={members} onPick={chooseMe} onLeave={leaveTrip} />;
  } else {
    const onRequest = (itemId, ownerId) => setDraft({ itemId, ownerId });
    // Borrowing is optional: its tab only appears once someone has asked or been asked.
    const usesRequests = Boolean(me) && requests.some((r) => r.fromId === me.id || r.toId === me.id);
    const tabs = TABS.filter(
      (x) => (!x.adminOnly || isAdmin) && (!x.whenUsed || usesRequests || tab === x.id) && (me || !PERSONAL_TABS.includes(x.id)),
    );
    // Locked for the crew: the tab stays, with a lock, and opens a "not yet" card. The admin gets in.
    const locked = (id) => !canOpenPage(trip, id, isAdmin);
    const lockedForCrew = (id) => !isPageOpen(trip, id);
    body = (
      <>
        <Hero trip={trip} slides={banner} />
        <nav className="tabs" aria-label={t.brand}>
          {tabs.map((x) =>
            x.href && !locked(x.id) ? (
              <a key={x.id} href={x.href} data-tab={x.id} className={lockedForCrew(x.id) ? 'locked' : undefined}>
                <span className="tab-content">
                  {lockedForCrew(x.id) && <span className="tab-lock" aria-hidden>🔒</span>}
                  <span className="tab-label">{t.tabs[x.id]}</span>
                </span>
              </a>
            ) : (
              <button
                key={x.id}
                className={`${tab === x.id ? 'on' : ''}${lockedForCrew(x.id) ? ' locked' : ''}`}
                data-tab={x.id}
                aria-label={lockedForCrew(x.id) ? t.locked.tab(t.tabs[x.id]) : undefined}
                onClick={() => setTab(x.id)}
              >
                {tab === x.id && (
                  <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }} />
                )}
                <span className="tab-content">
                  {lockedForCrew(x.id) && <span className="tab-lock" aria-hidden>🔒</span>}
                  <span className="tab-label">{t.tabs[x.id]}</span>
                </span>
                {x.id === 'requests' && pendingIn > 0 && <span className="dot">{pendingIn}</span>}
              </button>
            ),
          )}
        </nav>
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={tab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {locked(tab) && <LockedView onHome={() => setTab('home')} />}
            {isAdmin && lockedForCrew(tab) && <p className="admin-note">🔒 {t.locked.adminNote}</p>}
            {tab === 'home' && (
              <HomeView
                tripCode={tripCode}
                trip={trip}
                me={me}
                members={members}
                groups={groups}
                teams={teams}
                messages={messages}
                weather={weather}
                isAdmin={isAdmin}
                onGoAdmin={() => setTab('admin')}
                onToast={setToast}
              />
            )}
            {tab === 'info' && (
              <InfoView pages={pages} teams={teams} members={members} me={me} isAdmin={isAdmin} onGoAdmin={() => setTab('admin')} />
            )}
            {tab === 'mine' && me && !locked('mine') && (
              <div className="mine-tab">
                <MyListsView tripCode={tripCode} trip={trip} me={me} onShow3d={open3d} />
                {show3d ? (
                  <div ref={gear3d} className="gear-3d-anchor">
                    <GearView tripCode={tripCode} member={me} me={me} members={members} requests={requests} editable>
                      <ShoppingList me={me} members={members} requests={requests} onRequest={onRequest} />
                    </GearView>
                  </div>
                ) : (
                  <button className="btn show-3d" onClick={open3d}>{t.list.all3d}</button>
                )}
              </div>
            )}
            {tab === 'crew' && me && !locked('crew') && (
              <CrewView tripCode={tripCode} members={members} me={me} requests={requests} onRequest={onRequest} />
            )}
            {tab === 'requests' && me && !locked('requests') && <RequestsInbox tripCode={tripCode} me={me} members={members} requests={requests} />}
            {tab === 'admin' && isAdmin && (
              <AdminPanel
                tripCode={tripCode}
                trip={trip}
                members={members}
                groups={groups}
                messages={messages}
                banner={banner}
                teams={teams}
                pages={pages}
                me={me}
                setAdmin={setAdmin}
                onLogout={logoutAdmin}
                onToast={setToast}
              />
            )}
          </motion.main>
        </AnimatePresence>
        {draft && <RequestDialog draft={draft} members={members} onSend={sendRequest} onClose={() => setDraft(null)} />}
        {adminDialog && (
          <AdminDialog
            tripCode={tripCode}
            trip={trip}
            onClose={() => setAdminDialog(false)}
            onUnlock={(hash) => {
              setAdmin(hash);
              setTab('admin');
              setToast(t.toast.adminOn);
            }}
          />
        )}
      </>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Snowfall intensity={snowIntensity(weather.data?.now)} wind={windFactor(weather.data?.now)} />
        {demo && (
          <div className="demo-banner">
            {t.demoBanner}
            {tripCode === DEMO_TRIP && <> {t.demoPassword}</>}
          </div>
        )}
        <header className="topbar">
          <div className="brand">
            <SnowflakeMark size={26} />
            {t.brand}
            {tripCode && me && <span className="trip-chip">{tripCode}</span>}
          </div>
          {!me && trip && !demo && (
            <AdminButton isAdmin={isAdmin} onAdmin={() => setAdminDialog(true)} onAdminLogout={logoutAdmin} />
          )}
          {me && trip && (
            <MeMenu
              tripCode={tripCode}
              me={me}
              isAdmin={isAdmin}
              onAdmin={() => setAdminDialog(true)}
              onAdminLogout={logoutAdmin}
              onSwitch={() => {
                chooseMe(null);
                setTab('home');
              }}
              onLeave={() => {
                leaveTrip();
                setTab('home');
              }}
              onToast={setToast}
            />
          )}
        </header>
        <div className="container">{body}</div>
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
