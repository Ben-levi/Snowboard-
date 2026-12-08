import { describe, expect, it } from 'vitest';
import { canOpenPage, isPageOpen, withPage } from './pages.js';

describe('page locks', () => {
  const trip = { info: { openPages: { mine: true } } };

  it('keeps the trip and info pages open and the rest locked until opened', () => {
    expect(isPageOpen({}, 'home')).toBe(true);
    expect(isPageOpen({}, 'info')).toBe(true);
    expect(isPageOpen({}, 'game')).toBe(false);
    expect(isPageOpen(trip, 'mine')).toBe(true);
    expect(isPageOpen(trip, 'crew')).toBe(false);
  });

  it('lets the admin into every page', () => {
    expect(canOpenPage({}, 'game', true)).toBe(true);
    expect(canOpenPage({}, 'game', false)).toBe(false);
  });

  it('stores the whole map when one page changes', () => {
    expect(withPage(trip, 'game', true)).toEqual({ mine: true, crew: false, game: true, requests: false });
    expect(withPage(trip, 'mine', false)).toEqual({ mine: false, crew: false, game: false, requests: false });
  });
});
