---
slug: view-transition-theme-reveal
title: Circular dark/light theme reveal (View Transitions API)
tags: [dark-mode, view-transition, animation, accessibility, vanilla-js, css]
difficulty: medium
trust: verified
stack: [vanilla-js, css]
min_deps: []
tested: ["Chrome 120", "Edge 120", "Safari 18"]
contributor: "play / @MrPpant"
source_repo: "https://github.com/MrPpant/mxcodelab"
---

# Circular dark/light theme reveal (View Transitions API)

## Agent brief

- Use when toggling `data-theme` / `color-scheme` and you want a polished **circular wipe** from the bottom-left corner—not a full-page cross-fade.
- Do not clone the DOM manually; rely on the browser’s default **root** snapshot from `document.startViewTransition`.
- Only run the transition when `document.startViewTransition` exists **and** `prefers-reduced-motion: reduce` is **off**; otherwise swap theme instantly.
- Gate custom animation CSS with a class on `<html>` (e.g. `is-theme-revealing`) so normal navigations are unaffected.
- **Freeze** the old theme (`::view-transition-old(root)`); animate **only** `::view-transition-new(root)` via `clip-path: circle(...)`.
- Do not wrap initial page load or system preference sync in a view transition—only user **toggle**.

## Copy-paste implementation

**JavaScript** (toggle path only):

```javascript
function canUseThemeReveal() {
  return typeof document.startViewTransition === 'function'
    && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function toggleTheme() {
  var resolved = getTheme() === 'dark' ? 'light' : 'dark';

  function applyToggle() {
    commitTheme(resolved); // set data-theme, colorScheme, meta theme-color, dispatch event
    persistTheme(resolved); // localStorage
  }

  if (!canUseThemeReveal()) {
    applyToggle();
    return resolved;
  }

  var root = document.documentElement;
  root.classList.add('is-theme-revealing');

  var transition = document.startViewTransition(applyToggle);
  transition.finished.finally(function () {
    root.classList.remove('is-theme-revealing');
  });

  return resolved;
}

function commitTheme(resolved) {
  var root = document.documentElement;
  if (resolved === 'dark') {
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'dark';
  } else {
    root.removeAttribute('data-theme');
    root.style.colorScheme = 'light';
  }
  // update meta[name="theme-color"] and dispatch mx:themechange as needed
}
```

**CSS**:

```css
html.is-theme-revealing::view-transition-old(root) {
  animation: none;
}

html.is-theme-revealing::view-transition-new(root) {
  animation: mx-theme-reveal-circle 720ms cubic-bezier(0.65, 0, 0.35, 1) both;
}

@keyframes mx-theme-reveal-circle {
  from {
    clip-path: circle(0% at 0% 100%);
  }

  to {
    clip-path: circle(150% at 0% 100%);
  }
}
```

Parameters used in production (MX CodeLab):

- Origin: **0% 100%** (bottom-left).
- Radius: **0% → 150%** (overshoot avoids corner gaps).
- Duration: **720ms**, easing **cubic-bezier(0.65, 0, 0.35, 1)**.

## Integration steps

1. Centralize theme DOM updates in one `commitTheme(resolved)` used by init, `setTheme`, and toggle.
2. Call `startViewTransition` only from `toggleTheme` (or other explicit user actions).
3. Add the CSS block to your dark-theme or base partial; scope rules under `html.is-theme-revealing`.
4. Ensure light/dark tokens apply via `:root[data-theme="dark"]` (or equivalent) so the **new** snapshot looks correct inside the transition callback.
5. Wire the header toggle to `MXTheme.toggle()` (or your API) after `theme-init.js` loads in `<head>` for no flash.

## Pitfalls

- **Async toggle UI:** `startViewTransition` runs the callback synchronously in supporting browsers—button `aria-pressed` can sync immediately; still listen for a theme-change event if other code calls `setTheme`.
- **No VT / Firefox:** Instant swap is correct; do not polyfill with DOM clones.
- **Reduced motion:** Never call `startViewTransition` when reduced motion is on—users expect an immediate theme change.
- **Double class:** Always remove `is-theme-revealing` in `transition.finished.finally` so a failed transition does not leave animation rules applied.
- **color-scheme:** Set inline `document.documentElement.style.colorScheme` in the same callback as `data-theme` so form controls and scrollbars flip inside the snapshot.

## Verification

1. With motion allowed, toggle theme → circular reveal expands from bottom-left; old page stays static underneath until covered.
2. Toggle back → same animation in reverse direction (new theme revealed again from corner).
3. Enable OS **Reduce motion** → toggle is instant, no wipe, no `is-theme-revealing` side effects.
4. Safari / Chrome: no console errors; `theme-color` meta updates on both themes.
5. Initial load and system `prefers-color-scheme` changes do not trigger a view transition.