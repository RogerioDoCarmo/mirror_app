import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import * as fc from 'fast-check';
import { useExpoCameraPermission } from '@/adapters/expo-camera/ExpoCameraPermissionAdapter';
import { CameraProvider } from '@/application/providers/CameraProvider';
import { ViewStoreProvider } from '@/application/providers/ViewStoreProvider';
import { useCamera } from './useCamera';

jest.mock('@/adapters/expo-camera/ExpoCameraPermissionAdapter', () => ({
  useExpoCameraPermission: jest.fn(),
}));

/** Names of the marker files on the fake device. */
const mockFiles = new Set<string>();

jest.mock('expo-file-system', () => ({
  Paths: { document: 'DOC_DIR' },
  File: jest.fn().mockImplementation((_dir: string, name: string) => ({
    get exists() {
      return mockFiles.has(name);
    },
    create: () => mockFiles.add(name),
    delete: () => mockFiles.delete(name),
  })),
}));

const mockUseExpoCameraPermission = jest.mocked(useExpoCameraPermission);

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(ViewStoreProvider, null, React.createElement(CameraProvider, null, children));

/**
 * Mounts the hook as on a fresh install: every generated case starts without
 * the choices the previous one saved.
 */
const setup = () => {
  mockFiles.clear();
  return renderHook(() => useCamera(), { wrapper });
};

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
        const { result, unmount } = setup();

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
          const { result, unmount } = setup();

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
        const { result, unmount } = setup();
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
