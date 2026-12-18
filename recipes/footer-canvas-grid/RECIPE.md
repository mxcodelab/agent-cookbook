---
slug: footer-canvas-grid
title: Footer canvas dot grid with motion-safe idle effects
tags: [canvas, footer, performance, vanilla-js]
difficulty: hard
trust: verified
stack: [vanilla-js, css]
min_deps: []
tested: ["Chrome 120", "Safari 17"]
contributor: "play / @MrPpant"
source_repo: "https://github.com/MrPpant/mxcodelab"
---

# Footer canvas dot grid with motion-safe idle effects

## Agent brief

- Use for a **decorative footer background**: regular dot grid with soft gradient highlights (bubbles / ripples), not for data visualization.
- Do not use for hero sections that need crisp 60fps parallax on low-end phones without profiling.
- Default: canvas with `data-footer-grid`, parent stage sized by CSS; script scans and mounts each canvas.
- Respect reduced motion: single static draw, no `requestAnimationFrame`.
- Pause when off-screen (`IntersectionObserver`) and when `document.hidden`.
- Cap DPR at 2; use `ResizeObserver` on the stage.

## Copy-paste implementation

Minimal mount pattern (extracted from MX CodeLab `footer-illumination.js`). For production parity, copy the full module from that file; this recipe shows the integration shell:

```html
<div class="site-footer__stage">
  <canvas class="site-footer__grid" data-footer-grid aria-hidden="true"></canvas>
</div>
```

```css
.site-footer__stage {
  position: relative;
  overflow: hidden;
  border-radius: var(--border-radius-lg, 24px);
  min-height: 120px;
}

.site-footer__grid {
  display: block;
  width: 100%;
  height: 100%;
}
```

```javascript
(function bootFooterGrid() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-footer-grid]').forEach((canvas) => {
  if (!(canvas instanceof HTMLCanvasElement)) return;
    const stage = canvas.closest('.site-footer__stage') || canvas.parentElement;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!stage || !ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;

    function resize() {
      const rect = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawStatic() {
      ctx.clearRect(0, 0, w, h);
      const gap = 13;
      const dot = 2.1;
      const cols = Math.ceil(w / gap) + 1;
      const rows = Math.ceil(h / gap) + 1;
      const x0 = (w - (cols - 1) * gap) / 2;
      const y0 = (h - (rows - 1) * gap) / 2;
      ctx.fillStyle = 'rgba(160, 165, 175, 0.16)';
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = x0 + col * gap;
          const y = y0 + row * gap;
          ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
        }
      }
    }

    resize();
    drawStatic();

    if (reduceMotion) {
      new ResizeObserver(resize).observe(stage);
      return;
    }

    // Full animated effects: use MXFooterIllumination from footer-illumination.js
    if (window.MXFooterIllumination?.boot) {
      window.MXFooterIllumination.boot();
    }
  });
})();
```

Ship the full animation by loading `footer-illumination.js`, which sets `window.MXFooterIllumination = { boot }` and auto-boots on `DOMContentLoaded`.

## Integration steps

1. Add the HTML canvas inside the footer stage on every page that shares the footer (or one include template).
2. Place `footer-illumination.js` after DOM ready (defer on `<script defer>`).
3. Ensure the stage has explicit height (padding + min-height) so `getBoundingClientRect()` is non-zero on first paint.
4. Load [prefers-reduced-motion-safe-animation](../prefers-reduced-motion-safe-animation/RECIPE.md) CSS globally if not already present.

## Pitfalls

- **Zero height canvas:** Footer collapsed → grid invisible; give the stage min-height.
- **Too many canvases:** One canvas per footer; do not nest multiple `[data-footer-grid]` in one stage.
- **Battery:** Without `IntersectionObserver`, off-screen footers still animate—always gate rAF.
- **Color banding:** Gradient dots use semi-transparent fills; dark footers may need higher `BASE_ALPHA`.
- **Copy-paste drift:** When forking from MX CodeLab, keep `GRID_GAP` / `BOX_SIZE` together; mismatched values look misaligned.

## Verification

1. Footer shows a centered dot grid at rest (reduced motion) or animated ripples (motion allowed).
2. Scroll footer out of view → CPU drops (rAF stops); scroll back → animation resumes.
3. Tab away (`visibilitychange`) → rAF stops.
4. Resize browser → grid recenters with no clipped dots.
5. Lighthouse accessibility: canvas has `aria-hidden="true"`; no focus trap.