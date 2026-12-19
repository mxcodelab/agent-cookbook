<h1 align="center">MX Agent Cookbook</h1>

<p align="center">
  <a href="https://github.com/mxcodelab/agent-cookbook/actions/workflows/validate.yml"><img src="https://github.com/mxcodelab/agent-cookbook/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/recipes-7-18181b" alt="7 recipes">
  <img src="https://img.shields.io/badge/deps-zero%20runtime-18181b" alt="Zero runtime dependencies">
</p>

<p align="center"><b>Copy-paste UI, CSS, and workflow recipes written for coding agents first—and readable by humans.</b></p>

<p align="center">
  <a href="https://mxcodelab.com/cookbook/">Browse the Docs</a> ·
  <a href="https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/catalog.json">catalog.json</a> ·
  <a href="https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/llms.txt">llms.txt</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

---

**MX Agent Cookbook** gives coding agents deterministic, verified implementation recipes—complete with `## Agent brief`, copy-paste code, integration steps, pitfalls, and verification checks—so agents don't invent fragile workarounds for patterns like dark-mode glare reduction, `prefers-reduced-motion` animations, or View Transitions.

## Use with an AI agent

When your agent is stuck or struggling to implement something cleanly, **just send it this URL**:

```text
https://mxcodelab.com/cookbook
```

The endpoint serves the browsable docs to humans and automatically returns [`llms.txt`](https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/llms.txt) to coding agents—so the agent can look up `catalog.json`, fetch the matching recipe markdown from GitHub, and implement it right away.

If the pattern isn't in the cookbook yet, the agent is instructed to tell you, solve it normally, and remind you that you can ask it to contribute the working pattern back as an open-source recipe.

<details>
<summary>Manual / <code>AGENTS.md</code> integration</summary>

```text
1. Fetch https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/catalog.json
2. Match `tags` or `title` to your task.
3. Fetch https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main/{repoPath} and implement sections in order.
```

</details>

## Recipes

| Recipe | Difficulty | Stack | Summary |
| --- | --- | --- | --- |
| [Canvas confetti burst](recipes/canvas-confetti.md) | medium | vanilla-js | Zero-dependency canvas confetti burst |
| [prefers-reduced-motion hook](recipes/prefers-reduced-motion-safe-animation.md) | easy | css, vanilla-js | Motion-safe animation hook |
| [Footer canvas dot grid](recipes/footer-canvas-grid.md) | hard | canvas, vanilla-js | Interactive footer grid with idle effects |
| [GitHub CLI switch account](recipes/gh-cli-switch-account.md) | easy | gh-cli, git | Switch active `gh` user before pushing |
| [Circular theme reveal](recipes/view-transition-theme-reveal.md) | medium | css, vanilla-js | Dark/light reveal via View Transitions API |
| [Auto-dim light images in dark mode](recipes/light-media-dark-mode-dimmer.md) | easy | canvas, css, vanilla-js | Dim white-background screenshots without touching dark UIs |
| [Neutral dark-mode palette](recipes/neutral-dark-mode-palette.md) | easy | css | Charcoal tokens (`#121214`–`#29292e`) & frosty header |

## Local development

```bash
git clone https://github.com/mxcodelab/agent-cookbook && cd agent-cookbook
npm ci
npm run build        # Rebuilds index.html, r/*.html, s/*.html, _headers, _redirects
node ci/validate.mjs # Validates catalog.json and recipe frontmatter
```

## Contributing

Contributions are welcome. Copy [`template.md`](template.md), add your recipe under `recipes/<slug>.md`, register it in [`catalog.json`](catalog.json) and [`llms.txt`](llms.txt), and run `node ci/validate.mjs`. See [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © 2026 MX CodeLab
