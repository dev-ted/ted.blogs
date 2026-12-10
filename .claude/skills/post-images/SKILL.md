---
name: post-images
description: Plan and make images for a ted.blogs post: steer the generated cover, make diagrams in the brand palette, take screenshots, write alt text, and check licences. Use when a post needs a cover, diagram, screenshot or any other image.
---

# Images for a ted.blogs post

## Cover and share image: usually nothing to do

Every post already gets a generated cover (on cards and the post page) and a 1200×630 share image at `/og/<slug>`. Both come from the post's **title**, **slug** and **first category**. They are deterministic, so the same post always gets the same art.

- The **first category's tint** sets the colours.
- The **motif** comes from keywords in the title, then the category (`apps/web/src/lib/cover.ts`):
  - motion: motion, animation, spring, easing, transition, gesture
  - performance: performance, speed, fast, layout shift, LCP, cache, loading, vitals, bundle
  - web: SEO, server, SSR, render, head, meta, API, router, TanStack, Next.js, frontend
  - content: CMS, Payload, headless, content, brand, white-label, data, blocks
  - layout: layout, grid, CSS, design, responsive, spacing, typography
  - otherwise a shapes motif picked from the slug.

  To change the art, change the first category or the title's wording. Don't stuff keywords into a title just to get a motif.
- To override it, upload a cover in the admin (Media, with alt text) and set it as the post's Cover image. The share image then uses that cover. Covers should be at least 1600 px wide, landscape (16:9 works everywhere), with no text that matters, because it's cropped on cards.

## Diagrams

Use a diagram when the post explains a flow, an architecture, a layout or a before/after. Skip it if a sentence or a code sample is clearer.

- Make it as SVG (hand-written or exported from Figma/Excalidraw), then export a PNG at 2× for upload. Keep it simple: a few boxes, clear labels, arrows that read left to right or top to bottom.
- Use the site palette: deep teal `#0b3836`, accent teal `#14b8a6`, ink `#171717`, white, and the post's category tint. Instrument Sans for labels. Light background, so it reads in both site themes.
- Every label in the diagram must match the names used in the post and code.

## Screenshots

- Crop to what matters. Use the browser at a normal zoom, hide bookmarks and personal data, and use test accounts only.
- No secrets, emails, tokens, customer data or internal URLs in frame. Check twice; blur or retake if needed.
- Screenshots of third-party products are fine for commentary or tutorials; credit the product in the caption.

## Alt text and captions

- Alt text says what the image shows *and why it's there*, in one or two sentences: "Search overlay open over the home page, with three results and the matched word highlighted." Not "screenshot" or "image of…".
- Decorative images get empty alt text. Diagrams get alt text that states the relationship they show; if it's complex, describe it in the post body too.
- Captions (the Media caption field) are for credit, source or a short note.

## Licensing

- Allowed: Ted's own screenshots and photos, diagrams made for the post, generated covers, and images with a licence that allows reuse (e.g. Unsplash licence, CC BY with credit, CC0).
- Not allowed: images found on the web without a clear licence, logos used to imply endorsement, other people's diagrams copied or traced.
- Record the source and licence in the caption when credit is required, and add the source to the post's References if the image carries information.

## Getting images into the post

Markdown images aren't imported by `pnpm post:import`. Upload each image in the admin (Media), fill in alt text and caption, then insert it in the post body where the draft has a placeholder like `<!-- image: search-overlay.png: alt text… -->`.
