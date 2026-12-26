import React from 'react';
import { FloatingIconButton } from '@/components/FloatingIconButton';

/** Props accepted by the {@link HideControlsButton} component. */
type Props = Readonly<{
  /** Localised accessible name, for example "Hide buttons". */
  label: string;
  /** Callback invoked when the button is pressed. */
  onPress: () => void;
  /** Test identifier forwarded to the root `Pressable`. Defaults to `"hide-controls-button"`. */
  testID?: string;
}>;

/**
 * Round icon button that clears the buttons off the preview.
 *
 * A {@link FloatingIconButton} showing the crossed eye known from password
 * fields. Positioning is left to the parent.
 */
export function HideControlsButton({ label, onPress, testID = 'hide-controls-button' }: Props) {
  return (
    <FloatingIconButton icon="eye-off-outline" label={label} onPress={onPress} testID={testID} />
  );
}
