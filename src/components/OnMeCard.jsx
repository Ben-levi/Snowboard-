import { t } from '../i18n/he.js';
import { updatedItem } from '../lib/groups.js';
import { checkKind, openFor } from '../lib/reminders.js';
import { TEAM_EMOJI, teamMembers, teamsOf } from '../lib/teams.js';
import { tripChecklist } from '../lib/todo.js';
import { store } from '../lib/store/index.js';
import Checklist from './Checklist.jsx';

const O = t.onMe;

// My groups (lesson, room, car) with who else is in each.
export function MyTeams({ teams, me, members }) {
  const mine = teamsOf(teams, me.id);
  if (!mine.length) return null;
  return (
    <div className="onme-block">
      <h3>{O.myTeams}</h3>
      <ul className="onme-teams">
        {mine.map((team) => {
          const others = teamMembers(team, members).filter((m) => m.id !== me.id);
          return (
            <li key={team.id}>
              <b>
                <span aria-hidden>{TEAM_EMOJI[team.kind] ?? TEAM_EMOJI.other} </span>
                {team.name}
              </b>
              <span className="muted small"> · {t.teams.kindOne[team.kind] ?? t.teams.kindOne.other}</span>
              {team.details && <p className="team-details">{team.details}</p>}
              {others.length > 0 && <p className="muted small">{O.with} {others.map((m) => m.name).join(', ')}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Top of the trip page: what I still have to buy and arrange, what I took on, and my groups.
export default function OnMeCard({ tripCode, trip, me, members, groups, teams, onJumpTo, id }) {
  const open = openFor(me, { trip, groups });
  const shared = me.todo?.shared ?? {};
  const all = tripChecklist(trip);
  const ticked = all.filter((x) => shared[x.id]).length;
  const rows = (kind) =>
    all.filter((x) => checkKind(x) === kind).map((x) => ({ id: x.id, text: x.text, done: Boolean(shared[x.id]), fixed: true }));
  const toggle = (itemId) => store.setTodo(tripCode, me.id, 'shared', { ...shared, [itemId]: !shared[itemId] });
  const buy = rows('buy');
  const arrange = rows('arrange');
  const hasTeams = teamsOf(teams, me.id).length > 0;

  return (
    <section className="card onme-card" id={id}>
      <div className="card-head">
        <h2>{O.title(me.name)}</h2>
        {all.length > 0 && <span className="muted small">{O.progress(ticked, all.length)}</span>}
      </div>
      {all.length > 0 && (
        <span className="progress list-progress" aria-hidden>
          <span style={{ width: `${(ticked / all.length) * 100}%` }} />
        </span>
      )}

      {!open.count && !hasTeams && <p className="muted">{O.allDone}</p>}

      <div className="onme-grid">
        {buy.length > 0 && (
          <div className="onme-block">
            <h3>{O.buy}</h3>
            <Checklist items={buy} onToggle={toggle} />
          </div>
        )}
        {arrange.length > 0 && (
          <div className="onme-block">
            <h3>{O.arrange}</h3>
            <Checklist items={arrange} onToggle={toggle} />
          </div>
        )}
        {open.tasks.length > 0 && (
          <div className="onme-block">
            <h3>{O.tasks}</h3>
            <Checklist
              items={open.tasks.map((x) => ({ id: `${x.groupId}:${x.id}`, text: x.label, tag: x.groupName, done: false }))}
              onToggle={(key) => {
                const task = open.tasks.find((x) => `${x.groupId}:${x.id}` === key);
                if (task) store.setGroupItem(tripCode, task.groupId, task.id, updatedItem(task, { done: true }));
              }}
            />
          </div>
        )}
        <MyTeams teams={teams} me={me} members={members} />
      </div>

      {open.missing.length > 0 && (
        <p className="onme-missing small">
          ✏️ {O.missing(open.missing.map((f) => t.fields[f]).join(', '))}{' '}
          <button className="btn btn-link" onClick={() => onJumpTo('people')}>{O.fill}</button>
        </p>
      )}
    </section>
  );
}
