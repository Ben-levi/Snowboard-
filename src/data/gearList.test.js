import { describe, expect, it } from 'vitest';
import { MAX_LABEL, MAX_NOTE } from '../lib/groups.js';
import { GEAR_LIST, gearToAdd } from './gearList.js';

describe("Ben's gear list", () => {
  it('fits the shared list limits', () => {
    for (const g of GEAR_LIST) {
      expect(g.name.length).toBeLessThanOrEqual(40);
      for (const [label, note = ''] of g.items) {
        expect(label.length).toBeLessThanOrEqual(MAX_LABEL);
        expect(note.length).toBeLessThanOrEqual(MAX_NOTE);
      }
    }
  });

  it('adds whole groups to an empty list, and nothing the second time', () => {
    const first = gearToAdd([]);
    expect(first).toHaveLength(GEAR_LIST.length);
    const groups = first.map((g, n) => ({
      id: `g${n}`,
      name: g.name,
      items: Object.fromEntries(g.items.map(([label], i) => [`i${i}`, { label }])),
    }));
    expect(gearToAdd(groups)).toEqual([]);
  });

  it('fills only the missing items of a group that already exists', () => {
    const groups = [{ id: 'x', name: 'לא לשכוח', items: { a: { label: '💶 כסף' } } }];
    const add = gearToAdd(groups).find((g) => g.name === 'לא לשכוח');
    expect(add.groupId).toBe('x');
    expect(add.items.map(([l]) => l)).not.toContain('💶 כסף');
  });
});
