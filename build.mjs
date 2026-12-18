#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const root = path.dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));

const HUMAN_CSS = `
:root {
  --radius: 14px;
  --bg: #ffffff;
  --surface: #f6f6f7;
  --surface-hover: #ececef;
  --text: #18181b;
  --muted: #52525b;
  --border: rgba(0, 0, 0, 0.08);
  --accent: #2563eb;
  --code: #f4f4f5;
  --header-bg: rgba(255, 255, 255, 0.88);
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --bg: #121214;
  --surface: #18181b;
  --surface-hover: #202024;
  --text: #f4f4f5;
  --muted: #a1a1aa;
  --border: rgba(255, 255, 255, 0.09);
  --accent: #60a5fa;
  --code: #18181b;
  --header-bg: rgba(18, 18, 20, 0.85);
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }

.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 56px;
  border-bottom: 1px solid var(--border);
  background: var(--header-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}
.topbar__inner {
  max-width: 1120px;
  height: 100%;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.topbar__left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.brand {
  font-weight: 600;
  font-size: 0.95rem;
  letter-spacing: -0.01em;
  color: var(--text);
}
.brand:hover { text-decoration: none; opacity: 0.85; }
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
}
.icon-btn:hover { background: var(--surface-hover); }
.menu-btn { display: inline-flex; }
.theme-icon--sun { display: none; }
.theme-icon--moon { display: block; }
:root[data-theme="dark"] .theme-icon--sun { display: block; }
:root[data-theme="dark"] .theme-icon--moon { display: none; }

.layout {
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 24px 80px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 32px;
}
.sidebar {
  display: none;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border);
}
.sidebar.is-open { display: block; }
.nav-group { margin-bottom: 24px; }
.nav-group__title {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
  margin: 0 0 8px 10px;
}
.nav-list { list-style: none; padding: 0; margin: 0; }
.nav-link {
  display: block;
  padding: 7px 10px;
  border-radius: 10px;
  font-size: 0.9rem;
  color: var(--muted);
  line-height: 1.4;
}
.nav-link:hover {
  color: var(--text);
  background: var(--surface);
  text-decoration: none;
}
.nav-link[aria-current="page"] {
  color: var(--text);
  background: var(--surface);
  font-weight: 600;
}

.content {
  min-width: 0;
  max-width: 46rem;
}
.doc-header {
  padding-bottom: 20px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--border);
}
.doc-header h1 {
  font-size: clamp(1.65rem, 3vw, 2.1rem);
  margin: 0 0 8px;
  letter-spacing: -0.025em;
  line-height: 1.2;
}
.lede { color: var(--muted); margin: 0; font-size: 1rem; }
.meta { color: var(--muted); font-size: 0.875rem; }

.article h1 { display: none; }
.article h2 {
  margin: 36px 0 12px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
  font-size: 1.2rem;
  letter-spacing: -0.015em;
}
.article h2:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
.article h3 { margin: 24px 0 8px; font-size: 1rem; }
.article p, .article ul, .article ol { margin: 0 0 16px; }
.article ul, .article ol { padding-left: 20px; }
.article li { margin: 6px 0; }
.article pre {
  background: var(--code);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px 20px;
  overflow-x: auto;
  margin: 16px 0 24px;
}
.article code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.88em;
}
.article :not(pre) > code {
  background: var(--surface);
  padding: 2px 6px;
  border-radius: 6px;
}
.article table {
  width: 100%;
  border-collapse: collapse;
  margin: 16px 0 24px;
  font-size: 0.92rem;
}
.article th, .article td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
}
.article th { color: var(--muted); font-weight: 600; }

.doc-list {
  list-style: none;
  padding: 0;
  margin: 0;
  border-top: 1px solid var(--border);
}
.doc-list li {
  border-bottom: 1px solid var(--border);
}
.doc-list a {
  display: block;
  padding: 16px 4px;
  color: var(--text);
}
.doc-list a:hover { text-decoration: none; }
.doc-list a:hover strong { color: var(--accent); }
.doc-list strong { display: block; font-size: 1rem; margin-bottom: 4px; }
.doc-section { margin-top: 36px; }
.doc-section h2 { font-size: 1.1rem; margin: 0 0 12px; }

.btn {
  display: inline-block;
  margin-top: 20px;
  padding: 10px 20px;
  border-radius: 999px;
  background: var(--accent);
  color: #ffffff;
  font-weight: 600;
  font-size: 0.92rem;
}
.btn:hover { text-decoration: none; filter: brightness(1.06); }

@media (min-width: 768px) {
  .menu-btn { display: none; }
  .layout {
    grid-template-columns: 248px minmax(0, 1fr);
    gap: 48px;
    padding: 40px 24px 96px;
  }
  .sidebar {
    display: block;
    position: sticky;
    top: 84px;
    align-self: start;
    max-height: calc(100dvh - 104px);
    overflow-y: auto;
    padding-bottom: 0;
    border-bottom: 0;
  }
}
`;

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('mx-cookbook-theme');if(!t){t=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const UI_SCRIPT = `(function(){
  var btn=document.getElementById('theme-toggle');
  if(btn){
    btn.addEventListener('click',function(){
      var cur=document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';
      var next=cur==='dark'?'light':'dark';
      document.documentElement.setAttribute('data-theme',next);
      try{localStorage.setItem('mx-cookbook-theme',next);}catch(e){}
    });
  }
  var menu=document.getElementById('menu-toggle');
  var sidebar=document.getElementById('sidebar');
  if(menu&&sidebar){
    menu.addEventListener('click',function(){
      var open=sidebar.classList.toggle('is-open');
      menu.setAttribute('aria-expanded',open?'true':'false');
    });
  }
})();`;

function buildSidebar(prefix, activePath) {
  const recipeLinks = catalog.recipes
    .map((r) => {
      const href = `${prefix}${r.humanPath.slice(1)}.html`;
      const current = activePath === r.humanPath ? ' aria-current="page"' : '';
      return `<li><a class="nav-link" href="${href}"${current}>${r.title}</a></li>`;
    })
    .join('');

  const skillLinks = (catalog.skills || [])
    .map((s) => {
      const href = `${prefix}${s.humanPath.slice(1)}.html`;
      const current = activePath === s.humanPath ? ' aria-current="page"' : '';
      return `<li><a class="nav-link" href="${href}"${current}>${s.title}</a></li>`;
    })
    .join('');

  const homeCurrent = activePath === '/' ? ' aria-current="page"' : '';

  return `<aside class="sidebar" id="sidebar" aria-label="Cookbook navigation">
    <div class="nav-group">
      <p class="nav-group__title">Getting Started</p>
      <ul class="nav-list">
        <li><a class="nav-link" href="${prefix}index.html"${homeCurrent}>Overview</a></li>
      </ul>
    </div>
    <div class="nav-group">
      <p class="nav-group__title">Recipes</p>
      <ul class="nav-list">${recipeLinks}</ul>
    </div>
    <div class="nav-group">
      <p class="nav-group__title">Skills</p>
      <ul class="nav-list">${skillLinks}</ul>
    </div>
    <div class="nav-group">
      <p class="nav-group__title">Resources</p>
      <ul class="nav-list">
        <li><a class="nav-link" href="https://github.com/mxcodelab/agent-cookbook" target="_blank" rel="noopener">GitHub Repo</a></li>
        <li><a class="nav-link" href="${agentUrl('catalog.json')}" target="_blank" rel="noopener">catalog.json</a></li>
        <li><a class="nav-link" href="${agentUrl('llms.txt')}" target="_blank" rel="noopener">llms.txt</a></li>
      </ul>
    </div>
  </aside>`;
}

function shell({ title, subtitle = '', body, prefix = '', activePath = '' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — MX Cookbook</title>
  <script>${THEME_INIT_SCRIPT}</script>
  <style>${HUMAN_CSS}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar__inner">
      <div class="topbar__left">
        <button class="icon-btn menu-btn" id="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="21" y2="17"/></svg>
        </button>
        <a class="brand" href="${prefix}index.html">MX Agent Cookbook</a>
      </div>
      <button class="icon-btn" id="theme-toggle" type="button" aria-label="Toggle dark and light mode">
        <svg class="theme-icon--sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        <svg class="theme-icon--moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </button>
    </div>
  </header>
  <div class="layout">
    ${buildSidebar(prefix, activePath)}
    <main class="content">
      <div class="doc-header">
        <h1>${title}</h1>
        ${subtitle ? `<p class="lede">${subtitle}</p>` : ''}
      </div>
      ${body}
    </main>
  </div>
  <script>${UI_SCRIPT}</script>
</body>
</html>`;
}

function agentUrl(repoPath) {
  return `${catalog.agentBaseUrl}/${repoPath}`;
}

function stripFrontmatter(markdown) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}

function writeHumanPage(relativeOut, title, markdown, activePath, subtitle = '') {
  const htmlBody = `<article class="article">${marked.parse(stripFrontmatter(markdown))}</article>`;
  const outPath = path.join(root, relativeOut);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const prefix = relativeOut.startsWith('r/') || relativeOut.startsWith('s/') ? '../' : '';
  fs.writeFileSync(outPath, shell({ title, subtitle, body: htmlBody, prefix, activePath }));
}

function buildIndex() {
  const recipeItems = catalog.recipes
    .map(
      (r) =>
        `<li><a href="${r.humanPath.slice(1)}.html"><strong>${r.title}</strong><span class="meta">${r.difficulty} · ${r.tags.join(', ')}</span></a></li>`
    )
    .join('');
  const skillItems = (catalog.skills || [])
    .map(
      (s) =>
        `<li><a href="${s.humanPath.slice(1)}.html"><strong>${s.title}</strong><span class="meta">${s.trust}</span></a></li>`
    )
    .join('');

  const body = `
    <p class="meta">For coding agents, fetch raw markdown from <a href="${agentUrl('catalog.json')}"><code>catalog.json</code></a> — see <a href="https://github.com/mxcodelab/agent-cookbook/blob/main/AGENTS.md">AGENTS.md</a>.</p>
    <section class="doc-section">
      <h2>Recipes</h2>
      <ul class="doc-list">${recipeItems}</ul>
    </section>
    <section class="doc-section">
      <h2>Skills</h2>
      <ul class="doc-list">${skillItems}</ul>
    </section>`;

  fs.writeFileSync(
    path.join(root, 'index.html'),
    shell({
      title: 'Documentation',
      subtitle: 'Copy-paste UI, CSS, and workflow patterns built for both humans and coding agents.',
      body,
      prefix: '',
      activePath: '/'
    })
  );
}

function buildNotFound() {
  const body = `
    <p class="lede">That page isn’t in the cookbook. Pick a recipe or skill from the sidebar.</p>
    <p><a class="btn" href="/cookbook/">Return to Cookbook</a></p>`;
  fs.writeFileSync(path.join(root, '404.html'), shell({ title: 'Not found', body, prefix: '/cookbook/' }));
}

function buildHumanPages() {
  for (const r of catalog.recipes) {
    const md = fs.readFileSync(path.join(root, r.repoPath), 'utf8');
    const out = `${r.humanPath.replace(/^\//, '')}.html`;
    writeHumanPage(out, r.title, md, r.humanPath, `${r.difficulty} · ${r.tags.join(', ')}`);
  }
  for (const s of catalog.skills || []) {
    const md = fs.readFileSync(path.join(root, s.repoPath), 'utf8');
    const out = `${s.humanPath.replace(/^\//, '')}.html`;
    writeHumanPage(out, s.title, md, s.humanPath, s.tags ? s.tags.join(', ') : s.trust);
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
