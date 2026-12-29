// "Add to calendar" for the trip dates: an all-day event from the first day to the last, as an .ics
// file (iPhone, Outlook) or a Google Calendar link. Dates come as "YYYY-MM-DD" (src/lib/tripInfo.js).

const ymd = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(value ?? '') ? value.replaceAll('-', '') : null);

// All-day events end on the day after the last day (DTEND is exclusive).
export function dayAfter(value) {
  const [y, m, d] = value.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10).replaceAll('-', '');
}

export function tripDates(from, to) {
  const start = ymd(from);
  if (!start) return null;
  const last = ymd(to) && to >= from ? to : from;
  return { start, end: dayAfter(last) };
}

// Text values in .ics escape backslashes, semicolons, commas and new lines.
const esc = (text) => String(text ?? '').replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');

const stamp = (now) => now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function tripIcs({ uid, title, from, to, location, url, now = new Date() }) {
  const dates = tripDates(from, to);
  if (!dates) return null;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//snow-crew//trip//HE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART;VALUE=DATE:${dates.start}`,
    `DTEND;VALUE=DATE:${dates.end}`,
    `SUMMARY:${esc(title)}`,
    location && `LOCATION:${esc(location)}`,
    url && `URL:${url}`,
    url && `DESCRIPTION:${esc(url)}`,
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);
  return `${lines.join('\r\n')}\r\n`;
}

export const icsHref = (ics) => `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;

export function googleCalendarUrl({ title, from, to, location, url }) {
  const dates = tripDates(from, to);
  if (!dates) return null;
  const q = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${dates.start}/${dates.end}` });
  if (location) q.set('location', location);
  if (url) q.set('details', url);
  return `https://calendar.google.com/calendar/render?${q}`;
}
