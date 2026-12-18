---
slug: light-media-dark-mode-dimmer
title: Auto-dim light-background images in dark mode
tags: [dark-mode, images, media, canvas, css, vanilla-js]
difficulty: easy
trust: verified
stack: [vanilla-js, css]
min_deps: []
tested: ["Chrome", "Edge", "Firefox", "Safari"]
contributor: "mxcodelab / @MrPpant"
source_repo: "https://github.com/MrPpant/mxcodelab"
---

# Auto-dim light-background images in dark mode

## Agent brief

- Use when a dark-mode site displays editorial or product screenshots where some images have bright white backgrounds (causing glare) and others already have dark UIs (which must stay at full brightness).
- Do not use on cross-origin images without CORS headers if you rely solely on canvas sampling; provide `data-light-media` as a manual fallback.
- Default choices: `16x16` offscreen `<canvas>` luminance sample (`>= 0.70` threshold), `brightness(0.88) contrast(1.03)` filter, and `rgba(12, 12, 14, 0.16)` scrim on `.is-light-media`.

## Copy-paste implementation

```javascript
(function () {
  var LUMINANCE_THRESHOLD = 0.7;
  var SAMPLE_SIZE = 16;
  var SELECTOR = '.blog-lead__media img, .blog-article__hero img, .blog-figure img';

  function measureLuminance(img) {
    try {
      var canvas = document.createElement('canvas');
      canvas.width = SAMPLE_SIZE;
      canvas.height = SAMPLE_SIZE;
      var ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
      var data = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
      var sum = 0;
      var count = 0;
      for (var i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 20) continue;
        sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        count++;
      }
      return count > 0 ? sum / count : null;
    } catch (_e) {
      return null;
    }
  }

  function evaluateImage(img) {
    if (!img || !img.naturalWidth || img.dataset.lightMediaChecked === '1') return;
    img.dataset.lightMediaChecked = '1';
    var luminance = measureLuminance(img);
    if (luminance !== null && luminance >= LUMINANCE_THRESHOLD) {
      img.classList.add('is-light-media');
      var container = img.closest('.blog-lead__media, .blog-article__hero, .blog-figure');
      if (container) container.classList.add('is-light-media');
    }
  }

  function boot() {
    var imgs = document.querySelectorAll(SELECTOR);
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.complete && img.naturalWidth > 0) {
        evaluateImage(img);
      } else {
        img.addEventListener('load', function (e) {
          evaluateImage(e.currentTarget);
        }, { once: true });
      }
    }
  }

  window.MXLightMediaDimmer = { boot: boot };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
```

```css
.blog-lead__media {
  position: relative;
  overflow: hidden;
}

:root[data-theme="dark"] .blog-lead__media.is-light-media::after,
:root[data-theme="dark"] .blog-lead__media[data-light-media]::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(12, 12, 14, 0.16);
  pointer-events: none;
  border-radius: inherit;
}

:root[data-theme="dark"] .blog-lead__media img.is-light-media,
:root[data-theme="dark"] .blog-article__hero img.is-light-media,
:root[data-theme="dark"] .blog-figure img.is-light-media,
:root[data-theme="dark"] [data-light-media] img {
  filter: brightness(0.88) contrast(1.03);
}
```

## Integration steps

1. Include the JS helper on pages with article/editorial media (or lazy-load it from your shared shell).
2. Add the dark-mode CSS rules scoped to `.is-light-media` and `[data-light-media]`.
3. Update `SELECTOR` to match the image containers on your site.

## Pitfalls

- Putting `::after` on a container that also wraps `<figcaption>` dims the caption too; keep `::after` on image-only wrappers or apply `filter` directly to `img.is-light-media`.
- Calling `ctx.getImageData` on a tainted cross-origin image throws a `SecurityError`; always wrap in `try/catch` and support `data-light-media` as a manual fallback.
- Dimming all images indiscriminately muddies dark-themed UI screenshots.

## Verification

1. Load a page in dark mode with both a white-background screenshot and a dark-background screenshot.
2. Confirm only the white-background image receives `.is-light-media` and dims subtly, while the dark screenshot stays at full brightness.
3. Switch to light mode and confirm both images render at 100% original brightness.
