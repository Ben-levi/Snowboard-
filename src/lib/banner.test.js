import { describe, expect, it } from 'vitest';
import { moveSlide, nextOrder, sortSlides } from './banner.js';

const slides = [
  { id: 'c', order: 2, createdAt: 1 },
  { id: 'a', order: 0, createdAt: 3 },
  { id: 'b', order: 1, createdAt: 2 },
];

describe('banner slides', () => {
  it('sorts by order, then age', () => {
    expect(sortSlides(slides).map((s) => s.id)).toEqual(['a', 'b', 'c']);
    expect(sortSlides([{ id: 'y', order: 0, createdAt: 2 }, { id: 'x', order: 0, createdAt: 1 }]).map((s) => s.id)).toEqual(['x', 'y']);
  });

  it('gives new slides the next order', () => {
    expect(nextOrder(slides)).toBe(3);
    expect(nextOrder([])).toBe(0);
  });

  it('swaps orders to move a slide', () => {
    expect(moveSlide(slides, 'b', -1)).toEqual([{ id: 'b', order: 0 }, { id: 'a', order: 1 }]);
    expect(moveSlide(slides, 'a', -1)).toEqual([]);
    expect(moveSlide(slides, 'c', 1)).toEqual([]);
  });

  it('still moves slides that share an order', () => {
    const same = [{ id: 'x', order: 0, createdAt: 1 }, { id: 'y', order: 0, createdAt: 2 }];
    expect(moveSlide(same, 'y', -1)).toEqual([{ id: 'y', order: 0 }, { id: 'x', order: 1 }]);
  });
});
