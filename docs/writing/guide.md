# ted.blogs writing guide

The house rules for every post on ted.blogs, whoever drafts it: Ted, Claude, or both. The writing and review skills in `.claude/` enforce this file. If a rule here and a skill disagree, this file wins; fix the skill.

## What the blog is for

Practical, accurate writing about software engineering: frontend and web development, design engineering, tooling, and the things Ted builds. Most posts are one of:

| Type | Purpose | Shape |
| --- | --- | --- |
| **Build log** | "Here's how I built X." Documents real work, including what went wrong. | Context → goal and constraints → steps with code → problems and fixes → result → what I'd change |
| **Tutorial** | Teach the reader to do one thing end to end. | What you'll build → prerequisites (with versions) → numbered steps, each runnable → verify it works → next steps |
| **Explainer** | Make one concept click. | The question → the short answer → how it works, with an example → edge cases and trade-offs → further reading |
| **Opinion / lessons** | An argued point of view from experience. | The claim → why I think so (evidence, examples) → where it doesn't hold → takeaway |

One post, one topic, one reader. If a draft needs two of these shapes, it's two posts.

## The reader

Write for one person: a working developer, roughly a year or more in, who knows HTML, CSS and JavaScript and is new to *this* topic. Say what you assume they know at the top; link out for anything else. Don't explain what a function is, and don't skip the step that tripped you up.

## Voice

- **Conversational and direct.** Write the way Ted would explain it to a colleague at the next desk. Use "I" for what Ted did and decided, "you" for the reader's steps.
- **Specific over general.** Name the library, the version, the file, the number. "The bundle dropped from 212 KB to 141 KB gzipped" beats "much smaller".
- **Honest about limits.** Say when something is a trade-off, when you're unsure, and what you didn't test. Readers trust a post that admits its edges.
- **Open, not preachy.** Present your view as your view. Acknowledge where reasonable people do it differently.
- **Plain words.** Short sentences. Active voice. Cut any word that does no work.
- **South African English spelling** to match the site (colour, behaviour, optimise), except in code, API names and quotes.

### Things that make writing sound machine-made (never do these)

- Openers like "In today's fast-paced world", "In the ever-evolving landscape of…", "Have you ever wondered…", "Let's dive in", "Buckle up".
- Words used as filler: delve, leverage (as a verb for "use"), robust, seamless, elevate, unlock, empower, harness, game-changer, cutting-edge, crucial/vital/essential as emphasis, "it's worth noting that", "at the end of the day".
- Closers like "In conclusion", "Happy coding!", "And there you have it", or a summary that only repeats the headings.
- Rule-of-three lists by reflex ("fast, scalable and maintainable") when one precise word is true.
- Every paragraph the same length; every section ending in a one-line moral.
- Emoji in headings, decorative bold scattered through paragraphs, and bullet lists where a sentence would read better.
- Confident claims with no source and no first-hand evidence.

## Structure

- **Title:** says what the reader gets, in plain words. Prefer concrete verbs and real names: "Building an Apple-style search overlay with `<dialog>`", not "The Ultimate Guide to Search". No clickbait, no colons unless they add information. Under about 70 characters.
- **Excerpt** (CMS field, max 220 chars): one or two sentences: the problem and the payoff. It's also the meta description.
- **Opening:** within the first three sentences, say what the post covers and why it matters. Lead with the most interesting thing, not background.
- **Headings:** `##` for sections, `###` for sub-steps. Headings should make sense read alone (they build the table of contents). Sentence case.
- **Ending:** what to do next: a link to go deeper, the repo, the thing to try. One call to action at most.
- **Length:** as long as the topic needs and no longer. Most posts land between 800 and 2,500 words.

## Code

- **Every code sample must be real.** Taken from working code, or run before publishing. Never invent an API, option, flag or return value. If you haven't run it, say so in the post or don't include it.
- Pin versions when behaviour depends on them ("TanStack Start 1.170", "Node 22"). Put them in the prerequisites.
- Show the smallest snippet that makes the point; link to the full file or repo for the rest. Use `// ...` for elided lines.
- Label every fence with a language, and add a file name when it's a file: ```` ```tsx title="src/routes/index.tsx" ````. The CMS shows it above the code.
- Explain the code in prose before or after it. Don't make the reader reverse-engineer what changed. For changes to existing code, prefer a `diff` fence.
- Commands go in `bash` fences, one command per line, no `$` prompt.
- No secrets, tokens, real customer data or internal URLs in samples. Use obvious placeholders (`YOUR_API_KEY`).

## Accuracy and sources

This blog does not publish things that aren't true. The rules:

1. **Every factual claim has a basis.** Either first-hand (Ted did it, measured it, shipped it, and the post says so) or a source in the post's References.
2. **Prefer primary sources:** official docs, specs (WHATWG, W3C, TC39, RFCs), release notes, changelogs, source code, and the original author's post. Use MDN, web.dev and well-known engineering blogs next. Avoid content farms, AI-generated listicles and unattributed tutorials as sources.
3. **Verify, don't recall.** Check version numbers, API signatures, browser support and statistics against the source at writing time, and record the date checked in the reference's `accessed` field. Things that change fast (browser support, prices, limits, versions) must be dated in the text: "As of December 2026, …".
4. **Numbers need provenance.** Benchmarks you ran: say how (machine, tool, runs). Numbers from elsewhere: cite them.
5. **If it can't be verified, cut it** or state it plainly as opinion or uncertainty ("I haven't tested this on Safari").
6. **Never fabricate** a quote, statistic, study, benchmark, URL, person, company practice or code output.

### Citing

- Link the source inline where the claim is made, using descriptive link text ("the [`animation-timeline` docs on MDN](…)"), never "click here".
- Also list every source the post relies on in the post's **References** field (title, URL, publisher, date accessed). The site renders it as a numbered list at the end.
- Credit people: if an idea, technique or code came from someone's post, talk, repo or answer, name them and link it.

### Originality and plagiarism

- Write in your own words and your own structure. Reading sources is research; reproducing their sentences, outline or examples is not.
- **Quotes:** only when the exact wording matters, short (a sentence or two), in quotation marks, attributed and linked. A post should never be mostly quotes.
- **Code from elsewhere:** only if its licence allows it. Keep any required notice, and credit and link the source in a comment or the prose. Docs examples: adapt them, and link to the original.
- **Images:** only your own, generated for the post, or clearly licensed for reuse, credited as the licence requires. Screenshots of other products are fine for commentary; don't present them as your own work.
- Don't rewrite one article paragraph by paragraph. If a single source covers the topic well, link to it and add what it doesn't say.

## Formatting in the CMS

- Drafts live as Markdown in `content/posts/<slug>.md` and go into the CMS with `pnpm post:import content/posts/<slug>.md`. That always saves a **draft**; Ted reviews it in the admin's live preview and publishes it by hand.
- Supported Markdown: headings (`##`–`####`), paragraphs, bold, italic, inline code, links, lists, blockquotes, horizontal rules, tables, and fenced code (with optional `title="…"`). Images are uploaded and inserted in the admin, not in Markdown.
- The cover image is generated from the title and the first category unless a cover is uploaded. Add categories and tags that already exist in the CMS (by slug).

## Getting found: search and AI tools

Google's advice for AI answers is the same as for search: first-hand, accurate posts that add something the top results don't. No keyword stuffing, and no near-duplicate posts for each way of phrasing a question.

- [ ] **One search phrase per post.** Type the topic into Google, pick a phrase from the autocomplete suggestions, and read the top results. Write down what this post adds (a real build, a measured result, a bug nobody mentions). If nothing, pick another angle.
- [ ] **Put the phrase where readers look:** the title, the slug, the first paragraph and one `##` heading, in natural words. Never change the slug after publishing.
- [ ] **SEO tab in the CMS:** a meta title of about 60 characters or fewer (Google cuts long ones) and a meta description that answers "why click this one?".
- [ ] **Answer early.** The first paragraph or two should answer the main question on their own, so a reader or an AI tool can quote them.
- [ ] **Link both ways:** link to one or two related ted.blogs posts, then edit an older post to link to the new one.
- [ ] **Category, tags, cover and alt text** set. Reuse existing tags; a tag with one post isn't worth a page.
- [ ] **After publishing:** paste the URL into Search Console → URL inspection → Request indexing, and share the post somewhere people can link to it.
- [ ] **After three months:** check Search Console for queries ranked about 5 to 20 and improve the matching section. Re-check dated claims, such as browser support.

## Before publishing: checklist

- [ ] One clear topic, one reader, and the opening says what they'll get.
- [ ] Every claim is first-hand or cited; every source is in References with an accessed date.
- [ ] Every code sample was run or copied from working code; versions are stated.
- [ ] No sentence copied from a source without quotes and attribution.
- [ ] None of the machine-made patterns listed above.
- [ ] Links work. Images have alt text and are licensed.
- [ ] Title under ~70 characters; excerpt under 220.
- [ ] Read aloud once. Anything you stumble over gets rewritten.
