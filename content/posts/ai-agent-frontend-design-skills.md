---
title: Give your AI coding agent frontend design skills
excerpt: "I gave an AI coding agent the same brief twelve times to see what frontend design skills change: which to install, what to write yourself, and how to check it."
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

I asked an AI coding agent for the same landing page three times and got the same design three times. A frontend design skill improved it, but the three new pages still matched each other. What made the page look like it belonged to one particular shop was a 30-line file of decisions that I had to make myself.

The short version: install a general design skill, write a small project skill with your own decisions, name both in `CLAUDE.md` so they load, and have a fresh session review screenshots. The rest of this post shows what each step changed over twelve runs and one review.

I assume you already use a coding agent such as Claude Code, Codex or Grok Build (which was Cursor [until the end of November](https://forum.cursor.com/t/cursor-is-now-grok-build/179623)). My examples use Claude Code 2.1.330. The install commands need Node 22.20 or later.

## The same page, three times

The brief was for an invented shop:

```text title="prompt.txt"
Build a landing page for Kasi Cycles, a bicycle repair shop in Soweto that fixes commuter bikes while you wait. Include the services with prices (puncture repair R60, brake service R180, full service R450), the opening hours (Mon to Sat, 07:00 to 18:00) and a way to book. Write it as a single self-contained index.html with no JavaScript libraries.
```

Each run was a fresh, non-interactive Claude Code session using Sonnet 5.5, in its own folder:

```bash
claude -p "$(cat prompt.txt)" --model claude-sonnet-5-5 --setting-sources project --strict-mcp-config --permission-mode acceptEdits --tools "Read,Write,Edit,Skill" --output-format stream-json --verbose > log.jsonl
```

`--setting-sources project` kept my personal skills and settings out of it, and `--strict-mcp-config` did the same for MCP servers. The agent could only read, write and edit files and load skills. Claude Code's built-in skills were still there. The last two flags save a log of everything the agent did, which turned out to matter.

All three pages had a dark green header, a yellow button, a line drawing of a bicycle, a cream background and three rounded cards for the prices. The green was `#0f5c45` twice and `#0f5c46` once.

Anthropic's post on [improving frontend design through skills](https://claude.com/resources/articles/improving-frontend-design-through-skills) calls this distributional convergence. A model picks likely tokens, and the likely design choices are the safe ones that turn up everywhere in its training data. When that post came out in November 2025 the typical result was Inter and a purple gradient. My runs had neither, but they still agreed with each other.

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

I ran the same prompt three more times with that skill in the project. Claude loaded it every time without being told to, and the pages changed a lot:

| | Without the skill | With `frontend-design` |
| --- | --- | --- |
| Prices | Three rounded cards | A ruled price list (one run framed it in a yellow panel) |
| Background | Cream | White or near-white |
| Headline | All capitals in two runs; one phrase picked out in yellow in two | Large, sentence case, one colour |
| Drawing | A whole bicycle | One big wheel with a patch on the tyre |

I think the second set is better. The headline does its job at a glance and the prices are easier to compare. But look at what the three runs shared: a blue header, yellow accents, the same heavy type and the same wheel. The skill had moved the agent from one default to another.

Anthropic's post warns about this too: tell a model to avoid its usual font and it may settle on a different favourite. A general skill can't know what makes *your* product look like itself.

## Add skills for narrower jobs

I kept these out of the test, but I have them installed or wrote them, and each does a different job:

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

Here's the whole skill I wrote for the bike shop:

```markdown title=".claude/skills/kasi-ui/SKILL.md"
---
name: kasi-ui
description: Interface rules for the Kasi Cycles site. Use whenever creating, changing or reviewing anything a visitor sees, including pages, components, styles and copy. Not for backend-only work.
---

# Kasi Cycles UI

The reference is the shop's painted sign: black lettering on a white wall, with one red. These decisions are settled. Follow them over any general design guidance.

## Colour

- Define `--wall: #ffffff`, `--paint: #141414`, `--line: #d4d4d4` and `--red: #c4161c` in `:root`. Use no other colours, and no raw colour values outside `:root`.
- Red marks the booking action and nothing else. If everything is red, nobody finds the button.

## Layout and type

- Services and prices go in a `<table>`, not cards. People compare prices down a column.
- Prices use `font-variant-numeric: tabular-nums` and align right.
- Square corners everywhere. The sign has no rounded boxes.
- Headings are sentence case, in one colour.

## Forms

- Every field has a visible `<label>`. Placeholder text is not a label.
- Buttons and inputs are at least 44px tall. People book on a phone, standing next to the bike.
- An error message sits next to its field and says how to fix it.

## Before you finish

Check the page against each rule above. Report any rule you broke or could not check.
```

The colours matter less than three other things. The description says when to use the skill and when not to, because that's all the agent sees before deciding whether to load it. Several rules carry a reason: "People compare prices down a column" helps with the next table too, which the rule never mentions. And the file ends with a check, so the agent has to go back over its work and admit what it couldn't verify.

I ran the prompt three more times with both skills in the project. All three pages used exactly those four colours, put the prices in a table and kept every corner square. I measured the form controls in Chrome at 375px wide, and each one was 48px tall.

The pages were also a bit dull: one narrow column with modest type. The logs explained it. Each skill an agent loads shows up as a `Skill` call, so you can search for them:

```bash
grep -o '"name":"Skill","input":{[^}]*}' log.jsonl
```

Claude had loaded `kasi-ui` in all three runs and `frontend-design` in none of them.

## Make sure the skill loads

Having a skill installed doesn't mean it gets used. Vercel ran into this when [testing a Next.js docs skill](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals), published in January 2026:

| Setup | Pass rate |
| --- | --- |
| No docs | 53% |
| Skill installed | 53% |
| Skill, plus an instruction in `AGENTS.md` to use it | 79% |
| Docs index placed directly in `AGENTS.md` | 100% |

Those are Vercel's numbers, from its own Next.js 16 evals. With the skill merely installed, the agent never opened it in 56% of cases. Those evals tested framework knowledge, not design, but the fix carries over: put the instruction in a file the agent always reads. For Claude Code that's `CLAUDE.md`. I added this one:

```markdown title="CLAUDE.md"
When a task changes what visitors see, load both the `frontend-design` and `kasi-ui` skills before writing code. Where they disagree, `kasi-ui` wins.
```

Three more runs, and this time Claude loaded both skills in every one. The colours, table and square corners held. The pages were bold again, with huge black lettering and heavy rules, and two of them had a framed header that looks like a painted sign. They varied more as well. One opened with the shop's name in enormous letters over two lines; the other two led with a headline about fixing your bike while you wait, each laid out differently.

That's the setup I'd use: a general skill, a project skill, and a line in `CLAUDE.md` that loads both.

Keep that file short, though. Claude Code's [best practices](https://code.claude.com/docs/en/best-practices) point out that every line in it takes some attention on every task. Put the pointer there and the detail in the skill.

## Make the agent look at the page

Every page so far was written blind. Claude said so itself: in all twelve reports it admitted it hadn't checked the page in a browser. And it showed. One of those last three pages has its footer line jammed right up against the booking button, because a class selector on the same element cancelled its top margin.

You can give it a browser through [Claude Code's Chrome integration](https://code.claude.com/docs/en/chrome), or something as small as this script, which uses Chrome's headless mode. The path is for macOS:

```bash title="shot.sh"
#!/bin/bash
# Screenshot index.html at phone and desktop widths.
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for width in 375 1280; do
  echo "<body style='margin:0'><iframe src='index.html' style='border:0;width:${width}px;height:2400px'></iframe>" > "frame-$width.html"
  "$chrome" --headless --hide-scrollbars --user-data-dir="$(mktemp -d)" --window-size="$((width > 500 ? width : 500)),2400" \
    --screenshot="$PWD/shot-$width.png" "file://$PWD/frame-$width.html" 2>/dev/null
  echo "shot-$width.png"
done
```

The script loads the page in a frame of the width I want, because headless Chrome wouldn't make its own window narrower than 500px.

Use a fresh session for the review, not the one that wrote the page. Prithvi Rajasekaran's [post on harness design](https://www.anthropic.com/research/harness-design-long-running-apps) at Anthropic describes agents praising their own mediocre work, design especially. Rajasekaran found it far easier to make a separate evaluator sceptical than to make the author self-critical.

I tried it on one of the blue pages from the `frontend-design` runs, using the same model with the Bash, Read and Edit tools and this prompt:

```text
You did not write this page. Run ./shot.sh, then read shot-375.png and shot-1280.png. List what looks wrong, with the width you saw it at. Fix index.html, run ./shot.sh again and look at the new screenshots before you report. Change nothing that isn't broken.
```

The review found one problem. At 375px, the opening-hours status in the header squeezed the shop's name onto two lines. The fix was one declaration:

```diff title="index.html"
-  .brand { font-size: 1.6rem; text-decoration: none; }
+  .brand { font-size: 1.6rem; text-decoration: none; white-space: nowrap; }
```

Nothing in the source looks wrong there; you have to see it rendered. The reviewer also told me the phone screenshot stopped before the submit button, so it hadn't checked that part. That's my script's 2,400px limit; use a taller frame for a longer page.

Screenshots only show one state, so ask for the others by name: empty, loading, error, long text, keyboard focus.

## Let linters catch what they can

An icon button with no accessible name doesn't need an agent's judgement. [Vercel's team](https://vercel.com/blog/teaching-agents-product-design-at-vercel) puts rules like that in linters, which run quickly while the agent works, and keeps the skill for decisions that need context. If you find yourself repeating a rule the agent keeps missing, see whether a lint rule could catch it.

## Where this falls short

- **My test is small.** It was one prompt, one model and three runs per setup, and I judged the looks myself. Treat it as an example. For a skill you rely on, the Claude Code docs describe [comparing runs with and without it](https://code.claude.com/docs/en/skills) on several realistic prompts.
- **Skills go stale.** The current `frontend-design` file names cream backgrounds and identical rounded cards among the giveaways, where the 2025 advice was about Inter and purple gradients. Whatever everyone installs becomes the next default.
- **This blog isn't exempt.** The same file says that fading and sliding every section into view reads as generated. Headings and cards here [do something very close to that](/posts/scroll-reveals-in-pure-css). I kept the movement small, but the point stands.
- **The decisions are still yours.** The agent followed "black lettering, white wall, one red" faithfully, but it didn't come up with it.

## Try it on one screen

Pick a screen where you keep leaving the same review comments. Write down five of them as rules with reasons, save them as a project skill, add the line to `CLAUDE.md` or `AGENTS.md`, and run the same prompt before and after.
