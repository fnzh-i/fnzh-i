# FN.SH fluid metrics

The existing streak, overview, and language cards now share an outlined rounded typeface and a 2.5-second numerical entrance. Their dimensions, semantic coverage, timestamps, colors, order, BIT positions, and 10-unit open streak arc are retained. Technology tiles, header, products, live Komarev counter, contribution consumption, and footer are outside this refinement.

## Typography and license

All text in the three cards uses **Nunito Black, weight 900**, distributed under [SIL OFL 1.1](../assets/branding/fonts/nunito-OFL.txt). SF Pro Rounded was not used because this repository has no authorization to redistribute it for this purpose. Nunito supplies the requested rounded heavy direction with openly redistributable outlines and equal-width default digits. Row icons and the date arrow are simple geometric pictograms.

The unmodified variable font and license come from [Nunito upstream revision 8c6a9bb](https://github.com/googlefonts/nunito/tree/8c6a9bb9732545b9ed53f29ec5e1ab0ff53c4e6f). Their hashes are in `assets/source-manifest.json`. Run `python3 scripts/prepare-metrics-font.py` to reproduce the weight-900 outline table. No Apple font, external font request, JavaScript, or runtime font dependency is embedded in production images. Glyph outlines are reused through local SVG definitions. The same outlines render every exported frame and static alternative.

## Motion model

`scripts/fluid-metrics.mjs` contains the shared configuration, quartic deceleration, formatting, measured glyph placement, carry model, and soft vertical alpha masks. Integer targets are actual snapshot values; decimal targets use the existing hundredth-percent labels. Fixed-width cells reserve the final formatted width. Commas reserve their space and fade in at their threshold; decimal points and percent signs remain stationary. Leading cells remain empty until needed.

All reels derive from one monotonically increasing scalar. A higher-order reel carries during the last unit of the lower-order revolution, making 099 → 100 a coordinated transition rather than independently randomized digits. The center is opaque; 18% fades soften both viewport edges. Settled/zero counters are unmasked. There is no overshoot, blur, or endless numerical loop.

The decorative streak arc draws clockwise across its original 316 degrees, retaining the 44-degree BIT opening, radius, thickness, and rounded caps. Its progress is exactly the current-streak counter's progress; no goal percentage is implied. The language bar uses full-precision source-byte shares and contiguous cumulative positions, scaled by the same progress as its percentage reels. One rounded clip bounds the growing composition; internal boundaries remain square. Display labels retain the existing largest-remainder rounding policy, which totals 100.00%; geometry uses unrounded shares.

`scripts/metrics-bit.mjs` samples the existing portfolio-derived 190/26 pose springs, 220/28 gaze springs, and 100/17 dot springs. A restrained reaction returns to the actual streak expression or the overview coding pose. Sleeping BIT stays asleep. There is no new mascot rig or invented rank.

## Export and regeneration

`scripts/render-metrics.mjs` samples the existing card renderers at 30 fps using build-time Playwright. `scripts/encode-metrics.py` exports 76 palette-aware delta frames, with a 30/30/40 ms cadence and a final hold. It reserves exact dominant colors, uses transparent corners, and omits the GIF loop extension entirely. In GIF, `loop=0` would mean infinite playback and is deliberately absent here. After the final encoded frame, the image remains on its final statistics.

Twelve GIFs cover three cards × two themes × desktop/mobile. Twelve SVGs provide immediate final-state alternatives. The README places reduced-motion sources before the animated theme/mobile sources. Existing configured `profile-assets` URLs remain supported by the README generator and activation checks.

Run:

```sh
python3 -m pip install -r scripts/requirements.txt
npm install --no-save --package-lock=false playwright@1.65.2
npx playwright install chromium
node scripts/generate-all.mjs --offline
npm test
npm run validate
python3 scripts/validate-metrics.py
```

Omit `--offline` to retrieve actual public GitHub data using the existing pipeline. There is no second data feed. Metrics reuse is keyed by snapshot and rendering source hashes and verifies every GIF hash. All metrics are generated and validated inside the existing staging directory before atomic replacement. A retrieval, rendering, or validation failure retains the last successful complete asset set.

The workflow adds pinned build-time Playwright/Chromium installation and publishes the entire validated activity directory through the existing guarded output job. The six-hour cadence, read-only generation permissions, owner-controlled publication flag, and separate output branch are unchanged. No workflow or remote setting was activated by this implementation.

## Playback limits

Production uses GIF because hosted GitHub animated-SVG playback has not been established for these changes. GitHub's Markdown API preserves the picture sources; local Chromium checks use its sanitized HTML. Local single-play playback, settled-state hold, reload/navigation observations, theme selection, and reduced-motion switching are testable without publishing. These do **not** establish behavior on the hosted profile, other browser engines, or physical mobile devices.

GitHub image proxying, lazy loading, browser caching, navigation restoration, and animation preferences can affect whether entrance animation restarts on reload. No guaranteed page-load replay, visitor cache-busting, or new tracking service is introduced. The Komarev image remains live and independent. Generated assets must be published through the existing owner-authorized process before hosted rendering can be checked.

## Local evidence

`docs/validation/fluid-metrics-encoding.json` records actual GIF metadata, hashes, sizes, transparency, and palette comparison. `fluid-metrics-browser.json` records actual playback and text bounds. `refinement-browser.json` records sixteen responsive/theme scenarios on GitHub-sanitized markup, plus explorer and ring checks. `fluid-metrics-sizes.json` compares committed baseline cards with the new static and animated set. Local PNG frames, SVG samples, and a playback WebM are ignored under `.cache/fluid-metrics/`; full README screenshots are under `.cache/previews/after/`.
