import { t } from '../i18n/he.js';
import { crewSummary, inviteLink, openFor, reminderText, waLink, waPhone } from '../lib/reminders.js';
import Avatar from './Avatar.jsx';
import Section, { copyText } from './AdminSection.jsx';

const A = t.admin;

// Who still has what open, with a ready WhatsApp message per person and one for the crew's group.
export default function RemindersSection({ tripCode, trip, members, groups, teams, onToast }) {
  const ctx = { trip, groups };
  const link = inviteLink(tripCode);
  const rows = members
    .map((m) => ({ member: m, open: openFor(m, ctx) }))
    .sort((a, b) => b.open.count - a.open.count);
  const crewText = crewSummary(members, ctx, { tripName: trip.name, link });

  return (
    <Section title={A.reminders} open>
      <p className="muted small">{A.remindersHint}</p>
      <ul className="remind-list">
        {rows.map(({ member, open }) => {
          const text = reminderText(member, open, { tripName: trip.name, link, teams });
          const what = [
            ...open.buy.map((x) => x.text),
            ...open.arrange.map((x) => x.text),
            ...open.tasks.map((x) => x.label),
            ...open.missing.map((f) => t.fields[f]),
          ];
          const phone = waPhone(member.info?.phone);
          return (
            <li key={member.id} className={open.count ? '' : 'done'}>
              <Avatar member={member} size={30} />
              <div className="remind-main">
                <b>{member.name}</b>
                <span className={`small ${open.count ? 'remind-open' : 'muted'}`}>
                  {open.count ? A.openCount(open.count) : A.allClosed}
                </span>
                {what.length > 0 && <span className="muted small remind-what">{what.join(' · ')}</span>}
              </div>
              <div className="remind-actions">
                <a
                  className="btn btn-small btn-wa"
                  href={waLink(member.info?.phone, text)}
                  target="_blank"
                  rel="noreferrer"
                  title={phone ? undefined : A.noPhone}
                >
                  {A.whatsapp}
                </a>
                <button className="btn btn-small" onClick={() => copyText(text, onToast)}>{A.copy}</button>
              </div>
            </li>
          );
        })}
      </ul>
      <h3>{A.crewMessage}</h3>
      <textarea className="remind-crew" readOnly rows={Math.min(10, crewText.split('\n').length + 1)} value={crewText} />
      <div className="form-actions">
        <button className="btn btn-small" onClick={() => copyText(crewText, onToast)}>{A.copyCrew}</button>
        <a className="btn btn-small btn-wa" href={waLink('', crewText)} target="_blank" rel="noreferrer">{A.whatsapp}</a>
      </div>
    </Section>
  );
}
