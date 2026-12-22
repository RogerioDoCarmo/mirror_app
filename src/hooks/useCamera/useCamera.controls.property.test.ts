import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import * as fc from 'fast-check';
import { useExpoCameraPermission } from '@/adapters/expo-camera/ExpoCameraPermissionAdapter';
import { CameraProvider } from '@/application/providers/CameraProvider';
import { MirrorStoreProvider } from '@/application/providers/MirrorStoreProvider';
import { useCamera } from './useCamera';

jest.mock('@/adapters/expo-camera/ExpoCameraPermissionAdapter', () => ({
  useExpoCameraPermission: jest.fn(),
}));

const mockUseExpoCameraPermission = jest.mocked(useExpoCameraPermission);

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(
    MirrorStoreProvider,
    null,
    React.createElement(CameraProvider, null, children),
  );

describe('useCamera — facing and mirror property tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseExpoCameraPermission.mockReturnValue({
      permission: null,
      requestPermission: jest.fn(),
    });
  });

  it('is back-facing after an odd number of switches and front-facing after an even number', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 12 }), (switches) => {
        const { result, unmount } = renderHook(() => useCamera(), { wrapper });

        for (let i = 0; i < switches; i++) {
          act(() => {
            result.current.toggleFacing();
          });
        }

        expect(result.current.facing).toBe(switches % 2 === 0 ? 'front' : 'back');

        unmount();
      }),
    );
  });

  it('flips the preview exactly when the mirror toggle was pressed an odd number of times', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 6 }),
        fc.integer({ min: 0, max: 6 }),
        (switches, mirrorToggles) => {
          const { result, unmount } = renderHook(() => useCamera(), { wrapper });

          for (let i = 0; i < switches; i++) {
            act(() => {
              result.current.toggleFacing();
            });
          }
          // Each camera keeps its own choice and these toggles all hit the current one.
          for (let i = 0; i < mirrorToggles; i++) {
            act(() => {
              result.current.toggleMirrored();
            });
          }

          expect(result.current.previewFlipped).toBe(mirrorToggles % 2 === 1);
          expect(result.current.zoom).toBe(0);

          unmount();
        },
      ),
    );
  });

  it('leaves each camera flipped exactly when it was toggled an odd number of times', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom('switch', 'mirror'), { maxLength: 12 }), (actions) => {
        const { result, unmount } = renderHook(() => useCamera(), { wrapper });
        const toggles = { front: 0, back: 0 };

        for (const action of actions) {
          act(() => {
            if (action === 'switch') {
              result.current.toggleFacing();
            } else {
              toggles[result.current.facing] += 1;
              result.current.toggleMirrored();
            }
          });
          expect(result.current.previewFlipped).toBe(toggles[result.current.facing] % 2 === 1);
        }

        unmount();
      }),
    );
  });
});
