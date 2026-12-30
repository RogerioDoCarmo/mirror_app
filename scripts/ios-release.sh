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

  # App Store Connect refuses a build number it already has for a version.
  # Minutes since 2026-01-01 UTC only go up and need no stored counter.
  local build="${1:-$((($(date -u +%s) - 1767225600) / 60))}"
  [[ $build =~ ^[0-9]+$ ]] || fail "The build number must be digits, got: $build"

  local tool
  for tool in git node npx pod xcodebuild; do
    command -v "$tool" >/dev/null || fail "$tool is not installed."
  done

  # A plain `open` lets macOS choose among the installed copies of Xcode, so the
  # selected one is named. It is also the one the command line tools use.
  local developer_dir xcode version
  developer_dir=$(xcode-select -p)
  xcode=${developer_dir%/Contents/Developer}
  [[ $xcode == *.app ]] || fail "The selected developer directory is not inside an Xcode app: $developer_dir"

  # The iOS 27 SDK needs the scene life cycle. It is switched on in app.json, but
  # no build made with that SDK has been tried on an iPhone yet.
  version=$(xcodebuild -version)
  [[ $version =~ ^Xcode\ ([0-9]+) ]] || fail "Could not read the Xcode version from: $version"
  ((BASH_REMATCH[1] < 27)) ||
    fail "Xcode ${BASH_REMATCH[1]} is selected. Use Xcode 26 until an Xcode 27 build has been tried on an iPhone."

  [[ -z $(git status --porcelain) ]] || fail "There are local changes. Commit or discard them first."

  git checkout main
  git pull --ff-only

  npx -y pnpm@10 install --frozen-lockfile
  export LANG=en_US.UTF-8
  npx expo prebuild --platform ios --clean

  # prebuild resets the build number, so it is set afterwards.
  local plist=ios/Miroji/Info.plist
  /usr/libexec/PlistBuddy -c "Set :CFBundleVersion $build" "$plist"
  echo "Version $(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$plist"), build $build"

  open -a "$xcode" ios/Miroji.xcworkspace
}

main "$@"; exit
