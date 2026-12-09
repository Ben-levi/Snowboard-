import { useState } from 'react';
import { t } from '../i18n/he.js';
import { cleanTeam, MAX_TEAM_DETAILS, MAX_TEAM_NAME, sortTeams, TEAM_EMOJI, TEAM_KINDS, teamMembers, toggleMember } from '../lib/teams.js';
import { store } from '../lib/store/index.js';
import Avatar from './Avatar.jsx';
import Section, { saveError } from './AdminSection.jsx';

const T = t.teams;

function TeamEditor({ team, members, onSave, onCancel, onDelete, submitLabel = t.save }) {
  const [draft, setDraft] = useState(() => ({ name: '', kind: 'lesson', details: '', members: [], ...team }));
  const [busy, setBusy] = useState(false);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  return (
    <form
      className="team-editor"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!draft.name.trim()) return;
        setBusy(true);
        try {
          await onSave(cleanTeam(draft));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="fields-grid">
        <label className="field half">
          <span>{T.name}</span>
          <input autoFocus value={draft.name} maxLength={MAX_TEAM_NAME} placeholder={T.namePlaceholder} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="field half">
          <span>{T.kind}</span>
          <select value={draft.kind} onChange={(e) => set({ kind: e.target.value })}>
            {TEAM_KINDS.map((k) => (
              <option key={k} value={k}>{TEAM_EMOJI[k]} {T.kindOne[k]}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        <span>{T.details}</span>
        <textarea rows={2} value={draft.details} maxLength={MAX_TEAM_DETAILS} placeholder={T.detailsPlaceholder} onChange={(e) => set({ details: e.target.value })} />
      </label>
      <fieldset className="team-pick">
        <legend>{T.members}</legend>
        {members.map((m) => (
          <label key={m.id} className={`team-pick-row${draft.members.includes(m.id) ? ' on' : ''}`}>
            <input type="checkbox" checked={draft.members.includes(m.id)} onChange={() => set({ members: toggleMember(draft.members, m.id) })} />
            <Avatar member={m} size={22} />
            <span>{m.name}</span>
          </label>
        ))}
      </fieldset>
      <div className="form-actions">
        {onDelete && <button type="button" className="btn btn-danger" onClick={onDelete}>{t.delete}</button>}
        <button type="button" className="btn" onClick={onCancel}>{t.cancel}</button>
        <button className="btn btn-primary" disabled={!draft.name.trim() || busy}>{submitLabel}</button>
      </div>
    </form>
  );
}

// Ski-lesson groups, rooms, cars: the admin puts people in them, everyone sees theirs.
export default function TeamsSection({ tripCode, teams, members, onToast }) {
  const [editId, setEditId] = useState(null); // a team id, 'new', or null
  const sorted = sortTeams(teams);
  const run = (p) => p.then(() => setEditId(null)).catch((e) => saveError(e, onToast));

  return (
    <Section title={t.admin.teams}>
      <p className="muted small">{t.admin.teamsHint}</p>
      {!sorted.length && <p className="muted small">{T.empty}</p>}
      <ul className="admin-teams">
        {sorted.map((team) =>
          editId === team.id ? (
            <li key={team.id}>
              <TeamEditor
                team={team}
                members={members}
                onCancel={() => setEditId(null)}
                onSave={(data) => run(store.updateTeam(tripCode, team.id, data))}
                onDelete={() => window.confirm(T.confirmDelete(team.name)) && run(store.deleteTeam(tripCode, team.id))}
              />
            </li>
          ) : (
            <li key={team.id} className="person-row">
              <span className="team-emoji" aria-hidden>{TEAM_EMOJI[team.kind] ?? TEAM_EMOJI.other}</span>
              <div className="person-main">
                <b>{team.name}</b>
                <span className="muted small">{teamMembers(team, members).map((m) => m.name).join(', ') || T.nobody}</span>
              </div>
              <button className="btn btn-small" onClick={() => setEditId(team.id)}>✏️ {t.edit}</button>
            </li>
          ),
        )}
      </ul>
      {editId === 'new' ? (
        <TeamEditor
          members={members}
          submitLabel={T.create}
          onCancel={() => setEditId(null)}
          onSave={(data) => run(store.addTeam(tripCode, data))}
        />
      ) : (
        <button className="btn new-group-btn" onClick={() => setEditId('new')}>{T.add}</button>
      )}
    </Section>
  );
}
