import { describe, expect, it } from 'vitest';
import { countdownTarget, timeLeft, zonedMoment } from './countdown.js';

describe('zonedMoment', () => {
  it('reads a wall-clock time in Israel (UTC+2 in winter, UTC+3 in summer)', () => {
    expect(zonedMoment('2027-01-24T00:00').toISOString()).toBe('2027-01-23T22:00:00.000Z');
    expect(zonedMoment('2027-07-01T09:30').toISOString()).toBe('2027-07-01T06:30:00.000Z');
    expect(zonedMoment('2027-01-24').toISOString()).toBe('2027-01-23T22:00:00.000Z');
  });

  it('rejects malformed values', () => {
    expect(zonedMoment('')).toBeNull();
    expect(zonedMoment('24/01/2027')).toBeNull();
  });
});

it('defaults to the start of 24 January 2027 in Israel', () => {
  expect(countdownTarget({}).toISOString()).toBe('2027-01-23T22:00:00.000Z');
  expect(countdownTarget({ countdownAt: '2027-01-24T06:10' }).toISOString()).toBe('2027-01-24T04:10:00.000Z');
});

describe('timeLeft', () => {
  const target = new Date('2027-01-23T22:00:00Z');
  it('splits the remaining time into units', () => {
    const now = new Date(target.getTime() - ((56 * 24 + 14) * 3600 + 32 * 60 + 7) * 1000);
    expect(timeLeft(target, now)).toEqual({ done: false, days: 56, hours: 14, minutes: 32, seconds: 7 });
  });

  it('is done at and after the moment', () => {
    expect(timeLeft(target, target).done).toBe(true);
    expect(timeLeft(target, new Date('2027-02-01T00:00:00Z'))).toMatchObject({ done: true, days: 0 });
  });
});
