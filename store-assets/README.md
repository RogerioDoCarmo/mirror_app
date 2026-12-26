# Store Assets

The exact screenshot sets submitted to the App Store and Google Play, kept under
version control so the published store listings are reproducible and auditable.

Each folder holds the screenshot set for one device form factor, in display
order:

```text
01-hero · 02-mirror · 03-zoom · 04-flip · 05-back-camera · 06-privacy · 07-languages · 08-permission
```

The sets are composited onto a consistent gradient + device-frame template by
`tools/compose.py`. The picture inside each frame is a capture of the app. For
1.4.0 the mirror, zoom and flip slides are **edits of the earlier 1.3.x
captures** (the floating buttons drawn on with `tools/controls.py`, the picture
flipped or zoomed digitally), not fresh screenshots; `05-back-camera` is not
produced until a real back-camera capture with the flashlight on exists.

## Listing texts

`listing/` holds the store description for each language, the same text for both
stores (4000 characters at most). `en-US`, `pt-BR`, `es` and `ja`.

## Contents

| Path                               | Store slot                    | Dimensions |
| ---------------------------------- | ----------------------------- | ---------- |
| `screenshots/android/phone/`       | Google Play — Phone           | 1080×1920  |
| `screenshots/android/tablet-7in/`  | Google Play — 7″ tablet       | 1200×1920  |
| `screenshots/android/tablet-10in/` | Google Play — 10″ tablet      | 1600×2560  |
| `screenshots/android/landscape/`   | Google Play — Chromebook / XR | 1920×1080  |
| `screenshots/ios/phone/`           | App Store — iPhone 6.5″       | 1242×2688  |
| `screenshots/ios/phone-6.3/`       | App Store — iPhone 6.1/6.3″   | 1206×2622  |
| `screenshots/ios/phone-6.9/`       | App Store — iPhone 6.9″       | 1320×2868  |
| `screenshots/ios/ipad/`            | App Store — iPad 12.9″        | 2064×2752  |

App Store Connect now rejects 1242×2688 in the Dynamic Island iPhone slots
("invalid dimensions"), so use `phone-6.3` (or `phone-6.9` for the large slot).
`phone/` is kept for the older 6.5″ slot.

First submitted with **v1.3.1 (build 20)**; redone for **v1.4.0**.

## Rebuilding the sets

`tools/compose.py` builds every slide from the real captures in `raw/` (see
`raw/README.md` for what to capture) with the shared gradient, caption and
device-frame template:

```bash
pip install pillow
python store-assets/tools/compose.py                    # all sets
python store-assets/tools/compose.py --set ios/phone    # one set
```

Slides whose capture is missing are skipped and listed, so a set can be built as
captures arrive. The text slides (hero, privacy, languages) need no capture. The
slide wording lives in `SLIDES` at the top of the script.
