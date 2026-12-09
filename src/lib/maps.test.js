import { describe, expect, it } from 'vitest';
import { googleMapsSearch, osmEmbedUrl, osmPageUrl, TOWN_BOX } from './maps.js';

describe('outside maps', () => {
  it('builds the OpenStreetMap embed for the town, with or without a marker', () => {
    expect(osmEmbedUrl(TOWN_BOX)).toBe(
      'https://www.openstreetmap.org/export/embed.html?bbox=1.7265,42.5378,1.7405,42.5478&layer=mapnik',
    );
    expect(osmEmbedUrl({ west: 1, south: 2, east: 3, north: 4 }, { lat: 2.5, lon: 1.5 })).toBe(
      'https://www.openstreetmap.org/export/embed.html?bbox=1,2,3,4&layer=mapnik&marker=2.5,1.5',
    );
  });

  it('links to the map page and to Google Maps', () => {
    expect(osmPageUrl({ lat: 42.5, lon: 1.7 })).toBe('https://www.openstreetmap.org/#map=16/42.5/1.7');
    expect(googleMapsSearch('Apartaments Font, Pas de la Casa')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Apartaments%20Font%2C%20Pas%20de%20la%20Casa',
    );
  });
});
