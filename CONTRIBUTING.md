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
   - `## Key` (required whenever the recipe uses placeholders)
4. **Document every placeholder in `## Key`:**
   - Use lowercase angle-bracket placeholders such as `<owner>`, `<repo>`, `<login>`, or `<file-path>`; never put personal accounts, handles, or project-specific values in shared recipes.
   - Add or update a row in `## Key` explaining what each placeholder represents, and keep it in sync whenever you add, rename, or remove one.
   - If the recipe uses no placeholders, omit `## Key` or remove the template example.
5. **Register the recipe** in [catalog.json](catalog.json) and [llms.txt](llms.txt):
   - `repoPath`: `recipes/<your-slug>.md`
   - `humanPath`: `/r/<your-slug>`
6. **Build & validate locally:**
   ```bash
   npm ci
   npm run build
   node ci/validate.mjs
   ```
   Validation fails on undocumented placeholders, non-table/wordy Key entries, or overlong Agent brief bullets.
7. **Open a Pull Request** against `main` with a short summary of what you tested.

## Adding or Updating a Skill

- Place skills under `skills/<name>.md` and register them in [catalog.json](catalog.json) (`humanPath`: `/s/<name>`) and [llms.txt](llms.txt).
- If the skill uses placeholders, add or update its `## Key` section so every placeholder is explained; validation enforces this for skills too.

## Placeholders and `## Key`

Every shared recipe and skill should read like a reusable map: any placeholder must be defined in a `## Key` table in that same file.

- Use lowercase angle brackets: `<owner>`, `<repo>`, `<owner>/<repo>`, `<login>`, `<user>`, `<branch>`, `<file-path>`.
- Explain each placeholder in the file's `## Key` table: what it stands for and where the reader gets the real value.
- Do not use personal accounts, handles, repository names, or project-specific identifiers as placeholders.
- Whenever you add, rename, or remove a placeholder, update `## Key` in the same change. `node ci/validate.mjs` checks this for every recipe and skill and fails CI when a placeholder is not documented.

## Agent-first conciseness

Recipes and skills are read by agents, so tokens are a budget:

- Code first; short imperative bullets; no filler or repeated explanations.
- `## Agent brief`: max 10 bullets, max 35 words per bullet.
- `## Key`: table only (no prose), max 12 words per definition.
- Human pages render the same source; don't pad it to look fuller.
- `node ci/validate.mjs` enforces these limits.

## Contributor attestation

By opening a pull request, you attest that:

- Every placeholder you added or changed is generic and explained in the affected recipe or skill's `## Key` table.
- You kept `## Key` updated for renamed or removed placeholders.
- You kept Agent briefs and Key definitions within the conciseness limits.
- You ran `npm run build` and `node ci/validate.mjs` locally.

## Guidelines

- Keep recipes self-contained with minimal or zero dependencies (`min_deps: []` preferred).
- Never commit API keys, tokens, or secrets.
- By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
