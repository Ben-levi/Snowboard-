// Which tabs the crew can open. The trip page and the info page are always open; the rest stay
// locked until the admin opens them (trip.info.openPages = { mine: true, ... }). The admin sees all.
// This is a lock in the app only: ride.html, for one, can still be opened by its address.

export const LOCKABLE_PAGES = ['mine', 'crew', 'game', 'requests'];

export const isLockable = (id) => LOCKABLE_PAGES.includes(id);

export const isPageOpen = (trip, id) => !isLockable(id) || Boolean(trip?.info?.openPages?.[id]);

export const canOpenPage = (trip, id, isAdmin) => isAdmin || isPageOpen(trip, id);

// The whole map with one page switched, so the stored map is always complete.
export const withPage = (trip, id, open) =>
  Object.fromEntries(LOCKABLE_PAGES.map((p) => [p, p === id ? Boolean(open) : isPageOpen(trip, p)]));
