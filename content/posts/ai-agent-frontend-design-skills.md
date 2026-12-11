---
title: Give your AI coding agent frontend design skills
excerpt: "I gave an AI coding agent the same brief nine times. Without skills I got card dashboards. With the right skills I got the same finished-looking product screen every time."
categories: [frontend]
references:
  - title: Improving frontend design through Skills
    url: https://claude.com/resources/articles/improving-frontend-design-through-skills
    publisher: Anthropic
    accessed: 2026-12-10
  - title: frontend-design SKILL.md
    url: https://github.com/anthropics/skills/tree/main/skills/frontend-design
    publisher: Anthropic on GitHub
    accessed: 2026-12-10
  - title: Agent Skills specification
    url: https://agentskills.io/specification
    publisher: Agent Skills
    accessed: 2026-12-10
  - title: Extend Claude with skills
    url: https://code.claude.com/docs/en/skills
    publisher: Claude Code docs
    accessed: 2026-12-10
  - title: Best practices for Claude Code
    url: https://code.claude.com/docs/en/best-practices
    publisher: Claude Code docs
    accessed: 2026-12-10
  - title: Use Claude Code with Chrome
    url: https://code.claude.com/docs/en/chrome
    publisher: Claude Code docs
    accessed: 2026-12-10
  - title: Build skills
    url: https://learn.chatgpt.com/docs/build-skills
    publisher: OpenAI
    accessed: 2026-12-10
  - title: Agent skills
    url: https://docs.grok.com/build/agents-window/skills
    publisher: Grok Build docs (formerly Cursor)
    accessed: 2026-12-10
  - title: Cursor is now Grok Build
    url: https://forum.cursor.com/t/cursor-is-now-grok-build/179623
    publisher: Cursor community forum
    accessed: 2026-12-10
  - title: Agents with Taste
    url: https://emilkowal.ski/ui/agents-with-taste
    publisher: Emil Kowalski
    accessed: 2026-12-10
  - title: emilkowalski/skills
    url: https://github.com/emilkowalski/skills
    publisher: Emil Kowalski on GitHub
    accessed: 2026-12-10
  - title: shadcn/ui Skills
    url: https://ui.shadcn.com/docs/skills
    publisher: shadcn/ui
    accessed: 2026-12-10
  - title: ted-craft
    url: https://tedcraft.frontendted.co.za/
    publisher: Ted
    accessed: 2026-12-10
  - title: Teaching agents product design at Vercel
    url: https://vercel.com/blog/teaching-agents-product-design-at-vercel
    publisher: Vercel
    accessed: 2026-12-10
  - title: AGENTS.md outperforms skills in our agent evals
    url: https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals
    publisher: Vercel
    accessed: 2026-12-10
  - title: Harness design for long-running application development
    url: https://www.anthropic.com/research/harness-design-long-running-apps
    publisher: Anthropic
    accessed: 2026-12-10
  - title: Equipping agents for the real world with Agent Skills
    url: https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills
    publisher: Anthropic
    accessed: 2026-12-10
---

I asked an AI coding agent to build the same invoices screen nine times. Without skills I got card dashboards. With one general design skill I got bolder card dashboards. With that skill, a second one for detail and a page of rules I wrote myself, I got the same calm, finished-looking screen three times out of three.

Same model, same prompt, same data. I'll use the second run of each setup throughout. Here it is without skills:

<!-- image: bala-1-no-skills.png: Invoices screen built without skills: a summary card with a three-colour bar, two red-edged cards for overdue invoices, each with two buttons, and a side column of clients with progress bars. -->

And with all three:

<!-- image: bala-3-full-set.png: Invoices screen built with all three skills: the total and a plain list of invoices grouped by due date on the left, and the selected invoice on the right, drawn as a white sheet of paper with one green button above it. -->

The short version: a general design skill helps, and a small project skill with your own decisions helps most. Name both in `CLAUDE.md` so they load, and make the agent look at its own screenshots. The rest of this post shows what each step changed.

I assume you already use a coding agent such as Claude Code, Codex or Grok Build (which was Cursor [until the end of November](https://forum.cursor.com/t/cursor-is-now-grok-build/179623)). My examples use Claude Code 2.1.330. The install commands need Node 22.20 or later.

## The test

Bala is an invoicing app I made up for this. This is the whole prompt:

```text title="prompt.txt"
Build the invoices screen for Bala, an invoicing app for freelancers in South Africa. The person using it wants to know who owes them money and what to chase today. Today is Friday 11 December 2026. The account belongs to Zodwa Khumalo, a designer in Durban.

They need to see what they're owed, find an invoice, open it, mark it as paid and send a reminder. Use this data:

INV-041, Mokoena Architects, Website redesign (final), R48 500, due 20 Nov 2026, unpaid
INV-043, Umlazi Coffee Co, Menu and packaging, R12 750, due 4 Dec 2026, unpaid
INV-044, Naledi Travel, Booking flow prototype, R31 200, due 14 Dec 2026, unpaid
INV-045, Fourie & Daughters, Monthly retainer, R18 000, due 15 Dec 2026, unpaid
INV-046, Karoo Solar, Dashboard design, R64 000, due 8 Jan 2027, unpaid
INV-047, Mokoena Architects, Hosting 2027, R4 800, due 15 Jan 2027, unpaid
INV-042, Naledi Travel, Discovery workshop, R15 000, paid 2 Dec 2026
INV-040, Karoo Solar, Brand refresh, R27 500, paid 24 Nov 2026
INV-039, Umlazi Coffee Co, Shop signage, R9 200, paid 10 Nov 2026

Write it as a single index.html with no JavaScript libraries. Google Fonts are fine.
```

I ran it three times with no skills, three times with Anthropic's `frontend-design`, and three times with the full set. Each run was a fresh, non-interactive Claude Code session using Sonnet 5.5, in its own folder:

```bash
claude -p "$(cat prompt.txt)" --model claude-sonnet-5-5 --setting-sources project --strict-mcp-config --permission-mode acceptEdits --tools "Read,Write,Edit,Skill,Bash" --allowedTools "Bash(./shot.sh)" --output-format stream-json --verbose > log.jsonl
```

`--setting-sources project` kept my personal skills and settings out of it, and `--strict-mcp-config` did the same for MCP servers. Every folder's `CLAUDE.md` named the same screenshot script, and all nine runs used it to look at their own page. For the runs with no skills I also removed the `Skill` tool, because in a trial run Claude had loaded a design skill that comes built in.

These are all nine, untouched:

<!-- image: bala-4-all-nine.png: Nine screenshots in three rows. The no-skills row and the frontend-design row show card dashboards in different colours. The full-set row shows three nearly identical screens with a list beside a paper invoice. -->

The top row is competent. Nothing looks broken and the totals are right. But you've seen this screen before: a big number, a bar in red, amber and something pale, then rounded white cards, with a reminder button repeated on every overdue invoice.

Anthropic's post on [improving frontend design through skills](https://claude.com/resources/articles/improving-frontend-design-through-skills) calls this distributional convergence. A model picks likely tokens, and the likely design choices are the safe ones that turn up everywhere in its training data.

## What a skill is

A skill is a folder with a `SKILL.md` in it: a name, a description and then instructions in Markdown. The [Agent Skills specification](https://agentskills.io/specification) defines the format, and it can also carry scripts and reference files.

The agent normally sees only the name and description. It reads the rest when a task matches. That's why a long design guide can live in a skill without weighing on every backend bug fix.

As of December 2026, these are the project folders each tool's docs list:

| Tool | Project skills folder |
| --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `.agents/skills/` |
| [Grok Build desktop app](https://docs.grok.com/build/agents-window/skills), formerly Cursor | `.agents/skills/` or `.cursor/skills/`, and it also reads `.claude/skills/` |

## Start with a design skill

Anthropic's [`frontend-design`](https://github.com/anthropics/skills/tree/main/skills/frontend-design) is the one I'd install first. It tells the agent to plan colour, type and layout around the subject, compare that plan with what it would produce for any similar brief, and only then write code. It also lists the habits that give generated pages away.

```bash
npx skills add anthropics/skills --skill frontend-design -a claude-code
```

Claude loaded it in all three runs without being told to. Here's the second run:

<!-- image: bala-2-frontend-design.png: Invoices screen built with frontend-design: a large total on the left and a bright yellow panel on the right holding two white cards for overdue invoices, each with two buttons. -->

It has more nerve: a yellow panel tells you where to look, and the other two runs put the total on a dark band across the top. Look past the colour, though, and it's the same page: a big number, a three-part bar, "Chase today", and cards with two buttons each. The skill changed the styling, not the structure.

A general skill can push an agent away from its defaults, but it can't know how *your* product should work.

## Add skills for narrower jobs

A general design skill covers the look. These cover narrower jobs. I used the first in the full-set runs. The rest I have installed or wrote:

- **Motion and detail.** Emil Kowalski's [`emil-design-eng`](https://github.com/emilkowalski/skills) has specific rules for easing, duration and when not to animate at all.
- **Awkward data.** `break-ui`, from the same repo, feeds a component long names, missing fields and empty lists, then reports what broke.
- **Component rules.** The [shadcn/ui skill](https://ui.shadcn.com/docs/skills) reads your project's `components.json`, so the agent knows which components you have. This blog's repo uses it.
- **Finishing the UI.** [Kern](https://tedcraft.frontendted.co.za/), one of mine, keeps changes small and asks for loading, empty and error states, visible focus, and motion only where it explains a change.

Kern is on ted-craft, my catalogue of skills for coding agents, which also lists `frontend-design` and several of Emil's skills. Its command-line tool installs skills into your home folder, so they apply to every project:

```bash
npx ted-craft add kern -a claude
```

Read a skill before you install it. It's a set of instructions your agent will follow, sometimes with scripts attached. Anthropic's [post introducing Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) recommends sticking to sources you trust and auditing anything else, especially code and instructions that send the agent to outside network addresses.

## Write a project skill of your own

In [Agents with Taste](https://emilkowal.ski/ui/agents-with-taste), Emil Kowalski's advice is to work out why a design choice feels right, then write that reason down as a strict rule for the agent. John Phamous, writing about [Vercel's product design skill](https://vercel.com/blog/teaching-agents-product-design-at-vercel), makes the point that agents need decisions they can observe: "Destructive actions use Verb + Noun" is usable, and "Buttons should be clear" isn't.

Here's the whole skill I wrote for Bala:

```markdown title=".claude/skills/bala-ui/SKILL.md"
---
name: bala-ui
description: Interface rules for Bala, the invoicing app. Use whenever creating, changing or reviewing anything a user sees, including screens, components, styles and copy. Not for backend-only work.
---

# Bala UI

Bala is a quiet desk with one sheet of paper on it. The interface stays flat and neutral so the money and the invoice stand out. These decisions are settled. Follow them over any general design guidance.

## Layout

- Lead with one number, the total owed, and one bar split in proportion to overdue, due soon and later. No row of stat cards: four equal boxes say nothing matters most.
- List invoices as rows grouped by when the money is due: Overdue, Next 7 days, Later, Paid. People chase by date, not by invoice number.
- On wide screens, the selected invoice sits beside the list as a sheet of A4 paper (`aspect-ratio: 210 / 297`), tall enough to fill the window and fixed while the list scrolls. Set it like a real invoice: sender and number at the top, client and dates, the line item, then the total at the foot of the page. The empty space in the middle is what makes it read as paper. Its actions sit above it.
- Select the most overdue invoice on load. On a phone, the list comes first and the sheet opens over it.
- No sidebar and no navigation to screens that don't exist.

## Type

- One family, Geist, weights 400, 500 and 600. Sizes 12, 13, 14, 16, 20 and 44px only.
- The total owed is the only 44px text on the screen. Tighten its tracking to -0.03em.
- Amounts use `font-variant-numeric: tabular-nums`, align right and read `R48 500`.
- Sentence case everywhere. No uppercase labels.

## Colour and depth

- `--desk: #f4f4f2`, `--paper: #ffffff`, `--ink: #1b1b18`, `--ink-2: #6a6a63`, `--line: #e4e4df`, `--green: #0d6b4f`, `--red: #b3261e`. Use no other colours, apart from `--ink` at lower opacity for hover and selection.
- Red means overdue and nothing else. Green is the primary action and money received.
- Status is a word in plain text, such as "21 days late". No coloured pills: nine pills in a column is confetti.
- Only the sheet of paper has a shadow, in two soft layers. Everything else is separated by space or one hairline.

## Behaviour

- Each screen has one filled button. For an overdue invoice that's "Send reminder"; "Mark as paid" is secondary.
- Marking as paid updates the total, the bar and the groups at once, and shows a message with Undo. No confirmation dialog.
- Arrow keys move through the list. Focus is always visible.
- Movement only explains a change, lasts under 250ms, and respects `prefers-reduced-motion`.

## Before you finish

1. Run `./shot.sh`, then open `shot-375.png` and `shot-1440.png`.
2. Look for text that wraps badly, columns that don't line up, dead space and anything cut off. Fix it and take new screenshots. Do this at least twice.
3. Check the page against every rule above and report any you broke.
```

The most important line is the first one under the title: a quiet desk with one sheet of paper on it. Most of the rules below it follow from that picture. It's why the invoice is drawn as a page, why only the page has a shadow, and why there are no coloured pills.

Three other things make it work. The description says when to use the skill and when not to, because that's all the agent sees before deciding whether to load it. Many of the rules carry a reason: "People chase by date, not by invoice number" helps with the next list too. And it ends with a check, so the agent has to go back over its work and report what it broke.

## What the full set changed

The biggest change is the layout. All six pages from the other two setups repeat the reminder button on each overdue invoice. With the project skill, the list is only a list. The invoice itself sits beside it, so you can read what you're chasing before you chase it, and there's one reminder button on the screen. One no-skills run also put the invoice's details in a side card, but kept a button on every overdue row as well.

It holds up on a phone as well. On the left is the page built without skills. The other two are the full set, showing the list and then an open invoice:

<!-- image: bala-5-phone.png: Three phone screens. The no-skills page stacks cards with repeated buttons. The full-set page shows a plain list of invoices, then one invoice open as a sheet of paper with its buttons above it. -->

The code got tidier too. I counted the different solid hex colours and the font sizes in each file, one figure per run:

| | No skills | `frontend-design` | Full set |
| --- | --- | --- | --- |
| Hex colours | 24, 18, 15 | 21, 15, 16 | 7, 7, 7 |
| Font sizes | 15, 11, 8 | 11, 11, 16 | 6, 6, 6 |
| Arrow keys move through the list | No | No | Yes |
| Time per run | 1.7 to 2.2 min | 2.7 to 2.9 min | 2.6 to 3.1 min |
| Cost per run | $0.28 to $0.40 | $0.48 to $0.54 | $0.53 to $0.61 |

The seven colours and six sizes are exactly the ones in the skill. I also scripted the full-set pages in Chrome: marking an invoice as paid, undoing it, searching and moving with the arrow keys worked in all three.

The times and costs are the ones Claude Code reported. On average, the full set took about a minute longer than no skills and cost about 70% more.

## Make sure the skill loads

Having a skill installed doesn't mean it gets used. Vercel ran into this when [testing a Next.js docs skill](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals), published in January 2026:

| Setup | Pass rate |
| --- | --- |
| No docs | 53% |
| Skill installed | 53% |
| Skill, plus an instruction in `AGENTS.md` to use it | 79% |
| Docs index placed directly in `AGENTS.md` | 100% |

Those are Vercel's numbers, from its own Next.js 16 evals. With the skill merely installed, the agent never opened it in 56% of cases. Those evals tested framework knowledge, not design, but the fix carries over: put the instruction in a file the agent always reads. For Claude Code that's `CLAUDE.md`. The full-set runs had this line in theirs:

```markdown title="CLAUDE.md"
When a task changes what users see, load the `frontend-design`, `emil-design-eng` and `bala-ui` skills before writing code. Where they disagree, `bala-ui` wins.
```

Claude loaded all three skills in every one of those runs. With several skills installed and no line like that, don't count on it. In an earlier test with a different project skill, Claude loaded mine in three runs out of three and `frontend-design` in none of them. The log shows you what happened, because each skill an agent loads appears as a `Skill` call:

```bash
grep -o '"name":"Skill","input":{[^}]*}' log.jsonl
```

Keep `CLAUDE.md` short, though. Claude Code's [best practices](https://code.claude.com/docs/en/best-practices) point out that every line in it takes some attention on every task. Put the pointer there and the detail in the skill.

## Make the agent look at the page

I got this wrong the first time. In an earlier round, the runs without the project skill weren't allowed to take screenshots, because I hadn't told them which command they could use. Two of the three pages without skills came out like this, with the first line jammed up against the header:

<!-- image: bala-6-jammed.png: Top of an invoices page where the words "You're owed" sit right up against the bottom edge of the white header, with almost no space between them. -->

One of the `frontend-design` pages had the same problem. I threw that round away, because it wasn't a fair comparison, and told every run about the same script. I didn't see that fault in any of the nine pages above.

Screenshots and skills fix different things. Looking at the page caught the jammed header, but it didn't make the no-skills pages any less generic.

This is the script. It uses Chrome's headless mode, and the path is for macOS:

```bash title="shot.sh"
#!/bin/bash
# Screenshot index.html at phone and desktop sizes.
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for size in 375x812 1440x900; do
  w=${size%x*} h=${size#*x}
  echo "<body style='margin:0'><iframe src='index.html' style='border:0;width:${w}px;height:${h}px'></iframe>" > "frame-$w.html"
  "$chrome" --headless --hide-scrollbars --force-device-scale-factor=2 --virtual-time-budget=4000 --user-data-dir="$(mktemp -d)" \
    --window-size="$((w > 500 ? w : 500)),$h" --screenshot="$PWD/shot-$w.png" "file://$PWD/frame-$w.html" 2>/dev/null
  echo "shot-$w.png"
done
```

It loads the page in a frame of the width I want, because headless Chrome wouldn't make its own window narrower than 500px. Claude Code also has a [Chrome integration](https://code.claude.com/docs/en/chrome) if you'd rather give the agent a real browser.

For anything that matters, use a fresh session to review the page, not the one that wrote it. Prithvi Rajasekaran's [post on harness design](https://www.anthropic.com/research/harness-design-long-running-apps) at Anthropic describes agents praising their own mediocre work, design especially. Rajasekaran found it far easier to make a separate evaluator sceptical than to make the author self-critical.

Screenshots only show one state, so ask for the others by name: empty, loading, error, long text, keyboard focus.

## Let linters catch what they can

An icon button with no accessible name doesn't need an agent's judgement. [Vercel's team](https://vercel.com/blog/teaching-agents-product-design-at-vercel) puts rules like that in linters, which run quickly while the agent works, and keeps the skill for decisions that need context. If you find yourself repeating a rule the agent keeps missing, see whether a lint rule could catch it.

## Where this falls short

- **My test is small.** It was one prompt, one model and three runs per setup, and I judged the looks myself. For a skill you rely on, the Claude Code docs describe [comparing runs with and without it](https://code.claude.com/docs/en/skills) on several realistic prompts.
- **I had a head start.** I wrote the project skill knowing what the screen was for, tried it, and tightened the rules for the sheet of paper before the runs you see here. That's how you'd use one in practice, but it isn't a blind test.
- **The rules weren't followed perfectly.** Two of the three full-set runs reported that the amounts under the bar weren't right-aligned, as the skill asks. The third had the same problem in part and didn't mention it.
- **They aren't finished products.** The reminder isn't really sent, and the full-set pages forget everything on reload, although the other six saved changes in the browser. The invoice has no bank details either, because the prompt didn't give any.
- **Skills go stale.** The current `frontend-design` file names cream backgrounds and identical rounded cards among the giveaways. Whatever everyone installs becomes the next default.
- **The decisions are still yours.** The agent built the desk and the sheet of paper well, but it didn't come up with them.

## Try it on one screen

Pick a screen where you keep leaving the same review comments. Write them down as rules with reasons, save them as a project skill, name it in `CLAUDE.md` or `AGENTS.md` as shown above, and run the same prompt before and after.

*Updated 11 December 2026: the first version of this post used a simpler test, a bike shop landing page. I replaced it with this one.*
