import type { CameraFacing } from '@/core/domain/camera';

/**
 * Port for remembering, on this device, how the user likes the screen: whether
 * each camera is shown flipped, and whether the buttons are hidden.
 *
 * The application layer depends on this interface; adapters (e.g.
 * `useExpoFileViewStore`) implement it. Nothing here is personal data: each
 * value is a yes-or-no flag that the app never sends anywhere.
 */
export interface IViewStorePort {
  /**
   * For each camera, `true` when the user has flipped its preview away from the
   * camera's natural look. `false` for someone who never did.
   */
  flipped: Readonly<Record<CameraFacing, boolean>>;
  /** Flips `facing` away from its natural look, or back again, and remembers it. */
  toggleFlipped: (facing: CameraFacing) => void;
  /** `true` while the user has the on-screen buttons hidden. */
  controlsHidden: boolean;
  /** Hides or shows the on-screen buttons, and remembers it. */
  setControlsHidden: (hidden: boolean) => void;
}
