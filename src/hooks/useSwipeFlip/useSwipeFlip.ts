import { useEffect, useMemo, useRef } from 'react';
import type { GestureResponderEvent, ViewProps } from 'react-native';
import { isFlipSwipe, isTap } from './swipe';

/** Responder props to spread on the `View` that should react to the swipe. */
export type SwipeResponderHandlers = {
  [
    K in
      | 'onStartShouldSetResponder'
      | 'onResponderGrant'
      | 'onResponderMove'
      | 'onResponderRelease'
      | 'onResponderTerminate'
      | 'onResponderTerminationRequest'
  ]: NonNullable<ViewProps[K]>;
};

/** A finger position on the screen, in points. */
type Point = Readonly<{ x: number; y: number }>;

/** Where a one-finger gesture began and where its finger was last seen. */
type Track = { readonly start: Point; last: Point };

/** The position of the first finger down. */
function firstTouch(event: GestureResponderEvent): Point | undefined {
  const [touch] = event.nativeEvent.touches;
  return touch && { x: touch.pageX, y: touch.pageY };
}

/**
 * Turns a one-finger sideways swipe into a call to `onFlip`.
 *
 * Built on React Native's responder system, like `usePinchZoom`, so it needs no
 * gesture library. Spread the handlers on a `View` that sits INSIDE the pinch
 * area: the swipe claims a single finger, and when a second finger lands the
 * pinch around it takes the gesture over, because {@link SwipeResponderHandlers}
 * always agrees to give it up. The pinch must be the parent: React Native offers
 * a new finger only to the ancestors of the view holding the gesture, never to
 * its descendants. A gesture that ever had two fingers never flips.
 *
 * The same handlers report a one-finger tap, because they are the ones holding
 * the finger: a separate touchable on the preview would have to hand the gesture
 * back and forth with the swipe.
 *
 * @param onFlip - Called once for each completed swipe, however it is directed.
 * @param onTap - Called when a single finger lands and lifts about where it was.
 * @returns Responder handlers to spread on the swipeable `View`.
 */
export function useSwipeFlip(onFlip: () => void, onTap?: () => void): SwipeResponderHandlers {
  // Read at release time, so a new callback each render does not rebuild the handlers.
  const onFlipRef = useRef(onFlip);
  const onTapRef = useRef(onTap);
  useEffect(() => {
    onFlipRef.current = onFlip;
    onTapRef.current = onTap;
  }, [onFlip, onTap]);
  const trackRef = useRef<Track | null>(null);

  // Stryker disable ArrayDeclaration -- equivalent mutant: the handlers only touch refs, which never change, so [] and [dep] behave identically
  return useMemo<SwipeResponderHandlers>(() => {
    const forget = () => {
      trackRef.current = null;
    };

    return {
      onStartShouldSetResponder: (event) => event.nativeEvent.touches.length === 1,
      onResponderGrant: (event) => {
        const point = firstTouch(event);
        trackRef.current = point ? { start: point, last: point } : null;
      },
      onResponderMove: (event) => {
        const track = trackRef.current;
        if (!track) {
          return;
        }
        const point = firstTouch(event);
        if (event.nativeEvent.touches.length === 1 && point) {
          track.last = point;
        } else {
          // A second finger joined: this is a pinch, not a swipe.
          forget();
        }
      },
      onResponderRelease: () => {
        const track = trackRef.current;
        forget();
        if (!track) {
          return;
        }
        const dx = track.last.x - track.start.x;
        const dy = track.last.y - track.start.y;
        if (isFlipSwipe(dx, dy)) {
          onFlipRef.current();
        } else if (isTap(dx, dy)) {
          onTapRef.current?.();
        }
      },
      onResponderTerminate: forget,
      // Nothing else on screen needs the touch, but the pinch must be able to take it.
      onResponderTerminationRequest: () => true,
    };
  }, []);
  // Stryker restore ArrayDeclaration
}
