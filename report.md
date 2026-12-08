# FN.SH GitHub profile visual redesign

Implemented locally on `feat/fnsh-profile-visual-redesign`, created from fetched `origin/main`. No commit, push, pull request, merge, or publication was performed.

## Result

The README now extends the portfolio's Swiss editorial identity with adaptive outlined header banners, original BIT artwork, two restrained animated appearances, three authentic product showcases, monochrome technology strips, a dated contribution explorer, hidden fictional character documentation, and a compact sleeping-BIT footer. Important professional information and project descriptions remain selectable Markdown.

The old anime image, badge wall, Dracula widgets, contribution snake, profile-view counter, empty social destination, obsolete project, and active-building status were removed. Current status is **Between deployments.** Approved taglines, philosophy, contact email, and fictional release notes are preserved. Sections run consistently from 01 through 07.

## Verified source reuse

The local PersonalPortfolio repository was inspected directly and treated read-only. Original BIT master SVGs, exact facial poses, numeric springs, cubic flight planning, squash/stretch parameters, fonts, themes, dot-grid configuration, product screenshots/artwork, descriptions, technology evidence, links, and dialogue informed the implementation. `assets/SOURCES.md` records provenance and `assets/source-manifest.json` hashes committed inputs.

Geist and Geist Mono display text is converted to paths in branding/icon SVGs for consistent image rendering. Original font files and OFL notices remain available. Technology vector paths come from Simple Icons v15.0.0 under CC0. Current portfolio tokens take precedence over the specification's illustrative palette; BIT's original dark status dot retains its own token.

Notako is the full-width primary card; NotedBro and DolpHub appear underneath. Screenshots are complete resized copies of the portfolio images, with no invented interface content. DolpHub's shared ownership and the author's frontend contribution are explicitly identified. Next.js is included because it is used in DolpHub.

## Motion and activity

Original light/dark BIT SVGs remain unmodified. Idle, coding, happy, winking, sleeping, and a 14-second companion loop have light/dark GIF and static SVG exports. The exporter retains cubic facial interpolation and original spring constants, blink duration, bounded gaze, restrained rotation, body breathing, squash/stretch, and separate status-dot spring lag. Website interactions become a deterministic prerecorded sequence.

The 16-second contribution explorer visits real activity peaks, reacts with coding/happy expressions, rests near a quiet cell, winks, and returns along a closed route. Curves are bounded below the caption. Light/dark GIFs are used in the README; animated SVG and static SVG alternatives are also supplied. Reduced-motion picture sources select still images.

Public snapshot: `2026-12-08T13:47:57.123Z`; `2025-12-07` through `2026-12-08`; **367 days**, **1,195 publicly displayed contributions**, **25 public repositories**. Counts come from exact GitHub tooltips and the unauthenticated public REST API. Anonymous private activity may be included when publicly enabled; private repository information is never requested. Contribution totals are not commit totals.

The daily GitHub Actions workflow replaces the old snake job. At 03:17 UTC / 11:17 Manila it fetches actual public data, renders activity GIFs, validates files, and uploads a review artifact. It has read-only repository permission and does not publish directly to a protected branch. The owner reviews and merges generated asset updates. Failed retrieval retains the previous good snapshot; no zero-filled substitute is generated.

## Actual validation

- `npm test`: **12 tests passed**, including exact parsing, sorted dates, missing tooltips, invalid/duplicate/partial calendars, public-only repository payloads, fork exclusion, windowed streaks, captured-source equality, exact per-day explorer labels, network-failure fallback retention, original facial geometry, and spring stability.
- `npm run validate`: **16,770 checks passed**, no failures. Includes README paths, SVG syntax/safety, original body/eye/dot construction, required copy, source hashes, actual calendar labels, GIF frame counts, loop metadata, file sizes, and visible frame differences.
- Live `node scripts/generate-activity.mjs`: succeeded using unauthenticated public endpoints. Data equals the captured raw responses.
- GitHub's actual Markdown API rendered the final README after explicit transmission approval. It retained picture/source elements, theme/mobile/reduced-motion media queries, relative images, and both details sections.
- Chromium rendered that sanitized HTML at 1280 px desktop and 390 px mobile in both light and dark appearance. **All four viewports passed** image loading, nonempty alt text, correct theme/mobile source selection, no page overflow, and two functioning collapsible sections.
- Reduced-motion checks passed in all four viewports after allowing image source selection to settle. Animated image sources switched to static SVGs.
- GIF and standalone animated-SVG playback checks both passed locally. GIFs contain 14-second companion and 16-second explorer loops. Frame evidence is in `previews/animation-validation.json`.
- **11 external destinations returned HTTP 200**, including product, source, contact-platform, portfolio, and project detail destinations. See `previews/link-validation.json`. The email address was checked against the explicit request; no message was sent.
- Workflow YAML parsed successfully. The generator, tests, renderer, and validation commands were exercised locally; hosted Actions has not run because nothing was published.
- `git diff --check` passed.
- Light/dark desktop, mobile, and expanded-details PNGs were rendered. Desktop and dark mobile/expanded screenshots were visually inspected; no clipping or overflow was observed. Mobile-specific branding and logo strips prevent the desktop lettering from shrinking excessively.

All 14 GIF assets are below 270 KB each. The largest is 267,173 bytes. Source screenshots and generated showcase WebPs retain their product colors. All README images are local; no third-party statistics/image widget is loaded.

## Files not changed

No PersonalPortfolio files, remote branches, hosted profile, or unrelated project files were intentionally modified. The profile's pre-existing untracked `.DS_Store` and the portfolio's pre-existing modified `.DS_Store` were preserved. The new `.gitignore` hides OS metadata and local rendering caches.

## Remaining limits

- The hosted repository README, GitHub Camo image proxy, site-specific theme behavior, and autoplay controls have not been tested on a published branch. The actual Markdown API HTML and local browser rendering were tested; no live-profile compatibility claim is made.
- GitHub may map picture theme selection differently from browser appearance in some UI versions. Both themes and explicit static alternatives are available.
- Safari, Firefox, physical devices, and assistive-technology sessions were not tested.
- The daily job generates downloadable assets; the displayed profile updates only after the owner reviews and merges an update. This preserves the explicit no-publication instruction and protected-branch workflow.
- Calendar data is a snapshot of the publicly displayed window, not lifetime/private commit history. Unavailable private or lifetime statistics were not fabricated.
- Repository primary-language counts are not language-byte totals or proficiency scores.

## File inventory

Modified: `README.md`. Removed: `.github/workflows/snake.yml`. Added: the other files below.

- `.gitignore`
- `package.json`
- `README.md`
- `report.md`
- `.github/workflows/contributions.yml`
- `assets/.DS_Store`
- `assets/SOURCES.md`
- `assets/activity/contributions-dark-static.svg`
- `assets/activity/contributions-dark.gif`
- `assets/activity/contributions-dark.svg`
- `assets/activity/contributions-light-static.svg`
- `assets/activity/contributions-light.gif`
- `assets/activity/contributions-light.svg`
- `assets/activity/snapshot.json`
- `assets/activity/source-contributions.html`
- `assets/activity/source-repositories.json`
- `assets/activity/stats-dark.svg`
- `assets/activity/stats-light.svg`
- `assets/bit/coding-dark.gif`
- `assets/bit/coding-dark.svg`
- `assets/bit/coding-light.gif`
- `assets/bit/coding-light.svg`
- `assets/bit/companion-dark.gif`
- `assets/bit/companion-dark.svg`
- `assets/bit/companion-light.gif`
- `assets/bit/companion-light.svg`
- `assets/bit/dialogue-dark.svg`
- `assets/bit/dialogue-light.svg`
- `assets/bit/expression-reference.svg`
- `assets/bit/happy-dark.gif`
- `assets/bit/happy-dark.svg`
- `assets/bit/happy-light.gif`
- `assets/bit/happy-light.svg`
- `assets/bit/idle-dark.gif`
- `assets/bit/idle-dark.svg`
- `assets/bit/idle-light.gif`
- `assets/bit/idle-light.svg`
- `assets/bit/monochrome.svg`
- `assets/bit/original-dark.svg`
- `assets/bit/original-light.svg`
- `assets/bit/sleeping-dark.gif`
- `assets/bit/sleeping-dark.svg`
- `assets/bit/sleeping-light.gif`
- `assets/bit/sleeping-light.svg`
- `assets/bit/winking-dark.gif`
- `assets/bit/winking-dark.svg`
- `assets/bit/winking-light.gif`
- `assets/bit/winking-light.svg`
- `assets/branding/fonts/geist-OFL.txt`
- `assets/branding/fonts/geist-latin.woff2`
- `assets/branding/fonts/geist-mono-latin.woff2`
- `assets/branding/fonts/geistmono-OFL.txt`
- `assets/branding/footer-dark.svg`
- `assets/branding/footer-light.svg`
- `assets/branding/header-dark.svg`
- `assets/branding/header-light.svg`
- `assets/branding/header-mobile-dark.svg`
- `assets/branding/header-mobile-light.svg`
- `assets/projects/dolphub-showcase.webp`
- `assets/projects/notako-showcase.webp`
- `assets/projects/notedbro-showcase.webp`
- `assets/projects/source/dolphub-logo.svg`
- `assets/projects/source/dolphub.png`
- `assets/projects/source/notako-background.webp`
- `assets/projects/source/notako-icon.webp`
- `assets/projects/source/notako.png`
- `assets/projects/source/notedbro-logo.webp`
- `assets/projects/source/notedbro.png`
- `assets/source-manifest.json`
- `assets/technology/LICENSE.md`
- `assets/technology/backend-dark.svg`
- `assets/technology/backend-light.svg`
- `assets/technology/backend-mobile-dark.svg`
- `assets/technology/backend-mobile-light.svg`
- `assets/technology/data-dark.svg`
- `assets/technology/data-light.svg`
- `assets/technology/data-mobile-dark.svg`
- `assets/technology/data-mobile-light.svg`
- `assets/technology/frontend-dark.svg`
- `assets/technology/frontend-light.svg`
- `assets/technology/frontend-mobile-dark.svg`
- `assets/technology/frontend-mobile-light.svg`
- `assets/technology/logos/androidstudio.svg`
- `assets/technology/logos/bootstrap.svg`
- `assets/technology/logos/cplusplus.svg`
- `assets/technology/logos/css.svg`
- `assets/technology/logos/docker.svg`
- `assets/technology/logos/express.svg`
- `assets/technology/logos/figma.svg`
- `assets/technology/logos/firebase.svg`
- `assets/technology/logos/git.svg`
- `assets/technology/logos/html5.svg`
- `assets/technology/logos/javascript.svg`
- `assets/technology/logos/kotlin.svg`
- `assets/technology/logos/laravel.svg`
- `assets/technology/logos/linux.svg`
- `assets/technology/logos/mysql.svg`
- `assets/technology/logos/n8n.svg`
- `assets/technology/logos/nextdotjs.svg`
- `assets/technology/logos/nginx.svg`
- `assets/technology/logos/nodedotjs.svg`
- `assets/technology/logos/php.svg`
- `assets/technology/logos/postgresql.svg`
- `assets/technology/logos/postman.svg`
- `assets/technology/logos/python.svg`
- `assets/technology/logos/react.svg`
- `assets/technology/logos/sqlite.svg`
- `assets/technology/logos/supabase.svg`
- `assets/technology/logos/swift.svg`
- `assets/technology/logos/tailwindcss.svg`
- `assets/technology/logos/typescript.svg`
- `assets/technology/mobile-dark.svg`
- `assets/technology/mobile-light.svg`
- `assets/technology/mobile-mobile-dark.svg`
- `assets/technology/mobile-mobile-light.svg`
- `assets/technology/tools-dark.svg`
- `assets/technology/tools-light.svg`
- `assets/technology/tools-mobile-dark.svg`
- `assets/technology/tools-mobile-light.svg`
- `previews/animation-validation.json`
- `previews/dark-desktop-expanded.png`
- `previews/dark-desktop.png`
- `previews/dark-mobile-expanded.png`
- `previews/dark-mobile.png`
- `previews/github-markdown-LICENSE`
- `previews/github-markdown.css`
- `previews/light-desktop-expanded.png`
- `previews/light-desktop.png`
- `previews/light-mobile-expanded.png`
- `previews/light-mobile.png`
- `previews/link-validation.json`
- `previews/readme.html`
- `previews/validation.json`
- `scripts/.DS_Store`
- `scripts/README.md`
- `scripts/build-assets.py`
- `scripts/design.mjs`
- `scripts/encode-gif.py`
- `scripts/generate-activity.mjs`
- `scripts/preview.mjs`
- `scripts/render-motion.mjs`
- `scripts/requirements.txt`
- `scripts/runtime-playwright.mjs`
- `scripts/validate.py`
- `scripts/vendor/bit-engine.ts`
- `scripts/vendor/bitJump.ts`
- `scripts/vendor/bitMovement.ts`
- `scripts/write-readme.py`
- `tests/activity.test.mjs`
