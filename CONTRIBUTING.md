# Contributing to MX Agent Cookbook

Thanks for contributing! Every recipe here is designed to be copy-pasted cleanly by both humans and coding agents.

## Adding a Recipe

1. **Fork & branch** from `main` (for example, `feat/recipe-your-slug`).
2. **Copy [template.md](template.md)** to `recipes/<your-slug>.md` (use kebab-case for the slug).
3. **Fill in all required sections:**
   - Frontmatter (`slug`, `title`, `tags`, `difficulty`, `trust`, `stack`, `min_deps`, `tested`, `contributor`, `source_repo`)
   - Set `trust: community` on external PRs (maintainers promote to `verified` after running your verification steps)
   - `## Agent brief`
   - `## Copy-paste implementation`
   - `## Integration steps`
   - `## Pitfalls`
   - `## Verification`
4. **Register the recipe** in [catalog.json](catalog.json) and [llms.txt](llms.txt):
   - `repoPath`: `recipes/<your-slug>.md`
   - `humanPath`: `/r/<your-slug>`
5. **Build & validate locally:**
   ```bash
   npm ci
   npm run build
   node ci/validate.mjs
   ```
6. **Open a Pull Request** against `main` with a short summary of what you tested.

## Adding or Updating a Skill

- Place skills under `skills/<name>.md` and register them in [catalog.json](catalog.json) (`humanPath`: `/s/<name>`) and [llms.txt](llms.txt).

## Guidelines

- Keep recipes self-contained with minimal or zero dependencies (`min_deps: []` preferred).
- Never commit API keys, tokens, or secrets.
- By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
