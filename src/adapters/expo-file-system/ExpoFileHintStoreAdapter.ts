import { useCallback, useState } from 'react';
import type { IHintStorePort } from '@/core/ports/HintStorePort';
import { markerExists, writeMarker } from './markerFile';

/** Name of the empty file whose presence means the pinch-to-zoom hint has been shown. */
const ZOOM_HINT_MARKER = 'zoom-hint-seen';

/**
 * Name of the empty file whose presence means the flip hint has been shown.
 *
 * It is a file of its own, not a reuse of the zoom marker: people who installed
 * Miroji before the flip hint existed already have `zoom-hint-seen`, and they
 * should still be told about the flip button once.
 */
const FLIP_HINT_MARKER = 'flip-hint-seen';

/**
 * React hook adapter that implements {@link IHintStorePort} with one empty
 * marker file per hint (see {@link writeMarker}).
 *
 * A file system that cannot be read counts as "seen": a hint that could never
 * be remembered would be shown on every launch, which is worse than not showing
 * it at all. Failing to write a marker is deliberately silent: the worst outcome
 * is that the hint appears once more on the next launch.
 */
export function useExpoFileHintStore(): IHintStorePort {
  const [zoomHintSeen, setZoomHintSeen] = useState(() => markerExists(ZOOM_HINT_MARKER, true));
  const [flipHintSeen, setFlipHintSeen] = useState(() => markerExists(FLIP_HINT_MARKER, true));

  // Stryker disable ArrayDeclaration -- equivalent mutant: the callbacks close over nothing that changes, so [] and a non-empty dep list behave identically
  const markZoomHintSeen = useCallback(() => {
    setZoomHintSeen(true);
    writeMarker(ZOOM_HINT_MARKER);
  }, []);

  const markFlipHintSeen = useCallback(() => {
    setFlipHintSeen(true);
    writeMarker(FLIP_HINT_MARKER);
  }, []);
  // Stryker restore ArrayDeclaration

  return { zoomHintSeen, markZoomHintSeen, flipHintSeen, markFlipHintSeen };
}
