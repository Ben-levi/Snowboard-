import { t } from '../i18n/he.js';
import { myOpenTasks } from './groups.js';
import { teamsOf } from './teams.js';
import { tripChecklist } from './todo.js';

// The admin's "everyone" items have a kind: 'buy' (to buy) or 'arrange' (to sort out: insurance,
// ski pass, rental...). Items from before kinds existed count as 'arrange'.
export const CHECK_KINDS = ['buy', 'arrange'];
export const checkKind = (item) => (item.kind === 'buy' ? 'buy' : 'arrange');

// Details everyone should fill in; the reminder lists the ones still missing.
export const REQUIRED_DETAILS = ['phone', 'insuranceCompany'];

const ticked = (member, item) => Boolean(member.todo?.shared?.[item.id]);

// Everything still open for one person: the admin's items they haven't ticked, shared-list items
// they took on and haven't done, and missing details.
export function openFor(member, { trip, groups = [] }) {
  const check = tripChecklist(trip).filter((x) => !ticked(member, x));
  const buy = check.filter((x) => checkKind(x) === 'buy');
  const arrange = check.filter((x) => checkKind(x) === 'arrange');
  const tasks = myOpenTasks(groups, member.id);
  const missing = REQUIRED_DETAILS.filter((id) => !String(member.info?.[id] ?? '').trim());
  return { buy, arrange, tasks, missing, count: buy.length + arrange.length + tasks.length + missing.length };
}

// How many people ticked each of the admin's items: { [itemId]: n }.
export function checklistCounts(trip, members) {
  return Object.fromEntries(tripChecklist(trip).map((x) => [x.id, members.filter((m) => ticked(m, x)).length]));
}

const R = () => t.remind;
const list = (items) => items.join(', ');

// The WhatsApp message for one person.
export function reminderText(member, open, { tripName = '', link = '', teams = [] } = {}) {
  const r = R();
  const lines = [r.hello(member.name), r.intro(tripName)];
  if (open.buy.length) lines.push(`${r.buy}: ${list(open.buy.map((x) => x.text))}`);
  if (open.arrange.length) lines.push(`${r.arrange}: ${list(open.arrange.map((x) => x.text))}`);
  if (open.tasks.length) lines.push(`${r.tasks}: ${list(open.tasks.map((x) => `${x.label} (${x.groupName})`))}`);
  if (open.missing.length) lines.push(`${r.missing}: ${list(open.missing.map((id) => t.fields[id]))}`);
  if (!open.count) lines.push(r.allDone);
  const mine = teamsOf(teams, member.id);
  if (mine.length) lines.push(`${r.teams}: ${list(mine.map((x) => x.name))}`);
  if (link) lines.push('', `${r.link} ${link}`);
  return lines.join('\n');
}

// One message for the crew's WhatsApp group: who still has what open.
export function crewSummary(members, ctx, { tripName = '', link = '' } = {}) {
  const r = R();
  const lines = [r.crewIntro(tripName)];
  const done = [];
  for (const m of members) {
    const open = openFor(m, ctx);
    if (!open.count) {
      done.push(m.name);
      continue;
    }
    const what = [
      ...open.buy.map((x) => x.text),
      ...open.arrange.map((x) => x.text),
      ...open.tasks.map((x) => x.label),
      ...open.missing.map((id) => t.fields[id]),
    ];
    lines.push(`• ${m.name}: ${list(what)}`);
  }
  if (done.length) lines.push(`${r.crewDone}: ${list(done)} 🎉`);
  if (link) lines.push('', `${r.link} ${link}`);
  return lines.join('\n');
}

// A phone as WhatsApp wants it: international digits only. Israeli 05x numbers get 972.
export function waPhone(raw) {
  const s = String(raw ?? '').trim();
  let digits = s.replace(/\D/g, '');
  if (!digits) return null;
  if (s.startsWith('+')) {
    /* already international */
  } else if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `972${digits.slice(1)}`;
  return digits.length >= 9 ? digits : null;
}

// Opens WhatsApp with the text ready: to that person, or (no phone) to a chat the sender picks.
export function waLink(phone, text) {
  const to = waPhone(phone);
  return `https://wa.me/${to ?? ''}?text=${encodeURIComponent(text)}`;
}

// The invite link the reminders end with (same as the profile menu's).
export const inviteLink = (code, loc = window.location) => `${loc.origin}${loc.pathname}?trip=${code}`;
