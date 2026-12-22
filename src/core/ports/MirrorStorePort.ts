import type { CameraFacing } from '@/core/domain/camera';

/**
 * Port for remembering, on this device, how the user wants each camera shown.
 *
 * The application layer depends on this interface; adapters (e.g.
 * `useExpoFileMirrorStore`) implement it. Nothing here is personal data: each
 * camera has one "flipped or not" flag that never leaves the device.
 */
export interface IMirrorStorePort {
  /**
   * For each camera, `true` when the user has flipped its preview away from the
   * camera's natural look. `false` for someone who never did.
   */
  flipped: Readonly<Record<CameraFacing, boolean>>;
  /** Flips `facing` away from its natural look, or back again, and remembers it. */
  toggleFlipped: (facing: CameraFacing) => void;
}
