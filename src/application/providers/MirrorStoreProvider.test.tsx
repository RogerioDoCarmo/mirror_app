import React from 'react';
import { renderHook } from '@testing-library/react-native';
import { useExpoFileMirrorStore } from '@/adapters/expo-file-system/ExpoFileMirrorStoreAdapter';
import { MirrorStoreProvider, useMirrorStore } from './MirrorStoreProvider';

jest.mock('@/adapters/expo-file-system/ExpoFileMirrorStoreAdapter', () => ({
  useExpoFileMirrorStore: jest.fn(),
}));

const mockUseExpoFileMirrorStore = jest.mocked(useExpoFileMirrorStore);

const mockPort = {
  flipped: { front: true, back: false },
  toggleFlipped: jest.fn(),
};

describe('MirrorStoreProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseExpoFileMirrorStore.mockReturnValue(mockPort);
  });

  it('provides the adapter value to consumers via useMirrorStore', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(MirrorStoreProvider, null, children);

    const { result } = renderHook(() => useMirrorStore(), { wrapper });

    expect(result.current).toBe(mockPort);
  });

  it('useMirrorStore throws when called outside a MirrorStoreProvider', () => {
    // Suppress the expected React error boundary output in the test console.
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useMirrorStore())).toThrow(
      'useMirrorStore must be used inside a <MirrorStoreProvider>',
    );

    consoleSpy.mockRestore();
  });
});
