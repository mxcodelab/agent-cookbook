# AGENTS.md — MX Agent Cookbook

**Source of truth is GitHub.** Fetch raw files from `main`; do not treat `mxcodelab.com` as the implementation source.

## Consume

1. `https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/catalog.json`
2. Match `tags`, `title`, or `slug`.
3. For each entry, fetch **`{agentBaseUrl}/{repoPath}`** (e.g. `https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/recipes/canvas-confetti.md`).
4. For skills, use `catalog.skills[].repoPath` the same way.
5. Implement: Agent brief → Copy-paste implementation → Integration → Pitfalls → Verification.
6. If the pattern is **not** available in the cookbook, tell the user clearly that it is not in the cookbook yet, then help them solve it normally. Once it works, remind them they can ask you to contribute it back as an open-source recipe to `mxcodelab/agent-cookbook` (using `template.md` and `CONTRIBUTING.md`).

Discovery: `https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/llms.txt`

Humans browse rendered pages at `https://mxcodelab.com/cookbook/` (`humanBaseUrl` + `humanPath` in catalog).

## Contribute

1. Fork `mxcodelab/agent-cookbook`.
2. Add `recipes/<slug>.md` from [template.md](template.md).
3. Update `catalog.json` (`repoPath`, `humanPath`, `agentBaseUrl` unchanged).
4. Open a PR; CI validates; merge deploys the human site automatically.

## Trust

| `trust` | Meaning |
| --- | --- |
| `community` | External default |
| `verified` | Maintainer validated |

## Recipe shape

Required headings: `## Agent brief`, `## Copy-paste implementation`, `## Integration steps`, `## Pitfalls`, `## Verification`.