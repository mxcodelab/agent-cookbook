---
slug: anti-slop-color-palette-system
title: Anti-slop color palette system with semantic tokens and paired dark mode
tags: [colors, design-tokens, dark-mode, css, accessibility, ui-design]
difficulty: easy
trust: community
stack: [css]
min_deps: []
tested: ["Chrome", "Edge", "Firefox", "Safari"]
contributor: "mxcodelab / @MrPpant"
source_repo: "https://github.com/mxcodelab/wordC"
---

# Anti-slop color palette system with semantic tokens and paired dark mode

## Agent brief

- Use when a UI feels generic or "AI slop": too many hues, purple-blue gradients everywhere, pure black/white, low-contrast pastel text, or ad-hoc hex values per component.
- Do not use when a brand palette already exists — map it into these roles instead of replacing it.
- Defaults: one brand hue, one warm/cool neutral ramp, three functional accents (success, danger, attention) with separate fill vs text tones, and a paired dark theme that reuses the same hue story.
- Anti-slop rules:
  - Limit the UI to **one brand color + neutrals + 3 status hues**. Extra colors must earn a role.
  - Never use a saturated fill color as body text; define a darker/lighter `*-text` tone for each accent.
  - No pure `#000` / `#fff` surfaces, no generic indigo→pink hero gradients, no rainbow cards.
  - Surface hierarchy comes from stepped solid fills, not from borders on everything.
  - Pair every semantic color with a matching soft tint, and verify AA contrast (4.5:1) on the darkest/lightest surface it appears on.

## Copy-paste implementation

```css
:root {
  color-scheme: light;

  /* 1. One brand ramp */
  --brand-500: #1a73c2;
  --brand-600: #1565b4;
  --brand-700: #0f4b8a;
  --brand-soft: #eaf4ff;

  /* 2. Stepped neutrals (warm paper example; use cool grays if your brand is cool) */
  --canvas: #f6f1e7;
  --surface: #fffbf2;
  --surface-soft: #efe8d9;
  --line: #cdba9c;
  --ink: #162438;
  --ink-muted: #475c73;
  --on-accent: #ffffff;

  /* 3. Functional accents: fills for shapes, -text for readable text */
  --success-fill: #2ebd47;
  --success-text: #126324;
  --success-soft: #e9fbe9;

  --danger-fill: #d03f36;
  --danger-text: #9e241e;
  --danger-soft: #feeceb;

  --attention-fill: #f7b724;
  --attention-text: #714a05;
  --attention-soft: #fff7df;

  /* 4. Semantic aliases so components never hardcode hex */
  --action-bg: var(--brand-500);
  --action-bg-hover: var(--brand-600);
  --action-edge: var(--brand-700);
  --focus-ring: var(--brand-700);
  --card-bg: var(--surface);
  --card-border: var(--line);
}

:root[data-theme='dark'] {
  color-scheme: dark;

  /* Zero blue cast in dark neutrals; stay off pure black and pure white */
  --canvas: #131316;
  --surface: #1b1b1f;
  --surface-soft: #232329;
  --line: #3a3a43;
  --ink: #ededef;
  --ink-muted: #a2a2aa;

  --brand-soft: rgba(255, 255, 255, 0.08);

  /* Same hues, lifted for dark surfaces */
  --success-text: #6be07a;
  --danger-text: #ff9a90;
  --attention-text: #ffd75e;
  --success-soft: rgba(46, 189, 71, 0.16);
  --danger-soft: rgba(239, 68, 68, 0.16);
  --attention-soft: rgba(247, 183, 36, 0.16);

  --focus-ring: var(--attention-fill);
}

.card {
  background: var(--card-bg);
  color: var(--ink);
  border-radius: 18px;
}

.muted { color: var(--ink-muted); }
.text-danger { color: var(--danger-text); }
.badge-success { background: var(--success-soft); color: var(--success-text); }
.cta-danger { background: var(--danger-fill); color: var(--on-accent); }

:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 2px;
}
```

## Integration steps

1. Pick **one** brand hue. Derive 3–4 steps (base, hover, pressed/deep, soft tint) instead of inventing new hues per screen.
2. Choose a neutral temperature that matches the brand: warm paper (`#f6f1e7` family) for friendly/editorial apps; cool slate grays for technical tools. Keep the same temperature in dark mode (neutral charcoal, not blue-black `#0f172a`) unless the brand is intentionally tinted.
3. Define success, danger, and attention (warning) with both `-fill` (non-text shapes/buttons) and `-text` (readable labels). Use `-soft` backgrounds for badges/alerts.
4. Map components to semantic aliases (`--action-bg`, `--focus-ring`, `--card-bg`) rather than raw palette tokens, so retheming only touches the top block.
5. Add `data-theme="dark"` overrides for surfaces, inks, semantic text tones, and focus rings. Keep fills saturated; lighten text tones; darken/fade soft tints.
6. On images/banners, avoid overlaying brand text directly on photography or gradients — place it on a solid `--surface` chip or add a scrim.

## Pitfalls

- Using `--brand-500` or `--danger-fill` as text on a light surface — fails contrast and reads like a default template.
- More than 3 accent hues (e.g., blue + purple + cyan + pink + orange) makes every screen look equally urgent.
- Pure black `#000` or pure white `#fff` surfaces cause glare/halation; use stepped near-neutrals.
- Copying dark-mode color choices directly from light mode (same text tones/surfaces inverted) makes accents neon or muddy.
- Using borders + shadows + gradients on every card; pick fill depth, reserve borders for state/importance.
- Forgetting dark-mode overrides for focus rings: gold/yellow works on charcoal, but on cream it disappears — use a deep brand tone instead.

## Verification

1. Toggle light/dark in DevTools; confirm surfaces use the stepped ramp (no pure black/white) and dark neutrals show no unintended blue cast.
2. Check every accent used as text against its background with a contrast checker — target ≥ 4.5:1 for body/UI text.
3. Count distinct hues on one screen: should be brand + neutrals + at most one or two status accents.
4. Tab through controls in both themes; verify the focus ring is visible on every surface.
5. Search the CSS for stray hex values outside `:root` — component colors should reference tokens only.
