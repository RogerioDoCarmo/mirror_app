<p align="center">
  <img src="assets/icon.png" width="128" alt="Miroji app icon" />
</p>

<h1 align="center">Miroji</h1>

<p align="center"><a href="https://rogeriodocarmo.github.io/mirror_app/">rogeriodocarmo.github.io/mirror_app</a></p>

<!-- Build & Deployment Status -->

[![CI](https://github.com/RogerioDoCarmo/mirror_app/actions/workflows/ci.yml/badge.svg)](https://github.com/RogerioDoCarmo/mirror_app/actions/workflows/ci.yml)
[![EAS Build](https://github.com/RogerioDoCarmo/mirror_app/actions/workflows/eas-build.yml/badge.svg)](https://github.com/RogerioDoCarmo/mirror_app/actions/workflows/eas-build.yml)

<!-- Code Quality -->

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=RogerioDoCarmo_mirror_app&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=RogerioDoCarmo_mirror_app)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=RogerioDoCarmo_mirror_app&metric=coverage)](https://sonarcloud.io/summary/new_code?id=RogerioDoCarmo_mirror_app)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=RogerioDoCarmo_mirror_app&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=RogerioDoCarmo_mirror_app)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=RogerioDoCarmo_mirror_app&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=RogerioDoCarmo_mirror_app)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=RogerioDoCarmo_mirror_app&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=RogerioDoCarmo_mirror_app)

<!-- Tech Stack -->

[![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81-61dafb?logo=react)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-10.x-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![macOS](https://img.shields.io/badge/macOS-Apple_Silicon-000000?logo=apple&logoColor=white)](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-of-iphone-and-ipad-apps-on-macs-with-apple-silicon)

<!-- Store Availability -->

<p align="center">
  <a href="https://apps.apple.com/app/id6774924907"><img src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg" alt="Download on the App Store" height="40" /></a>
  <a href="https://play.google.com/store/apps/details?id=com.rogeriodocarmo.miroji"><img src="assets/badges/google-play-badge.png" alt="Get it on Google Play" height="40" /></a>
  <a href="https://f-droid.org/packages/com.rogeriodocarmo.miroji/"><img src="assets/badges/f-droid-badge.png" alt="Get it on F-Droid" height="40" /></a>
</p>

<!-- Project Info -->

[![GitHub Release](https://img.shields.io/github/v/release/RogerioDoCarmo/mirror_app)](https://github.com/RogerioDoCarmo/mirror_app/releases)
[![GitHub Stars](https://img.shields.io/github/stars/RogerioDoCarmo/mirror_app?cacheSeconds=3600)](https://github.com/RogerioDoCarmo/mirror_app/stargazers)
[![Open Issues](https://img.shields.io/github/issues/RogerioDoCarmo/mirror_app)](https://github.com/RogerioDoCarmo/mirror_app/issues)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Code Size](https://img.shields.io/github/languages/code-size/RogerioDoCarmo/mirror_app)](https://github.com/RogerioDoCarmo/mirror_app)
[![Last Commit](https://img.shields.io/github/last-commit/RogerioDoCarmo/mirror_app)](https://github.com/RogerioDoCarmo/mirror_app/commits/main)

<!-- AI Development Tools -->

[![Built with Claude Code](https://img.shields.io/badge/Built_with-Claude_Code-D97706?logo=anthropic&logoColor=white)](https://claude.ai/code)
[![Chromatic](https://img.shields.io/badge/storybook-chromatic-FC521F?logo=storybook&logoColor=white)](https://main--6a2ef191cad660cc8d53a313.chromatic.com)

A React Native application that uses the front-facing camera to display a real-time mirror view.

The app's functionality is intentionally simple. The focus of this project is **engineering quality**: every decision — from folder structure to CI/CD — follows professional-grade standards that reflect how production mobile applications are built and shipped.

---

## Promo video

<p align="center">
  <a href="https://youtu.be/x4I-w_m2X3Y"><img src="https://img.youtube.com/vi/x4I-w_m2X3Y/hqdefault.jpg" width="60%" alt="Miroji promo video: a fast, simple mirror for Android and iOS (YouTube)" /></a>
</p>

A 31-second silent promo: the live mirror, pinch to zoom, the flip view (a swipe or a button), privacy and languages. [Watch it on YouTube](https://youtu.be/x4I-w_m2X3Y). The video file is kept in [`store-assets/promo/`](store-assets/promo/); the pictures in it come from the edited store captures.

---

## Screenshots

<p align="center">
  <img src="store-assets/screenshots/android/landscape/01-hero.png" width="88%" alt="Just a mirror — a fast, beautifully simple mirror" />
  <img src="store-assets/screenshots/android/landscape/02-mirror.png" width="88%" alt="Your mirror, in real time — the live view with its floating buttons" />
  <img src="store-assets/screenshots/android/landscape/06-privacy.png" width="88%" alt="Private by design — nothing from your camera is ever recorded, stored, or sent" />
  <img src="store-assets/screenshots/android/landscape/08-permission.png" width="88%" alt="A clear, friendly permission flow" />
</p>

> The complete screenshot sets submitted to both stores (phone, tablet, landscape, and iPad) live in [`store-assets/`](store-assets/).

---

## Motivation

This project serves as a portfolio piece to demonstrate mobile development best practices in a public, auditable codebase. It covers the full lifecycle of a mobile app: local development, automated quality gates, and deployment to both the Apple App Store and Google Play.

A write-up covering the architecture, the testing tiers, and what it took to get an Expo application into F-Droid was published on [LinkedIn](https://www.linkedin.com/posts/rogeriodocarmo_miroji-app-app-store-activity-7498514634862325761-D2bQ) (in Portuguese).

---

## On F-Droid

Miroji is published on [F-Droid](https://f-droid.org/packages/com.rogeriodocarmo.miroji/), which builds every app from source on its own infrastructure and refuses to ship proprietary dependencies. Getting an Expo application through that process took real work.

`expo-camera` hard-depends on Google's MLKit and Play Services for barcode scanning — components F-Droid will not build. Miroji applies a [patch](patches/) at F-Droid build time that removes them while preserving the module's public API, so the camera behaves identically with no Google code in the binary. Every Expo and React Native module is then compiled from source rather than consumed as a prebuilt AAR.

A second, one-line patch ([`expo-camera.patch`](patches/expo-camera.patch)) is applied by pnpm itself, in every build: it makes the Android preview a `TextureView` instead of a `SurfaceView`, because a `SurfaceView` ignores the parent's transform and the "show as others see you" flip would otherwise do nothing.

The result is a build with **zero anti-features** on its F-Droid listing, requesting exactly one permission — `CAMERA` — and nothing else. No network access, no storage permission, no analytics. At 20 MB it is roughly a third the size of the equivalent Play Store build, having dropped the emulator-only ABIs and the proprietary components.

[`docs/FDROID.md`](docs/FDROID.md) documents the full setup: the dual-repository mirror, the source-build configuration, and the packaging decisions behind it.

---

## On macOS

Miroji also runs unmodified on Apple Silicon Macs, distributed through the same App Store listing as the iPhone app. This isn't a separate build or a Catalyst port — Apple Silicon Macs can run compatible iPhone binaries natively, since both share the same ARM64 architecture, and Apple opts every eligible app into this automatically.

It works out well here specifically because the core feature translates directly: `facing: "front"` resolves to whichever front-facing camera the OS reports, which on a MacBook is the built-in FaceTime camera — the same "look at yourself" position as a phone's selfie camera. Verified working and marked as **Verified Compatible** in App Store Connect, which removes the default "Not verified for macOS" label Apple applies to every app in this category until the developer confirms it.

---

## Tech Stack

| Layer           | Choice                                             |
| --------------- | -------------------------------------------------- |
| Framework       | [Expo](https://expo.dev) SDK 57 (Managed Workflow) |
| Language        | TypeScript 6.0 — strict mode                       |
| UI              | React Native 0.86 + New Architecture               |
| Camera          | expo-camera v57                                    |
| Package manager | pnpm                                               |

---

## Quality Goals

This project enforces measurable quality standards at every stage of development.

### Test-Driven Development

All production code is written following the **Red → Green → Refactor** cycle:

1. Write a failing test that describes the expected behaviour
2. Write the minimum code needed to make it pass
3. Refactor without breaking the tests

No implementation file exists without a corresponding test file written first.

### Test Coverage

| Layer              | Tool                                   |
| ------------------ | -------------------------------------- |
| Unit & Integration | Jest 29 + React Native Testing Library |
| Property-based     | fast-check                             |
| Mutation           | Stryker                                |
| End-to-End         | Maestro                                |

**Coverage threshold: 80%** across statements, branches, functions, and lines — enforced on every commit via a pre-commit hook. Commits are rejected if coverage drops below this threshold.

**Mutation score threshold: 60% (break) / 80% (target)** — Stryker verifies that tests are actually sensitive to code changes, not just present.

### Property-Based Testing

Unit tests verify specific examples. Property-based tests verify **invariants** — rules that must hold for _any_ input the generator can produce.

[fast-check](https://fast-check.dev) is used alongside Jest to express these invariants. When a property fails, fast-check automatically shrinks the counterexample to the smallest input that reproduces the failure.

**Invariants tested:**

| Component / Hook | Property                                                                          |
| ---------------- | --------------------------------------------------------------------------------- |
| `useCamera`      | `isReady` is always `false` on mount, regardless of permission state              |
| `useCamera`      | `cameraRef.current` is always `null` on mount, regardless of permission state     |
| `useCamera`      | All required return keys are always present, regardless of permission state       |
| `useCamera`      | `permission` always reflects exactly what `useCameraPermissions` returns          |
| `PermissionGate` | `permission=null` always renders the loading indicator and never renders children |
| `PermissionGate` | `granted=true` always renders children for any value of `canAskAgain`             |
| `PermissionGate` | `granted=false` never renders children for any value of `canAskAgain`             |
| `PermissionGate` | `granted=false, canAskAgain=true` always shows the grant button                   |
| `PermissionGate` | `granted=false, canAskAgain=false` always shows the settings message              |

### Static Analysis

| Tool                    | Purpose                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------- |
| ESLint v9 (flat config) | Linting — typescript-eslint strict rules, react-hooks, testing-library, jest            |
| Prettier                | Consistent formatting across the entire codebase                                        |
| TypeScript strict       | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns` |

### Git Hooks

Husky runs the following checks on every `git commit`, blocking the commit if any step fails:

1. **lint-staged** — ESLint + Prettier on staged files only
2. **jest --coverage** — full test suite with coverage threshold enforcement

---

## Architecture

Miroji follows a **Hexagonal (Ports & Adapters)** architecture: source dependencies point
only inward toward a pure domain, and every third-party library (`expo-camera`,
`expo-localization`) is isolated behind a port so it can be swapped by writing a single
adapter. This is a deliberate showcase of SOLID principles, design patterns, and
type-driven domain modeling on an auditable codebase.

**→ See [ARCHITECTURE.md](ARCHITECTURE.md)** for the dependency diagram, the SOLID/pattern
mapping anchored to real files, and an honest account of the trade-offs.

```text
src/
├── core/                     # ← inward-most: no library imports
│   ├── domain/               #   pure types (PermissionState, TranslationKey, SupportedLocale)
│   └── ports/                #   interfaces the app depends on (ICameraPermissionPort, ILocalePort, IHintStorePort, IViewStorePort)
├── adapters/                 # the ONLY importers of expo-* libraries
│   ├── expo-camera/          #   ExpoCameraPermissionAdapter implements ICameraPermissionPort
│   ├── expo-file-system/     #   hint and mirror stores (IHintStorePort, IViewStorePort)
│   └── expo-localization/    #   ExpoLocalizationAdapter implements ILocalePort
├── application/
│   └── providers/            # dependency injection via React Context (CameraProvider, LocaleProvider, HintStoreProvider, ViewStoreProvider)
├── components/
│   ├── Button/               # reusable accessible pressable
│   ├── FloatingIconButton/   # round vector-icon button (CameraFlip, MirrorToggle, Torch, HideControls)
│   ├── PermissionGate/       # loading / denied / blocked / granted permission states
│   └── Hint/                 # one-time tip overlay ("pinch to zoom", "swipe to see yourself as others do")
├── hooks/
│   ├── useCamera/            # facade over the permission lifecycle + camera ref + facing, mirror and flashlight
│   ├── useFlipHint/          # shows the flip hint once per device, after the zoom hint
│   ├── useHiddenControls/    # hides the buttons and says how to get them back
│   ├── usePinchZoom/         # two-finger pinch → zoom level
│   ├── useSwipeFlip/         # one-finger sideways swipe → flips the mirror
│   └── useZoomHint/          # shows the zoom hint once per device
├── screens/
│   └── MirrorScreen/         # camera preview in mirror mode, with the floating controls
├── i18n/translations/        # en · pt · es · ja string maps (completeness type-enforced)
└── types/                    # shared TypeScript types

.github/workflows/
├── ci.yml                    # lint + typecheck + unit tests + mutation tests (every PR)
├── e2e.yml                   # Maestro flows on iOS simulator and Android emulator
├── firebase-distribution.yml # beta builds to Firebase App Distribution (push to develop)
├── chromatic.yml             # Storybook visual snapshots (every PR; pushes to main only)
└── eas-build.yml             # EAS build + store submission (manual dispatch only)

.maestro/flows/               # end-to-end test flows (YAML)
```

---

## Branching Strategy — Git Flow

| Branch      | Purpose                                                                                |
| ----------- | -------------------------------------------------------------------------------------- |
| `main`      | Production-ready code. Protected. Only receives merges from `release/*` or `hotfix/*`. |
| `develop`   | Integration branch. All feature branches merge here.                                   |
| `feature/*` | One branch per feature or task, branched from `develop`.                               |
| `release/*` | Branched from `develop` when preparing a store release.                                |
| `hotfix/*`  | Branched from `main` for critical production fixes.                                    |

---

## CI/CD Pipeline

Every pull request into `develop` or `main` triggers the CI workflow:

```text
Lint → Typecheck → Unit/Integration Tests → Mutation Tests
```

Pull requests into `main` additionally trigger E2E tests on both platforms.

Nothing in the repository starts a **paid** EAS build. `eas-build.yml` is
`workflow_dispatch` only, and its build job is gated behind a `credits_available`
confirmation, because `eas.json` sets `appVersionSource: "remote"` and EAS
increments the remote `versionCode`/`buildNumber` _before_ it checks the plan — a
refused build still burns both numbers permanently. Store submission is a
separate opt-in input on the same dispatch, never automatic.

The builds that do run automatically — beta distribution on a version bump, and
E2E on every push and pull request — all pass `--local`, so they use a GitHub
runner rather than a build credit, and their EAS profiles set no
`autoIncrement`, so they never move the remote counter either. See
`.github/workflows/paid-builds.test.ts`, which asserts each of those properties.

---

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 10+
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [EAS CLI](https://docs.expo.dev/eas/) (for builds and store submission)
- [Maestro CLI](https://maestro.mobile.dev) (for E2E tests)

### Install

```bash
pnpm install
```

### Run

```bash
pnpm ios       # iOS simulator
pnpm android   # Android emulator
```

---

## Available Scripts

| Script               | Description                                                 |
| -------------------- | ----------------------------------------------------------- |
| `pnpm test`          | Run unit and integration tests                              |
| `pnpm test:coverage` | Run tests with coverage report (enforces 80% threshold)     |
| `pnpm test:watch`    | Run tests in watch mode                                     |
| `pnpm test:e2e`      | Run Maestro E2E flows (requires a running simulator/device) |
| `pnpm mutation`      | Run Stryker mutation tests                                  |
| `pnpm lint`          | Run ESLint                                                  |
| `pnpm lint:fix`      | Run ESLint with auto-fix                                    |
| `pnpm format`        | Run Prettier on all files                                   |
| `pnpm typecheck`     | Run TypeScript type checking                                |
| `pnpm ios:release`   | Prepare a release for the App Store and open Xcode (macOS)  |
| `pnpm ios:device`    | Build with Xcode 27 and install on a cabled iPhone (macOS)  |

To send a release to the App Store from a Mac, run `pnpm ios:release`. It updates `main`, prepares the iOS project, sets the next build number and opens Xcode, ready for **Product › Archive**. It uses `/Applications/Xcode-27.3.app` without changing the Mac's default Xcode. Set `DEVELOPER_DIR` to use another. The build number counts up from the last one, kept on the Mac in `.ios-build-number`. To choose it, run `pnpm ios:release <number>`. With Xcode 27 or later it stops if `main` does not have scene support switched on, because that build would not launch.

To try a branch on an iPhone with Xcode 27, connect it by cable and run `bash scripts/ios-device.sh <branch>`. It builds a release with `/Applications/Xcode-27.3.app` (or `DEVELOPER_DIR`) without changing the Mac's default Xcode, and installs it on the phone.

---

## License

[MIT](LICENSE) © 2026 Rogério Ramos Rodrigues do Carmo
