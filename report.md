# FN.SH profile redesign and BIT contribution engine

Implemented locally on `feat/fnsh-profile-visual-redesign`, continuing from the existing `0ffceee` baseline. No changes in this pass were committed, pushed, merged, published, or used to enable remote automation. PersonalPortfolio remained read-only.

## Delivered

- Adaptive, outlined FN.SH branding, genuine product artwork, verified links, custom technology strips, selectable professional information, approved copy, hidden source comment, fictional release notes, and contact actions.
- Animated light/dark desktop/mobile headers, original BIT SVGs, twelve original poses and eight extended eating poses per theme, an eating reference, reduced-motion alternatives, and animated sleeping footers.
- One live Komarev counter using the original `fnzh-i` identity, with no hardcoded production number or replacement tracking service.
- Separate adaptive streak, GitHub overview, and language-byte cards in the required order.
- A full-calendar consumption engine with deterministic serpentine traversal, curved jumps, anticipation, gaze, original numeric springs, squash/stretch, mouth morphing, attraction, biting, chewing, high-activity particles, neutral consumed-cell trail, milestone reactions, completion, restoration, and reset.
- Shared public data retrieval with pagination, response validation, public visibility filters, bounded retries, complete-result checks, meaningful unavailable states, input captures, data hashing, and atomic validated output replacement.
- A consolidated six-hour Actions workflow with read-only generation, artifact output, and a separate explicitly gated publication job for the `profile-assets` branch. Initial URL activation is prepared and remains unapplied.

## Streak refinements

BIT now straddles the ring's top opening. The cobalt outline uses a 10-unit stroke with rounded ends. The streak number is centered on both axes at the ring's actual center, including mobile. Screenshots: `previews/streak-ring-light.png`, `streak-ring-dark.png`, and full mobile streak previews.

## Actual data and coverage

Snapshot: `2026-12-08T15:12:36.144Z`; annotations use Asia/Manila. Calendar dates remain GitHub's original dates.

| Metric | Verified value | Meaning |
| --- | ---: | --- |
| Displayed contributions | 1,195 | 2025-12-07 through 2026-12-08; 367 displayed days |
| Active days | 168 | Every nonzero calendar day |
| Current streak | 10 days | 2026-11-29 through 2026-12-08 |
| Longest in window | 45 days | 2026-10-14 through 2026-11-27 |
| Stars | 8 | Current stars on included owned public non-fork repositories |
| Public indexed commits | 671 | GitHub's complete public commit-search count, not a lifetime calendar commit total |
| Public authored pull requests | 133 | Available public search index, open and closed |
| Public authored issues | 2 | Available public search index, open and closed |
| Contributed repositories | 20 | 2025-12-09 through 2026-12-08; indexed authored commits or issues/PRs opened, excluding reviews/discussions |
| Included language bytes | 3,903,326 | 18 owned public non-fork repositories; archived originals included, profile repo excluded |

Language names, order, percentages, bars, and Other derive from actual byte responses. Display percentages sum to 100.00%; bar widths use unrounded fractions. The calendar can include anonymous private activity intentionally shown publicly. Private repository names, URLs, source, credentials, and confidential activity are not queried or displayed.

The public calendar is always fetched without authentication. Anonymous API rate limits were encountered; an existing GitHub CLI session was then used for explicitly public API requests. No token value was exposed or printed. Production generation uses the standard read-only Actions token with the same public filters.

## Consumption correctness and performance

Every active day is included once per cycle. Each bite adds its actual count, yielding exactly 1,195 consumed contributions and 168 cleared days at completion. Source data remains unchanged. The calendar and counters reset for the next cycle.

The production cycle is 82.5 seconds and 2,475 frames. The measured GIF cadence averages 30 fps; self-contained SVG motion is sampled at 30 Hz. Viewer playback is not guaranteed. Header loops are 14 seconds; sleeping footers are 6.3 seconds. The older standalone library GIFs retain their separately measured 20 fps cadence.

Desktop explorer GIFs are 3,092,419 / 3,079,958 bytes; mobile variants are 1,641,903 / 1,624,282 bytes. The largest new header is 695,679 bytes; footers stay below 50 KB. Only the explorer is an extended animation. Delta encoding and a fixed palette keep files compact. Source SVG animation alternatives are approximately 2.5 MB per variant and contain no JavaScript or remote resources.

## Actual validation

- **29 unit tests passed**: exact tooltip counts, malformed/partial/duplicate data, public scope, repository pagination, forks, archived/empty repositories, byte aggregation, rounding, unavailable-data distinction, retry/backoff, leap-day streaks, stale streaks, retained fallback data, deterministic routes, exact daily increments, source immutability, sparse/dense/empty calendars, compatible expression topology, curved bounded motion, and identical restored pose.
- **All asset readback checks passed**: real local paths, SVG syntax and safe content, original BIT geometry, source hashes, exact per-day labels, receipt totals, every active date, GIF size/loop/frame behavior, and pixel-identical first/last explorer frames.
- The full offline pipeline completed: data/cards → SVG and GIF export → staging validation → atomic replacement. A failed staging validation retained the previous set; after the palette and staging-check corrections the full pipeline passed.
- Live public retrieval succeeded and every reported metric is reproducible from captured public inputs. Search responses explicitly reported complete results. No screenshot/example statistics were used.
- GitHub's actual Markdown API rendered the final README. Its sanitized HTML retained adaptive pictures, mobile/reduced-motion sources, relative images, and both collapsible sections.
- **Six Chromium viewports passed**: light/dark at 1280 px, 390 px, and 320 px. Image loading, alt text, correct theme/mobile selection, no horizontal overflow, and reduced-motion switching passed.
- GIF and animated-SVG playback passed locally. Four dedicated streak previews passed the open-ring/thickness checks. The final centered number and both theme ring crops were visually inspected.
- The Komarev integration uses the original username and provider. Final automated previews intercept both direct Komarev and Camo URLs and reuse a captured response; they do not forward counter requests. No counter value was hardcoded into the production README or branding.
- The prior 11 product/social/portfolio destination checks returned HTTP 200; those destinations were preserved. The counter integration was checked successfully as a separate dynamic SVG. No email or other message was sent.
- Workflow YAML parsed with `generate` and `publish` jobs. No remote workflow execution or publication was attempted.
- `git diff --check` passed. Final screenshots, browser results, animation measurements, and the consumption contact sheet are under `previews/`.

## Workflow activation remains unverified and disabled

Generation is scheduled every six hours at minute 17 and can be dispatched manually after authorized publication. The default generation job has `contents: read`. Only the separate publish job has `contents: write`, and it requires a default-branch non-PR run plus explicit owner opt-in through `PROFILE_ASSET_PUBLICATION=enabled`.

No repository variable, hosted workflow, remote branch, or live README was changed. The actual README currently uses existing relative assets. Once explicitly authorized, the first output publication and one-time verified link activation allow later successful scheduled runs to update the profile without manual README edits. The helper checks that every generated URL exists before proposing changes. It was not run.

## Remaining limits

- Hosted GitHub delivery/Camo for the new generated assets, site autoplay behavior, remote Actions, and scheduled publication remain untested because publication was explicitly withheld.
- Statistics are dated snapshots, not continuously live. GitHub caching may delay visibility. Unchanged data retains its prior data-update timestamp.
- Public indexed commit/search totals are not complete lifetime contribution history. Contributed-repository coverage excludes review/discussion-only activity. Longest streak is limited to the captured calendar.
- Safari, Firefox, physical devices, and assistive-technology sessions were not tested.
- The portfolio's current dark interface accent is `#91A6FF`, subtle borders are `#D9D8D2` / `#303030`, and BIT's original dark status dot is `#7893FF`. These verified tokens take precedence over illustrative specification colors.

## Files and source record

See `assets/SOURCES.md` for provenance, `assets/source-manifest.json` for copied-input hashes, and `scripts/README.md` for reproducible commands and metric definitions. `previews/changed-files.txt` lists every created, modified, and removed file in this pass.

The old prototype contribution outputs and artifact-only workflow were replaced. Reused product source screenshots, original BIT master SVGs, fonts/licenses, and unrelated changes were preserved. The reference repository retains only its pre-existing modified `.DS_Store` status.
