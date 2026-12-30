// The Android mirror toggle depends on patches/expo-camera.patch (the preview
// must be a TextureView, or the parent's scaleX = -1 is ignored). Expo
// builds each Android module from a PREBUILT AAR by default, which silently
// ignores a patch to the module's Kotlin source: the 1.3.6 (58) Firebase build
// shipped with the patch applied to node_modules and the toggle still did
// nothing on a Poco. Compiling expo-camera from source is what makes the patch
// reach the APK, so that setting is pinned here.
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.join(__dirname, '..');

interface PackageJson {
  expo?: { autolinking?: { android?: { buildFromSource?: string[] } } };
  pnpm?: { patchedDependencies?: Record<string, string> };
}

const PACKAGE = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as PackageJson;

describe('expo-camera patch reaches the Android build', () => {
  it('patches expo-camera', () => {
    expect(PACKAGE.pnpm?.patchedDependencies?.['expo-camera']).toBe('patches/expo-camera.patch');
  });

  it('makes the patch a TextureView preview in ExpoCameraView', () => {
    const patch = fs.readFileSync(path.join(ROOT, 'patches', 'expo-camera.patch'), 'utf8');
    expect(patch).toContain('ExpoCameraView.kt');
    expect(patch).toContain('PreviewView.ImplementationMode.COMPATIBLE');
  });

  it('compiles expo-camera from source instead of using its prebuilt AAR', () => {
    const patterns = PACKAGE.expo?.autolinking?.android?.buildFromSource ?? [];
    // Expo matches each pattern against the whole Gradle project name.
    expect(
      patterns.some((pattern) => new RegExp(`^(?:${pattern})$`, 'u').test('expo-camera')),
    ).toBe(true);
  });
});

// F-Droid's recipe applies this one at build time, to swap Google's barcode
// libraries out. Nothing else here runs it, so an expo-camera upgrade would only
// show up as a failed F-Droid build, days after the release.
describe('F-Droid barcode patch', () => {
  it('still applies to the installed expo-camera', () => {
    const android = path.join(
      fs.realpathSync(path.join(ROOT, 'node_modules', 'expo-camera')),
      'android',
    );
    const directory = path.relative(ROOT, android).split(path.sep).join('/');
    // Fed through stdin so a Windows checkout's CRLF line endings do not matter.
    const patch = fs
      .readFileSync(path.join(ROOT, 'patches', 'expo-camera-remove-google-mlkit.patch'), 'utf8')
      .replace(/\r\n/g, '\n');

    expect(() =>
      execFileSync('git', ['apply', '--check', `--directory=${directory}`, '-'], {
        cwd: ROOT,
        input: patch,
        stdio: 'pipe',
      }),
    ).not.toThrow();
  });
});
