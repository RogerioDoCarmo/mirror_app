import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { HideControlsButton } from './HideControlsButton';

describe('HideControlsButton', () => {
  it('is a button with the given name, test id by default "hide-controls-button"', () => {
    render(<HideControlsButton label="Hide buttons" onPress={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Hide buttons' })).toBeTruthy();
    expect(screen.getByTestId('hide-controls-button')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    render(<HideControlsButton label="Hide buttons" onPress={onPress} testID="eye" />);

    fireEvent.press(screen.getByTestId('eye'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
