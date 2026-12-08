# Refine the FN.SH README and monochrome squircle technology stack

Completed locally on `feat/readme-cleanup-monochrome-squircle-stack`, based on the existing `de9c2e7` implementation. The inspected default-branch merge `7e9daaa` has the same file tree as that baseline. No commit, push, merge, remote setting change, remote branch creation, workflow dispatch, or publication was performed. PersonalPortfolio remained read-only.

## README and technology cleanup

- Consolidated professional identity into one semantic introduction and removed the duplicate deployment status below the header and in the introduction. The unchanged header remains the visible source of **Between deployments.** Its alt text also preserves that status accessibly.
- Removed repeated visible technology lists and the supplementary catch-all paragraph. All **35 existing competencies** remain represented: 31 labelled monochrome icon tiles plus SwiftUI, SwiftData, AWS and Cursor as concise supplementary text.
- Preserved Notako, NotedBro, DolpHub, all authentic product artwork/links, and DolpHub's collaboration attribution. Removed only the redundant three-products annotation.
- Combined the dedicated email and collaboration action into one link. Minimal header navigation and genuine social links remain.
- Removed the redundant introduction mascot and unused composite dialogue appearance. BIT's biography, approved fictional release notes, GitHub Edition notes, terminal hint and hidden source comment remain together in Undocumented Features. The signature tagline remains intentionally in the header/footer and hidden source comment.
- Replaced the technology category panels with individual continuous squircle paths over a **transparent outer canvas**. The reusable four-cubic approximation matches a superellipse at its diagonal; curvature defaults to 4.5 and accepts configurable position, dimensions and curvature.
- Preserved every authentic source logo path, viewBox, fill rule, transform, clipping and mask semantics. Logos stay monochrome, use uniform scaling with optical sizing, and have centered outlined Geist Mono captions with bounded wrapping.
- Added a four-column phone variant alongside the three-column version. A shared desktop scale prevents sparse categories from stretching their icons. Across all tested widths, actual tile sizes are **64–80 px**, consistent between categories. Thirty desktop/phone/light/dark SVGs are generated from the shared catalogue.

## Compact dynamic views counter

The same Komarev `fnzh-i` identity now uses the label **VIEWS**, inline navigation placement and a measured **57.44 × 15 px** displayed box. The old explicit 170 px width was removed, preserving intrinsic aspect ratio. There is exactly one active counter, with theme-specific cobalt colors and no fixed count, base offset, reset or additional tracker.

Komarev's documented compact flat-square style is used; custom monospaced/text-only foreground rendering is not claimed. One direct provider response was captured for layout verification. An initial dark-theme Camo interception gap was caught and fixed; the final sixteen viewport checks intercept both theme proxies and reuse the captured response. A regression test protects that behavior. No counter number is embedded in production branding or README text.

## Dependency and repository cleanup

Every baseline file was inventoried before removal. `docs/asset-dependency-audit.json` records classification, action, size and reason. `docs/cleanup-changes.json` lists created, modified and removed former paths.

- Moved generated screenshots/HTML into ignored `.cache/previews/`, with before/after captures retained locally. Small historical/current verification reports remain under `docs/validation/`.
- Moved the required GitHub Markdown stylesheet and its MIT license to `scripts/vendor/` and updated the preview renderer.
- Moved regenerable animated SVG alternatives and unused dialogue composites to ignored `.cache/intermediate/`. These are not GIF generation inputs. Production GIFs, static/reduced-motion alternatives, source rigs and optional vector playback remain reproducible. Their generators no longer recreate the removed production paths.
- Consolidated the identical desktop/mobile consumption records into **`assets/activity/consumption.json`**. The exporter asserts their route/timing/increments stay identical; only layout geometry differs. Tests and validators use the shared record.
- Retained both matching font license files with their respective families. Licenses were not removed merely for having identical hashes.
- Added verified input/output fingerprinting so unchanged animations are reused. Corrupt, missing or changed outputs invalidate reuse. Final validation and atomic replacement still run. The repeated offline pipeline reused all GIFs in **3.31 seconds**, with no arbitrary timestamp changes.

## Actual size measurements

| Measurement | Baseline | Final |
| --- | ---: | ---: |
| Files eligible for version control | 249 | 249 |
| Eligible working-tree file bytes | 38,642,468 (38.64 MB) | 17,976,732 (17.98 MB) |
| Assets directory, including required sources | 29,438,605 | 17,558,173 |
| Tracked development preview bytes | 9,045,967 | 0 |
| Technology directory bytes | 989,760 | 1,879,838 |
| GIF animation bytes | 13,648,972 | 13,648,972 |
| Exact duplicate groups | 2 | 1 |

The eligible working-tree footprint is **20,665,736 bytes smaller (53.5%)**. Technology assets grow to include existing text-only skills and responsive four-column views; other approved production visuals are unchanged. The measured desktop/light local image selection grows slightly from 4,201,348 to 4,236,077 bytes, so no false page-download reduction is claimed.

These are working-tree/version-control-candidate measurements. The Git index still contains 249 entries because nothing was staged or committed; 206 tracked files remain at their old locations. Deletions/relocations take effect in version control only when the owner commits. Optional previews/intermediates remain on local disk under ignored output; current preview output totals 37,168,342 bytes. No history was rewritten, and this does not remove historical Git objects.

## Dynamic data and BIT preservation

The existing dated public snapshot, metric definitions, privacy filters, last-good recovery behavior and PHT annotations remain unchanged. All three statistics cards, language colors, streak ring placement/thickness/centering, calendar, daily bite increments, completion and reset remain intact.

**All 24 existing GIFs are byte-for-byte identical**, including after a full branding rebuild and offline activity generation. All 122 retained non-technology assets/inputs checked against the baseline are unchanged, excluding intentionally updated provenance documentation and the extended input manifest. BIT geometry, expressions, springs, gaze, squash/stretch, curved jumping, mouth motion, trail and status-dot behavior therefore retain the approved frames and timing.

The retained snapshot contains 168 active days and 1,195 displayed contributions. Each is consumed exactly once in the existing 82.5-second cycle, and the first/final explorer frames remain identical. The refinement did not fetch new activity values or fabricate current statistics; it reproduced the last successful public snapshot and retained its update timestamp.

## Automatic publication audit

Read-only GitHub inspection found:

- Default-branch workflow **active**; the observed recent run was successful pull-request validation.
- Remote branches `main`, `feat/fnsh-profile-visual-redesign` and legacy `output`; **`profile-assets` was absent**.
- `PROFILE_ASSET_PUBLICATION` was not returned (HTTP 404: absent or unavailable to this token).
- The displayed README and local configuration still use relative activity paths. Generation/artifacts alone therefore do not demonstrate live profile updates.

The activation helper now scopes replacements to actual activity links, verifies all remote files before proposing changes, preserves non-activity paths, and is idempotent. Authorized `--write` activation persists the base in **`profile.config.json`**, and README regeneration reads that configuration. A real preview-only attempt refused the missing output assets and left both README/configuration unchanged.

**Remaining owner-authorized setup:**

1. Review/merge this refinement through the normal PR flow.
2. Explicitly authorize output publication and verify/create repository variable `PROFILE_ASSET_PUBLICATION=enabled`.
3. Run the workflow from the default branch and verify the generated `profile-assets` files.
4. Run `node scripts/activate-asset-links.mjs` to review verified URL changes, then `--write` only when approved. Review and merge both README and configuration changes through a PR.
5. Verify a subsequent scheduled update reaches the displayed light/dark/mobile/static assets, accounting for GitHub caching.

The existing six-hour schedule, default-branch publication guard, read-only generation job, gated write job, unchanged-output comparison and failure preservation remain. Remote activation was not performed. Future generation does not require manual README edits once that initial authorized setup is complete.

## Actual validation

- **37 Node test cases passed**, including the original data/motion suite, all 35 competencies, canonical consumption, URL activation/persistence, cache invalidation and both theme counter proxies. The suite also runs **four Python geometry cases**, all passing.
- **25,494 asset readback checks passed**, covering paths, SVG safety, source hashes, original geometry, accurate day labels, shared receipt totals, frame behavior and exact explorer loop boundaries.
- **16 responsive appearance cases passed:** both themes at 320, 390, 480, 768, 1024, 1280, 1440 and 1920 px. Correct source selection, 64–80 px consistent tiles, readable labels, one 15 px counter, reduced-motion alternatives, working details and no horizontal overflow were verified.
- **30 raster technology previews** have zero-alpha outer corners. Complete source paths and monochrome colors are also checked in XML. Representative desktop, compact-phone and wide-phone grids were visually inspected.
- Local GIF and sampled-SVG playback checks passed. Direct header/footer playback in both themes showed pixel changes 850 ms apart. All existing GIF bytes remain identical.
- Technology and README regeneration are deterministic. The full offline pipeline and subsequent unchanged-output reuse completed. No removed production SVGs, duplicate receipts or tracked preview locations were recreated.
- The approved GitHub Markdown API rendered the final README, preserving picture queries, the counter height, semantic text and collapsible sections. Previews use that actual sanitized HTML with local styling; they are not claimed to perfectly reproduce the hosted GitHub UI.
- Workflow YAML parsed, syntax checks passed, and `git diff --check` passed.

## Limits and evidence

Hosted delivery of this unpublished refinement and complete scheduled publication remain unverified. Safari, Firefox, physical devices and assistive-technology sessions were not tested. Komarev retains its supported compact badge typography rather than a custom text-only skin.

Before/after desktop and mobile screenshots are under ignored `.cache/previews/before/` and `.cache/previews/after/`. The versioned baseline, dependency map, size measurements, publication audit and verification records are in `docs/`. Original font licenses, product sources, BIT originals and all required fallbacks remain. PersonalPortfolio was not modified; its pre-existing `.DS_Store` change was preserved.

## Location follow-up

Updated the profile location from Manila to Makati in the README, generator, provenance description, and all light/dark desktop/mobile header variants. The four animated header GIFs were rebuilt for this text change; the earlier cleanup byte-identity comparison predates this follow-up.
