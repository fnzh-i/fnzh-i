# Artwork and source record

## FN.SH portfolio

Source: [fnzh-i/PersonalPortfolio](https://github.com/fnzh-i/PersonalPortfolio), inspected at `dfe99e5` on local branch `feat/undocumented-features`. Used read-only with the owner's authorization. No portfolio files were edited.

| Profile material | Authoritative portfolio source |
| --- | --- |
| Original BIT SVGs | `Frontend/public/bit/` |
| Pose definitions and numeric springs | `Frontend/src/app/components/mascot/bitEngine.ts` |
| Curved flight, anticipation, squash/stretch and landing | `Frontend/src/app/components/mascot/bitJump.ts`, `bitMovement.ts` |
| Blink, gaze, body breathing and status-dot motion | `Frontend/src/app/components/mascot/BitMascot.tsx`, `bit.css` |
| Geometry and behavior documentation | `docs/bit-design-system.md` |
| Light/dark palette and contribution color levels | `Frontend/src/styles/themes.css` |
| Dotted-grid spacing, opacity and quiet center | `Frontend/src/app/config/backgroundEffects.ts`, `Frontend/src/styles/reactive-dot-grid.css` |
| Geist / Geist Mono fonts | `Frontend/public/fonts/`, adjacent OFL license files copied with fonts |
| Product screenshots, Notako icon/background and logos | `Frontend/public/projects/` |
| Descriptions, technologies, destinations and contributions | `Frontend/src/app/components/data/projectsData.ts`, `capabilities.ts` |
| BIT dialogue and terminal hint | `Frontend/src/app/features/undocumented/dialogue.ts` |
| Contribution data scope and streak semantics | `Frontend/src/app/services/github.ts` |

The final professional title, Makati location, status, email, taglines, section sequence and fictional release notes follow the explicit profile specification. The portfolio's current dark interface accent is `#91A6FF`; BIT's original status dot remains `#7893FF`. Current subtle border tokens are `#D9D8D2` / `#303030`. Brand illustrations use original two-eye geometry without limbs or accessories.

`source-manifest.json` records SHA-256 values of the committed reusable inputs. The three source screenshots are byte-for-byte copies. Showcase WebPs combine those real screenshots with original product artwork and editorial labels. NotedBro's image is its published optional graph-view example. DolpHub's screenshot is the published homepage. Notako's image is the portfolio's Tasks screen; example content inside the screenshot is not a new development status.

The reused TypeScript modules retain their original mathematical implementation. The contribution engine adds eight eating poses and a smoothly morphed mouth without changing the original two-eye channels or body geometry. `bit-engine.ts` contains the expressions, geometry, flattening and springs portion; website controller/presence code and its type-only import are omitted because the README is prerecorded. The jump and cubic movement modules are copied intact. The exporter adapts the rig to a fixed timeline and bounds contribution arcs below the caption.

## Technology logos

Local logos are from [Simple Icons v15.0.0](https://github.com/simple-icons/simple-icons/tree/15.0.0), distributed under [CC0](technology/LICENSE.md). Original vector paths are retained; generated grids use FN.SH monochrome colors and transparent outer canvases with continuous-corner tiles. Source paths and complete SVG geometry are retained. The catalogue also integrates pinned CC0 Bootstrap, Socket.IO, C++, OpenJDK (Java), Claude (Claude Code), and OpenAI (Codex) marks for skills already present in the README. Technology selection is grounded in the existing README and verified portfolio capabilities/products. Next.js is used by DolpHub.

## Public activity

Sources: [public contribution calendar](https://github.com/users/fnzh-i/contributions) and [public owned repositories](https://api.github.com/users/fnzh-i/repos?per_page=100&type=owner&sort=full_name). Dated public calendar HTML, relevant public repository fields, language-byte responses, search summaries, and normalized data are in `activity/`. Commit messages and author email addresses are not retained. The public profile calendar is always fetched anonymously. API queries may use an existing CLI session or the standard Actions token for public data only; visibility filters and explicit public search qualifiers apply. No private contribution endpoint is used. See [refresh and scope details](../scripts/README.md#activity-data).

## Preview stylesheet

`scripts/vendor/github-markdown.css` is [github-markdown-css v5.8.1](https://github.com/sindresorhus/github-markdown-css/tree/v5.8.1), MIT licensed. It is used only for local preview and does not affect README HTML on GitHub.

## Fluid metrics typography

The three activity cards use Nunito Black (900), instantiated from the unmodified variable font at https://github.com/googlefonts/nunito/tree/8c6a9bb9732545b9ed53f29ec5e1ab0ff53c4e6f. Font copyright: 2014 The Nunito Project Authors. SIL Open Font License 1.1 accompanies the font in `assets/branding/fonts/nunito-OFL.txt`. Source hashes are recorded in `source-manifest.json`; `scripts/prepare-metrics-font.py` reproducibly creates the shared outlined glyph table. No proprietary Apple font is included. Stationary row symbols and date arrow are custom geometric pictograms. See `docs/fluid-metrics.md` for motion and export details.
