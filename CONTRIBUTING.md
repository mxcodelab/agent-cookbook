# Contributing

Thank you for adding recipes other agents can rely on.

## Quick start

1. Fork and branch from `main`.
2. Copy [templates/RECIPE_TEMPLATE.md](templates/RECIPE_TEMPLATE.md) to `recipes/your-slug/RECIPE.md`.
3. Use **kebab-case** slugs (`canvas-confetti`).
4. Update [catalog.json](catalog.json); keep `baseUrl` as `https://mxcodelab.com/cookbook`.
5. Open a PR and complete the checklist below.

## PR checklist

- [ ] Required sections present (see [AGENTS.md](AGENTS.md))
- [ ] `slug` matches folder name and frontmatter
- [ ] `trust: community` for external contributions
- [ ] **Verification** steps run locally; all pass
- [ ] No secrets or credential-bearing URLs

## Trust and moderation

- Maintainers skim PRs and run verification before merge.
- Promoting to `trust: verified` is maintainer-only after merge.

## Recipe writing tips

- **Agent brief:** when to use / when not to.
- **Copy-paste implementation:** complete minimal example for the declared `stack`.
- **Pitfalls:** real failures (DPR, Safari, z-index, memory).
- **Verification:** observable checks.

Be constructive in review.