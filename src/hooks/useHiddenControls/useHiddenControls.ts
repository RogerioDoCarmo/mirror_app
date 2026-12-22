import { useCallback, useEffect, useState } from 'react';
import { useViewStore } from '@/application/providers/ViewStoreProvider';

/** How long (ms) "Tap to show the buttons" stays on screen. */
export const RESTORE_HINT_DURATION_MS = 5000;

/** What {@link useHiddenControls} returns. */
export type UseHiddenControlsReturn = {
  /** `true` while the on-screen buttons are hidden. */
  hidden: boolean;
  /** Hides the buttons, and says how to get them back. */
  hide: () => void;
  /** Brings the buttons back. */
  show: () => void;
  /** `true` while the message saying how to get the buttons back is on screen. */
  hintVisible: boolean;
};

/**
 * Lets the user clear the buttons off the preview, and remembers it.
 *
 * The choice is kept by the view store ({@link useViewStore}), so someone who
 * hid the buttons still has them hidden on the next launch. So that the screen
 * then does not look broken, the way back is shown for
 * {@link RESTORE_HINT_DURATION_MS} every time the buttons are hidden, and again
 * on each launch that starts with them hidden.
 *
 * @param ready `true` once the camera is on screen and the message can be read.
 */
export function useHiddenControls(ready: boolean): UseHiddenControlsReturn {
  const { controlsHidden, setControlsHidden } = useViewStore();
  const [hintDone, setHintDone] = useState(false);
  const hintVisible = controlsHidden && ready && !hintDone;

  useEffect(() => {
    if (!hintVisible) return;
    const id = setTimeout(() => {
      setHintDone(true);
    }, RESTORE_HINT_DURATION_MS);
    return () => {
      clearTimeout(id);
    };
  }, [hintVisible]);

  // Stryker disable ArrayDeclaration -- equivalent mutant: the view store keeps setControlsHidden stable, so [] behaves identically
  const hide = useCallback(() => {
    setHintDone(false);
    setControlsHidden(true);
  }, [setControlsHidden]);

  const show = useCallback(() => {
    setControlsHidden(false);
  }, [setControlsHidden]);
  // Stryker restore ArrayDeclaration

  return { hidden: controlsHidden, hide, show, hintVisible };
}
