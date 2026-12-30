#!/bin/bash
# Prepares the latest released version for the App Store and opens it in Xcode,
# ready for Product > Archive. Run it on a Mac, from a clone of this repository:
#
#   pnpm ios:release [build-number]
#
# Xcode does the compiling, so it uses no EAS build credit.
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

# Everything runs from main(), so bash has read it all before `git pull` can
# replace this file.
main() {
  cd "$(dirname "$0")/.."

  # App Store Connect refuses a build number it already has for a version, so each
  # run takes the one after the last. The last one is kept in a file git ignores.
  # 54 was the last number sent before the count was kept.
  local counter=.ios-build-number last=54
  if [[ -f $counter ]]; then last=$(<"$counter"); fi
  [[ $last =~ ^[0-9]+$ ]] || fail "$counter must hold digits, got: $last"
  local build="${1:-$((10#$last + 1))}"
  [[ $build =~ ^[0-9]+$ ]] || fail "The build number must be digits, got: $build"

  # The Mac's default Xcode is an older one and stays the default: this chooses
  # another for the commands below only.
  export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode-27.3.app/Contents/Developer}"
  [[ -d $DEVELOPER_DIR ]] || fail "No Xcode at $DEVELOPER_DIR. Set DEVELOPER_DIR to the one to use."

  local tool
  for tool in git node npx pod xcodebuild; do
    command -v "$tool" >/dev/null || fail "$tool is not installed."
  done

  # A plain `open` lets macOS choose among the installed copies of Xcode, so the
  # same one the command line tools use is named.
  local xcode=${DEVELOPER_DIR%/Contents/Developer}
  [[ $xcode == *.app ]] || fail "DEVELOPER_DIR is not inside an Xcode app: $DEVELOPER_DIR"
  local version

  version=$(xcodebuild -version)
  [[ $version =~ ^Xcode\ ([0-9]+) ]] || fail "Could not read the Xcode version from: $version"
  local major=${BASH_REMATCH[1]}

  [[ -z $(git status --porcelain) ]] || fail "There are local changes. Commit or discard them first."

  git checkout main
  git pull --ff-only

  # An app built with the iOS 27 SDK does not launch without the scene life cycle.
  ((major < 27)) || grep -q '"enableSceneSupport": true' app.json ||
    fail "main has no scene support, so an Xcode $major build of it would not launch. Use Xcode 26."

  npx -y pnpm@10 install --frozen-lockfile
  export LANG=en_US.UTF-8
  npx expo prebuild --platform ios --clean

  # prebuild resets the build number, so it is set afterwards.
  local plist=ios/Miroji/Info.plist
  /usr/libexec/PlistBuddy -c "Set :CFBundleVersion $build" "$plist"
  echo "$build" >"$counter"
  echo "Version $(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$plist"), build $build"

  open -a "$xcode" ios/Miroji.xcworkspace
}

main "$@"; exit
