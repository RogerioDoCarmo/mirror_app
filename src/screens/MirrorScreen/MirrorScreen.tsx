import React from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { CameraView } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocale } from '@/application/providers/LocaleProvider';
import { useCamera } from '@/hooks/useCamera';
import { useFlipHint } from '@/hooks/useFlipHint';
import { useHiddenControls } from '@/hooks/useHiddenControls';
import { useSwipeFlip } from '@/hooks/useSwipeFlip';
import { useZoomHint } from '@/hooks/useZoomHint';
import { CameraFlipButton } from '@/components/CameraFlipButton';
import { HideControlsButton } from '@/components/HideControlsButton';
import { Hint } from '@/components/Hint';
import { MirrorToggleButton } from '@/components/MirrorToggleButton';
import { PermissionGate } from '@/components/PermissionGate';
import { TorchButton } from '@/components/TorchButton';

/** Gap kept between the control buttons and the left screen edge, on top of any safe-area inset. */
const CONTROLS_SIDE_MARGIN = 16;

/**
 * Gap kept between the control buttons and the bottom screen edge, on top of
 * any safe-area inset. Larger than the side gap so the lowest button sits well
 * clear of the gesture bar and the rounded corners, where a thumb reaches it
 * without brushing the system navigation.
 */
const CONTROLS_BOTTOM_MARGIN = 48;

/**
 * Root screen of Miroji.
 *
 * Starts on the front-facing camera in mirror mode so the user sees a real-time
 * reflection of themselves. A two-finger pinch zooms the preview, and a
 * sideways swipe (or the button) shows the view other people have of them; each
 * is announced to new users by a brief one-time hint, the zoom hint first and
 * the flip hint right after it. Floating buttons in the bottom-left corner
 * switch between the front and back camera, between the mirror view and the
 * view other people have of the user, and (on the back camera) turn the
 * flashlight on and off. An eye button in the top-right corner hides all the
 * buttons, itself included, until the user taps the screen.
 * Camera permission is handled by {@link PermissionGate}: the camera view is
 * only mounted once access has been granted.
 */
export function MirrorScreen() {
  const {
    permission,
    requestPermission,
    cameraRef,
    onCameraReady,
    facing,
    toggleFacing,
    showMirrored,
    toggleMirrored,
    nativeMirror,
    torchOn,
    canUseTorch,
    toggleTorch,
    previewFlipped,
    zoom,
    pinchHandlers,
  } = useCamera();
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const cameraShown = permission?.granted === true;
  const zoomHintVisible = useZoomHint(cameraShown, zoom);
  const {
    hidden: controlsHidden,
    hide: hideControls,
    show: showControls,
    hintVisible: restoreHintVisible,
  } = useHiddenControls(cameraShown);
  // Waits for the zoom hint to finish, so the two never share the screen, and
  // for the buttons to be there, since it is about one of them.
  const { visible: flipHintVisible, dismiss: dismissFlipHint } = useFlipHint(
    cameraShown,
    zoomHintVisible || controlsHidden,
  );
  // The button and the swipe do the same thing; either way the hint has done its job.
  const flipMirror = () => {
    dismissFlipHint();
    toggleMirrored();
  };
  const swipeHandlers = useSwipeFlip(flipMirror, controlsHidden ? showControls : undefined);
  const topRight = {
    top: CONTROLS_SIDE_MARGIN + insets.top,
    right: CONTROLS_SIDE_MARGIN + insets.right,
  };

  return (
    <PermissionGate
      permission={permission}
      onRequest={() => {
        void requestPermission();
      }}
      onOpenSettings={() => {
        void Linking.openSettings();
      }}
    >
      {/*
       * collapsable={false} prevents Fabric from removing this layout-only View
       * from the native hierarchy.  Without it, testID is invisible to Maestro's
       * UIAutomator2 / XCTest drivers on New Architecture builds.
       *
       * accessibilityLabel duplicates testID so Maestro can match by content-desc
       * (Android) / accessibilityLabel (iOS) as a fallback when resource-id is not
       * set by the Fabric renderer.  Note: accessibilityLabel is NOT paired with
       * accessible={true} — that would group children and hide camera-view from
       * the accessibility tree.
       */}
      <View
        style={styles.container}
        testID="mirror-container"
        accessibilityLabel="mirror-container"
        collapsable={false}
      >
        {/*
         * Responder wrappers: the inner View turns a one-finger sideways swipe
         * into the mirror flip, the outer one a two-finger pinch into zoom.  The
         * pinch MUST be the outer one: when a view already holds a gesture, React
         * Native offers a newly landed finger only to that view's ancestors,
         * never to its descendants.  With the pinch inside the swipe it was never
         * asked, and zoom stopped working.  As the parent, it takes the gesture
         * over from the swipe when the second finger lands.
         * collapsable={false} keeps both in the native hierarchy so touches
         * reach them on Fabric.
         * accessible={true} on the CameraView below is required in addition to
         * accessibilityLabel so that React Native Fabric sets
         * importantForAccessibility="yes" on Android and
         * isAccessibilityElement=true on iOS.  Without it, Fabric does not
         * reliably expose the contentDescription / accessibilityLabel to
         * UIAutomator2 / XCTest, so Maestro's text: selector can not find this
         * element.  CameraView has no interactive React children, so grouping
         * it as a single accessible unit is safe.
         */}
        <View
          style={[styles.camera, previewFlipped && styles.flipped]}
          testID="pinch-zoom-area"
          collapsable={false}
          {...pinchHandlers}
        >
          <View
            style={styles.camera}
            testID="swipe-flip-area"
            collapsable={false}
            {...swipeHandlers}
          >
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing={facing}
              zoom={zoom}
              mirror={nativeMirror}
              enableTorch={torchOn}
              onCameraReady={onCameraReady}
              testID="camera-view"
              accessibilityLabel="camera-view"
              accessible={true}
            />
          </View>
        </View>
        {/* One-time overlays for new users; they ignore touches so a pinch passes through. */}
        {zoomHintVisible && !controlsHidden && (
          <Hint testID="zoom-hint" icon="expand-outline" label={t('camera.zoomHint')} />
        )}
        {flipHintVisible && (
          <Hint testID="flip-hint" icon="swap-horizontal" label={t('camera.flipHint')} />
        )}
        {restoreHintVisible && (
          <Hint
            testID="restore-hint"
            icon="hand-left-outline"
            label={t('camera.showControlsHint')}
          />
        )}
        {controlsHidden ? (
          // Sighted users tap anywhere (see useSwipeFlip). A screen reader cannot
          // find "anywhere", so an unseen button waits where the eye was.
          <Pressable
            testID="show-controls-button"
            style={[styles.showControls, topRight]}
            onPress={showControls}
            accessibilityRole="button"
            accessibilityLabel={t('camera.showControls')}
          />
        ) : (
          <>
            {/*
             * Rendered after the camera so the controls float above the preview.
             * The inset is added to the margin so they clear the home indicator and
             * rounded corners on edge-to-edge screens.  They sit bottom-left, where
             * a thumb rests when holding the phone: the camera switch lowest, the
             * mirror toggle above it and, on the back camera only, the flashlight
             * at the top.
             */}
            <View
              testID="camera-controls"
              style={[
                styles.controls,
                {
                  left: CONTROLS_SIDE_MARGIN + insets.left,
                  bottom: CONTROLS_BOTTOM_MARGIN + insets.bottom,
                },
              ]}
            >
              {canUseTorch && (
                <TorchButton
                  label={t(torchOn ? 'camera.turnTorchOff' : 'camera.turnTorchOn')}
                  on={torchOn}
                  onPress={toggleTorch}
                />
              )}
              <MirrorToggleButton
                label={t(showMirrored ? 'camera.showAsOthersSeeYou' : 'camera.showMirrorView')}
                selected={!showMirrored}
                onPress={flipMirror}
              />
              <CameraFlipButton label={t('camera.switchCamera')} onPress={toggleFacing} />
            </View>
            <View testID="hide-controls-corner" style={[styles.eye, topRight]}>
              <HideControlsButton label={t('camera.hideControls')} onPress={hideControls} />
            </View>
          </>
        )}
      </View>
    </PermissionGate>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  // Flips the preview horizontally; pinch distances are unaffected by the mirror image.
  flipped: { transform: [{ scaleX: -1 }] },
  controls: { position: 'absolute', gap: 12 },
  eye: { position: 'absolute' },
  // The size of the eye button, so the unseen one is as easy to reach.
  showControls: { position: 'absolute', width: 48, height: 48 },
});
