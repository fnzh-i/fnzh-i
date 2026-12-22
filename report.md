# Activate automatic FN.SH profile activity publication

Date: 2026-12-23 (Asia/Manila)
Branch: `feat/activated-profile-assets`, from `origin/main` at `980a03e`.

## Summary
Activate dynamic profile metrics and harden data refresh

## Description
Connect all 33 README activity references to the validated profile-assets
output branch and persist the generated asset base. Enable the owner-approved
six-hour publication workflow and bootstrap it from the last successful,
fully verified public-data artifact. Respect GitHub primary and secondary
rate limits, bounded retries, complete pagination and sanitized diagnostics
while retaining the last complete asset set if data is unavailable.

## Root cause

The README on main served static images in `assets/activity/`, with a
snapshot fetched Dec 8 at 11:12 PM PHT. Scheduled workflow
[51075689838](https://github.com/fnzh-i/fnzh-i/actions/runs/51075689838)
successfully generated and uploaded fresh data on Dec 22, but its publication
job was skipped. The opt-in variable `PROFILE_ASSET_PUBLICATION` was absent
and no `profile-assets` branch existed. The README's relative image references
would not follow the separate output branch even if publication were enabled.

## Owner-approved actions and observed results

- Set and verified repository variable `PROFILE_ASSET_PUBLICATION=enabled`
  (existing six-hour schedule; no PAT, new permissions or secret required).
- Triggered manual runs [51119756907](https://github.com/fnzh-i/fnzh-i/actions/runs/51119756907)
  and [51120207188](https://github.com/fnzh-i/fnzh-i/actions/runs/51120207188).
  Both failed closed on a previously valid unavailable public statistic.
  Neither published incomplete output. An independent read-only investigation
  reproduced GitHub search secondary rate limiting at page six of the
  current public commit search. Counts were below the 1000-result cap;
  the original run did not identify the exact failing statistic or HTTP code.
- Downloaded the Dec 22 successful scheduled run's `fnsh-profile-assets`
  artifact, validated **42,609 checks** before link substitution, and verified
  all public statistics available. Bootstrapped only the agreed output branch
  from those 41 exact validated files. Publication:
  [fe1e5b1](https://github.com/fnzh-i/fnzh-i/commit/fe1e5b1d67ae51f74f1f977a7c20451c3d7ab456).
  Fetched remote branch and compared SHA-256 bytes of all 41 files to the
  input artifact.
- Ran the existing link activation preflight successfully; ALL 33 unique
  activity URLs returned a successful HEAD request before editing README
  and `profile.config.json`. All light/dark, desktop/mobile, GIF/SVG and
  reduced-motion choices retained.

## Verified public snapshot

| Metric | Previous main snapshot (Dec 8) | Published Dec 22 |
|---|---:|---:|
| Total displayed contributions in calendar window | 1,195 | 1,414 |
| Indexed public commits | 671 | 742 |
| Authored public pull requests | 133 | 153 |
| Authored public issues | 2 | 2 |
| Distinct public repositories contributed to, last year | 20 | 22 |
| Total stars from included repositories | 8 | 8 |

Captured at 2026-12-22 13:59:47 UTC (9:59 PM PHT) with date coverage
through Dec 22. Source: [published snapshot](https://raw.githubusercontent.com/fnzh-i/fnzh-i/profile-assets/assets/activity/snapshot.json).
Counters retain their original defined scopes; indexed commits are not
total contribution-calendar commits. No values guessed or mixed from failed runs.

## Source changes and rationale

- `README.md`, `profile.config.json`: explicit raw profile-assets branch paths;
  persistent asset base prevents regeneration reverting to main-local URLs.
- `scripts/github-data.mjs`: space serial search pages, honor Retry-After and
  primary reset, secondary 60s/120s bounded cooldown with no retry of unrelated
  forbidden responses, 180s per-request wait / 300s snapshot budget, stop further
  search on exhausted real rate limit, enforce complete nonduplicate pagination,
  sanitize metric-specific diagnostics without leaking header/body secrets.
- `scripts/generate-activity.mjs`: preserve previously valid metrics and output
  bytes on incomplete/invalid data, now identify unavailable key safely.
- `tests/data-engine.test.mjs`: injected fake network/wait tests for backoff,
  pagination, primary/secondary rate limits, stopping conditions and retention.
- `scripts/README.md`: current approved publication and activation evidence.
- `report.md`: current report and commit-ready summary/description.

Rate-limit behavior follows
[GitHub REST API rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)
and
[REST API best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api).
Do not retry indefinitely or publish partial data.

## Verification

- Complete Node test suite: **56 passed, 0 failed**.
- Local offline asset/readback validation: **42,509 checks, 0 failures**.
- Verified published artifact after link substitution:
  **42,607 checks, 0 failures**.
- Independent reviewer inspected rate-limit, completeness, privacy and
  fail-closed behaviors; no blocking regression identified.
- Exact remote output bytes: **41/41** matched the validated artifact.
- Verified dynamic README URLs: **33/33**.
- `git diff --check` passed.

## Preserved / remaining

No generated static assets were replaced on main, no content/style/assets
outside activity links changed, no main push, feature commit, PR creation or
merge performed. Output branch alone was created under explicit owner approval.
All original accuracy, privacy, integrity, theme/mobile/reduced-motion and
validation rules remain in place. The first automatic publish following
activation is still pending; the manual verified bootstrap is intentionally
the latest successful Dec 22 snapshot, not data from either failed run.

Owner should commit and merge `feat/activated-profile-assets` to main.
After merge, the public README loads `profile-assets`; the already-enabled
six-hour workflow can publish newer complete results without further README
commits. GitHub image caching may delay their appearance. Confirm a succeeding
scheduled run and its newer snapshot rather than assuming remote automation
has succeeded before observed evidence.
