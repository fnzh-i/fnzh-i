# FN.SH profile asset tools

Run commands from this repository with Node 24+ and Python 3.10+. The portfolio reference remains read-only.

```sh
python3 -m pip install -r scripts/requirements.txt
npm test
npm run activity
npm run validate
```

`npm run activity` runs the entire data, card, animation, validation, and atomic replacement pipeline. It never pushes or publishes. Use `node scripts/generate-all.mjs --offline` to reproduce the committed public snapshot without API calls.

## Activity data

One shared snapshot supplies all three statistics cards, both contribution calendars, routes, bite increments, expression intensity, progress counters, milestones, and completion totals.

| Metric | Definition and coverage |
| --- | --- |
| Total contributions | Sum of the exact daily tooltips in the public GitHub calendar window. The window's actual first/last dates are displayed; it is not an all-time total. |
| Current streak | Consecutive nonzero calendar dates ending on the snapshot's last date, or yesterday when the last date is empty. One incomplete empty day is tolerated; two empty dates break the streak. |
| Longest streak | Longest consecutive run within the captured window, with its start/end dates. No lifetime record is inferred. |
| Total stars earned | Current stargazer counts summed over owned public non-fork repositories, including archived repositories and excluding this profile repository. |
| Total commits / public index | GitHub's `author:fnzh-i is:public` commit-search `total_count`, with `incomplete_results: false`. This is available public indexed history, not a lifetime GitHub commit-contribution total or a count of every commit on every branch. |
| Total pull requests / issues | Public authored PR/issue search totals, including open and closed items in the available index. |
| Contributed repositories | Distinct public repositories with indexed authored commits or authored issues/PRs opened in the stated 365-day period. Reviews/discussions are excluded. Results are paginated completely; a cap or incomplete response produces an unavailable result, not a partial count. |
| Most used languages | Sum of GitHub language **bytes** across owned public non-fork repositories, including archived originals and excluding this profile repository. Empty repositories add no bytes. |

GitHub documents [language byte counts](https://docs.github.com/en/rest/repos/repos#list-repository-languages), [public commit-search qualifiers](https://docs.github.com/en/search-github/searching-on-github/searching-commits), and [search completeness and pagination limits](https://docs.github.com/en/rest/search/search).

The calendar is always fetched without authentication. It can include anonymous private activity intentionally displayed on the public profile. Its dates are preserved without timezone conversion. Human-readable update annotations use Asia/Manila (PHT).

API requests optionally use the standard `GITHUB_TOKEN` for rate limits. Every repository must pass ownership/public-visibility checks; search queries explicitly include `is:public`. Local `PROFILE_USE_GH=1` uses an existing GitHub CLI session without reading or printing its token. No credentials are copied from the portfolio. Only public endpoints are queried.

Repository listings are paginated, duplicates rejected, and language responses validated. The seven largest languages plus Other cover every included byte. Bar widths use the exact unrounded fractions. Displayed percentages use largest-remainder rounding to sum to 100.00%. This describes source code, not proficiency.

Captured inputs are `source-contributions.html`, the relevant public fields in `source-repositories.json`, per-repository `source-languages.json`, and validated search summaries in `source-searches.json`. Commit messages, email addresses, credentials, and private repository information are not retained.

Retries use bounded backoff. Missing core data aborts generation. An unavailable metric is distinct from zero; if a previously valid metric becomes unavailable, the previous complete set is retained. If no valid value has ever existed, the card can explicitly show Unavailable.

The generator builds in `.cache/profile-build/`, validates every output, then swaps the complete activity directory. Failed retrieval, rendering, or validation does not replace the previous successful set. The snapshot timestamp is retained when the data hash is unchanged; it means **data last updated**, not continuously live or last polled.

## BIT consumption engine

`bit-consumption.mjs` plans a deterministic, week-by-week serpentine route over every nonzero day exactly once. Zero days never increment counters. Original source records are not mutated.

Each target has anticipation, curved flight, landing, mouth opening, cell attraction, bite, chewing, and recovery phases. The consumed count changes at the bite frame by the target's actual count. Larger daily counts receive restrained particles and stronger expressions. Progress milestones use the actual total. Completion holds the true total and cleared-day count before returning BIT, fading the calendar back in, and resetting the simulated counters.

The original 100×100 body, 22-unit corners, asymmetric eyes, two-cubic eye topology, numerical springs, restrained rotation, gaze, squash/stretch, and independent status-dot lag are retained. Eight eating poses extend the numerical rig with a small morphing mouth. No limbs or accessories are added.

The SVG exporter stores optional self-contained sampled animation in ignored `.cache/intermediate/activity/`, with no JavaScript or remote resources. Production README playback uses the retained GIFs. Desktop and mobile share a route/timing receipt; the exporter asserts they cannot diverge silently. The raster exporter streams cropped frame differences using a fixed palette. This avoids buffering the full animation in memory and keeps the extended GIF modest in size.

New GIFs use a verified 30/30/40 ms cadence averaging 30 fps; SVG motion is sampled at 30 Hz. Viewer playback can differ. Cycle length depends on route density and distances; no day is skipped to shorten the loop. The shared `consumption.json` records every date, increment, bite frame, cumulative total, and milestone.

Reduced-motion sources show the complete unconsumed calendar with accurate totals. Direct static links remain available. Consumption is fictional animation progress; it does not delete GitHub history.

## Branding and expressions

```sh
npm install --no-save --package-lock=false playwright@1.61.1
npx playwright install chromium
python3 scripts/build-assets.py
node scripts/brand-motion.mjs
python3 scripts/render-brand-motion.py
python3 scripts/write-readme.py
```

Brand display type is outlined from the licensed portfolio fonts. Product interfaces are the complete original screenshots, resized rather than invented. Original master BIT SVGs remain byte-for-byte copies. `expression-*.svg` contains twelve required original poses and eight eating poses per theme. `eating-reference-*.gif` previews the extended expression cycle. Optional animated branding/eating SVGs and the unused dialogue card are regenerated under `.cache/intermediate/`, not production assets.

Headers have a restrained 14-second BIT loop; footers show a 6.3-second sleeping loop. Static variants remain available. Only BIT moves inside the banner. The older standalone pose GIFs remain available as library assets and retain their separately measured 20 fps export cadence; they are not the README's primary animations.

The streak indicator places BIT across the top of an open cobalt ring. Its 10-unit stroke has rounded ends, and the number is centered horizontally and vertically using the ring's center coordinates. Mobile uses the same composition.

## Automatic updates and publication

`.github/workflows/update-profile-assets.yml` consolidates all data-driven generation. It runs every six hours at minute 17 (00:17, 06:17, 12:17, 18:17 UTC), supports manual dispatch, and verifies captured data on relevant pull requests. Branding/product assets are not regenerated by the activity job.

The generation job uses `contents: read` and the standard Actions token; no additional secret is required. It uploads the validated `fnsh-profile-assets` artifact. It has no permission to push.

A separate publication job is **disabled unless the owner explicitly authorizes it** by setting repository variable `PROFILE_ASSET_PUBLICATION=enabled`. It additionally requires a non-PR run from the default branch. Only this gated job has `contents: write`. It publishes only to `profile-assets`, compares staged contents before committing, and never pushes `main` or `staging`. Concurrency prevents competing output updates. No push trigger creates recursive runs.

After explicit authorization and a successful first publication, run `node scripts/activate-asset-links.mjs` to verify every generated URL and create a reviewable README draft. `--write` applies those links locally and persists the verified base in `profile.config.json` for normal PR review. README regeneration reads that configuration, so it cannot silently revert activated links. This one-time link activation makes future scheduled updates visible without manual README changes. Until then, the actual README uses existing relative assets; no nonexistent output URLs are embedded.

**Activation, December 23, 2026 (PHT):** The owner authorized enabling
`PROFILE_ASSET_PUBLICATION=enabled`. Two manual generation attempts
failed closed on an unavailable previously valid public statistic; the old
main snapshot remained intact. The latest successful scheduled run
[51075689838](https://github.com/fnzh-i/fnzh-i/actions/runs/51075689838)
was downloaded and validated (complete Dec 22 snapshot, 41 files, 42,609
checks). Its exact output bytes were published as the initial
`profile-assets` commit ([fe1e5b1](https://github.com/fnzh-i/fnzh-i/commit/fe1e5b1d67ae51f74f1f977a7c20451c3d7ab456)).
All 33 unique activity links were HEAD-verified before applying the README
and persistent configuration in the reviewed feature branch. Main was not
pushed; the links and rate-limit retry improvements take effect after the
owner merges the feature. The six-hour workflow is enabled; its next successful
automatic publication is not yet verified. A genuine exhausted limit or
incomplete value still preserves the last complete output. GitHub image caching
may delay rendering updates. The pre-activation historical audit remains in
docs/publication-audit.json.

## Profile views

The README retains a single live Komarev image for `fnzh-i`. Its colors adapt to the verified accent tokens. The compact `VIEWS` badge is displayed at 15 px high with its intrinsic aspect ratio. It is inline with the navigation; the only deployment status remains in the unchanged header. Komarev does not document custom font/foreground/text-only controls, so its supported flat-square style is used as the compact fallback. It is never baked into branding or generated statistics. It reports recorded hits, not unique visitors, and updates independently of Actions.

A provider response was captured for visual verification. Final automated previews intercept both Komarev and GitHub's Camo image-proxy URLs and reuse the local response, avoiding further counter hits. Preview screenshots are captures of that response, not replacement production counter assets.

## Preview and validation

Ignored `.cache/previews/after/` previews render GitHub's actual sanitized Markdown API output locally with the retained MIT-licensed `scripts/vendor/github-markdown.css`. Before screenshots are under `.cache/previews/before/`. Small historical and current verification reports are retained in `docs/validation/`. GitHub preserved picture sources, reduced-motion queries, relative images, and collapsible content. Desktop, mobile, and narrow viewports are tested in both themes. The preview renderer supports `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` for an existing local browser installation.

`npm test` covers exact public data parsing, privacy filters, pagination, retry/backoff, leap dates, streak coverage, byte aggregation, rounding, fallback retention, route completeness, daily counter increments, source immutability, sparse/dense/empty calendars, facial topology, continuous motion, and reset state.

`node scripts/export-explorer.mjs` recreates the ignored animated SVG references for fresh local preview sessions without requiring a GIF rerender. `npm run validate` reads back image paths, SVG safety, original geometry, source hashes, every daily count, receipts, GIF sizes, real frame changes, and exact first/last explorer-frame equality. `preview.mjs` tests rendered image loading, alt text, appearance selection, reduced motion, overflow, details, playback, and the thicker open streak ring.

The hosted GitHub README, Camo delivery of newly generated assets, site autoplay policy, remote Actions execution, physical devices, and assistive-technology sessions remain unverified because publication was not authorized.

## Monochrome technology tiles

`assets/technology/catalog.json` is the shared source for the generator, alt text, categories, and supplementary skills. `python3 scripts/build-assets.py --technology-only` rebuilds the thirty light/dark/desktop/three-column/four-column phone grids without touching approved branding or product art. Every tile uses a four-cubic continuous squircle approximation to a superellipse (default exponent 4.5), with configurable geometry in `svg_geometry.py`. The outer SVG is transparent. A shared desktop scale and three/four-column phone sources keep displayed tiles within 64–80 px across the verified widths; sparse categories retain the same icon scale rather than stretching their contents.

Nested source SVGs retain their viewBox, all paths, transforms, fill rules, clipping, and masks. Logos are uniformly scaled, optically sized and monochrome. Outlined Geist Mono labels are centered and wrap within each cell. The six previously text-only skills with licensed icons join their categories; SwiftUI, SwiftData, AWS and Cursor remain concise supplementary text where separate suitable icons were not used. No competency is dropped.

## Unchanged-output reuse and cleanup

The activity pipeline fingerprints the actual snapshot, render source files, font source and rendering requirements. Validated GIFs, the shared receipt, and the animation audit are reused only when all output hashes match. `--force` requests a full render. Cards and final validation still run. A second identical run produces no changing timestamp or arbitrary output changes.

Development screenshots, HTML and optional animated SVGs are ignored rather than repeatedly committed. Production GIFs, static and mobile alternatives, original vectors, authentic screenshots, input captures and both font licenses remain available. See `docs/asset-dependency-audit.json` and `report.md` for the measured cleanup and explicit retained dependencies. This does not rewrite Git history or shrink old Git objects.
