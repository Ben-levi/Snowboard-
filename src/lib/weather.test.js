import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dayVerdict, describeCode, fetchWeather, parseSnowDepth, parseWeather, SNOW_DEPTH_URL, snowIntensity, WEATHER_URL, windFactor } from './weather.js';

const sample = {
  current: { temperature_2m: -4.4, apparent_temperature: -9.6, weather_code: 73, wind_speed_10m: 22.3, snowfall: 0.8, is_day: 1 },
  daily: {
    time: ['2026-12-01', '2026-12-02'],
    weather_code: [73, 0],
    temperature_2m_max: [-2.1, 1],
    temperature_2m_min: [-8.4, -6],
    snowfall_sum: [12.34, 0],
    wind_speed_10m_max: [40, 20],
  },
};

beforeEach(() => {
  globalThis.localStorage = (() => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  })();
});

describe('weather', () => {
  it('points at Pas de la Casa', () => {
    const url = WEATHER_URL();
    expect(url).toContain('latitude=42.5428');
    expect(url).toContain('longitude=1.7336');
  });

  it('maps weather codes', () => {
    expect(describeCode(73).kind).toBe('snow');
    expect(describeCode(0).kind).toBe('clear');
    expect(describeCode(999).kind).toBe('cloud');
  });

  it('parses the API response', () => {
    const w = parseWeather(sample);
    expect(w.now).toMatchObject({ temp: -4, feels: -10, wind: 22, kind: 'snow', isDay: true });
    expect(w.days).toHaveLength(2);
    expect(w.days[0]).toMatchObject({ max: -2, min: -8, snow: 12.3 });
  });

  it('rejects malformed responses', () => {
    expect(() => parseWeather({})).toThrow();
  });

  it('scales snow intensity with conditions', () => {
    const snowy = parseWeather(sample).now;
    expect(snowIntensity(snowy)).toBeGreaterThan(snowIntensity({ kind: 'clear', snowfall: 0 }));
    expect(snowIntensity({ kind: 'storm', snowfall: 99 })).toBeCloseTo(0.9);
    expect(snowIntensity(null)).toBeGreaterThan(0);
    expect(windFactor({ wind: 120 })).toBe(1);
  });

  it('gives a verdict per day', () => {
    const [snow, clear] = parseWeather(sample).days;
    expect(dayVerdict(snow).label).toBe('יום פודרה');
    expect(dayVerdict(clear).emoji).toBe('😎');
  });

  it('asks for snow depth at the town\'s lowest point', () => {
    expect(SNOW_DEPTH_URL()).toContain('latitude=42.5466');
    expect(SNOW_DEPTH_URL()).toContain('elevation=2050');
    expect(SNOW_DEPTH_URL()).toContain('current=snow_depth');
  });

  it('reads snow depth in centimetres', () => {
    expect(parseSnowDepth({ current: { snow_depth: 0.094 } })).toBe(9);
    expect(parseSnowDepth({ current: { snow_depth: 0 } })).toBe(0);
    expect(parseSnowDepth({ current: {} })).toBeNull();
    expect(parseSnowDepth(null)).toBeNull();
  });

  it('caches a successful fetch, with the snow depth', async () => {
    const fetchImpl = vi.fn(async (url) => ({
      ok: true,
      json: async () => (url.includes('snow_depth') ? { current: { snow_depth: 0.35 } } : sample),
    }));
    const first = await fetchWeather({ fetchImpl, now: 1000 });
    expect(first.snowDepth).toBe(35);
    await fetchWeather({ fetchImpl, now: 2000 });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    await fetchWeather({ fetchImpl, now: 1000 + 31 * 60 * 1000 });
    expect(fetchImpl).toHaveBeenCalledTimes(4);
  });

  it('still shows the weather when the snow depth request fails', async () => {
    const fetchImpl = async (url) => {
      if (url.includes('snow_depth')) throw new Error('offline');
      return { ok: true, json: async () => sample };
    };
    const w = await fetchWeather({ fetchImpl, now: 5000 });
    expect(w.snowDepth).toBeNull();
    expect(w.now.temp).toBe(-4);
  });

  it('throws on HTTP errors', async () => {
    await expect(fetchWeather({ fetchImpl: async () => ({ ok: false, status: 500 }) })).rejects.toThrow('500');
  });
});
