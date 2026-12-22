import { renderHook } from '@testing-library/react-native';
import type { GestureResponderEvent } from 'react-native';
import type { SwipeResponderHandlers } from './useSwipeFlip';
import { useSwipeFlip } from './useSwipeFlip';

/** Builds a responder event whose touches sit at the given [x, y] screen points. */
function touchEvent(...points: [number, number][]): GestureResponderEvent {
  return {
    nativeEvent: { touches: points.map(([pageX, pageY]) => ({ pageX, pageY })) },
  } as unknown as GestureResponderEvent;
}

/** One finger landing at `from`, moving through `via` in turn, then lifting. */
function drag(handlers: SwipeResponderHandlers, from: [number, number], via: [number, number][]) {
  handlers.onResponderGrant(touchEvent(from));
  via.forEach((point) => {
    handlers.onResponderMove(touchEvent(point));
  });
  handlers.onResponderRelease(touchEvent());
}

describe('useSwipeFlip', () => {
  it('flips once after a long swipe to the right', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    drag(
      result.current,
      [100, 300],
      [
        [160, 300],
        [260, 305],
      ],
    );

    expect(onFlip).toHaveBeenCalledTimes(1);
  });

  it('flips after a long swipe to the left', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    drag(
      result.current,
      [300, 300],
      [
        [200, 300],
        [150, 290],
      ],
    );

    expect(onFlip).toHaveBeenCalledTimes(1);
  });

  it('measures the swipe from where the finger landed to where it ended', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    // Wanders far right, then comes back: the net movement is 10 points.
    drag(
      result.current,
      [100, 300],
      [
        [300, 300],
        [110, 300],
      ],
    );

    expect(onFlip).not.toHaveBeenCalled();
  });

  it.each([
    ['a short swipe', [100, 300], [[130, 300]]],
    ['a vertical drag', [100, 100], [[100, 400]]],
    ['a diagonal drag', [100, 100], [[220, 220]]],
    ['a tap with no movement', [100, 100], []],
  ] as const)('does not flip for %s', (_name, from, via) => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    drag(
      result.current,
      [...from],
      via.map((point) => [...point]),
    );

    expect(onFlip).not.toHaveBeenCalled();
  });

  it('does not flip when a second finger joined mid-swipe', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    result.current.onResponderGrant(touchEvent([100, 300]));
    result.current.onResponderMove(touchEvent([200, 300], [300, 300]));
    result.current.onResponderMove(touchEvent([300, 300]));
    result.current.onResponderRelease(touchEvent());

    expect(onFlip).not.toHaveBeenCalled();
  });

  it('forgets a gesture that was taken over, so it cannot flip later', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    result.current.onResponderGrant(touchEvent([100, 300]));
    result.current.onResponderMove(touchEvent([300, 300]));
    result.current.onResponderTerminate(touchEvent());
    result.current.onResponderRelease(touchEvent());

    expect(onFlip).not.toHaveBeenCalled();
  });

  it('flips once per swipe, not again on a later release', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    drag(result.current, [100, 300], [[300, 300]]);
    result.current.onResponderRelease(touchEvent());

    expect(onFlip).toHaveBeenCalledTimes(1);
  });

  it('ignores a grant that reports no finger position', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    result.current.onResponderGrant(touchEvent());
    result.current.onResponderMove(touchEvent([300, 300]));
    result.current.onResponderRelease(touchEvent());

    expect(onFlip).not.toHaveBeenCalled();
  });

  it('ignores moves that arrive without a grant', () => {
    const onFlip = jest.fn();
    const { result } = renderHook(() => useSwipeFlip(onFlip));

    result.current.onResponderMove(touchEvent([300, 300]));
    result.current.onResponderRelease(touchEvent());

    expect(onFlip).not.toHaveBeenCalled();
  });

  it('claims a single finger but not two', () => {
    const { result } = renderHook(() => useSwipeFlip(jest.fn()));

    expect(result.current.onStartShouldSetResponder(touchEvent([1, 1]))).toBe(true);
    expect(result.current.onStartShouldSetResponder(touchEvent([1, 1], [2, 2]))).toBe(false);
    expect(result.current.onStartShouldSetResponder(touchEvent())).toBe(false);
  });

  it('always agrees to give the touch up, so a pinch can take over', () => {
    const { result } = renderHook(() => useSwipeFlip(jest.fn()));

    expect(result.current.onResponderTerminationRequest(touchEvent([1, 1]))).toBe(true);
  });

  it('calls the latest callback, without rebuilding the handlers', () => {
    const first = jest.fn();
    const second = jest.fn();
    const { result, rerender } = renderHook(({ cb }: { cb: () => void }) => useSwipeFlip(cb), {
      initialProps: { cb: first },
    });
    const handlers = result.current;

    rerender({ cb: second });
    drag(handlers, [100, 300], [[300, 300]]);

    expect(result.current).toBe(handlers);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  describe('tap', () => {
    const setup = () => {
      const onFlip = jest.fn();
      const onTap = jest.fn();
      const { result } = renderHook(() => useSwipeFlip(onFlip, onTap));
      return { handlers: result.current, onFlip, onTap };
    };

    it('reports a finger that lands and lifts, or barely wanders', () => {
      const { handlers, onFlip, onTap } = setup();

      drag(handlers, [100, 300], []);
      drag(handlers, [100, 300], [[106, 308]]);

      expect(onTap).toHaveBeenCalledTimes(2);
      expect(onFlip).not.toHaveBeenCalled();
    });

    it('does not report a swipe or a drag as a tap', () => {
      const { handlers, onTap } = setup();

      drag(handlers, [100, 300], [[300, 300]]);
      drag(handlers, [100, 300], [[130, 300]]);
      drag(handlers, [100, 100], [[100, 400]]);

      expect(onTap).not.toHaveBeenCalled();
    });

    it('does not report a tap once a second finger joined', () => {
      const { handlers, onTap } = setup();

      handlers.onResponderGrant(touchEvent([100, 300]));
      handlers.onResponderMove(touchEvent([100, 300], [200, 300]));
      handlers.onResponderRelease(touchEvent());

      expect(onTap).not.toHaveBeenCalled();
    });

    it('does not report a tap when the pinch takes the gesture over', () => {
      const { handlers, onTap } = setup();

      handlers.onResponderGrant(touchEvent([100, 300]));
      handlers.onResponderTerminate(touchEvent());
      handlers.onResponderRelease(touchEvent());

      expect(onTap).not.toHaveBeenCalled();
    });

    it('calls the latest tap callback, without rebuilding the handlers', () => {
      const first = jest.fn();
      const second = jest.fn();
      const { result, rerender } = renderHook(
        ({ cb }: { cb: (() => void) | undefined }) => useSwipeFlip(jest.fn(), cb),
        { initialProps: { cb: first as (() => void) | undefined } },
      );
      const handlers = result.current;

      rerender({ cb: second });
      drag(handlers, [100, 300], []);
      rerender({ cb: undefined });
      drag(handlers, [100, 300], []);

      expect(result.current).toBe(handlers);
      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledTimes(1);
    });
  });
});
