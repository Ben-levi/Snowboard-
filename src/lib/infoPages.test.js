import { describe, expect, it } from 'vitest';
import { cleanPage, linkify } from './infoPages.js';

describe('info pages', () => {
  it('turns web addresses and phone numbers into links', () => {
    expect(linkify('ראו https://grandvalira.com/en. או 050-1234567')).toEqual([
      { type: 'text', value: 'ראו ' },
      { type: 'link', value: 'https://grandvalira.com/en', href: 'https://grandvalira.com/en' },
      { type: 'text', value: '. או ' },
      { type: 'tel', value: '050-1234567', href: 'tel:0501234567' },
    ]);
    expect(linkify('+376 612 345 678')[0]).toMatchObject({ type: 'tel', href: 'tel:+376612345678' });
  });

  it('leaves times, dates and short numbers as text', () => {
    expect(linkify('ב-09:00, 24.1.2027, חדר 12')).toEqual([{ type: 'text', value: 'ב-09:00, 24.1.2027, חדר 12' }]);
    expect(linkify('')).toEqual([]);
  });

  it('cleans what is stored', () => {
    expect(cleanPage({ title: ' סקי פס ', emoji: ' 🎫 ', body: ' טקסט ' })).toEqual({ title: 'סקי פס', emoji: '🎫', body: 'טקסט' });
  });
});
