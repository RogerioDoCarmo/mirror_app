import React from 'react';
import { renderHook } from '@testing-library/react-native';
import { useExpoFileViewStore } from '@/adapters/expo-file-system/ExpoFileViewStoreAdapter';
import { ViewStoreProvider, useViewStore } from './ViewStoreProvider';

jest.mock('@/adapters/expo-file-system/ExpoFileViewStoreAdapter', () => ({
  useExpoFileViewStore: jest.fn(),
}));

const mockUseExpoFileViewStore = jest.mocked(useExpoFileViewStore);

const mockPort = {
  flipped: { front: true, back: false },
  toggleFlipped: jest.fn(),
  controlsHidden: false,
  setControlsHidden: jest.fn(),
};

describe('ViewStoreProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseExpoFileViewStore.mockReturnValue(mockPort);
  });

  it('provides the adapter value to consumers via useViewStore', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(ViewStoreProvider, null, children);

    const { result } = renderHook(() => useViewStore(), { wrapper });

    expect(result.current).toBe(mockPort);
  });

  it('useViewStore throws when called outside a ViewStoreProvider', () => {
    // Suppress the expected React error boundary output in the test console.
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useViewStore())).toThrow(
      'useViewStore must be used inside a <ViewStoreProvider>',
    );

    consoleSpy.mockRestore();
  });
});
