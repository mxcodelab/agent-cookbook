# MX Agent Cookbook

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Open-source collection of copy-paste UI, CSS, and developer workflow recipes built for both **coding agents** and **humans**.

| Audience | Where |
| --- | --- |
| **Agents** | [AGENTS.md](AGENTS.md) → GitHub `raw` URLs ([catalog.json](catalog.json) on `main`) |
| **Humans** | [mxcodelab.com/cookbook](https://mxcodelab.com/cookbook/) |

## Structure

```
catalog.json   # Machine-readable index of recipes & skills
llms.txt       # Agent discovery entrypoint
template.md    # Starting template for new recipes
recipes/*.md   # Individual recipes
skills/*.md    # Agent workflow skills
build.mjs      # Builds the human-readable docs site
```

## Local Development

```bash
npm ci
npm run build        # Rebuilds index.html, r/*.html, s/*.html, _headers, _redirects
node ci/validate.mjs # Validates catalog.json and recipe frontmatter
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © 2026 MX CodeLab
