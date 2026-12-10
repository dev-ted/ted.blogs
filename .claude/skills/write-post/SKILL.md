---
name: write-post
description: Draft a ted.blogs post (build log, tutorial, explainer or opinion) about software engineering, frontend, web development or design, following docs/writing/guide.md, with verified facts, real code and proper references. Use when Ted asks to write, draft, outline or turn notes, a repo, a PR or a build into a blog post.
---

# Write a ted.blogs post

Read `docs/writing/guide.md` first, every time. It is the source of truth for voice, structure, code, sources and originality. This skill is the workflow.

The goal is a post a developer would bookmark: accurate, specific, in Ted's voice, and honest about limits. Never trade accuracy for fluency.

## 1. Get the material (don't skip)

Ask Ted, in one message, for what you don't already have:

- The topic and **type** (build log, tutorial, explainer, opinion) and the one reader it's for.
- The **source material**: the repo or folder, PR, commits, notes, screenshots, error messages, numbers measured. For a build log, read the actual code and git history; the post describes what was really built.
- What Ted wants the reader to walk away with, and anything to leave out.
- Versions of the main tools involved.

If the post is about code in this machine's repos, read it yourself instead of asking. Never fill gaps with plausible-sounding invention: ask, or leave a `TODO(ted): …` in the draft.

## 2. Research and verify

- For every technical claim that isn't Ted's first-hand experience, find a primary source (official docs, spec, release notes, source code) and read it. Use WebSearch / WebFetch; prefer the guide's source order.
- Check every API, option, version number and browser-support statement against the source **now**. Record the URL, publisher and today's date for the References.
- Keep a private claims list while drafting: claim → source URL or "first-hand: <how Ted knows>". Anything without an entry gets cut or marked as opinion/uncertain.
- Read sources for understanding, then close them and write in your own words. Never paste or lightly reword their sentences or reuse their outline.

## 3. Outline, then confirm

Write a short outline using the shape for the post type in the guide: title, excerpt, the opening promise, headings, which code goes where, and the sources. Show it to Ted and wait for a yes or changes before drafting the full post. Skip this only if Ted said to go straight to a draft.

## 4. Draft

- Write to `content/posts/<slug>.md` using `content/posts/_template.md` (frontmatter: title, excerpt, categories, tags, references).
- Follow the guide's voice rules and avoid every pattern in its machine-made list.
- Code: only real code from the repo or code you have run. Label fences with language and `title="path"`. If you couldn't run something, say so in the text.
- Cite inline at the claim and list every source in `references`.
- Mark anything that needs Ted with `TODO(ted): …` (a number only Ted has, a screenshot to take, a decision).

## 5. Review before handing over

Run the `review-post` skill on the draft and fix what it finds. Then report to Ted:

- the file path,
- the open `TODO(ted)` items,
- claims you could not verify (and what you did about them),
- how to load it: `pnpm post:import content/posts/<slug>.md` (saves a draft; Ted publishes in the admin after checking live preview).

Never publish, and never set `_status` to published.
