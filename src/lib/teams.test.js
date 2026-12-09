import { describe, expect, it } from 'vitest';
import { cleanTeam, sortTeams, teamMembers, teamsOf, toggleMember } from './teams.js';

const teams = [
  { id: 'r', name: 'דירה 12', kind: 'room', members: ['maya', 'noa'], createdAt: 1 },
  { id: 'c', name: 'רכב 1', kind: 'car', members: ['maya'], createdAt: 0 },
  { id: 'l', name: 'מתחילים', kind: 'lesson', members: ['noa'], createdAt: 5 },
];

describe('crew groups', () => {
  it('sorts lessons, rooms, cars, then the rest', () => {
    expect(sortTeams(teams).map((x) => x.id)).toEqual(['l', 'r', 'c']);
  });

  it("finds a person's groups", () => {
    expect(teamsOf(teams, 'maya').map((x) => x.id)).toEqual(['r', 'c']);
    expect(teamsOf(teams, 'nobody')).toEqual([]);
  });

  it('drops people who left the trip', () => {
    expect(teamMembers(teams[0], [{ id: 'noa', name: 'נועה' }]).map((m) => m.name)).toEqual(['נועה']);
  });

  it('toggles a member and cleans what is stored', () => {
    expect(toggleMember(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleMember(['a', 'b'], 'a')).toEqual(['b']);
    expect(cleanTeam({ name: '  רכב  ', kind: 'boat', details: ' 8:00 ', members: ['a', 'a'] })).toEqual({
      name: 'רכב',
      kind: 'other',
      details: '8:00',
      members: ['a'],
    });
  });
});
