---
name: github-cli-multi-account
description: >-
  Switch GitHub CLI active user before git push or gh when the repo remote
  uses a different account (e.g. MrPpant vs mxcodelab). Use on credential errors,
  "Repository not found", or password prompts for HTTPS remotes.
---

# GitHub CLI — switch active account

Play maintains multiple GitHub accounts on one machine (`mxcodelab`, `MrPpant`, others). **`gh` uses only one active account at a time.** Git respects that via `gh auth setup-git`.

## When to apply

- `git push` → `could not read Password` or `/dev/tty` credential errors
- Remote URL embeds a user, e.g. `https://MrPpant@github.com/MrPpant/mxcodelab.git`
- `gh repo view` works for `mxcodelab/*` but push to `MrPpant/*` fails (or reverse)

## Switch account (canonical)

```bash
gh auth switch --user MrPpant
gh auth setup-git
```

Then push:

```bash
git push origin main
```

Use `mxcodelab` instead of `MrPpant` when the target repo is under the **mxcodelab** org (e.g. `mxcodelab/agent-cookbook`).

## Check state

```bash
gh auth status
git remote -v
```

Active account shows `Active account: true`.

## Repo map (common)

| Repository | Switch to |
| --- | --- |
| `MrPpant/mxcodelab` (MX CodeLab) | `MrPpant` |
| `mxcodelab/agent-cookbook` | `mxcodelab` |

## Rules for agents

- Do **not** embed PATs in remote URLs or commit messages.
- Do **not** run `git config --global` credential overrides unless the user asks.
- Prefer `gh auth switch --user <login>` over `gh auth login` when accounts already exist.
- After switching, run `gh auth setup-git` once per session if push still fails.

## Full recipe (catalog)

For pitfalls and verification, fetch:

`https://mxcodelab.com/cookbook/raw/recipes/gh-cli-switch-account/RECIPE.md`