---
slug: gh-cli-switch-account
title: GitHub CLI switch account for git push
tags: [github, gh-cli, git, devops, agent-workflow, authentication]
difficulty: easy
trust: verified
stack: [shell]
min_deps: ["GitHub CLI (gh)"]
tested: ["Windows 11", "macOS", "Ubuntu"]
contributor: "Agent Cookbook contributors"
---

# GitHub CLI switch account for git push

## Agent brief

- **Never trigger, wait on, or answer a Git/GitHub authentication password prompt.** If auth fails, discover the already-configured accounts and switch to the one that can push.
- Run network commands non-interactively (`GIT_TERMINAL_PROMPT=0`, `GH_PROMPT_DISABLED=1`, `GCM_INTERACTIVE=never`) so a wrong account fails fast instead of prompting.
- Use when **`git push` / `git fetch` / `gh`** fails with 401/403, `Authentication failed`, `Repository not found`, `could not read Username/Password`, or when the remote owner differs from the active `gh` account.
- Default fix: **`gh auth switch --user <login>`** → **`gh auth setup-git`** → retry push once.
- The active `gh` user must match the remote owner, or otherwise have push access to the repo.
- Do not patch remotes with tokens; do not change global git config without user approval.

## Copy-paste implementation

```bash
# Never let Git/GitHub CLI prompt for credentials.
export GIT_TERMINAL_PROMPT=0
export GH_PROMPT_DISABLED=1
export GCM_INTERACTIVE=never

# 1. List every configured account (never assume only the active one exists).
gh auth status --json hosts
# Older gh fallback: gh auth status

# 2. Derive owner/repo from the origin remote.
url=$(git remote get-url origin)
owner_repo=$(printf '%s\n' "$url" | sed -E 's#^https?://([^/@]+@)?github\.com/##; s#^git@github\.com:##; s#\.git$##')
owner="${owner_repo%%/*}"

# 3. Collect every configured login, then try the one matching the owner first.
logins=$(gh auth status 2>&1 | sed -n 's/.*Logged in to [^ ]* account \([^ ]*\).*/\1/p' | sort -u)
chosen=""
for login in "$owner" $(printf '%s\n' "$logins" | grep -vx "$owner" || true); do
  if printf '%s\n' "$logins" | grep -qx "$login" && \
     GH_TOKEN="$(gh auth token --hostname github.com --user "$login")" \
       gh api "repos/$owner_repo" --jq '.permissions.push' 2>/dev/null | grep -q '^true$'; then
    chosen="$login"
    break
  fi
done
test -n "$chosen" || { echo "No configured account can push to $owner_repo"; exit 1; }

# 4. Switch, wire Git's credential helper, and retry once (no prompts possible).
gh auth switch --hostname github.com --user "$chosen"
gh auth setup-git --hostname github.com
git push origin main
```

Manual single-account switch:

```bash
gh auth switch --hostname github.com --user <login>
gh auth setup-git --hostname github.com
git push origin main
```

Windows PowerShell sets the same variables with `$env:NAME='value'`; for the per-account token test use `$env:GH_TOKEN = (gh auth token --hostname github.com --user $login)`.

## Integration steps

1. Set `GIT_TERMINAL_PROMPT=0`, `GH_PROMPT_DISABLED=1`, and `GCM_INTERACTIVE=never` before network Git/`gh` commands.
2. Read `git remote -v` and note the `github.com/<owner>/<repo>` slug.
3. Run `gh auth status --json hosts` (or `gh auth status`) and collect every configured login.
4. Pick the login matching `<owner>`; if none matches or it lacks access, test each login with `GH_TOKEN="$(gh auth token --user "$login")" gh api repos/<owner>/<repo> --jq '.permissions.push'` and choose the first `true`.
5. Switch with `gh auth switch --hostname github.com --user <login>`, run `gh auth setup-git --hostname github.com`, and retry the command once.
6. If no stored account can push, stop and report the configured accounts and missing access. Do not retry or run `gh auth login` unless the user asks to add an account; when asked, use the browser/device flow (`--web`), never a password prompt.
7. Leave the successful account active and report which one was used.

## Pitfalls

- **Answering a prompt:** Typing a password or PAT into a Git/`gh` prompt is never the fix here — cancel/avoid it and switch accounts instead.
- **Interactive hangs:** Without `GIT_TERMINAL_PROMPT=0`, `GH_PROMPT_DISABLED=1`, and `GCM_INTERACTIVE=never`, Git/GCM can open a credential dialog or hang waiting for input.
- **Only checking the active account:** `gh auth status` lists all accounts; test them before concluding access is missing.
- **Wrong flag/order:** Use `gh auth switch --user <login>` (or `-u`); run `gh auth setup-git` so Git's credential helper follows `gh`.
- **Embedded username in remote:** `https://<user>@github.com/<owner>/<repo>.git` forces that identity; switching `gh` + `setup-git` is still the right fix.
- **Repository not found:** Often means the active account lacks access; switching can fix it if the repo exists under another configured account.
- **Agent sandboxes:** Non-interactive environments cannot complete a push without the `gh` credential helper; `setup-git` wires `!gh auth git-credential`.
- **Pushing to main:** Some environments require explicit user approval to push protected branches — retry with approval, do not force-push.

## Verification

1. `gh auth status` shows the intended user with **Active account: true**.
2. The push/gh command exits 0 without any password or credential prompt.
3. `git status` reports the branch up to date with `origin/<branch>`.
4. Wrong-account test: with a different account active, the discovery step finds and switches to the account with push access without prompting.

## Key

| Token | Meaning |
| --- | --- |
| `<login>` | A GitHub account username already configured in the GitHub CLI (listed by `gh auth status`). |
| `<owner>` | The GitHub user or organization that owns the target repository. |
| `<repo>` | The target repository name. |
| `<owner>/<repo>` | The repository slug parsed from `git remote get-url origin`. |
| `<user>` | An account username embedded in a remote URL; use the matching `<login>`. |
| `<branch>` | The target branch being pushed or pulled. |
| `$url` | The origin remote URL read by `git remote get-url origin`. |
| `$owner_repo` | The parsed `<owner>/<repo>` repository slug. |
| `$owner` | The `<owner>` segment parsed from `$owner_repo`. |
| `$logins` | Newline-separated list of every login reported by `gh auth status`. |
| `$login` | Loop variable holding one configured account login. |
| `$chosen` | The configured account selected because it has push access. |
