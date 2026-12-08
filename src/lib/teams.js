// Crew groups the admin sets up: ski-lesson groups, rooms, cars...
// Each is a doc in the trip's teams collection: { name, kind, details, members: [memberId] }.

export const TEAM_KINDS = ['lesson', 'room', 'car', 'other'];
export const TEAM_EMOJI = { lesson: '🎿', room: '🛏️', car: '🚗', other: '👥' };

export const MAX_TEAM_NAME = 40;
export const MAX_TEAM_DETAILS = 300;
export const MAX_TEAM_MEMBERS = 40;

const kindRank = (kind) => {
  const i = TEAM_KINDS.indexOf(kind);
  return i < 0 ? TEAM_KINDS.length : i;
};

// Lessons first, then rooms, cars and the rest; oldest first within a kind.
export const sortTeams = (teams) =>
  [...(teams ?? [])].sort(
    (a, b) => kindRank(a.kind) - kindRank(b.kind) || (a.createdAt ?? 0) - (b.createdAt ?? 0) || a.name.localeCompare(b.name),
  );

export const teamsOf = (teams, memberId) => sortTeams(teams).filter((x) => x.members?.includes(memberId));

// Members of a team that still exist (people removed from the trip drop out).
export const teamMembers = (team, members) =>
  (team.members ?? []).map((id) => members.find((m) => m.id === id)).filter(Boolean);

export const toggleMember = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

// The stored shape: trimmed and within the limits firestore.rules checks.
export function cleanTeam({ name, kind, details, members }) {
  return {
    name: String(name ?? '').trim().slice(0, MAX_TEAM_NAME),
    kind: TEAM_KINDS.includes(kind) ? kind : 'other',
    details: String(details ?? '').trim().slice(0, MAX_TEAM_DETAILS),
    members: [...new Set(members ?? [])].slice(0, MAX_TEAM_MEMBERS),
  };
}
