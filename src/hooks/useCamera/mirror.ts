import type { CameraFacing } from '@/core/domain/camera';

/**
 * Whether the preview of `facing` looks mirrored without any extra flip.
 *
 * Only the front camera does: it is rendered with the camera view's native
 * `mirror` option, like a bathroom mirror. The back camera shows the world as
 * it is.
 */
export function isNaturallyMirrored(facing: CameraFacing): boolean {
  return facing === 'front';
}
