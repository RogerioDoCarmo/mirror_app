import { File, Paths } from 'expo-file-system';

/**
 * Small on/off facts kept on the device as empty "marker" files: a marker that
 * exists means yes. Files rather than key-value entries, so the app needs no
 * storage library of its own: `expo-file-system` already ships with Expo and is
 * compiled from source in the F-Droid build. The `expo-file-system` folder is
 * the **only** place in the application that imports from `expo-file-system`.
 */

/** The markers live in the app's document directory, which survives app updates. */
function markerFile(name: string): File {
  return new File(Paths.document, name);
}

/**
 * Whether the marker file called `name` exists, or `fallback` when the file
 * system cannot be read.
 */
export function markerExists(name: string, fallback: boolean): boolean {
  try {
    return markerFile(name).exists;
  } catch {
    return fallback;
  }
}

/** Writes the marker file called `name`; failing to is deliberately silent. */
export function writeMarker(name: string): void {
  try {
    markerFile(name).create({ overwrite: true });
  } catch {
    // Not being able to remember is not worth interrupting the user for.
  }
}

/** Removes the marker file called `name`; failing to is deliberately silent. */
export function deleteMarker(name: string): void {
  try {
    markerFile(name).delete();
  } catch {
    // Not being able to forget is not worth interrupting the user for.
  }
}
