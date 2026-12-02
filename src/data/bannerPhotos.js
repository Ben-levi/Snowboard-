// Built-in banner photos of Andorra's ski areas, from Wikimedia Commons under free licences.
// Each one is credited on its slide, linking to its Commons page (author and licence are there too).
// Files live in public/banner/ (1280 px wide copies of the originals).
const dir = `${import.meta.env.BASE_URL}banner/`;
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const BANNER_PHOTOS = [
  {
    id: 'village',
    image: `${dir}pas-de-la-casa-village.jpg`,
    title: 'פאס דה לה קאסה',
    text: 'הכפר שלנו, בגובה 2,100 מ׳',
    credit: { author: 'Pierre Bona', license: 'CC BY-SA 3.0', source: commons('Pas_de_la_Case_panorama.jpg') },
  },
  {
    id: 'slopes',
    image: `${dir}grau-roig-slopes.jpg`,
    title: 'גראו רויג',
    text: 'המסלולים של Grandvalira',
    credit: { author: 'Carlos Delgado', license: 'CC BY-SA 3.0', source: commons('Grau_Roig-GrandValira.jpg') },
  },
  {
    id: 'chairlift',
    image: `${dir}chairlift.jpg`,
    title: 'על הרכבל',
    text: 'Grandvalira',
    credit: { author: 'Christof Damian', license: 'CC BY-SA 2.0', source: commons('Grandvalira_ski_resort,_Andorra3.jpg') },
  },
  {
    id: 'peaks',
    image: `${dir}peaks.jpg`,
    title: 'הפסגות',
    text: 'בין פאס דה לה קאסה לגראו רויג',
    credit: { author: 'Alberto-g-rovi', license: 'CC BY 3.0', source: commons('Grandvalira_-_Pas_de_la_Casa_-_Grau_Roig_(7).jpg') },
  },
  {
    id: 'base',
    image: `${dir}grau-roig-base.jpg`,
    title: 'Grandvalira',
    text: 'אתר הסקי הגדול בפירנאים',
    credit: { author: 'Alberto-g-rovi', license: 'CC BY 3.0', source: commons('Grandvalira_Ski_Center_(AND)_2021.jpg') },
  },
  {
    id: 'forest',
    image: `${dir}forest-peaks.jpg`,
    title: 'יער ושלג',
    text: 'מסלולים בין העצים',
    credit: { author: 'Alberto-g-rovi', license: 'CC BY 3.0', source: commons('Grandvalira_-_Pas_de_la_Casa_-_Grau_Roig_(6).jpg') },
  },
];
