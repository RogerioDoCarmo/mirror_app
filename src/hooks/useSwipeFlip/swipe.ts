/** Fewest points a finger must travel sideways for the gesture to count as a flip swipe. */
export const SWIPE_MIN_DISTANCE = 60;

/**
 * How many times further a swipe must go sideways than up or down. Keeps a
 * diagonal drag, or a vertical one that wanders, from flipping the mirror.
 */
export const SWIPE_HORIZONTAL_RATIO = 2;

/**
 * Tells whether a finger's total movement is a sideways swipe.
 *
 * Direction does not matter, so left and right are the same swipe. The movement
 * must be at least {@link SWIPE_MIN_DISTANCE} points and more than
 * {@link SWIPE_HORIZONTAL_RATIO} times larger across than along the screen.
 *
 * @param dx - Horizontal distance travelled, in points (negative when moving left).
 * @param dy - Vertical distance travelled, in points (negative when moving up).
 * @returns `true` when the movement should flip the mirror.
 */
export function isFlipSwipe(dx: number, dy: number): boolean {
  const across = Math.abs(dx);
  return across >= SWIPE_MIN_DISTANCE && across > SWIPE_HORIZONTAL_RATIO * Math.abs(dy);
}

/** How far (points) a finger may wander and still count as having tapped. */
export const TAP_SLOP = 10;

/**
 * Whether a finger that ended `dx`, `dy` points from where it landed tapped,
 * rather than dragged.
 */
export function isTap(dx: number, dy: number): boolean {
  return Math.abs(dx) <= TAP_SLOP && Math.abs(dy) <= TAP_SLOP;
}
