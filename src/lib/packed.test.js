import { describe, expect, it } from 'vitest';
import { groupProgress, listProgress } from './groups.js';
import { livePacked, packedId, packedKey, parsePacked, serializePacked, togglePacked, withPacked } from './packed.js';

const groups = [
  { id: 'home', name: 'מהבית', items: { a: { label: 'גרביים', done: true, createdAt: 1 }, b: { label: 'מטען', done: false, createdAt: 2 } } },
  { id: 'docs', name: 'מסמכים', items: { c: { label: 'דרכון', done: false, createdAt: 1 } } },
];

describe('packed (my own ticks)', () => {
  it('keys per trip and per item', () => {
    expect(packedKey('ALPS26')).toBe('snowcrew:packed:ALPS26');
    expect(packedId('home', 'a')).toBe('home/a');
  });

  it('reads what was saved, and nothing from junk', () => {
    expect([...parsePacked('["home/a","docs/c"]')]).toEqual(['home/a', 'docs/c']);
    expect(parsePacked(null).size).toBe(0);
    expect(parsePacked('not json').size).toBe(0);
    expect(parsePacked('{"a":1}').size).toBe(0);
    expect([...parsePacked('["x",3]')]).toEqual(['x']);
  });

  it('toggles without changing the old set', () => {
    const one = togglePacked(new Set(), 'home/a');
    expect([...one]).toEqual(['home/a']);
    expect(togglePacked(one, 'home/a').size).toBe(0);
    expect(one.size).toBe(1);
    expect(serializePacked(new Set(['b', 'a']))).toBe('["a","b"]');
  });

  it('shows my ticks in place of the shared done marks', () => {
    const mine = withPacked(groups, new Set(['home/b', 'docs/c']));
    expect(mine[0].items.a.done).toBe(false);
    expect(mine[0].items.b.done).toBe(true);
    expect(groupProgress(mine[0])).toEqual({ done: 1, total: 2 });
    expect(listProgress(mine)).toEqual({ done: 2, total: 3 });
    expect(groups[0].items.a.done).toBe(true);
  });

  it('drops ticks for items no longer on the list', () => {
    expect([...livePacked(groups, new Set(['home/a', 'gone/x']))]).toEqual(['home/a']);
  });
});
