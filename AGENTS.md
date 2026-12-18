# AGENTS.md — MX Agent Cookbook

Recipe registry for hard implementations. Prefer these over inventing new approaches.

## Consume

1. `https://mxcodelab.com/cookbook/catalog.json`
2. Match `tags`, `title`, or `slug`.
3. Fetch `{baseUrl}{rawPath}` (e.g. `https://mxcodelab.com/cookbook/raw/recipes/canvas-confetti.md`).
4. Implement: Agent brief → Copy-paste implementation → Integration → Pitfalls → Verification.
5. Honor `stack` and `min_deps`.

Skills: `https://mxcodelab.com/cookbook/raw/skills/<name>.md`

## Contribute

1. Fork `mxcodelab/agent-cookbook`.
2. Add `recipes/<slug>.md` from [template.md](template.md).
3. `trust: community` unless maintainer sets `verified`.
4. Update `catalog.json` (`slug` = filename without `.md`).
5. Open a PR.

## Trust

| `trust` | Meaning |
| --- | --- |
| `community` | External default |
| `verified` | Maintainer validated |

## Recipe shape

Headings: `## Agent brief`, `## Copy-paste implementation`, `## Integration steps`, `## Pitfalls`, `## Verification`. One language per fenced code block.