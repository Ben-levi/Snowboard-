// The live site (with Firebase) holds one trip, and everyone opens it straight from the site's link:
// no trip codes, no names to pick, no per-person pages. firestore.rules allows this trip only.
// Demo mode (no Firebase config) keeps the old flow: trip codes, a name per person.
export const LIVE_TRIP = 'ALPS26';

// Tabs that belong to one person; the live site leaves them out.
export const PERSONAL_TABS = ['mine', 'crew', 'requests'];

// Notes on the live site carry the name the writer typed (kept in this browser), not a member id.
export const NOTE_NAME_KEY = 'snowcrew:noteName';
