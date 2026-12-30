#!/bin/bash
# Builds the app with Xcode 27 and installs it on an iPhone connected by cable. Run it
# on a Mac, from a clone of this repository, with the phone unlocked:
#
#   bash scripts/ios-device.sh [branch]
#
# Without a branch it builds the one checked out. Xcode does the compiling, so it uses
# no EAS build credit.
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

# Everything runs from main(), so bash has read it all before `git pull` can
# replace this file.
main() {
  cd "$(dirname "$0")/.."

  # The Mac's default Xcode is an older one and stays the default: this chooses another
  # for the commands below only.
  export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode-27.3.app/Contents/Developer}"
  [[ -d $DEVELOPER_DIR ]] || fail "No Xcode at $DEVELOPER_DIR. Set DEVELOPER_DIR to Xcode 27's."

  local tool
  for tool in git node npx pod xcodebuild xcrun; do
    command -v "$tool" >/dev/null || fail "$tool is not installed."
  done

  local version
  version=$(xcodebuild -version)
  [[ $version =~ ^Xcode\ ([0-9]+) ]] || fail "Could not read the Xcode version from: $version"
  ((BASH_REMATCH[1] >= 27)) || fail "Xcode 27 or later is needed, got Xcode ${BASH_REMATCH[1]}."

  [[ -z $(git status --porcelain) ]] || fail "There are local changes. Commit or discard them first."

  git fetch origin
  if [[ $# -gt 0 ]]; then git switch "$1"; fi
  git pull --ff-only

  # An app built with the iOS 27 SDK does not launch without the scene life cycle.
  grep -q '"enableSceneSupport": true' app.json ||
    fail "$(git branch --show-current) has no scene support, so an Xcode 27 build of it would not launch."
  echo "Building $(git branch --show-current) at $(git log -1 --format='%h %s')"

  export LANG=en_US.UTF-8
  npx -y pnpm@10 install --frozen-lockfile
  npx expo prebuild --platform ios --clean
  # Without --no-bundler it would stay open serving JavaScript the build does not use.
  npx expo run:ios --device --configuration Release --no-bundler

  # Which SDK built it: `sdk` should be 27 or later.
  local app
  app=$(ls -td "$HOME"/Library/Developer/Xcode/DerivedData/Miroji-*/Build/Products/Release-iphoneos/Miroji.app | head -1)
  xcrun vtool -show-build "$app/Miroji" | grep -E 'minos|sdk'
}

main "$@"; exit
