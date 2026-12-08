from pathlib import Path

def picture(base,alt,ext='svg',width='100%',motion=False):
 s='<picture>\n'
 if base=='assets/branding/header' or base.startswith('assets/technology/'):
  s+=f'  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="{base}-mobile-dark.svg">\n  <source media="(max-width: 600px)" srcset="{base}-mobile-light.svg">\n'
 if motion:
  s+=f'  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="{base}-dark.svg">\n  <source media="(prefers-reduced-motion: reduce)" srcset="{base}-light.svg">\n'
 s+=f'  <source media="(prefers-color-scheme: dark)" srcset="{base}-dark.{ext}">\n  <img src="{base}-light.{ext}" alt="{alt}" width="{width}">\n</picture>'
 return s
header=picture('assets/branding/header','FN.SH — Evert Matthew Matias. Full Stack Software Engineer. Manila, Philippines. Professionally engineered. Questionably documented.')
companion=picture('assets/bit/companion','BIT cycles through idle, curiosity, coding, happiness, and a wink.','gif','96',True)
tech=''
for slug,title,alt in [
 ('frontend','Frontend Engineering','React, TypeScript, Next.js, Tailwind CSS, JavaScript, HTML, CSS'),
 ('backend','Backend and API Systems','Laravel, PHP, Node.js, Express, Python'),
 ('mobile','Mobile Development','Swift, SwiftUI, Kotlin, Android Studio'),
 ('data','Data and Infrastructure','MySQL, PostgreSQL, Docker, Firebase, Supabase, Linux'),
 ('tools','Development Tools','Git, Postman, Figma, n8n')]:
 tech+=f'\n**{title}**\n\n'+picture('assets/technology/'+slug,alt)+'\n'
activity='<picture>\n  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/activity/contributions-dark-static.svg">\n  <source media="(prefers-reduced-motion: reduce)" srcset="assets/activity/contributions-light-static.svg">\n  <source media="(prefers-color-scheme: dark)" srcset="assets/activity/contributions-dark.gif">\n  <img src="assets/activity/contributions-light.gif" alt="BIT explores the actual public GitHub contribution calendar, jumping between days and reacting to activity." width="100%">\n</picture>'
s=f'''<!-- Local visual assets. Sources and reproduction: assets/SOURCES.md and scripts/README.md. -->
<a href="https://fnsh.dev">
{header}
</a>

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
Next.js is used in DolpHub. SwiftUI and SwiftData power Notako. Tools follow the problem.

## 04 / GITHUB ACTIVITY

### A practice of building.

<a href="https://github.com/fnzh-i?tab=overview">
{activity}
</a>

Actual publicly displayed contribution history, captured in a dated snapshot. GitHub may include anonymous private activity when the profile owner enables it. No private repository information is requested. [Live calendar ↗](https://github.com/fnzh-i) · [Static view](assets/activity/contributions-light-static.svg)

<details>
<summary><code>$ git log --stats</code></summary>

{picture('assets/activity/stats','Public repository counts, repository primary language distribution, and contribution streaks within the captured calendar window.')}

Repository language distribution describes repositories, **not proficiency**. Contribution totals are not commit totals. Streaks use the displayed window and the snapshot's last date; they are not live counters.

If refresh fails, the last successful snapshot stays in place. [Data and refresh notes](scripts/README.md#activity-data).

</details>

## 05 / PHILOSOPHY

> Romanticize the process — make the grind exciting, not exhausting.

## 06 / CONTACT — LET'S BUILD SOMETHING.

A useful product starts with a real problem. Have one in mind?

**[fanshi.dev@gmail.com](mailto:fanshi.dev@gmail.com)** · [Explore the portfolio ↗](https://fnsh.dev)

<details>
<summary><strong>07 / UNDOCUMENTED FEATURES</strong></summary>

<br>

<a href="https://fnsh.dev">
{picture('assets/bit/dialogue','BIT, the digital companion: Yes, I work here. Small in form. Curious by design.')}
</a>

Meet **BIT — The Digital Companion.** Small in form. Curious by design.

```text
entity:         BIT
occupation:     Digital companion
consciousness:  Not implemented.
salary:         Pending.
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

“You inspected the source. Interesting.”

The interactive BIT lives on [fnsh.dev](https://fnsh.dev). The README plays a prerecorded loop. For the curious: try the backtick key on the portfolio. You didn't hear that from me.

</details>

<br>

<a href="https://fnsh.dev">
{picture('assets/branding/footer','FN.SH. Professionally engineered. Questionably documented. EOF / END OF SOURCE FILE. BIT is sleeping.')}
</a>
'''
Path('README.md').write_text(s)
