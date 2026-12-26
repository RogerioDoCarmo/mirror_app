import React from 'react';
import type { GestureResponderEvent } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useExpoCameraPermission } from '@/adapters/expo-camera/ExpoCameraPermissionAdapter';
import { useExpoFileHintStore } from '@/adapters/expo-file-system/ExpoFileHintStoreAdapter';
import { useExpoLocalization } from '@/adapters/expo-localization/ExpoLocalizationAdapter';
import { CameraProvider } from '@/application/providers/CameraProvider';
import { HintStoreProvider } from '@/application/providers/HintStoreProvider';
import { LocaleProvider } from '@/application/providers/LocaleProvider';
import { ViewStoreProvider } from '@/application/providers/ViewStoreProvider';
import type { TranslationKey } from '@/core/domain/translations';
import { useCamera } from '@/hooks/useCamera';
import type { PinchResponderHandlers } from '@/hooks/usePinchZoom';
import type { SwipeResponderHandlers } from '@/hooks/useSwipeFlip';
import { en } from '@/i18n/translations/en';
import { MirrorScreen } from './MirrorScreen';

// Unlike MirrorScreen.test.tsx this file keeps the real useCamera hook (wrapped
// in a spy so the pinch handlers it hands to the screen can be driven), so it
// covers the whole path from a tap or a pinch to the props on the camera view.

jest.mock('@/hooks/useCamera', () => {
  const actual = jest.requireActual<typeof import('@/hooks/useCamera')>('@/hooks/useCamera');
  return { useCamera: jest.fn(actual.useCamera) };
});

jest.mock('@/adapters/expo-camera/ExpoCameraPermissionAdapter', () => ({
  useExpoCameraPermission: jest.fn(),
}));

jest.mock('@/adapters/expo-localization/ExpoLocalizationAdapter', () => ({
  useExpoLocalization: jest.fn(),
}));

jest.mock('@/adapters/expo-file-system/ExpoFileHintStoreAdapter', () => ({
  useExpoFileHintStore: jest.fn(),
}));

jest.mock('expo-camera', () => {
  const mockReact = require('react') as typeof import('react');
  const MockCameraView = ({
    testID,
    facing,
    zoom,
    mirror,
    enableTorch,
  }: {
    testID?: string;
    facing?: string;
    zoom?: number;
    mirror?: boolean;
    enableTorch?: boolean;
  }) =>
    // The 'View' host component is what React Native's View renders, and unlike
    // View itself it accepts the camera-specific props asserted on below.
    mockReact.createElement('View', {
      testID: testID ?? 'camera-view',
      facing,
      zoom,
      mirror,
      enableTorch,
    });
  return { CameraView: MockCameraView };
});

// The mirror store is real, on top of this fake file system.
/** Names of the marker files on the fake device; they outlive an unmount, as a restart would. */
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

const mockUseCamera = jest.mocked(useCamera);
const mockUseExpoCameraPermission = jest.mocked(useExpoCameraPermission);
const mockUseExpoLocalization = jest.mocked(useExpoLocalization);
const mockUseExpoFileHintStore = jest.mocked(useExpoFileHintStore);
const mockMarkZoomHintSeen = jest.fn();
const mockMarkFlipHintSeen = jest.fn();

/** What the hint store reports for someone who has / has not seen each hint. */
const hintStore = (zoomHintSeen: boolean, flipHintSeen: boolean) => ({
  zoomHintSeen,
  markZoomHintSeen: mockMarkZoomHintSeen,
  flipHintSeen,
  markFlipHintSeen: mockMarkFlipHintSeen,
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    }}
  >
    <LocaleProvider>
      <HintStoreProvider>
        <ViewStoreProvider>
          <CameraProvider>{children}</CameraProvider>
        </ViewStoreProvider>
      </HintStoreProvider>
    </LocaleProvider>
  </SafeAreaProvider>
);

const fingers = (distance: number) =>
  ({
    nativeEvent: {
      touches: [
        { pageX: 100, pageY: 300 },
        { pageX: 100 + distance, pageY: 300 },
      ],
    },
  }) as unknown as GestureResponderEvent;

/** Drives the handlers the screen received from the real hook: fingers `from` apart, then `to`, then lift. */
const pinch = (from: number, to: number) => {
  const results = mockUseCamera.mock.results;
  const latest = results[results.length - 1]!;
  if (latest.type !== 'return') {
    throw new Error('useCamera threw');
  }
  const { pinchHandlers } = latest.value;
  act(() => {
    pinchHandlers.onResponderGrant(fingers(from));
    pinchHandlers.onResponderMove(fingers(to));
    pinchHandlers.onResponderRelease(fingers(to));
  });
};

/** One finger at the given [x, y] point. */
const finger = (x: number, y: number) =>
  ({ nativeEvent: { touches: [{ pageX: x, pageY: y }] } }) as unknown as GestureResponderEvent;

/**
 * A one-finger drag across the preview: lands at `from`, moves to `to`, lifts.
 * Calls the screen's responder props directly, as the pinch helper does, because
 * `fireEvent` would first ask `onStartShouldSetResponder` for a claim with no event.
 */
const swipe = (from: [number, number], to: [number, number]) => {
  const area = screen.getByTestId('swipe-flip-area') as unknown as {
    props: SwipeResponderHandlers;
  };
  const handlers = area.props;
  act(() => {
    handlers.onResponderGrant(finger(...from));
    handlers.onResponderMove(finger(...to));
    handlers.onResponderRelease(finger(...to));
  });
};

/** The part of a rendered element the negotiation test walks: its parent, kind and props. */
type TestNode = {
  readonly parent: TestNode | null;
  readonly type: unknown;
  readonly props: Record<string, unknown>;
};

const FLIPPED = { transform: [{ scaleX: -1 }] };

describe('MirrorScreen — controls end to end', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFiles.clear();
    mockUseExpoLocalization.mockReturnValue({
      locale: 'en',
      t: (key: TranslationKey) => en[key],
    });
    mockUseExpoCameraPermission.mockReturnValue({
      permission: { granted: true, canAskAgain: true },
      requestPermission: jest.fn(),
    });
    // A returning user by default; the hint tests below make it a new one.
    mockUseExpoFileHintStore.mockReturnValue(hintStore(true, true));
  });

  it('starts as a mirror: front camera, mirrored, unzoomed, not flipped', () => {
    render(<MirrorScreen />, { wrapper });

    expect(screen.getByTestId('camera-view')).toHaveProp('facing', 'front');
    expect(screen.getByTestId('camera-view')).toHaveProp('mirror', true);
    expect(screen.getByTestId('camera-view')).toHaveProp('zoom', 0);
    expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
  });

  it('zooms the camera view as the fingers spread, and keeps the zoom between pinches', () => {
    render(<MirrorScreen />, { wrapper });

    pinch(100, 160);
    expect(screen.getByTestId('camera-view')).toHaveProp('zoom', expect.closeTo(0.3, 10));

    pinch(100, 140);
    expect(screen.getByTestId('camera-view')).toHaveProp('zoom', expect.closeTo(0.5, 10));
  });

  it('switches to the back camera, un-mirrors the native preview and resets the zoom', () => {
    render(<MirrorScreen />, { wrapper });
    pinch(100, 160);

    fireEvent.press(screen.getByTestId('camera-flip-button'));

    expect(screen.getByTestId('camera-view')).toHaveProp('facing', 'back');
    expect(screen.getByTestId('camera-view')).toHaveProp('mirror', false);
    expect(screen.getByTestId('camera-view')).toHaveProp('zoom', 0);
    expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
  });

  it('shows the view others see by flipping the preview, and back again', () => {
    render(<MirrorScreen />, { wrapper });

    fireEvent.press(screen.getByTestId('mirror-toggle-button'));

    expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
    expect(screen.getByRole('button', { name: 'Show mirror view' })).toBeTruthy();

    fireEvent.press(screen.getByTestId('mirror-toggle-button'));

    expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
    expect(screen.getByRole('button', { name: 'Show as others see you' })).toBeTruthy();
  });

  it('can mirror the back camera too', () => {
    render(<MirrorScreen />, { wrapper });
    fireEvent.press(screen.getByTestId('camera-flip-button'));

    fireEvent.press(screen.getByTestId('mirror-toggle-button'));

    expect(screen.getByTestId('camera-view')).toHaveProp('facing', 'back');
    expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
  });

  it('shows each camera as it was last shown, after a switch and after a restart', () => {
    const { unmount } = render(<MirrorScreen />, { wrapper });
    fireEvent.press(screen.getByTestId('mirror-toggle-button')); // front, flipped
    fireEvent.press(screen.getByTestId('camera-flip-button')); // back, untouched
    expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
    fireEvent.press(screen.getByTestId('camera-flip-button')); // front
    expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
    unmount();

    render(<MirrorScreen />, { wrapper });

    expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
    expect(screen.getByRole('button', { name: 'Show mirror view' })).toBeTruthy();
  });

  it('forgets a flip the user undid before restarting', () => {
    const { unmount } = render(<MirrorScreen />, { wrapper });
    fireEvent.press(screen.getByTestId('mirror-toggle-button'));
    fireEvent.press(screen.getByTestId('mirror-toggle-button'));
    unmount();

    render(<MirrorScreen />, { wrapper });

    expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
  });

  it('keeps pinch zoom working while the preview is flipped', () => {
    render(<MirrorScreen />, { wrapper });
    fireEvent.press(screen.getByTestId('mirror-toggle-button'));

    pinch(100, 160);

    expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
    expect(screen.getByTestId('camera-view')).toHaveProp('zoom', expect.closeTo(0.3, 10));
  });

  it('hands a swipe over to the pinch when a second finger lands, as React Native negotiates it', () => {
    render(<MirrorScreen />, { wrapper });
    // React Native offers a new finger only to the ANCESTORS of the view that
    // holds the gesture, never to its descendants. A finger is down, so the swipe
    // view holds it: the pinch can only win if it is one of that view's parents.
    const holder = screen.getByTestId('swipe-flip-area') as unknown as TestNode;
    const parents: TestNode[] = [];
    for (let node = holder.parent; node; node = node.parent) {
      if (typeof node.type === 'string') {
        parents.push(node);
      }
    }

    const claimants = parents.filter((node) =>
      (node.props as Partial<PinchResponderHandlers>).onStartShouldSetResponder?.(fingers(100)),
    );

    expect(claimants.map((node) => node.props.testID)).toEqual(['pinch-zoom-area']);
    const swipeHandlers = holder.props as unknown as SwipeResponderHandlers;
    expect(swipeHandlers.onResponderTerminationRequest(fingers(100))).toBe(true);
    // The pinch that took over then zooms the preview.
    const pinchHandlers = claimants[0]!.props as unknown as PinchResponderHandlers;
    act(() => {
      pinchHandlers.onResponderGrant(fingers(100));
      pinchHandlers.onResponderMove(fingers(160));
    });
    expect(screen.getByTestId('camera-view')).toHaveProp('zoom', expect.closeTo(0.3, 10));
  });

  it('offers the flashlight on the back camera only, and never leaves it lit across a switch', () => {
    render(<MirrorScreen />, { wrapper });
    expect(screen.queryByTestId('torch-button')).toBeNull();
    expect(screen.getByTestId('camera-view')).toHaveProp('enableTorch', false);

    fireEvent.press(screen.getByTestId('camera-flip-button')); // back
    expect(screen.getByTestId('torch-button')).toBeTruthy();
    expect(screen.getByTestId('camera-view')).toHaveProp('enableTorch', false);

    fireEvent.press(screen.getByTestId('torch-button'));
    expect(screen.getByTestId('camera-view')).toHaveProp('enableTorch', true);
    expect(screen.getByRole('button', { name: 'Turn flashlight off' })).toBeTruthy();

    fireEvent.press(screen.getByTestId('camera-flip-button')); // front
    expect(screen.queryByTestId('torch-button')).toBeNull();
    expect(screen.getByTestId('camera-view')).toHaveProp('enableTorch', false);

    fireEvent.press(screen.getByTestId('camera-flip-button')); // back again
    expect(screen.getByTestId('camera-view')).toHaveProp('enableTorch', false);
    expect(screen.getByRole('button', { name: 'Turn flashlight on' })).toBeTruthy();
  });

  describe('hiding the buttons', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    const hide = () => {
      fireEvent.press(screen.getByTestId('hide-controls-button'));
    };

    /** A finger lands and lifts in the middle of the preview. */
    const tap = () => {
      swipe([200, 400], [200, 400]);
    };

    const expectButtons = (shown: boolean) => {
      for (const id of ['camera-flip-button', 'mirror-toggle-button', 'hide-controls-button']) {
        expect(screen.queryByTestId(id) !== null).toBe(shown);
      }
    };

    it('clears every button, the eye included, and says how to get them back', () => {
      render(<MirrorScreen />, { wrapper });

      hide();

      expectButtons(false);
      expect(screen.queryByTestId('torch-button')).toBeNull();
      expect(screen.getByText('Tap for buttons')).toBeTruthy();
    });

    it('brings them back with a tap anywhere, without flipping the view', () => {
      render(<MirrorScreen />, { wrapper });
      hide();

      tap();

      expectButtons(true);
      expect(screen.queryByTestId('restore-hint')).toBeNull();
      expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
    });

    it('brings them back for a screen reader user through the unseen button', () => {
      render(<MirrorScreen />, { wrapper });
      hide();

      fireEvent.press(screen.getByRole('button', { name: 'Show buttons' }));

      expect(screen.queryByTestId('show-controls-button')).toBeNull();
      expectButtons(true);
    });

    it('still flips with a swipe and zooms with a pinch, and keeps the buttons away', () => {
      render(<MirrorScreen />, { wrapper });
      hide();

      swipe([300, 400], [100, 400]);
      pinch(100, 160);

      expectButtons(false);
      expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
      expect(screen.getByTestId('camera-view')).toHaveProp('zoom', expect.closeTo(0.3, 10));
    });

    it('says how to get them back only the first time in a run', () => {
      render(<MirrorScreen />, { wrapper });
      hide();
      tap();

      hide();

      expectButtons(false);
      expect(screen.queryByTestId('restore-hint')).toBeNull();
    });

    it('keeps them hidden after a restart, and says again how to get them back', () => {
      const { unmount } = render(<MirrorScreen />, { wrapper });
      hide();
      unmount();

      render(<MirrorScreen />, { wrapper });

      expectButtons(false);
      expect(screen.getByTestId('restore-hint')).toBeTruthy();
    });

    it('takes the message away after a few seconds', () => {
      jest.useFakeTimers();
      render(<MirrorScreen />, { wrapper });
      hide();

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(screen.queryByTestId('restore-hint')).toBeNull();
      expectButtons(false);
    });

    it('holds the one-time hints back while the buttons are hidden', () => {
      mockUseExpoFileHintStore.mockReturnValue(hintStore(false, false));
      render(<MirrorScreen />, { wrapper });

      hide();

      expect(screen.queryByTestId('zoom-hint')).toBeNull();
      expect(screen.queryByTestId('flip-hint')).toBeNull();
      expect(mockMarkFlipHintSeen).not.toHaveBeenCalled();
    });
  });

  describe('zoom hint', () => {
    // Has seen the flip hint, so only the zoom hint is in play.
    const asNewUser = () => mockUseExpoFileHintStore.mockReturnValue(hintStore(false, true));

    afterEach(() => {
      jest.useRealTimers();
    });

    it('is shown to a new user and recorded as seen', () => {
      asNewUser();

      render(<MirrorScreen />, { wrapper });

      expect(screen.getByText('Pinch to zoom')).toBeTruthy();
      expect(mockMarkZoomHintSeen).toHaveBeenCalledTimes(1);
    });

    it('is not shown to a returning user', () => {
      render(<MirrorScreen />, { wrapper });

      expect(screen.queryByTestId('zoom-hint')).toBeNull();
      expect(mockMarkZoomHintSeen).not.toHaveBeenCalled();
    });

    it('is not shown while the camera permission is still being asked for', () => {
      asNewUser();
      mockUseExpoCameraPermission.mockReturnValue({
        permission: { granted: false, canAskAgain: true },
        requestPermission: jest.fn(),
      });

      render(<MirrorScreen />, { wrapper });

      expect(screen.queryByTestId('zoom-hint')).toBeNull();
      expect(mockMarkZoomHintSeen).not.toHaveBeenCalled();
    });

    it('disappears once the user pinches', () => {
      asNewUser();
      render(<MirrorScreen />, { wrapper });

      pinch(100, 160);

      expect(screen.queryByTestId('zoom-hint')).toBeNull();
      expect(screen.getByTestId('camera-view')).toHaveProp('zoom', expect.closeTo(0.3, 10));
    });

    it('disappears by itself after a few seconds', () => {
      jest.useFakeTimers();
      asNewUser();
      render(<MirrorScreen />, { wrapper });
      expect(screen.getByTestId('zoom-hint')).toBeTruthy();

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(screen.queryByTestId('zoom-hint')).toBeNull();
    });
  });

  describe('flip hint', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    it('is shown to someone who has seen the zoom hint before, and recorded as seen', () => {
      mockUseExpoFileHintStore.mockReturnValue(hintStore(true, false));

      render(<MirrorScreen />, { wrapper });

      expect(screen.getByText('Swipe to see yourself as others do')).toBeTruthy();
      expect(mockMarkFlipHintSeen).toHaveBeenCalledTimes(1);
      expect(mockMarkZoomHintSeen).not.toHaveBeenCalled();
    });

    it('is not shown to someone who has seen it', () => {
      render(<MirrorScreen />, { wrapper });

      expect(screen.queryByTestId('flip-hint')).toBeNull();
      expect(mockMarkFlipHintSeen).not.toHaveBeenCalled();
    });

    it('is not shown while the camera permission is still being asked for', () => {
      mockUseExpoFileHintStore.mockReturnValue(hintStore(true, false));
      mockUseExpoCameraPermission.mockReturnValue({
        permission: { granted: false, canAskAgain: true },
        requestPermission: jest.fn(),
      });

      render(<MirrorScreen />, { wrapper });

      expect(screen.queryByTestId('flip-hint')).toBeNull();
      expect(mockMarkFlipHintSeen).not.toHaveBeenCalled();
    });

    it('waits for the zoom hint to go away, so a new user never sees both at once', () => {
      jest.useFakeTimers();
      mockUseExpoFileHintStore.mockReturnValue(hintStore(false, false));
      render(<MirrorScreen />, { wrapper });
      expect(screen.getByTestId('zoom-hint')).toBeTruthy();
      expect(screen.queryByTestId('flip-hint')).toBeNull();
      expect(mockMarkFlipHintSeen).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(screen.queryByTestId('zoom-hint')).toBeNull();
      expect(screen.getByTestId('flip-hint')).toBeTruthy();
      expect(mockMarkFlipHintSeen).toHaveBeenCalledTimes(1);
    });

    it('follows the zoom hint at once when the user pinches', () => {
      mockUseExpoFileHintStore.mockReturnValue(hintStore(false, false));
      render(<MirrorScreen />, { wrapper });

      pinch(100, 160);

      expect(screen.queryByTestId('zoom-hint')).toBeNull();
      expect(screen.getByTestId('flip-hint')).toBeTruthy();
    });

    it('disappears by itself after a few seconds', () => {
      jest.useFakeTimers();
      mockUseExpoFileHintStore.mockReturnValue(hintStore(true, false));
      render(<MirrorScreen />, { wrapper });
      expect(screen.getByTestId('flip-hint')).toBeTruthy();

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(screen.queryByTestId('flip-hint')).toBeNull();
    });

    it('disappears when the user presses the mirror toggle, which still flips the view', () => {
      mockUseExpoFileHintStore.mockReturnValue(hintStore(true, false));
      render(<MirrorScreen />, { wrapper });

      fireEvent.press(screen.getByTestId('mirror-toggle-button'));

      expect(screen.queryByTestId('flip-hint')).toBeNull();
      expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
    });

    it('disappears when the user swipes, which flips the view', () => {
      mockUseExpoFileHintStore.mockReturnValue(hintStore(true, false));
      render(<MirrorScreen />, { wrapper });

      swipe([60, 300], [260, 300]);

      expect(screen.queryByTestId('flip-hint')).toBeNull();
      expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
    });

    it('stays up when the user switches camera instead', () => {
      mockUseExpoFileHintStore.mockReturnValue(hintStore(true, false));
      render(<MirrorScreen />, { wrapper });

      fireEvent.press(screen.getByTestId('camera-flip-button'));

      expect(screen.getByTestId('flip-hint')).toBeTruthy();
    });
  });

  describe('swipe to flip', () => {
    const renderScreen = () => render(<MirrorScreen />, { wrapper });

    it('flips the view with a swipe in either direction, and back again', () => {
      renderScreen();
      swipe([60, 300], [260, 300]);
      expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);
      expect(screen.getByRole('button', { name: 'Show mirror view' })).toBeTruthy();

      swipe([260, 300], [60, 300]);
      expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
    });

    it('does the same as the mirror toggle button', () => {
      renderScreen();
      fireEvent.press(screen.getByTestId('mirror-toggle-button'));
      expect(screen.getByTestId('pinch-zoom-area')).toHaveStyle(FLIPPED);

      swipe([60, 300], [260, 300]);

      expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
    });

    it('ignores a short or a vertical drag', () => {
      renderScreen();
      swipe([100, 300], [130, 300]);
      swipe([100, 100], [100, 500]);

      expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
    });

    it('keeps the camera and the zoom as they were', () => {
      renderScreen();
      pinch(100, 160);

      swipe([60, 300], [260, 300]);

      expect(screen.getByTestId('camera-view')).toHaveProp('facing', 'front');
      expect(screen.getByTestId('camera-view')).toHaveProp('zoom', expect.closeTo(0.3, 10));
    });

    it('does not flip when the user pinches', () => {
      renderScreen();
      pinch(100, 160);

      expect(screen.getByTestId('pinch-zoom-area')).not.toHaveStyle(FLIPPED);
    });
  });
});
