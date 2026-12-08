# Profile asset tools

All commands run from this repository. No command publishes the profile or writes to the portfolio source.

## Rebuild

Use Node 24 or newer and Python 3.10 or newer.

```sh
python3 -m pip install -r scripts/requirements.txt
npm install --no-save --package-lock=false playwright@1.61.1
npx playwright install chromium
python3 scripts/build-assets.py
node scripts/generate-activity.mjs --offline
node scripts/render-motion.mjs
npm test
npm run validate
```

`build-assets.py` uses committed source screenshots, CC0 icons, and OFL fonts. Display typography is outlined so GitHub image rendering does not depend on installed fonts. Product screenshots are resized as complete images; their interfaces are never synthesized.

`render-motion.mjs` samples the portfolio's actual pose library, numerical springs, cubic jump planner, and squash/stretch channels at 20 frames per second. The 14-second companion loop includes idle, curiosity, coding, happiness, blinking, and a wink. The contribution loop is 16 seconds, with activity-based expressions, resting, curved jumps, and a closed route. Website interaction is adapted into deterministic, prerecorded animation. Neither visitors nor owner presence control the README.

Each animated mascot has light/dark GIFs and static SVGs. Original unmodified master SVGs are separate from exported animated poses. README picture sources select static images under reduced motion; visitors can also open the explicitly linked static contribution view.

`write-readme.py` rebuilds the README composition. If editing the README directly, apply the same change to its source in this script so a later rebuild retains it.

## Activity data

Refresh data and rebuild the GIFs together:

```sh
node scripts/generate-activity.mjs
node scripts/render-motion.mjs
npm test
npm run validate
```

- The calendar comes from GitHub's unauthenticated public contribution HTML. Counts are read from exact day tooltips, not inferred from color levels.
- This is **publicly displayed profile activity**, which can contain anonymous private contributions intentionally enabled by the profile owner. It is not a public-repositories-only count.
- Public repositories come from GitHub's unauthenticated REST API, with pagination. No token or private endpoint is used. Repository names are retained only in the captured public response used for reproducibility.
- Language distribution counts primary languages of owned non-fork public repositories; it is not a byte distribution or a proficiency ranking.
- Streaks use consecutive active days in the captured calendar window. An empty last day may still be in progress. No claim is made about streaks outside that window, lifetime commits, or private repository activity.
- Every generated graph includes its snapshot date. `snapshot.json`, `source-contributions.html`, and `source-repositories.json` retain independently checkable inputs.
- Retrieval and validation finish before prior files are replaced. Failed retrieval exits nonzero and retains the previous good files. A missing/invalid calendar never becomes invented zeroes.

The daily Actions job (03:17 UTC, 11:17 Manila) regenerates the assets and uploads a reviewable `bit-contribution-assets` artifact. **It does not automatically publish them to the profile.** Download the artifact, replace `assets/activity/` on a work branch, validate, and merge through the normal review process. The workflow has `contents: read` only, no publication credential, and no direct push to a protected branch. Committed assets remain the displayed fallback until a reviewed update is merged.

## Preview and compatibility

The supplied previews use GitHub's actual sanitized Markdown API response, rendered locally with `github-markdown-css` v5.8.1. Open `previews/readme.html`, or serve this repository with a local HTTP server. PNGs include desktop (1280 px viewport) and mobile (390 px), both themes, plus expanded details.

To update the GitHub-rendered HTML, send `README.md` as the `text` field to `POST https://api.github.com/markdown`, with `mode: gfm` and `context: fnzh-i/fnzh-i`, and save the response as `.cache/readme.github.html`. This transmits the README to GitHub; it does not publish a commit. Save the stylesheet to `.cache/github-markdown.css`, then run `node scripts/preview.mjs`.

The browser tooling accepts `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` for a locally installed renderer. They are optional; no machine-specific path is required in CI.

GitHub's API preserves the theme, mobile and reduced-motion `<source>` elements. Local browser tests verify image loading, theme/mobile selection, reduced-motion selection, GIF playback, SVG playback, overflow, and collapsible content. This does not verify GitHub's deployed repository UI, Camo proxy, or site-specific autoplay settings. Those require a hosted branch after explicit publication approval. SVG animation is supplied as an alternative; the README uses optimized GIFs for playback.

GitHub documents adaptive pictures in its [formatting guide](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/quickstart-for-writing-on-github#adding-an-image-to-suit-your-visitors). Theme selection may follow browser/OS appearance in some GitHub UI versions. Static image links remain available.

## Checks

`npm test` covers calendar parsing, privacy scope, accurate counts, language aggregation, streak rules, malformed and incomplete data, retained fallback data, and reused BIT geometry/spring stability. Synthetic data exists only inside parser tests.

`npm run validate` reads back local paths, SVG safety, exact day labels, original geometry, required content, source hashes, GIF sizes, frame counts, loop flags, and visible motion. Install Pillow for the complete GIF checks; the CI job does so explicitly.

The source manifest hashes original BIT art, screenshots, fonts, logos, and adapted engine sources. It intentionally excludes refreshable activity data and generated imagery.
