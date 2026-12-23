import * as fc from 'fast-check';
import { isFlipSwipe, isTap, SWIPE_MIN_DISTANCE } from './swipe';

const distanceArb = fc.double({ min: -2000, max: 2000, noNaN: true });

describe('isFlipSwipe — property tests', () => {
  it('ignores the direction of the swipe', () => {
    fc.assert(
      fc.property(distanceArb, distanceArb, (dx, dy) => {
        expect(isFlipSwipe(-dx, dy)).toBe(isFlipSwipe(dx, dy));
        expect(isFlipSwipe(dx, -dy)).toBe(isFlipSwipe(dx, dy));
      }),
    );
  });

  it('never flips for a movement shorter than the minimum', () => {
    fc.assert(
      fc.property(
        fc.double({
          min: -(SWIPE_MIN_DISTANCE - 0.01),
          max: SWIPE_MIN_DISTANCE - 0.01,
          noNaN: true,
        }),
        distanceArb,
        (dx, dy) => {
          expect(isFlipSwipe(dx, dy)).toBe(false);
        },
      ),
    );
  });

  it('always flips for a long, level swipe', () => {
    fc.assert(
      fc.property(
        fc.double({ min: SWIPE_MIN_DISTANCE, max: 2000, noNaN: true }),
        fc.boolean(),
        (distance, leftward) => {
          expect(isFlipSwipe(leftward ? -distance : distance, 0)).toBe(true);
        },
      ),
    );
  });
});

describe('isTap — property tests', () => {
  it('never calls the same movement both a tap and a flip', () => {
    fc.assert(
      fc.property(distanceArb, distanceArb, (dx, dy) => {
        expect(isTap(dx, dy) && isFlipSwipe(dx, dy)).toBe(false);
      }),
    );
  });
});
