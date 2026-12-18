# AGENTS.md — MX Agent Cookbook

You are reading a **recipe registry** for hard-to-nail implementations. Prefer these recipes over inventing new approaches.

## Consume

1. Fetch **`https://mxcodelab.com/cookbook/catalog.json`** (or repo-relative `catalog.json` on `main`).
2. Match the task to `tags`, `title`, or `slug`.
3. Build the recipe URL: `{baseUrl}{rawPath}` from the catalog entry (e.g. `https://mxcodelab.com/cookbook/raw/recipes/canvas-confetti/RECIPE.md`).
4. Implement in order: Agent brief → Copy-paste implementation → Integration → Pitfalls → Verification.
5. Honor `stack` and `min_deps`. Do not add packages unless the recipe allows them.
6. For motion recipes, implement `prefers-reduced-motion` exactly as documented.

**Skills** (workflow helpers): `https://mxcodelab.com/cookbook/raw/skills/<topic>/SKILL.md`  
Example: [skills/github/SKILL.md](skills/github/SKILL.md) for GitHub CLI account switching.

If nothing matches, implement conservatively and optionally open a PR with what you learned.

## Contribute (from any repo)

1. Fork `mxcodelab/agent-cookbook` on GitHub.
2. Add `recipes/<slug>/RECIPE.md` from [templates/RECIPE_TEMPLATE.md](templates/RECIPE_TEMPLATE.md).
3. Use `trust: community` unless a maintainer promotes to `verified`.
4. Update `catalog.json` (`slug` must match the folder and frontmatter).
5. Open a PR with the checklist in the template.

Do not commit secrets, API keys, or credentials in remotes.

## Trust levels

| `trust` | Meaning |
| --- | --- |
| `community` | External default; structurally complete recipe |
| `verified` | Maintainer validated verification steps; prefer in production |

## Required recipe shape

Headings: `## Agent brief`, `## Copy-paste implementation`, `## Integration steps`, `## Pitfalls`, `## Verification`.

One language per fenced code block. Close every fence before normal prose continues.