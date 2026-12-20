---
slug: prefers-reduced-motion-safe-animation
title: prefers-reduced-motion safe animation hook
tags: [accessibility, animation, css, vanilla-js]
difficulty: easy
trust: verified
stack: [vanilla-js, css]
min_deps: []
tested: ["Chrome 120", "Firefox 121", "Safari 17"]
contributor: "Agent Cookbook contributors"
---

# prefers-reduced-motion safe animation hook

## Agent brief

- Use before starting **any** `requestAnimationFrame` loop, CSS entrance animation, or scroll-linked motion.
- Do not use as a substitute for focus management or semantic HTML accessibility.
- Default: one shared `matchMedia('(prefers-reduced-motion: reduce)')` listener for the page; expose `prefersReducedMotion` and `onMotionPreferenceChange`.
- CSS: pair with `@media (prefers-reduced-motion: reduce)` to shorten transitions to ~0.01ms.
- JS: when reduced motion is on, draw static end states and skip rAF stepping.

## Copy-paste implementation

```javascript
(function initMotionPreference(global) {
    'use strict';

    const query = '(prefers-reduced-motion: reduce)';
    const mql = global.matchMedia(query);
    const listeners = new Set();

    function read() {
        return Boolean(mql.matches);
    }

    function notify() {
        const reduced = read();
        listeners.forEach((fn) => {
            try { fn(reduced); } catch (err) { console.error(err); }
        });
    }

    function onMotionPreferenceChange(fn) {
        if (typeof fn !== 'function') return function noop() {};
        listeners.add(fn);
        return function unsubscribe() {
            listeners.delete(fn);
        };
    }

    if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', notify);
    } else if (typeof mql.addListener === 'function') {
        mql.addListener(notify);
    }

    global.MotionPreference = {
        prefersReducedMotion: read,
        onMotionPreferenceChange
    };
})(window);
```

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Integration steps

1. Load `motion-preference.js` early in `<head>` or before animated modules.
2. In canvas or rAF modules:

```javascript
const reduceMotion = window.MotionPreference?.prefersReducedMotion?.() ?? false;

if (reduceMotion) {
  drawStaticFrame();
} else {
  requestAnimationFrame(loop);
}

window.MotionPreference?.onMotionPreferenceChange?.((reduced) => {
  if (reduced) stopLoop();
  else startLoop();
});
```

3. Add the global CSS block once in your base stylesheet (e.g. `base.css`).

## Pitfalls

- **Testing:** Reduced motion is an OS/browser setting, not a devtools toggle alone on all platforms.
- **Over-blocking:** The aggressive CSS reset affects every element; scope it to marketing pages if you need always-on micro-interactions for accessibility demos.
- **Stale listeners:** Unsubscribe in single-page teardown if you mount/unmount heavy canvases.
- **SSR:** `matchMedia` is undefined on server; guard with `typeof window !== 'undefined'`.

## Verification

1. With reduced motion **off**, a sample CSS transition on hover runs visibly.
2. Turn reduced motion **on** → same hover change is instant (no visible duration).
3. Toggle the setting while a canvas demo runs → loop stops when on, resumes when off (if you wired `onMotionPreferenceChange`).
4. No console errors on pages without canvas (hook still loads).