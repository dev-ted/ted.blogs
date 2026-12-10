---
name: review-post
description: Review a ted.blogs draft for factual accuracy, sources, originality/plagiarism, code correctness and house style before it goes into the CMS. Runs the fact-checker, originality-checker and style-editor agents in parallel and merges their findings. Use when asked to review, check, fact-check or edit a post, or as the last step of write-post.
---

# Review a ted.blogs post

Input: a draft, usually `content/posts/<slug>.md`. If none is named, ask which.

1. Launch these three agents **in parallel**, each with the draft's path and the instruction to read `docs/writing/guide.md`:
   - `fact-checker`: claims, versions, APIs, numbers, links and code against primary sources.
   - `originality-checker`: copied or closely paraphrased text, missing attribution, licensing of code and images.
   - `style-editor`: voice, structure, clarity, and machine-made patterns.
2. Merge their reports into one list, ordered:
   1. **Blockers:** false or unverifiable claims, broken or wrong code, plagiarism or missing attribution, fabricated sources, dead links.
   2. **Should fix:** missing citations for true claims, unclear steps, structure problems, machine-made phrasing.
   3. **Nits:** wording and polish.

   For each item: location (heading + quote of ≤15 words), the problem, the evidence (source URL or rule in the guide), and a concrete fix.
3. If the review was requested as part of `write-post`, apply the fixes to the draft yourself, then re-run only the agent(s) whose blockers you fixed. Otherwise show the list and ask Ted which to apply.

A draft with any open blocker is not ready to import. Say so plainly.
