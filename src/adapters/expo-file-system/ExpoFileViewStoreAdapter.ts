import { useCallback, useState } from 'react';
import type { CameraFacing } from '@/core/domain/camera';
import type { IViewStorePort } from '@/core/ports/ViewStorePort';
import { deleteMarker, markerExists, writeMarker } from './markerFile';

/** Name of the empty file whose presence means a camera's preview is flipped. */
const FLIPPED_MARKERS: Record<CameraFacing, string> = {
  front: 'front-camera-flipped',
  back: 'back-camera-flipped',
};

/** Name of the empty file whose presence means the on-screen buttons are hidden. */
const CONTROLS_HIDDEN_MARKER = 'controls-hidden';

/**
 * React hook adapter that implements {@link IViewStorePort} with one empty
 * marker file per flipped camera, and one while the buttons are hidden.
 *
 * A file system that cannot be read counts as "not flipped, buttons shown", what
 * a new user gets. Failing to write is deliberately silent: the choice still
 * applies until the app is closed.
 */
export function useExpoFileViewStore(): IViewStorePort {
  const [flipped, setFlipped] = useState<Record<CameraFacing, boolean>>(() => ({
    front: markerExists(FLIPPED_MARKERS.front, false),
    back: markerExists(FLIPPED_MARKERS.back, false),
  }));

  // Stryker disable ArrayDeclaration -- equivalent mutant: the callback closes over nothing that changes, so [] and a non-empty dep list behave identically
  const toggleFlipped = useCallback((facing: CameraFacing) => {
    // Writing and deleting are both safe to repeat, so React may run this twice.
    setFlipped((current) => {
      const next = !current[facing];
      (next ? writeMarker : deleteMarker)(FLIPPED_MARKERS[facing]);
      return { ...current, [facing]: next };
    });
  }, []);
  // Stryker restore ArrayDeclaration

  const [controlsHidden, setHidden] = useState(() => markerExists(CONTROLS_HIDDEN_MARKER, false));

  // Stryker disable ArrayDeclaration -- equivalent mutant: the callback closes over nothing that changes, so [] and a non-empty dep list behave identically
  const setControlsHidden = useCallback((hidden: boolean) => {
    setHidden(hidden);
    (hidden ? writeMarker : deleteMarker)(CONTROLS_HIDDEN_MARKER);
  }, []);
  // Stryker restore ArrayDeclaration

  return { flipped, toggleFlipped, controlsHidden, setControlsHidden };
}
