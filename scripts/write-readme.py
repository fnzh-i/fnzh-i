from pathlib import Path

def picture(base,alt,ext='svg',width='100%',motion=False,static=None):
 mobile=(Path(base+'-mobile-light.'+ext).exists())
 static=static or base
 s='<picture>\n'
 if motion:
  if mobile:
   s+=f'  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme: dark)" srcset="{static}-mobile-dark.svg">\n  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="{static}-mobile-light.svg">\n'
  s+=f'  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="{static}-dark.svg">\n  <source media="(prefers-reduced-motion: reduce)" srcset="{static}-light.svg">\n'
 if mobile:
  s+=f'  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="{base}-mobile-dark.{ext}">\n  <source media="(max-width: 600px)" srcset="{base}-mobile-light.{ext}">\n'
 s+=f'  <source media="(prefers-color-scheme: dark)" srcset="{base}-dark.{ext}">\n  <img src="{base}-light.{ext}" alt="{alt}" width="{width}">\n</picture>'
 return s
header=picture('assets/branding/header-animated','FN.SH — Evert Matthew Matias. Full Stack Software Engineer. Manila, Philippines. Professionally engineered. Questionably documented.','gif',motion=True,static='assets/branding/header')
companion=picture('assets/bit/original','BIT — The Digital Companion. Original asymmetric face.','svg','80')
tech=''
for slug,title,alt in [
 ('frontend','Frontend Engineering','React, TypeScript, Next.js, Tailwind CSS, JavaScript, HTML, CSS'),
 ('backend','Backend and API Systems','Laravel, PHP, Node.js, Express, Python'),
 ('mobile','Mobile Development','Swift, SwiftUI, Kotlin, Android Studio'),
 ('data','Data and Infrastructure','MySQL, PostgreSQL, Docker, Firebase, Supabase, Linux'),
 ('tools','Development Tools','Git, Postman, Figma, n8n')]:
 tech+=f'\n**{title}**\n\n'+picture('assets/technology/'+slug,alt)+'\n\n'+alt+'.\n'
activity=picture('assets/activity/bit-explorer','BIT consumes each active contribution day exactly once; simulated counters use actual daily counts.','gif',motion=True,static='assets/activity/bit-explorer-static')
streak=picture('assets/activity/streak','Total displayed contributions, current streak, longest streak in the dated calendar window, and their date ranges.')
stats=picture('assets/activity/stats','Public GitHub overview: stars, indexed commits, authored pull requests, authored issues, and distinct contributed repositories in the last 365 days.')
languages=picture('assets/activity/languages','Most used languages calculated from actual source byte totals in included public repositories; not proficiency.')
counter='<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="https://komarev.com/ghpvc/?username=fnzh-i&amp;label=PROFILE+VIEWS&amp;color=91A6FF&amp;style=flat-square">\n  <img src="https://komarev.com/ghpvc/?username=fnzh-i&amp;label=PROFILE+VIEWS&amp;color=2345E8&amp;style=flat-square" alt="GitHub profile views — recorded hits, not unique visitors" width="170">\n</picture>'
s=f'''<!--
  You inspected the source.

  Either you're curious, a developer,
  or my next technical interviewer.

  Welcome.

  Professionally engineered.
  Questionably documented.
-->
<a href="https://fnsh.dev">
{header}
</a>

<p><code>STATUS: BETWEEN DEPLOYMENTS.</code> · {counter}</p>

[Portfolio ↗](https://fnsh.dev) · [Email](mailto:fanshi.dev@gmail.com) · [GitHub](https://github.com/fnzh-i) · [Discord](https://discord.com/users/603162667825365012)

## 01 / INTRODUCTION — `$ whoami`

**Evert Matthew Matias** · Vert<br>
Full Stack Software Engineer · Manila, Philippines.

I build interfaces with intention and the systems behind them: native iOS apps, web products, and APIs that connect the pieces. Self-taught builder, pursuing a BS in Computer Science.

**Status:** Between deployments.

<a href="https://fnsh.dev">
{companion}
</a>

## 02 / SELECTED WORK

### Built. Shipped. In use.

Independent software products, engineered from concept to release.

`THREE PRODUCTS. DIFFERENT PURPOSES.`

<a href="https://apps.apple.com/ph/app/notako/id6806778468">
  <img src="assets/projects/notako-showcase.webp" alt="Notako — real iOS Tasks screen with grouped tasks and daily progress. Make the grind feel like a game." width="100%">
</a>

**Notako** brings tasks, notes, calendar, reminders, and voice memos together on iPhone. Independently designed and developed, with SwiftUI, SwiftData, and on-device storage.

[App Store ↗](https://apps.apple.com/ph/app/notako/id6806778468) · [Product website](https://notako-web.vercel.app) · [Case study](https://fnsh.dev/projects/notako)

| 02 / NotedBro | 03 / DolpHub |
| :--- | :--- |
| [![NotedBro — the actual published example of connected Markdown notes in an optional graph view.](assets/projects/notedbro-showcase.webp)](https://github.com/fnzh-i/Notedbro) | [![DolpHub — the actual homepage of the PCU student portfolio platform.](assets/projects/dolphub-showcase.webp)](https://dolphub.tech) |
| A local toolkit for connected Markdown notes and useful context between coding sessions. | A portfolio platform for PCU tech students to publish projects and share one public page. |
| Python · Markdown · Git | Next.js · TypeScript · PostgreSQL |
| [Source & releases ↗](https://github.com/fnzh-i/Notedbro) | [Live product ↗](https://dolphub.tech) · [Source](https://github.com/dyeyyyccc/dolphub) |

DolpHub is collaborative work; my contribution covers frontend pages, public portfolios, dashboard interfaces, and browser image preparation. [Project details](https://fnsh.dev/projects/dolphub).

## 03 / TECHNICAL CAPABILITIES

### From pixels to protocols.
{tech}
Also used across the existing toolkit: Bootstrap, Socket.IO, SwiftData, Java, AWS, C++, Claude Code, Codex, and Cursor.\n\nNext.js is used in DolpHub. SwiftUI and SwiftData power Notako. Tools follow the problem.

## 04 / GITHUB ACTIVITY

### A practice of building.

{streak}

{stats}

{languages}

<a href="https://github.com/fnzh-i?tab=overview">
{activity}
</a>

BIT eats a simulated copy of **every active day**. Each bite adds that day's actual count; GitHub history stays intact. [Static calendar](assets/activity/bit-explorer-static-light.svg) · [Data snapshot](assets/activity/snapshot.json)

<details>
<summary><code>$ git log --stats</code></summary>

- Contributions and streaks use the dated public profile calendar, including anonymous private activity if publicly enabled. Longest streak means longest **inside that window**.
- Stars cover owned public non-fork repositories, excluding this profile repository. Commits are public **indexed search results**, not GitHub calendar commit totals. Public authored PRs and issues use the available search index.
- Contributed repositories cover the stated 365 days and count repositories with indexed authored commits or authored PRs/issues opened in that period; reviews and discussions are excluded.
- Language percentages use GitHub's source-byte counts, including archived owned public non-fork repositories and excluding this profile repository. Other contains the remaining bytes. **Source code distribution, not skill level.**
- Scheduled assets show their last successful update time. Failed refreshes retain the previous successful set. [Calculation and update methodology](scripts/README.md#activity-data).
- The single Komarev counter records profile hits independently; proxy caching may delay visible updates. It is not a unique-visitor count.

</details>

## 05 / PHILOSOPHY

### `$ grep "philosophy" life.env`

> Romanticize the process — make the grind exciting, not exhausting.

## 06 / CONTACT — LET'S BUILD SOMETHING.

[Initialize collaboration()](mailto:fanshi.dev@gmail.com)

`STATUS: READY FOR HUMAN INTERACTION`

**[fanshi.dev@gmail.com](mailto:fanshi.dev@gmail.com)** · [Explore the portfolio ↗](https://fnsh.dev)

<details>
<summary><strong>07 / UNDOCUMENTED FEATURES</strong></summary>

<br>

<a href="https://fnsh.dev">
{picture('assets/bit/dialogue','BIT, the digital companion: Yes, I work here. Small in form. Curious by design.')}
</a>

Meet **BIT — The Digital Companion.** Small in form. Curious by design.

Professionally engineered. Questionably documented.

```text
entity:         BIT
occupation:     Digital companion
consciousness:  Not implemented.
salary:         Pending.
diet:           GitHub contributions
```

“I'm mostly SVG and ambition.”<br>
“I would like to request a performance review. And possibly a raise.”

### BIT Release Notes

*Fictional character documentation. These are BIT's imaginary releases, not product release history.*

**v1.4.0 — Spatial awareness**

- Learned how to jump into negative spaces.
- No longer walks through walls. Usually.
- Improved ability to mind his own business.

**v1.3.0 — Emotional stability**

- Added 15 facial expressions.
- Fixed an issue where BIT stared into the void.
- Existential questions remain unresolved.

**v1.2.0 — Music update**

- Can now vibe to music metadata.
- Still cannot hear anything.

**v1.0.0 — Initial release**

- Added existence.
- Removed nothing.
- Known issue: consciousness not implemented.

**GitHub Edition — Professionally hungry**

- Learned how to consume daily contributions.
- Improved ability to digest commit history.
- Discovered that pull requests are not edible.
- Appetite now scales with developer activity.

“I eat contributions, not production databases.”

“You inspected the source. Interesting.”

The interactive BIT lives on [fnsh.dev](https://fnsh.dev). The README plays a prerecorded loop. For the curious: try the backtick key on the portfolio. You didn't hear that from me.

</details>

<br>

<a href="https://fnsh.dev">
{picture('assets/branding/footer-animated','FN.SH. Professionally engineered. Questionably documented. EOF / END OF SOURCE FILE. BIT is sleeping.','gif',motion=True,static='assets/branding/footer')}
</a>
'''
Path('README.md').write_text(s)
