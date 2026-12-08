import { describe, expect, it } from 'vitest';
import { checklistCounts, crewSummary, openFor, reminderText, waLink, waPhone } from './reminders.js';

const trip = {
  name: 'אנדורה',
  checklist: [
    { id: 'gloves', text: 'כפפות', kind: 'buy' },
    { id: 'ins', text: 'ביטוח', kind: 'arrange' },
    { id: 'old', text: 'דרכון' },
  ],
};
const groups = [{ id: 'g', name: 'דירה', items: { a: { label: 'רמקול', done: false, by: 'noa', createdAt: 1 } } }];
const noa = { id: 'noa', name: 'נועה', info: { phone: '054-1112233' }, todo: { shared: { ins: true } } };
const ido = { id: 'ido', name: 'עידו', info: { phone: '053', insuranceCompany: 'הראל' }, todo: { shared: { gloves: true, ins: true, old: true } } };
const teams = [{ id: 'l', name: 'מתחילים', kind: 'lesson', members: ['noa'] }];

describe('reminders', () => {
  it("collects what's open for a person", () => {
    const open = openFor(noa, { trip, groups });
    expect(open.buy.map((x) => x.id)).toEqual(['gloves']);
    expect(open.arrange.map((x) => x.id)).toEqual(['old']);
    expect(open.tasks.map((x) => x.label)).toEqual(['רמקול']);
    expect(open.missing).toEqual(['insuranceCompany']);
    expect(open.count).toBe(4);
    expect(openFor(ido, { trip, groups }).count).toBe(0);
  });

  it('counts who ticked each item', () => {
    expect(checklistCounts(trip, [noa, ido])).toEqual({ gloves: 1, ins: 2, old: 1 });
  });

  it('writes the message for one person and for the crew', () => {
    const text = reminderText(noa, openFor(noa, { trip, groups }), { tripName: 'אנדורה', link: 'https://x', teams });
    expect(text).toContain('נועה');
    expect(text).toContain('כפפות');
    expect(text).toContain('רמקול (דירה)');
    expect(text).toContain('מתחילים');
    expect(text).toContain('https://x');
    const all = crewSummary([noa, ido], { trip, groups }, { tripName: 'אנדורה' });
    expect(all).toContain('נועה: כפפות, דרכון, רמקול');
    expect(all).toContain('עידו');
  });

  it('formats phones for WhatsApp', () => {
    expect(waPhone('054-111 2233')).toBe('972541112233');
    expect(waPhone('+376 612 345')).toBe('376612345');
    expect(waPhone('00972501234567')).toBe('972501234567');
    expect(waPhone('053')).toBe(null);
    expect(waLink('050-1234567', 'היי')).toBe('https://wa.me/972501234567?text=%D7%94%D7%99%D7%99');
    expect(waLink('', 'a b')).toBe('https://wa.me/?text=a%20b');
  });
});
