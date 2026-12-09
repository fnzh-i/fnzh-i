# FN.SH — Fluid Metrics implementation report

Implemented locally on `feat/fnsh-fluid-metrics`. No commit, push, merge, publication, workflow dispatch, or remote setting change was performed.

## Result

The existing contribution streak, GitHub overview, and language cards now use Nunito Black 900 outlines with fixed-width digit cells, carry-aware vertical reels, soft alpha fades, quartic deceleration, and exact final values. Headings, annotations, dates, and labels use the same rounded heavy typography. Nunito's OFL font and license are included; no Apple font is included.

The original 10-unit streak arc draws clockwise across 316 degrees, preserving BIT's top gap and the centered current value. The language bar and percentages share one timeline, retain real language colors, and use full-precision byte shares. Restrained BIT reactions reuse the existing pose, gaze, and dot springs. Card order, dimensions, coverage definitions, timestamps, and responsive layout are retained.

There are **12 single-play GIFs** and **12 final-state SVGs**, covering three cards, two themes, and desktop/mobile. The GIFs use 76 frames at 30 fps sampling, a 2.5-second entrance, transparent corners, and no looping extension. Their final frames remain visible. Reduced-motion picture sources select the completed SVGs immediately.

## Architecture and automation

- `scripts/fluid-metrics.mjs`: shared timing, quartic progress, formatting, font metrics, carry-aware digit reels, and masks.
- `scripts/prepare-metrics-font.py` and `scripts/vendor/nunito-black-glyphs.json`: reproducible licensed outlines and geometric stationary symbols.
- `scripts/metrics-bit.mjs`: existing spring-based BIT expressions and restrained settling.
- `scripts/activity-cards.mjs`: shared static/animated card rendering; full-precision rounded language bar.
- `scripts/render-metrics.mjs` and `scripts/encode-metrics.py`: build-time Chromium capture, exact dominant palette colors, transparent corners, delta GIF export, output hashes, and reuse cache.
- `scripts/generate-all.mjs`: metrics integrated into the existing validated staging and atomic replacement path.
- `scripts/write-readme.py` and `README.md`: animated default sources and static reduced-motion sources, preserving configured generated-branch URLs.
- Existing workflow: pinned Playwright 1.65.2/Chromium installation added. Six-hour cadence, owner-controlled publication gate, permissions, and output branch remain unchanged.

A complete file list is in [fluid-metrics-changes.json](docs/validation/fluid-metrics-changes.json). Implementation details and reproducible commands are in [docs/fluid-metrics.md](docs/fluid-metrics.md).

## Actual validation

- `npm test`: **45 passed, 0 failed**, including four Python technology geometry cases inside the wrapper. New tests cover representative integers/percentages, monotonic progress, exact targets, fixed widths, thousands separators, carry boundaries, masks, zero/unavailable values, ring timing, synchronized language geometry, stagger, and BIT resting state.
- `npm run validate`: **42,511 checks, 0 failures**. Includes all README image paths, safe self-contained SVGs, source hashes, complete metrics variants, matching snapshot, output hashes, static unmasked typography, and GIF playback mode.
- Full offline generation: passed atomic replacement; subsequent generation reused both validated explorer and metrics outputs.
- Actual encoded GIF readback: **12/12 passed**. Dimensions, hashes, 76 frames, 3,500 ms encoded duration including final hold, transparent corners, missing loop extension, and low palette error verified.
- Browser card checks: **12/12 passed** in local Chromium desktop/mobile viewports. Visible motion, stationary final frame after four seconds, no clipped text, and no overlapping text. Local navigation and revisit restarted playback in these observations.
- GitHub Markdown API: updated README rendered successfully without publication. Its sanitized markup passed **16/16** light/dark viewport cases at 320, 390, 480, 768, 1024, 1280, 1440, and 1920 pixels. Animated mobile/theme selection and final-state reduced-motion selection passed. Total README browser suite: **22/22**, including explorer playback and four streak ring checks.
- Nunito outline regeneration: byte-identical. Python/Node syntax, workflow YAML parsing, and `git diff --check` passed.
- **167 original assets** outside the refinement are byte-identical, including original BIT assets, products, technology tiles, headers/footer, the complete snapshot, consumption receipt, and four contribution explorer GIFs. PersonalPortfolio remains untouched; its pre-existing `.DS_Store` modification remains.

Evidence is under `docs/validation/fluid-metrics-*.json` and `docs/validation/refinement-browser.json`. Local playback recording: `.cache/fluid-metrics/streak-playback.webm`. Sample vector/PNG frames and settled screenshots: `.cache/fluid-metrics/`. Full README previews: `.cache/previews/after/`.

## Data refresh result

A real public GitHub refresh was attempted. Public calendar, language bytes, stars, commits, PRs, and issues were retrieved, but complete contributed-repository coverage was unavailable. The existing fail-closed pipeline rejected that partial refresh and retained the complete **2026-12-08 23:12 PHT** snapshot byte for byte. A follow-up public issues-search request returned GitHub's HTTP 403 secondary rate limit. No partial figures or invented zero values were applied. The animations use the retained validated data and its original visible update timestamp. Details: [live data audit](docs/validation/fluid-metrics-live-data.json).

## Measured asset sizes

| Measure | Bytes |
| --- | ---: |
| Previous 12 static cards | 32,346 |
| New 12 outlined static cards | 791,964 |
| New 12 animated GIFs | 3,722,261 |
| Three selected desktop/light GIFs | 899,649 |
| Three selected mobile/light GIFs | 963,899 |

The new animation adds download weight; it is not a size reduction. Each GIF remains below 0.5 MB. SVG definitions reuse glyph outlines; GIFs use palette and delta-frame compression. Exact per-file measurements are in [size comparison](docs/validation/fluid-metrics-sizes.json).

## Remaining limits

This validates GitHub's Markdown API output locally, not the published profile or its Camo behavior. Production uses GIF because hosted animated-SVG playback was not verified. GitHub proxying, browser caching, navigation restoration, lazy loading, and animation preferences may prevent a replay on every reload. No deterministic hosted replay claim, per-visitor cache busting, or new tracking is introduced. Physical mobile devices, Safari, and Firefox were not tested.

The current configuration retains local activity paths. The existing owner-authorized publication and link activation process is still required for scheduled assets to appear through the generated asset branch. No remote activation was performed.
