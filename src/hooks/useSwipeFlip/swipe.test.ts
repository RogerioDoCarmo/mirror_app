import { isFlipSwipe, SWIPE_HORIZONTAL_RATIO, SWIPE_MIN_DISTANCE, TAP_SLOP, isTap } from './swipe';

describe('isFlipSwipe', () => {
  it('uses a 60 point minimum and a ratio of 2', () => {
    expect(SWIPE_MIN_DISTANCE).toBe(60);
    expect(SWIPE_HORIZONTAL_RATIO).toBe(2);
  });

  it.each([
    ['a long swipe to the right', 120, 0],
    ['a long swipe to the left', -120, 0],
    ['exactly the minimum distance', 60, 0],
    ['exactly the minimum distance to the left', -60, 0],
    ['a slightly tilted swipe', 100, 30],
    ['a tilted swipe the other way', -100, -30],
  ])('flips for %s', (_name, dx, dy) => {
    expect(isFlipSwipe(dx, dy)).toBe(true);
  });

  it.each([
    ['one point short of the minimum', 59, 0],
    ['one point short of the minimum to the left', -59, 0],
    ['no movement', 0, 0],
    ['a vertical drag', 0, 200],
    ['a diagonal drag', 100, 100],
    ['a swipe exactly twice as far down as across', 100, 50],
    ['the same swipe going up', 100, -50],
    ['a long swipe that wanders vertically', -120, -90],
  ])('does not flip for %s', (_name, dx, dy) => {
    expect(isFlipSwipe(dx, dy)).toBe(false);
  });
});

describe('isTap', () => {
  it('allows the finger to wander by ten points', () => {
    expect(TAP_SLOP).toBe(10);
  });

  it.each([
    [0, 0, true],
    [10, 10, true],
    [-10, -10, true],
    [11, 0, false],
    [-11, 0, false],
    [0, 11, false],
    [0, -11, false],
  ])('a finger that ended %i, %i from where it landed: %s', (dx, dy, expected) => {
    expect(isTap(dx, dy)).toBe(expected);
  });
});
