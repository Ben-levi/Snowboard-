import { t } from '../i18n/he.js';
import { linkify, sortPages } from '../lib/infoPages.js';
import { sortTeams, TEAM_EMOJI, TEAM_KINDS, teamMembers } from '../lib/teams.js';
import Avatar from './Avatar.jsx';

// Plain text with paragraphs (blank lines), line breaks, and tappable links and phone numbers.
export function RichText({ text }) {
  const paragraphs = String(text ?? '').split(/\n\s*\n/).filter((p) => p.trim());
  return paragraphs.map((p, i) => (
    <p key={i} className="rich-p">
      {linkify(p).map((part, j) =>
        part.type === 'text' ? (
          part.value
        ) : (
          <a key={j} href={part.href} dir="ltr" className={part.type === 'tel' ? 'tel' : undefined} {...(part.type === 'link' ? { target: '_blank', rel: 'noreferrer' } : {})}>
            {part.value}
          </a>
        ),
      )}
    </p>
  ));
}

// Every group, by kind, with its people. Mine are highlighted.
export function TeamsCard({ teams, members, me, id }) {
  const sorted = sortTeams(teams);
  if (!sorted.length) return null;
  return (
    <section className="card teams-card" id={id}>
      <h2>{t.teams.title}</h2>
      {TEAM_KINDS.map((kind) => {
        const list = sorted.filter((x) => (TEAM_KINDS.includes(x.kind) ? x.kind : 'other') === kind);
        if (!list.length) return null;
        return (
          <div key={kind} className="team-kind">
            <h3>{TEAM_EMOJI[kind]} {t.teams.kinds[kind]}</h3>
            <ul className="team-list">
              {list.map((team) => {
                const people = teamMembers(team, members);
                const mine = team.members?.includes(me.id);
                return (
                  <li key={team.id} className={`team${mine ? ' mine' : ''}`}>
                    <b>{team.name}</b>
                    {team.details && <p className="team-details">{team.details}</p>}
                    <div className="team-people">
                      {people.length ? (
                        people.map((m) => (
                          <span key={m.id} className="person-chip">
                            <Avatar member={m} size={20} /> {m.name}
                            {m.id === me.id && <span className="you">{t.you}</span>}
                          </span>
                        ))
                      ) : (
                        <span className="muted small">{t.teams.nobody}</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

// The info tab: the crew's groups and the admin's info pages.
export default function InfoView({ pages, teams, members, me, isAdmin, onGoAdmin }) {
  const sorted = sortPages(pages);
  const jump = (pid) => document.getElementById(`page-${pid}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className="info-view">
      {sorted.length > 1 && (
        <nav className="card info-toc" aria-label={t.info.contents}>
          <h2>{t.info.title}</h2>
          <div className="chips">
            {sorted.map((p) => (
              <button key={p.id} className="chip" onClick={() => jump(p.id)}>
                {p.emoji} {p.title}
              </button>
            ))}
          </div>
        </nav>
      )}
      {me && <TeamsCard teams={teams} members={members} me={me} />}
      {sorted.map((p) => (
        <article key={p.id} className="card info-page" id={`page-${p.id}`}>
          <h2>
            {p.emoji && <span aria-hidden>{p.emoji} </span>}
            {p.title}
          </h2>
          <RichText text={p.body} />
        </article>
      ))}
      {!sorted.length && (
        <section className="card">
          <p className="muted">{t.info.empty}</p>
          {isAdmin && <button className="btn btn-link" onClick={onGoAdmin}>{t.info.addFirst}</button>}
        </section>
      )}
    </div>
  );
}
