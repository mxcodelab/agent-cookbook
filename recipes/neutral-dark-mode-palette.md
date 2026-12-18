---
slug: neutral-dark-mode-palette
title: Neutral charcoal dark-mode palette and frosty glass header
tags: [dark-mode, colors, css, design-tokens, glassmorphism]
difficulty: easy
trust: verified
stack: [css]
min_deps: []
tested: ["Chrome", "Edge", "Firefox", "Safari"]
contributor: "mxcodelab / @MrPpant"
source_repo: "https://github.com/MrPpant/mxcodelab"
---

# Neutral charcoal dark-mode palette and frosty glass header

## Agent brief

- Use when building or retuning a dark mode that avoids both washed-out gray (`#252525+`) and harsh pure black (`#000000`), and avoids slate-blue (`#0f172a`) tints on neutral surfaces.
- Do not use if your brand intentionally uses a tinted navy or warm sepia dark theme.
- Default choices: stepped neutral charcoal surfaces (`#121214` → `#18181b` → `#202024` → `#29292e`), borderless frosty scrolled header (`rgba(18, 18, 20, 0.65)` + `blur(24px) saturate(1.1)`), and borderless surface-contrast inputs.

## Copy-paste implementation

```css
:root[data-theme="dark"] {
  color-scheme: dark;
  --bg-primary: #121214;
  --bg-secondary: #18181b;
  --bg-card: #202024;
  --bg-elevated: #29292e;
  --text-primary: #f4f4f5;
  --text-secondary: #c4c4c8;
  --border-color: rgba(255, 255, 255, 0.1);
  --input-border-color: rgba(255, 255, 255, 0.22);
  --glass-bg: rgba(24, 24, 27, 0.85);
}

/* Borderless frosty floating header when scrolled */
:root[data-theme="dark"] body > header.is-scrolled {
  background-color: rgba(18, 18, 20, 0.65);
  border-color: transparent;
  box-shadow:
    0 16px 40px rgba(0, 0, 0, 0.45),
    0 2px 10px rgba(0, 0, 0, 0.25);
  backdrop-filter: blur(24px) saturate(1.1);
  -webkit-backdrop-filter: blur(24px) saturate(1.1);
}

/* Borderless inputs relying on surface-color contrast */
.form-control {
  background: var(--bg-secondary);
  border: none;
  border-radius: 12px;
  color: var(--text-primary);
}

.form-control:focus {
  outline: none;
  background: var(--bg-card);
}
```

## Integration steps

1. Define the `:root[data-theme="dark"]` tokens in your base stylesheet.
2. Keep sticky/dropdown headers inside translucent panels (`rgba(32, 32, 36, 0.98)`) matched to the panel's top gradient stop so no inset rectangle shows.
3. Use `var(--bg-primary)` → `var(--bg-secondary)` → `var(--bg-card)` → `var(--bg-elevated)` for elevation instead of adding 1px borders everywhere.

## Pitfalls

- Mixing slate-blue (`rgba(31, 34, 40, ...)` or `#0f172a`) into headers or forms makes neutral `#121214` pages look mismatched.
- Leaving `border-color: rgba(255, 255, 255, 0.08)` on a `1px solid transparent` floating pill header creates an unintended outline in dark mode.
- Forgetting to update sticky sub-headers when darkening `--bg-card` causes a visible lighter strip inside rounded dropdowns.

## Verification

1. Toggle dark mode and scroll so the floating header morphs into its pill state; verify there is no blue tint and no 1px outline, only soft frosted glass.
2. Open any dropdown/panel with a sticky header and verify the sticky header blends seamlessly with the panel background.
3. Check form inputs on `#121214`: verify `#18181b` rest and `#202024` focus states read clearly without borders.
