// Outside maps and forecasts for Pas de la Casa: OpenStreetMap's town map and snow-forecast.com.

// The town of Pas de la Casa, from its buildings in the baked OSM data (src/components/SkiMap.jsx).
export const TOWN_BOX = { west: 1.7265, south: 42.5378, east: 1.7405, north: 42.5478 };
export const TOWN_CENTRE = { lat: 42.5425, lon: 1.7330 };

// OpenStreetMap's embeddable map (street names, shops, hotels), with an optional marker.
export function osmEmbedUrl(box = TOWN_BOX, marker = null) {
  const bbox = [box.west, box.south, box.east, box.north].join(',');
  const pin = marker ? `&marker=${marker.lat},${marker.lon}` : '';
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${pin}`;
}

export const osmPageUrl = ({ lat, lon } = TOWN_CENTRE, zoom = 16) => `https://www.openstreetmap.org/#map=${zoom}/${lat}/${lon}`;

// Google Maps search for a place, to navigate there (the lodging, a restaurant...).
export const googleMapsSearch = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

// snow-forecast.com: its 6-day page and its free widget (metric, at mid-mountain).
export const SNOW_FORECAST = {
  page: 'https://www.snow-forecast.com/resorts/Pas-de-la-Casa/6day/mid',
  widget: 'https://www.snow-forecast.com/resorts/Pas-de-la-Casa/forecasts/feed/mid/m',
};
