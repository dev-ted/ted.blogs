# ted.blogs

The blog at **blog.frontendted.co.za**. Content lives in a white-labelled [Payload CMS](https://payloadcms.com) admin; a [TanStack Start](https://tanstack.com/start) frontend renders it with full SSR. Both follow the Interflect CI.

```
apps/cms        Payload 3 + Next 16 (headless admin + REST API)   → cms.frontendted.co.za   :3001
apps/web        TanStack Start + Tailwind v4 + shadcn (ui-sdk)    → blog.frontendted.co.za  :3000
packages/types  payload-types.ts, generated from the CMS config (@ted/types)
```

## How it fits together

- **Content:** Posts (Lexical rich text, drafts + versions + autosave, scheduled publish), Authors, Categories (with a card tint), Tags, Media, Users.
- **Media:** uploads go straight to Cloudinary (`apps/cms/src/storage/cloudinary.ts`). The web app requests resized, auto-format variants through Cloudinary URL transforms (`apps/web/src/lib/payload/image.ts`), so Payload stores no image sizes.
- **Rich text:** the CMS converts Lexical to HTML on read (`contentHtml`, see `apps/cms/src/lib/lexical.ts`). Headings get ids for the table of contents, images become responsive `<img>`, code blocks become `<pre>`. The web app ships no rich-text runtime.
- **Data access:** everything goes through `apps/web/src/lib/payload/` — one `payloadFetch` client, typed queries as server functions. The API key never reaches the browser.
- **SEO:** `@payloadcms/plugin-seo` (meta title/description/image + canonical override) → per-route `head()` via `src/lib/seo.ts`, JSON-LD (`Blog`, `BlogPosting`, `BreadcrumbList`, `Person`), `/sitemap.xml`, `/robots.txt`, `/rss.xml`.
- **Preview:** the CMS's Preview and Live preview open `/api/preview?secret=…&path=…`, which sets an httpOnly cookie. The post page then reads the latest draft and re-loads on every autosave (`RefreshRouteOnSave`). Exit with the banner link.
- **Caching:** public pages send `s-maxage=3600, stale-while-revalidate=86400` and carry the Vercel cache tag `content`. Publishing, unpublishing or deleting anything calls `POST /api/revalidate`, which invalidates that tag. Draft autosaves don't.

## Local setup

Requires Node 22.23+, 24.22+ or 26.13.1+ and pnpm.

```bash
pnpm install
cp apps/cms/.env.example apps/cms/.env
cp apps/web/.env.example apps/web/.env
```

Fill in the env files (tables below), then:

```bash
pnpm dev            # CMS on :3001, web on :3000
```

1. Open http://localhost:3001/admin and create your admin user.
2. Seed sample content and the web app's preview user (uses the same `PAYLOAD_API_KEY` you put in `apps/web/.env`):

```bash
PAYLOAD_API_KEY=<value from apps/web/.env> pnpm --filter cms seed
```

Delete the sample posts once you have real ones.

### Environment variables

**apps/cms/.env**

| Variable | What it is |
|---|---|
| `DATABASE_URL` | Neon pooled connection string (`…-pooler…/neondb?sslmode=require`). Use a Neon branch for local dev. |
| `PAYLOAD_SECRET` | Long random string: `openssl rand -hex 32` |
| `NEXT_PUBLIC_SERVER_URL` | URL of the CMS, e.g. `https://cms.frontendted.co.za` |
| `WEB_URL` | URL of the blog, e.g. `https://blog.frontendted.co.za` |
| `PREVIEW_SECRET` | Random string, same value in both apps |
| `REVALIDATE_SECRET` | Random string, same value in both apps |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Cloudinary → Settings → API Keys. Uploads are off until set. |
| `RESEND_API_KEY` | Resend API key (password reset emails etc.) |
| `EMAIL_FROM` | Sender on a domain verified in Resend |

**apps/web/.env**

| Variable | What it is |
|---|---|
| `VITE_SITE_URL` | Public URL of the blog, no trailing slash. Used for canonicals, OG and the sitemap. |
| `PAYLOAD_URL` | URL of the CMS |
| `PAYLOAD_API_KEY` | API key of the "Web app (preview)" user, created by the seed script or by hand in Admin → Users → Enable API key. Server-side only. |
| `PREVIEW_SECRET` / `REVALIDATE_SECRET` | Same values as the CMS |
| `RESEND_API_KEY` / `RESEND_SEGMENT_ID` | Newsletter sign-ups (Resend contacts; segment optional) |
| `NEWSLETTER_FROM` (optional) | Sender of the sign-up confirmation email. Default `ted.blogs <blog@frontendted.co.za>`; the domain must be verified in Resend. |

## Scripts

| Command | Does |
|---|---|
| `pnpm dev` | Both apps in watch mode |
| `pnpm build` | Production build of both |
| `pnpm typecheck` / `pnpm lint` | Across the workspace |
| `pnpm gen:types` | Regenerate `packages/types/payload-types.ts` after changing a collection |
| `pnpm --filter web test` | Table-of-contents parser check |
| `pnpm --filter cms payload migrate:create <name>` | New DB migration after schema changes |

Locally Payload pushes schema changes to the database automatically. Production uses migrations in `apps/cms/src/migrations`: create one whenever you change a collection, and commit it.

## Deploy (Vercel)

Two Vercel projects from this repo:

| Project | Root directory | Build command | Domain |
|---|---|---|---|
| ted-blogs-cms | `apps/cms` | `pnpm vercel-build` (production runs migrations, then `next build`) | `cms.frontendted.co.za` |
| ted-blogs-web | `apps/web` | default (`vite build`, Nitro picks the Vercel preset) | `blog.frontendted.co.za` |

Both projects exist in the `devteds-projects` team, deploy from `main`, and have their domains attached.

- The Neon store `ted-code-blogs` is connected to ted-blogs-cms, so `DATABASE_URL` is set by the integration.
- Non-secret vars (URLs, `EMAIL_FROM`, `CLOUDINARY_CLOUD_NAME`) are set on both projects.
- Secrets: run `bash scripts/vercel-secrets.sh`. It generates `PAYLOAD_SECRET`, `PAYLOAD_API_KEY`, `PREVIEW_SECRET` and `REVALIDATE_SECRET`, asks for the Cloudinary and Resend keys, and sets them all on both projects.
- The CMS creates the web app's API user from `PAYLOAD_API_KEY` on startup. After the first deploy, open `/admin` on the CMS and create your admin user.
- Emails (password reset) need `frontendted.co.za` verified in Resend → Domains.

Both subdomains share `frontendted.co.za`, so the preview cookie works inside the admin's live-preview iframe.

## Project skills

`.claude/skills` holds the `shadcn`, `migrate-radix-to-base` and `ui-sdk` agent skills (installed with `npx skills add`).

## Newsletter sign-ups

Double opt-in, with nothing stored until the reader confirms:

1. The form emails a signed link to `/newsletter/confirm`. It expires after 48 hours and is signed with a key derived from `REVALIDATE_SECRET`.
2. On that page the reader presses **Confirm subscription**, and only then are they added to Resend contacts. It's a button rather than an automatic confirm, because mail scanners open links on their own.

Spam protection: a hidden honeypot field, a minimum time on screen, and per-IP and per-email limits. The limits are held in memory on each server instance, so they're best effort.

