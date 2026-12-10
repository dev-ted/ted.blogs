# ted.blogs

Blog at blog.frontendted.co.za. pnpm monorepo:

- `apps/cms`: Payload 3 + Next 16 (admin and API, port 3001). Collections in `src/collections`, code block in `src/blocks/code.ts`, Lexical → HTML (with Shiki highlighting) in `src/lib/lexical.ts`.
- `apps/web`: TanStack Start (the public site, port 3000).
- `packages/types`: generated Payload types (`pnpm gen:types`).

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm --filter web test`. Schema changes need a migration: `pnpm --filter cms payload migrate:create <name>`.

## Writing posts

All blog content follows `docs/writing/guide.md`. Read it before writing, editing or reviewing any post.

- Draft with the `write-post` skill; review with `review-post` (runs the `fact-checker`, `originality-checker` and `style-editor` agents); images with `post-images`.
- Drafts live in `content/posts/<slug>.md` (start from `_template.md`) and are loaded with `pnpm post:import content/posts/<slug>.md`, which saves a CMS **draft**. Only Ted publishes.
- Never invent facts, APIs, versions, numbers, quotes, sources or code output. Verify against primary sources, cite them inline and in `references`, and write in your own words. If something can't be verified, cut it or say so.
