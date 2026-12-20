---
name: github-cli-multi-account
description: >-
  Never trigger, wait on, or answer a GitHub authentication password prompt.
  Before git push/fetch/pull or gh commands, discover already-configured
  accounts with gh auth status, switch to the account that owns or can push to
  the target repo (gh auth switch --user <login>), run gh auth setup-git, and
  retry non-interactively. Use on 401/403, "could not read Username/Password",
  "Repository not found", or when the remote owner differs from the active
  gh account.
---

# GitHub CLI — switch active account (never enter a password)

**Hard rule: never trigger, wait on, or answer an authentication password prompt.** Do not type a password or token into a prompt, and do not fall back to `gh auth login` when an auth prompt appears. The credentials are already stored on the machine — find the right account and switch to it.

## When to apply

- Any `git push` / `git pull` / `git fetch` or `gh` command that may fail auth:
  - 401/403, `Authentication failed`, `Repository not found`
  - `could not read Username` / `could not read Password` / `/dev/tty` errors
  - Git or GitHub CLI asks for a password, token, or username
  - Remote URL embeds a user, e.g. `https://<user>@github.com/<owner>/<repo>.git`
  - `gh repo view` works for one owner but push to another owner fails (or reverse)
- Proactively before pushing when the remote owner differs from the active `gh` account.

## Agent workflow (do this automatically)

Make every Git/`gh` network command non-interactive so it fails fast instead of prompting:

```bash
export GIT_TERMINAL_PROMPT=0
export GH_PROMPT_DISABLED=1
export GCM_INTERACTIVE=never
```

On Windows PowerShell:

```powershell
$env:GIT_TERMINAL_PROMPT='0'; $env:GH_PROMPT_DISABLED='1'; $env:GCM_INTERACTIVE='never'
```

### 1. Discover every configured account

Do not assume only the active account exists.

```bash
gh auth status --json hosts
# Older gh fallback: gh auth status
```

Each entry under `hosts["github.com"]` has `login`, `active`, and `state`. From the text output, read every `Logged in to github.com account <login>` line; the active one has `Active account: true`.

### 2. Read the target repo

```bash
git remote get-url origin     # or: git remote -v
```

Parse `<owner>/<repo>` from `https://github.com/<owner>/<repo>.git` or `git@github.com:<owner>/<repo>.git`.

### 3. Pick the account that can push

1. If a configured login equals `<owner>`, prefer it.
2. Otherwise — or if the owner login lacks push access — test each configured account **without leaving it active**:

```bash
GH_TOKEN="$(gh auth token --hostname github.com --user "<login>")" \
  gh api "repos/<owner>/<repo>" --jq '.permissions.push'
```

The first account printing `true` is the one to use. Accounts with no access return `false` or a 404.

3. If no stored account has push access, stop. Do **not** retry the push or trigger a credential prompt. Report which accounts are configured and what access is missing. Only run `gh auth login --web` if the user explicitly asks to add an account — never a password prompt.

### 4. Switch and retry once

```bash
gh auth switch --hostname github.com --user <login>
gh auth setup-git --hostname github.com
git push origin main
```

`gh auth setup-git` points Git's credential helper at `gh`, so Git uses the active account. On success, leave that account active and report which account was switched.

If the retry fails, inspect the error before switching again:
- Non-auth error (non-fast-forward, protected branch, hook, network) → stop; don't switch accounts blindly.
- Auth error after every configured account was tried → report it; don't prompt.

## Rules for agents

- Never type or request a GitHub password/PAT in a prompt; never answer an auth prompt with a password.
- Always set `GIT_TERMINAL_PROMPT=0`, `GH_PROMPT_DISABLED=1`, and `GCM_INTERACTIVE=never` before network Git/`gh` commands so missing credentials fail fast.
- Discover accounts with `gh auth status` first — there may be several stored accounts.
- Prefer `gh auth switch --user <login>` over `gh auth login`; only one account is active at a time.
- Do not embed PATs in remote URLs or commit messages; do not change global `git config` credential overrides unless the user asks.
- If a credential popup/dialog appears anyway, cancel it — never enter credentials into it.

## Full recipe

See the companion `gh-cli-switch-account` recipe in the cookbook for pitfalls and verification.

## Key

| Placeholder | Meaning |
| --- | --- |
| `<login>` | A GitHub account username already configured in the GitHub CLI (listed by `gh auth status`). |
| `<owner>` | The GitHub user or organization that owns the target repository. |
| `<repo>` | The target repository name. |
| `<owner>/<repo>` | The repository slug parsed from the remote URL. |
| `<user>` | An account username embedded in a remote URL; use the matching `<login>`. |
| `<branch>` | The target branch being pushed or pulled. |
