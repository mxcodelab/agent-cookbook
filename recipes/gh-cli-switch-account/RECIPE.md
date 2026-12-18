---
slug: gh-cli-switch-account
title: GitHub CLI switch account for git push
tags: [github, gh-cli, git, devops, agent-workflow]
difficulty: easy
trust: verified
stack: [shell]
min_deps: ["GitHub CLI (gh)"]
tested: ["Windows 11", "macOS", "Ubuntu"]
contributor: "play / @MrPpant"
source_repo: "https://github.com/MrPpant/mxcodelab"
---

# GitHub CLI switch account for git push

## Agent brief

- Use when **`git push`** or **`gh`** fails due to the wrong GitHub identity, not missing network access.
- If Git **asks for a password**, stop — **do not enter one.** Switch `gh` user; auth is already on the machine.
- Default fix: **`gh auth switch --user <login>`** → **`gh auth setup-git`** → retry push.
- MX CodeLab lives on **`MrPpant/mxcodelab`**; Agent Cookbook on **`mxcodelab/agent-cookbook`**—active `gh` user must match the remote owner.
- Do not patch remotes with tokens; do not change global git config without user approval.

## Copy-paste implementation

```bash
# 1. See which account is active
gh auth status

# 2. Switch (example: MX CodeLab)
gh auth switch --user MrPpant
gh auth setup-git

# 3. Push
git push origin main
```

For **mxcodelab** repos:

```bash
gh auth switch --user mxcodelab
gh auth setup-git
git push origin main
```

## Integration steps

1. Read `git remote -v` and note the `github.com/<owner>/` segment.
2. Match `<owner>` to the logged-in GitHub user (`MrPpant` vs `mxcodelab`).
3. If multiple accounts are listed under `gh auth status`, switch with `--user`; do not re-login unless no token exists.
4. After a successful push, leave the active account as-is unless the next task targets a different owner.

## Pitfalls

- **Wrong flag:** Use `gh auth switch --user MrPpant` (not only `-u` in docs that omit `--user`).
- **Embedded username in remote:** `https://MrPpant@github.com/...` forces that identity; switching `gh` + `setup-git` is still the right fix—avoid manual password prompts.
- **Repository not found:** Often means the active account lacks access; switching fixes it if the repo exists under another logged-in user.
- **Agent sandboxes:** Non-interactive environments cannot complete `git push` without `gh` credential helper; `setup-git` wires `!gh auth git-credential`.
- **Pushing to main:** Some environments require explicit user approval to push protected branches—retry with approval, do not force-push.

## Verification

1. `gh auth status` shows the intended user with **Active account: true**.
2. `git push origin <branch>` exits 0 without password prompts.
3. `git status` reports branch up to date with `origin/<branch>`.
4. Wrong-account test: switch to the other user and confirm push to the other org’s repo still works.