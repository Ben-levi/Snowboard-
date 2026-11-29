// feratel's live cameras around Pas de la Casa. player is the embed address feratel publishes on each
// camera page (its schema.org embedUrl); page is the camera's own page, for full screen.
const player = (cam) =>
  `https://webtvfc.feratel.com/webtv/?design=v5&pg=DA7D2F22-8600-464D-9D4F-CDB04014A6C5&cam=${cam}&lg=en&sound=muted`;

export const WEBCAMS = [
  {
    id: 15055,
    name: 'פאס דה לה קאסה',
    player: player(15055),
    page: 'https://www.feratel.com/en/webcams/andorra/encamp/pas-de-la-casa-15055',
  },
  {
    id: 15056,
    name: 'קול בלאן',
    player: player(15056),
    page: 'https://www.feratel.com/en/webcams/andorra/encamp/pas-de-la-casa-coll-blanc-15056',
  },
  {
    id: 15050,
    name: 'גראו רויג',
    player: player(15050),
    page: 'https://www.feratel.com/en/webcams/andorra/encamp/grau-roig-sector-grau-roig-15050',
  },
];
