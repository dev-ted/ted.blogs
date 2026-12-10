---
title: "Scroll reveals in pure CSS with animation-timeline: view()"
excerpt: Cards on ted.blogs fade up as you scroll, using about fifteen lines of CSS and no JavaScript. How view() timelines work, the ordering gotcha, and the fallbacks.
categories: [frontend]
tags: [css, accessibility]
references:
  - title: animation-timeline
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: view()
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline/view
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: animation-range
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-range
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: Understanding timeline range names
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timeline_range_names
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: Scroll-driven animation timelines
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timelines
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: animation-duration
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-duration
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: "@keyframes"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@keyframes
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: prefers-reduced-motion
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
    publisher: MDN Web Docs
    accessed: 2026-12-10
  - title: How to create high-performance CSS animations
    url: https://web.dev/articles/animations-guide
    publisher: web.dev
    accessed: 2026-12-10
  - title: Scroll-driven Animations Module Level 1 (Editor's Draft)
    url: https://drafts.csswg.org/scroll-animations-1/
    publisher: W3C CSS Working Group
    accessed: 2026-12-10
  - title: "CSS property: animation-timeline: view()"
    url: https://caniuse.com/mdn-css_properties_animation-timeline_view
    publisher: Can I use
    accessed: 2026-12-10
---

Scroll down the ted.blogs home page and the section headings and post cards rise into place as they come into view. One `@keyframes` rule plus `animation-timeline: view()` ties that animation to each element's position in the viewport, so there's no IntersectionObserver, no animation library and no class toggled on scroll. This post walks through that CSS, including one ordering mistake that silently turns it off.

I assume you know `@keyframes` and the `animation` shorthand. Everything here was checked in Chrome 158; browser support is covered further down.

## Why not IntersectionObserver?

The usual way to do this is with JavaScript: render each card hidden (`opacity: 0`), watch it with an IntersectionObserver, and add a class when it scrolls into view. On a server-rendered blog that's a bad trade: the HTML arrives with every word in it, then sits hidden while JavaScript downloads, and if the script fails the cards never appear.

I wanted the opposite default: content is visible unless the browser can animate it properly. CSS gives you that, as the section on unsupported browsers shows.

## The keyframes

Here's the animation itself, straight from the site's stylesheet:

```css title="src/styles.css"
@keyframes reveal {
  from {
    opacity: 0;
    transform: translateY(28px) scale(0.985);
  }
}
```

There's no `to` block. When a keyframe rule leaves out its end state, the browser uses the element's existing styles instead (see [`@keyframes` on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@keyframes)). So the same animation works on a heading, a card and a newsletter panel without knowing anything about them. It starts slightly lower, slightly smaller and transparent, and ends wherever the element normally sits.

## Wiring it to scroll

A normal animation runs against time. A scroll-driven one runs against a *timeline* that moves as you scroll. The [`view()` function](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline/view) creates a view progress timeline: it tracks the element's own visibility in its nearest scroll container, from the moment its leading edge appears to the moment its trailing edge leaves.

```css title="src/styles.css"
@supports (animation-timeline: view()) {
  .reveal {
    animation: reveal linear both;
    animation-duration: 1ms;
    animation-timeline: view();
    animation-range: entry 5% entry 45%;
  }
}
```

Any element with the `reveal` class gets the effect. Three lines in there are easy to get wrong.

### Declare the timeline after the shorthand

The `animation` shorthand resets `animation-timeline` to its default, the document's time-based timeline. MDN's [`animation-timeline` page](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline) calls this a reset-only value and says to declare the timeline after any `animation` shorthand. Here's the mistake:

```css
.reveal {
  animation-timeline: view(); /* reset by the next line */
  animation: reveal linear both;
  animation-duration: 1ms;
  animation-range: entry 5% entry 45%;
}
```

I tried exactly this on the site in Chrome 158. The computed `animation-timeline` came back as `auto`, the animation ran once in a millisecond on page load, and every card sat at full opacity from the start. No error, no warning, and no reveal. If your scroll animation "does nothing", check this first.

### Use linear easing

With a scroll timeline, the animation's progress is your scroll position. A linear mapping means the element moves exactly as fast as you scroll, so it feels attached to your scrolling. Any other easing makes it speed up and slow down independently of how fast you scroll.

### Add a 1ms duration for Firefox

The [timelines guide on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timelines) says Firefox needs a non-zero `animation-duration` for a scroll-driven animation to apply, and uses `1ms` in its examples. In Chrome 158 the `1ms` made no difference: the opacities in the table below were identical with and without it.

TODO(ted): open the home page in Firefox 159 or later and confirm the cards animate (and whether they still do without the `1ms` line), then replace this TODO with what you saw.

## Picking the range

By default, a `view()` animation runs across the element's whole trip through the viewport: from the first pixel appearing at the bottom to the last pixel leaving at the top. For a reveal that's far too long. The card would only finish appearing as it scrolled off the top of the screen.

[`animation-range`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-range) narrows it down using named ranges. These are the ones you'll use most; [MDN has diagrams of each](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timeline_range_names).

- `cover`: the whole trip, first pixel in to last pixel out.
- `entry`: the part where the element is crossing into the viewport, until it's fully inside. For an element taller than the viewport, it ends when the element's top reaches the top of the viewport.
- `contain`: the part where it's entirely inside the viewport (or, if it's taller, entirely covering it).
- `exit`: the part where it's crossing out.

`entry 5% entry 45%` means: start the animation 5% of the way through the element's entry and finish it 45% of the way through. In practice the card has finished rising while most of it is still coming into view, so you never read text that's still moving.

### Why the page isn't blank on load

`both`, the fill mode in the shorthand, covers the scroll positions outside that range. Before the range starts, the element holds the first keyframe, so it's transparent while it waits below the fold. After the range ends, it holds its final state, which is its normal styles.

That last part is what makes the page safe on load. Anything already more than 45% of the way through its entry when the page opens is past the end of its animation range, so it's simply shown. To check, I loaded the home page in Chrome 158 at 1280×800 and read the computed opacity of the first few `.reveal` elements:

| When | Element | Top of element (viewport is 800px) | Opacity |
| --- | --- | --- | --- |
| On load | "Top posts" heading, 49px tall | 763px (37px of it visible) | 1 |
| On load | First two post cards | 844px (below the fold) | 0 |
| Scrolled 700px | Same two cards | 144px | 1 |
| Scrolled 700px | Next heading | 834px (below the fold) | 0 |
| Scrolled to the bottom | All of them | above the viewport | 1 |

(If you measure this yourself, `getBoundingClientRect()` includes the transform, so a card waiting at its first keyframe reports a top 33px lower than its real position (877px instead of 844px). The table uses the layout position.)

## Browsers without support

The whole rule sits inside `@supports (animation-timeline: view())`. A browser that doesn't support scroll-driven animations skips the block, never applies the keyframes, and shows the cards normally. That's the fallback, and it needs no extra code.

The feature query matters more than it looks. Without it, a browser that understands `animation` but not `animation-timeline` would ignore the timeline and run the reveal as an ordinary time-based animation on page load. With a `1ms` duration that's just a flicker.

As of December 2026, `view()` timelines work in Chrome and Edge 115 and later, Safari 26 and later on macOS and iOS, and Firefox 159 and later, according to [Can I use](https://caniuse.com/mdn-css_properties_animation-timeline_view). The [MDN `view()` page](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline/view) marks it as Baseline, newly available since October 2026. Older browsers still get the content, just without the movement.

## Reduced motion

Some people turn on "Reduce motion" in their operating system because movement on screen makes them feel ill or distracts them. Browsers expose that setting as [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion). The site turns off every animation when it's set:

```css title="src/styles.css"
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
  }
}
```

(The real rule also covers view transitions and limits transitions to colour and opacity. I've cut it down to the part that matters here.)

With `animation: none`, there's no animation and no fill, so every `.reveal` element simply shows in its normal state.

## Keep it small

The animation only touches `opacity` and `transform`. web.dev's [guide to high-performance animations](https://web.dev/articles/animations-guide) recommends keeping animations to those two properties, and it matters here because a scroll-driven animation updates on every scroll frame. Animating a layout property like `top` or `height` instead would make the browser redo much more work as you scroll.

The movement is also small: 28 pixels and a 1.5% scale. It's there to show that something new has arrived, not to make the reader watch it arrive. I only put `.reveal` on section headings, post cards, the author card and the newsletter panel, not on every paragraph.

## Limits

- **Elements partly in view at load.** An element whose top edge is just inside the viewport when the page opens is less than 45% through its entry, so it starts partly or fully transparent and finishes as you scroll. On the home page the cards sit below the fold, so it doesn't come up. On a layout where a card's top edge lands right at the bottom of the screen, it will.
- **Nested scroll containers.** `view()` tracks the *nearest* scroll container. Put a `.reveal` inside a horizontally scrolling carousel and its timeline is tied to the carousel, which never scrolls vertically, so the card never animates; in Chrome 158 it simply stays visible. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline/view) and the [spec draft](https://drafts.csswg.org/scroll-animations-1/) both call this an inactive timeline. Check where your element lives.
- **Testing.** I measured all of this in Chrome. It's worth checking each engine yourself while the feature is newly available.

## Further reading

Next, read [MDN's scroll-driven animations guides](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timelines). They cover named timelines and `scroll()`, the other timeline type, which tracks a scroller's position instead of an element's. The [specification](https://drafts.csswg.org/scroll-animations-1/) has the exact definitions of each range.
