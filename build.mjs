#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const root = path.dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));

const HUMAN_CSS = `
:root {
  --radius: 18px;
  --bg: #0f1117;
  --card: #1a1d27;
  --text: #e8eaef;
  --muted: #9aa3b5;
  --accent: #c084fc;
  --code: #12151f;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.65;
}
.wrap { max-width: 48rem; margin: 0 auto; padding: 48px 24px 64px; }
header { margin-bottom: 40px; }
h1 { font-size: 1.75rem; margin: 0 0 8px; letter-spacing: -0.02em; }
.lede { color: var(--muted); margin: 0; }
a { color: var(--accent); }
nav a { margin-right: 16px; }
.card {
  background: var(--card);
  border-radius: var(--radius);
  padding: 24px 32px;
  margin: 16px 0;
}
.card h2 { margin: 0 0 8px; font-size: 1.1rem; }
.meta { color: var(--muted); font-size: 0.9rem; }
ul.toc { list-style: none; padding: 0; margin: 0; }
ul.toc li { margin: 12px 0; }
.article h2 { margin-top: 40px; font-size: 1.25rem; }
.article pre {
  background: var(--code);
  border-radius: var(--radius);
  padding: 20px 24px;
  overflow-x: auto;
}
.article code { font-family: ui-monospace, Consolas, monospace; font-size: 0.9em; }
.pill {
  display: inline-block;
  border-radius: 999px;
  padding: 4px 12px;
  background: #2a2f3d;
  color: var(--muted);
  font-size: 0.8rem;
  margin-right: 8px;
}
.btn {
  display: inline-block;
  margin-top: 24px;
  padding: 14px 28px;
  border-radius: 999px;
  background: var(--accent);
  color: #0f1117;
  font-weight: 600;
  text-decoration: none;
}
.btn:hover { filter: brightness(1.08); }
`;

function shell({ title, body, nav = '', homeHref = 'index.html' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — MX Cookbook</title>
  <style>${HUMAN_CSS}</style>
</head>
<body>
  <div class="wrap">
    <header>
      <p class="meta"><a href="${homeHref}">MX Agent Cookbook</a>${nav ? ` · ${nav}` : ''}</p>
      <h1>${title}</h1>
    </header>
    ${body}
  </div>
</body>
</html>`;
}

function agentUrl(repoPath) {
  return `${catalog.agentBaseUrl}/${repoPath}`;
}

function stripFrontmatter(markdown) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}

function writeHumanPage(relativeOut, title, markdown) {
  const htmlBody = `<article class="article card">${marked.parse(stripFrontmatter(markdown))}</article>`;
  const outPath = path.join(root, relativeOut);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const homeHref = relativeOut.startsWith('r/') || relativeOut.startsWith('s/') ? '../index.html' : 'index.html';
  fs.writeFileSync(outPath, shell({ title, body: htmlBody, homeHref }));
}

function buildIndex() {
  const recipeItems = catalog.recipes
    .map(
      (r) =>
        `<li><a href="${r.humanPath.slice(1)}.html"><strong>${r.title}</strong></a>
      <div class="meta">${r.difficulty} · ${r.trust} · ${r.tags.join(', ')}</div></li>`
    )
    .join('');
  const skillItems = (catalog.skills || [])
    .map(
      (s) =>
        `<li><a href="${s.humanPath.slice(1)}.html"><strong>${s.title}</strong></a>
      <div class="meta">${s.trust}</div></li>`
    )
    .join('');

  const body = `
    <p class="lede">Human-readable index. <strong>Agents:</strong> use GitHub raw — see <a href="https://github.com/mxcodelab/agent-cookbook/blob/main/AGENTS.md">AGENTS.md</a>.</p>
    <section class="card">
      <h2>Recipes</h2>
      <ul class="toc">${recipeItems}</ul>
    </section>
    <section class="card">
      <h2>Skills</h2>
      <ul class="toc">${skillItems}</ul>
    </section>
    <p class="meta">Agent catalog: <code>${agentUrl('catalog.json')}</code></p>`;

  fs.writeFileSync(path.join(root, 'index.html'), shell({ title: 'Cookbook', body }));
}

function buildNotFound() {
  const body = `
    <section class="card">
      <p class="lede">That page isn’t in the cookbook. Reloading won’t help — pick a recipe from the index instead.</p>
      <p><a class="btn" href="/cookbook/">Return home</a></p>
    </section>`;
  fs.writeFileSync(path.join(root, '404.html'), shell({ title: 'Not found', body, homeHref: '/cookbook/' }));
}

function buildHumanPages() {
  for (const r of catalog.recipes) {
    const md = fs.readFileSync(path.join(root, r.repoPath), 'utf8');
    const out = `${r.humanPath.replace(/^\//, '')}.html`;
    writeHumanPage(out, r.title, md);
  }
  for (const s of catalog.skills || []) {
    const md = fs.readFileSync(path.join(root, s.repoPath), 'utf8');
    const out = `${s.humanPath.replace(/^\//, '')}.html`;
    writeHumanPage(out, s.title, md);
  }
}

const HEADERS = `/*
  Cache-Control: public, max-age=300, s-maxage=3600

/index.html
  Content-Type: text/html; charset=utf-8

/404.html
  Content-Type: text/html; charset=utf-8

/r/*.html
  Content-Type: text/html; charset=utf-8

/s/*.html
  Content-Type: text/html; charset=utf-8

/catalog.json
  Content-Type: application/json; charset=utf-8

/llms.txt
  Content-Type: text/plain; charset=utf-8
`;

const REDIRECTS = `/r/:slug            /r/:slug.html 200
/s/:name            /s/:name.html 200
`;

fs.writeFileSync(path.join(root, '_headers'), HEADERS);
fs.writeFileSync(path.join(root, '_redirects'), REDIRECTS);

buildIndex();
buildNotFound();
buildHumanPages();

console.log('Human site + edge files built.');