// General reference on skiing in Andorra, for the bottom of the trip page. Figures come from the
// official sites (visitandorra.com, grandvalira.com, palarinsal.com, meteo.ad), read on CHECKED.
// They change from season to season, so the card says when they were checked and links to the source.

export const CHECKED = '28.12.2026';

// Runs by colour: green, blue, red, black.
export const RESORTS = [
  {
    id: 'grandvalira',
    name: 'Grandvalira',
    where: 'הדומיין שלנו: מפאס דה לה קאסה ועד אנקמפ',
    km: 215,
    runs: { green: 23, blue: 53, red: 46, black: 20 },
    lifts: 74,
    altitude: 'עד כ-2,600 מ׳',
    site: 'https://www.grandvalira.com/en',
    map: 'https://www.grandvalira.com/sites/default/files/document/2026-02/MAPA_GV_ANG.pdf',
  },
  {
    id: 'pal',
    name: 'Pal Arinsal',
    where: 'עמק לה מסאנה, שני סקטורים (Pal, Arinsal) שמחוברים ברכבל',
    km: 63,
    runs: { green: 7, blue: 20, red: 17, black: 4 },
    lifts: 31,
    altitude: '1,550–2,560 מ׳',
    site: 'https://www.palarinsal.com/en',
  },
  {
    id: 'arcalis',
    name: 'Ordino Arcalís',
    where: 'עמק אורדינו בצפון, פונה צפונה וידוע בפרירייד',
    km: 30.5,
    runs: { green: 8, blue: 6, red: 11, black: 2 },
    site: 'https://www.ordinoarcalis.com/en',
  },
];

// Grandvalira's seven sectors, from the French border westwards. All are linked on skis.
export const SECTORS = [
  { name: 'Pas de la Casa', note: 'כאן אנחנו גרים, בגבול עם צרפת' },
  { name: 'Grau Roig', note: 'שכן של פאס דה לה קאסה, עם סנופארק' },
  { name: 'Peretol', note: 'סנופארק ותחתית רכבל Pla de les Pedres' },
  { name: 'Soldeu', note: 'הכפר הגדול בצד השני של ההר' },
  { name: 'El Tarter', note: 'סנופארק גדול' },
  { name: 'Canillo', note: '' },
  { name: 'Encamp', note: 'רכבל Funicamp באורך 6 ק״מ עולה מהעיירה' },
];

export const runCount = (runs) => Object.values(runs).reduce((sum, n) => sum + n, 0);
export const totalKm = () => RESORTS.reduce((sum, r) => sum + r.km, 0);

export const LINKS = [
  { label: 'מפת המסלולים של Grandvalira (PDF)', href: 'https://www.grandvalira.com/sites/default/files/document/2026-02/MAPA_GV_ANG.pdf' },
  { label: 'שעות פתיחה ועונה', href: 'https://www.grandvalira.com/en/resort/openning-times' },
  { label: 'סקיפס', href: 'https://www.grandvalira.com/en/ski-pass/day' },
  { label: 'דו״ח סכנת מפולות (meteo.ad)', href: 'https://www.meteo.ad/en/snowstate/general' },
];

// L'Abarset, the après-ski bar at the foot of the El Tarter slopes. Programme from its own agenda
// (abarset.com/en/agenda), read on ABARSET_CHECKED; the venue can change it, so the card links there.
export const ABARSET_CHECKED = '29.12.2026';
export const ABARSET = {
  site: 'https://www.abarset.com/en',
  agenda: 'https://www.abarset.com/en/agenda',
  gallery: 'https://www.abarset.com/en/node/303',
};

// Our week, Jan 24-31 2027. free: entry is free (limited capacity); otherwise tickets are sold on its site.
export const ABARSET_EVENTS = [
  { date: '2027-01-24', name: 'Friends & Family', time: '16:00–21:00', free: true },
  { date: '2027-01-25', name: 'Resident DJs', time: '16:00–21:00', free: true },
  { date: '2027-01-26', name: 'Resident DJs', time: '16:00–21:00', free: true },
  { date: '2027-01-27', name: 'Travesura', time: '16:00–21:00', free: true },
  { date: '2027-01-28', name: 'Viktor Olle', time: '16:00–21:00', free: true },
  { date: '2027-01-29', name: 'Zamna', time: '16:00–22:00', free: false },
  { date: '2027-01-30', name: 'Manda Moor', time: '16:00–22:00', free: false },
  { date: '2027-01-30', name: "L'After", time: '22:00–02:00', free: false },
  { date: '2027-01-31', name: 'Friends & Family', time: '16:00–21:00', free: true },
];
