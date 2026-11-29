// The big countdown at the top of every page. The manager sets the moment as "YYYY-MM-DDTHH:MM" in
// Israel time (trip info countdownAt); until then it counts to the start of 24 January 2027.

export const DEFAULT_COUNTDOWN = '2027-01-24T00:00';
export const COUNTDOWN_ZONE = 'Asia/Jerusalem';

// How far a time zone is ahead of UTC at a given moment, in minutes.
function zoneOffset(date, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
      .formatToParts(date)
      .map((p) => [p.type, Number(p.value)]),
  );
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return Math.round((asUtc - date.getTime()) / 60000);
}

// "2027-01-24T00:00" read as a wall-clock time in the zone -> the real moment. null if malformed.
export function zonedMoment(value, timeZone = COUNTDOWN_ZONE) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(value ?? '');
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0));
  // Correct by the zone's offset at that moment (twice, so a daylight-saving change in between still lands right).
  let t = guess - zoneOffset(new Date(guess), timeZone) * 60000;
  t = guess - zoneOffset(new Date(t), timeZone) * 60000;
  return new Date(t);
}

export const countdownTarget = (info) => zonedMoment(info?.countdownAt) ?? zonedMoment(DEFAULT_COUNTDOWN);

// Whole days, hours, minutes and seconds left; done once the moment has passed.
export function timeLeft(target, now = new Date()) {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  const s = Math.floor(ms / 1000);
  return {
    done: false,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}
