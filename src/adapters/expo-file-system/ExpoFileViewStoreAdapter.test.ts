import { act, renderHook } from '@testing-library/react-native';
import { useExpoFileViewStore } from './ExpoFileViewStoreAdapter';

/** Names of the marker files that exist, and of those that fail on each operation. */
const mockExisting = new Set<string>();
const mockReadFails = new Set<string>();
const mockWriteFails = new Set<string>();
const mockDirectories: string[] = [];

jest.mock('expo-file-system', () => ({
  Paths: { document: 'DOC_DIR' },
  File: jest.fn().mockImplementation((dir: string, name: string) => {
    mockDirectories.push(dir);
    return {
      get exists() {
        if (mockReadFails.has(name)) throw new Error('storage unavailable');
        return mockExisting.has(name);
      },
      create: () => {
        if (mockWriteFails.has(name)) throw new Error('disk full');
        mockExisting.add(name);
      },
      delete: () => {
        if (mockWriteFails.has(name)) throw new Error('read only');
        mockExisting.delete(name);
      },
    };
  }),
}));

describe('useExpoFileViewStore', () => {
  beforeEach(() => {
    mockExisting.clear();
    mockReadFails.clear();
    mockWriteFails.clear();
    mockDirectories.length = 0;
  });

  it('starts with neither camera flipped when there are no markers', () => {
    const { result } = renderHook(() => useExpoFileViewStore());

    expect(result.current.flipped).toEqual({ front: false, back: false });
  });

  it.each([
    ['front-camera-flipped', { front: true, back: false }],
    ['back-camera-flipped', { front: false, back: true }],
  ])('reads %s from the document directory', (marker, expected) => {
    mockExisting.add(marker);

    const { result } = renderHook(() => useExpoFileViewStore());

    expect(result.current.flipped).toEqual(expected);
    expect(mockDirectories[0]).toBe('DOC_DIR');
  });

  it('writes a marker when a camera is flipped, and removes it when flipped back', () => {
    const { result } = renderHook(() => useExpoFileViewStore());

    act(() => {
      result.current.toggleFlipped('front');
    });
    expect(result.current.flipped).toEqual({ front: true, back: false });
    expect([...mockExisting]).toEqual(['front-camera-flipped']);

    act(() => {
      result.current.toggleFlipped('front');
    });
    expect(result.current.flipped).toEqual({ front: false, back: false });
    expect([...mockExisting]).toEqual([]);
  });

  it('remembers the back camera separately from the front one', () => {
    const { result } = renderHook(() => useExpoFileViewStore());

    act(() => {
      result.current.toggleFlipped('back');
    });

    expect(result.current.flipped).toEqual({ front: false, back: true });
    expect([...mockExisting]).toEqual(['back-camera-flipped']);
  });

  it('shows the natural look when storage cannot be read', () => {
    mockExisting.add('front-camera-flipped');
    mockReadFails.add('front-camera-flipped');

    const { result } = renderHook(() => useExpoFileViewStore());

    expect(result.current.flipped.front).toBe(false);
  });

  it('still flips for this session when storage cannot be written', () => {
    mockWriteFails.add('front-camera-flipped');
    const { result } = renderHook(() => useExpoFileViewStore());

    act(() => {
      result.current.toggleFlipped('front');
    });
    expect(result.current.flipped.front).toBe(true);

    act(() => {
      result.current.toggleFlipped('front');
    });
    expect(result.current.flipped.front).toBe(false);
  });

  it('keeps toggleFlipped stable across a flip', () => {
    const { result } = renderHook(() => useExpoFileViewStore());
    const first = result.current.toggleFlipped;

    act(() => {
      result.current.toggleFlipped('front');
    });

    expect(result.current.toggleFlipped).toBe(first);
  });

  describe('hidden buttons', () => {
    it('are shown by default', () => {
      const { result } = renderHook(() => useExpoFileViewStore());

      expect(result.current.controlsHidden).toBe(false);
    });

    it('are read from their own marker', () => {
      mockExisting.add('controls-hidden');

      const { result } = renderHook(() => useExpoFileViewStore());

      expect(result.current.controlsHidden).toBe(true);
      expect(result.current.flipped).toEqual({ front: false, back: false });
    });

    it('write the marker when hidden, and remove it when shown again', () => {
      const { result } = renderHook(() => useExpoFileViewStore());

      act(() => {
        result.current.setControlsHidden(true);
      });
      expect(result.current.controlsHidden).toBe(true);
      expect([...mockExisting]).toEqual(['controls-hidden']);

      act(() => {
        result.current.setControlsHidden(false);
      });
      expect(result.current.controlsHidden).toBe(false);
      expect([...mockExisting]).toEqual([]);
    });

    it('are shown when storage cannot be read, so nobody is left without them', () => {
      mockExisting.add('controls-hidden');
      mockReadFails.add('controls-hidden');

      const { result } = renderHook(() => useExpoFileViewStore());

      expect(result.current.controlsHidden).toBe(false);
    });

    it('still hide for this session when storage cannot be written', () => {
      mockWriteFails.add('controls-hidden');
      const { result } = renderHook(() => useExpoFileViewStore());

      act(() => {
        result.current.setControlsHidden(true);
      });

      expect(result.current.controlsHidden).toBe(true);
    });

    it('keep setControlsHidden stable across a change', () => {
      const { result } = renderHook(() => useExpoFileViewStore());
      const first = result.current.setControlsHidden;

      act(() => {
        result.current.setControlsHidden(true);
      });

      expect(result.current.setControlsHidden).toBe(first);
    });
  });
});
