import { describe, expect, it } from 'vitest';
import { dayAfter, googleCalendarUrl, icsHref, tripDates, tripIcs } from './calendar.js';

const trip = {
  uid: 'ALPS26@snow-crew',
  title: 'אנדורה 2027',
  from: '2027-01-24',
  to: '2027-01-31',
  location: 'Pas De La Casa, Andorra',
  url: 'https://ben-levi.github.io/Snowboard-/',
  now: new Date(Date.UTC(2026, 11, 29, 14, 5, 9)),
};

describe('trip calendar', () => {
  it('ends all-day events the day after the last day', () => {
    expect(dayAfter('2027-01-31')).toBe('20270201');
    expect(dayAfter('2026-12-31')).toBe('20270101');
    expect(tripDates('2027-01-24', '2027-01-31')).toEqual({ start: '20270124', end: '20270201' });
    expect(tripDates('2027-01-24', '')).toEqual({ start: '20270124', end: '20270125' });
    expect(tripDates('2027-01-24', '2027-01-20')).toEqual({ start: '20270124', end: '20270125' });
    expect(tripDates('', '2027-01-31')).toBeNull();
  });

  it('builds an .ics file for the trip', () => {
    const ics = tripIcs(trip);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270124\r\n');
    expect(ics).toContain('DTEND;VALUE=DATE:20270201\r\n');
    expect(ics).toContain('SUMMARY:אנדורה 2027\r\n');
    expect(ics).toContain('LOCATION:Pas De La Casa\\, Andorra\r\n');
    expect(ics).toContain('DTSTAMP:20261229T140509Z\r\n');
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(tripIcs({ ...trip, from: '' })).toBeNull();
    expect(icsHref('A B')).toBe('data:text/calendar;charset=utf-8,A%20B');
  });

  it('builds a Google Calendar link', () => {
    const url = new URL(googleCalendarUrl(trip));
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render');
    expect(url.searchParams.get('dates')).toBe('20270124/20270201');
    expect(url.searchParams.get('text')).toBe('אנדורה 2027');
    expect(url.searchParams.get('details')).toBe(trip.url);
  });
});
