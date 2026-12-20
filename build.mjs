#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import hljs from 'highlight.js';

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
  --code: #f8f8fa;
  --code-border: rgba(0, 0, 0, 0.08);
  --code-header-bg: #f1f1f4;
  --code-text: #383a42;
  --tok-keyword: #0000ff;
  --tok-control: #af00db;
  --tok-string: #a31515;
  --tok-number: #098658;
  --tok-comment: #008000;
  --tok-function: #795e26;
  --tok-variable: #001080;
  --tok-constant: #0070c1;
  --tok-type: #267f99;
  --tok-tag: #800000;
  --tok-attr: #e50000;
  --tok-prop: #0451a5;
  --tok-selector: #800000;
  --tok-built-in: #267f99;
  --tok-operator: #000000;
  --tok-meta: #795e26;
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
  --code: #1e1e1e;
  --code-border: rgba(255, 255, 255, 0.1);
  --code-header-bg: #252526;
  --code-text: #d4d4d4;
  --tok-keyword: #569cd6;
  --tok-control: #c586c0;
  --tok-string: #ce9178;
  --tok-number: #b5cea8;
  --tok-comment: #6a9955;
  --tok-function: #dcdcaa;
  --tok-variable: #9cdcfe;
  --tok-constant: #4fc1ff;
  --tok-type: #4ec9b0;
  --tok-tag: #569cd6;
  --tok-attr: #9cdcfe;
  --tok-prop: #9cdcfe;
  --tok-selector: #d7ba7d;
  --tok-built-in: #4ec9b0;
  --tok-operator: #d4d4d4;
  --tok-meta: #c586c0;
  --header-bg: rgba(18, 18, 20, 0.85);
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  font-size: 0.965rem;
  letter-spacing: -0.006em;
  background: var(--bg);
  color: var(--text);
  line-height: 1.68;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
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
.topbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.topbar__links {
  display: none;
  align-items: center;
  gap: 4px;
  margin-right: 4px;
}
.topbar__link {
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--muted);
  transition: color 0.15s ease, background 0.15s ease;
}
.topbar__link:hover {
  color: var(--text);
  background: var(--surface);
  text-decoration: none;
}
.brand {
  font-weight: 650;
  font-size: 0.94rem;
  letter-spacing: -0.02em;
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
.menu-btn {
  display: inline-flex;
  border: 0;
  background: transparent;
  border-radius: 8px;
  margin-left: -8px;
}
.menu-btn:hover { background: var(--surface); }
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
  font-size: clamp(1.75rem, 3vw, 2.25rem);
  font-weight: 700;
  margin: 0 0 10px;
  letter-spacing: -0.03em;
  line-height: 1.18;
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
.code-block {
  background: var(--code);
  border: 1px solid var(--code-border);
  border-radius: var(--radius);
  overflow: hidden;
  margin: 16px 0 24px;
}
.code-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background: var(--code-header-bg);
  border-bottom: 1px solid var(--code-border);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.75rem;
  color: var(--muted);
}
.code-block__lang {
  text-transform: lowercase;
  letter-spacing: 0.02em;
  user-select: none;
}
.code-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 0.72rem;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}
.code-copy-btn:hover {
  color: var(--text);
  background: var(--surface-hover);
}
.code-copy-btn.is-copied {
  color: #16a34a;
  border-color: rgba(22, 163, 74, 0.4);
}
:root[data-theme="dark"] .code-copy-btn.is-copied {
  color: #4ade80;
  border-color: rgba(74, 222, 128, 0.4);
}
.article .code-block pre {
  background: transparent;
  border: 0;
  border-radius: 0;
  padding: 16px 20px;
  margin: 0;
  color: var(--code-text);
  line-height: 1.6;
  overflow-x: auto;
}
.article pre {
  background: var(--code);
  border: 1px solid var(--code-border);
  border-radius: var(--radius);
  padding: 16px 20px;
  overflow-x: auto;
  margin: 16px 0 24px;
  color: var(--code-text);
  line-height: 1.6;
}
.article code {
  font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.85em;
}
.article :not(pre) > code {
  background: var(--surface);
  padding: 2px 6px;
  border-radius: 6px;
}

/* VS Code Light+ / Dark+ syntax tokens */
.hljs { color: var(--code-text); }
.hljs-keyword,
.hljs-doctag,
.hljs-formula { color: var(--tok-keyword); }
.hljs-kw-control { color: var(--tok-control); }
.hljs-string,
.hljs-regexp,
.hljs-addition,
.hljs-meta .hljs-string { color: var(--tok-string); }
.hljs-number,
.hljs-literal { color: var(--tok-number); }
.hljs-comment,
.hljs-quote { color: var(--tok-comment); font-style: italic; }
.hljs-title,
.hljs-title.function_,
.hljs-section { color: var(--tok-function); }
.hljs-title.class_,
.hljs-title.class_.inherited__,
.hljs-type { color: var(--tok-type); }
.hljs-variable,
.hljs-template-variable,
.hljs-params,
.hljs-attr { color: var(--tok-variable); }
.hljs-variable.constant_,
.hljs-symbol,
.hljs-bullet { color: var(--tok-constant); }
.hljs-property,
.hljs-attribute { color: var(--tok-prop); }
.hljs-name { color: var(--tok-tag); }
.hljs-tag { color: var(--tok-punct, var(--code-text)); }
.hljs-selector-tag,
.hljs-selector-class,
.hljs-selector-id,
.hljs-selector-pseudo,
.hljs-selector-attr { color: var(--tok-selector); }
.hljs-built_in { color: var(--tok-built-in); }
.hljs-operator,
.hljs-punctuation { color: var(--tok-operator); }
.hljs-meta,
.hljs-meta .hljs-keyword { color: var(--tok-meta); }
.hljs-deletion { color: #f14c4c; }
.hljs-emphasis { font-style: italic; }
.hljs-strong { font-weight: 600; }

/* Inline color swatch next to hex color literals (VS Code style) */
.color-swatch {
  display: inline-block;
  width: 0.72em;
  height: 0.72em;
  margin-right: 0.3em;
  border-radius: 2px;
  border: 1px solid rgba(128, 128, 128, 0.55);
  vertical-align: -0.06em;
  box-sizing: border-box;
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

.agent-callout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 14px 16px;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
  margin-bottom: 28px;
  font-size: 0.88rem;
  color: var(--muted);
}
.agent-callout__text strong { color: var(--text); font-weight: 600; }
.agent-callout code {
  font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.85em;
  color: var(--text);
}
.agent-callout__copy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.agent-callout__copy:hover { background: var(--surface-hover); }
.agent-callout__copy.is-copied {
  color: #16a34a;
  border-color: rgba(22, 163, 74, 0.45);
}
:root[data-theme="dark"] .agent-callout__copy.is-copied {
  color: #4ade80;
  border-color: rgba(74, 222, 128, 0.45);
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.search-input {
  flex: 1 1 220px;
  min-width: 0;
  height: 38px;
  padding: 0 12px 0 36px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.3-4.3'/%3E%3C/svg%3E") no-repeat 12px center;
  color: var(--text);
  font: inherit;
  font-size: 0.88rem;
  outline: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.search-input:focus {
  border-color: var(--accent);
  background-color: var(--bg);
}
.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.filter-pill {
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: capitalize;
  cursor: pointer;
  transition: all 0.15s ease;
}
.filter-pill:hover {
  color: var(--text);
  background: var(--surface);
}
.filter-pill.is-active {
  color: var(--bg);
  background: var(--text);
  border-color: var(--text);
}

.card-grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}
.card-item[hidden] { display: none; }
.card-link {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  padding: 16px 18px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  transition: border-color 0.16s ease, background 0.16s ease, transform 0.16s ease;
}
.card-link:hover {
  text-decoration: none;
  background: var(--surface-hover);
  border-color: rgba(96, 165, 250, 0.4);
  transform: translateY(-1px);
}
.card-title {
  font-size: 0.96rem;
  font-weight: 600;
  line-height: 1.38;
  letter-spacing: -0.012em;
  color: var(--text);
}
.card-link:hover .card-title { color: var(--accent); }
.card-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.4;
  text-transform: capitalize;
  letter-spacing: 0.01em;
}
.badge--easy {
  background: rgba(22, 163, 74, 0.12);
  color: #15803d;
}
:root[data-theme="dark"] .badge--easy {
  background: rgba(74, 222, 128, 0.14);
  color: #4ade80;
}
.badge--medium {
  background: rgba(217, 119, 6, 0.12);
  color: #b45309;
}
:root[data-theme="dark"] .badge--medium {
  background: rgba(251, 191, 36, 0.14);
  color: #fbbf24;
}
.badge--hard {
  background: rgba(225, 29, 72, 0.12);
  color: #be123c;
}
:root[data-theme="dark"] .badge--hard {
  background: rgba(251, 113, 133, 0.14);
  color: #fb7185;
}
.badge--verified {
  background: rgba(37, 99, 235, 0.1);
  color: var(--accent);
}
:root[data-theme="dark"] .badge--verified {
  background: rgba(96, 165, 250, 0.14);
  color: #60a5fa;
}
.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: auto;
}
.tag-chip {
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--muted);
  font-size: 0.72rem;
  font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, monospace;
}
.empty-state {
  display: none;
  padding: 28px 16px;
  text-align: center;
  color: var(--muted);
  font-size: 0.9rem;
  border: 1px dashed var(--border);
  border-radius: var(--radius);
}
.empty-state.is-visible { display: block; }

.doc-section { margin-top: 34px; }
.doc-section__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.doc-section h2 {
  font-size: 1.08rem;
  font-weight: 650;
  letter-spacing: -0.018em;
  margin: 0;
}
.doc-count {
  font-size: 0.8rem;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.site-footer {
  margin-top: 56px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  font-size: 0.82rem;
  color: var(--muted);
}
.site-footer__links {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.site-footer a { color: var(--muted); }
.site-footer a:hover { color: var(--text); text-decoration: none; }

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

@media (min-width: 640px) {
  .topbar__links { display: flex; }
  .card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 768px) {
  .menu-btn { display: none; }
  .layout {
    grid-template-columns: 248px minmax(0, 1fr);
    gap: 48px;
    padding: 36px 24px 80px;
  }
  .sidebar {
    display: block;
    position: sticky;
    top: 72px;
    align-self: start;
    max-height: calc(100dvh - 88px);
    overflow-y: auto;
    padding: 4px 8px 24px 0;
    border-bottom: 0;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
  }
  .sidebar::-webkit-scrollbar { width: 6px; }
  .sidebar::-webkit-scrollbar-track { background: transparent; }
  .sidebar::-webkit-scrollbar-thumb {
    background: var(--border);
    border-radius: 999px;
  }
  .sidebar::-webkit-scrollbar-thumb:hover { background: var(--muted); }
}
`;

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('mx-cookbook-theme');if(!t){t=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}  var searchInput=document.getElementById('recipe-search');
  var pills=document.querySelectorAll('.filter-pill');
  var cards=document.querySelectorAll('#recipe-grid .card-item');
  var emptyState=document.getElementById('recipe-empty');
  var countEl=document.getElementById('recipe-count');
  var activeDiff='all';
  function applyFilters(){
    if(!cards.length)return;
    var q=(searchInput&&searchInput.value||'').trim().toLowerCase();
    var shown=0;
    cards.forEach(function(card){
      var diff=card.getAttribute('data-difficulty')||'';
      var hay=card.getAttribute('data-search')||'';
      var matchDiff=activeDiff==='all'||diff===activeDiff;
      var matchQ=!q||hay.indexOf(q)!==-1;
      var ok=matchDiff&&matchQ;
      card.hidden=!ok;
      if(ok)shown++;
    });
    if(emptyState)emptyState.classList.toggle('is-visible',shown===0);
    if(countEl)countEl.textContent=shown===cards.length?cards.length+' recipes':shown+' of '+cards.length;
  }
  if(searchInput)searchInput.addEventListener('input',applyFilters);
  pills.forEach(function(pill){
    pill.addEventListener('click',function(){
      activeDiff=pill.getAttribute('data-difficulty')||'all';
      pills.forEach(function(p){p.classList.toggle('is-active',p===pill);});
      applyFilters();
    });
  });
})();`;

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
  document.addEventListener('click',function(e){
    var copyTextBtn=e.target.closest&&e.target.closest('[data-copy-text]');
    if(copyTextBtn){
      var val=copyTextBtn.getAttribute('data-copy-text')||'';
      var markCopied=function(){
        var prev=copyTextBtn.getAttribute('data-label')||copyTextBtn.textContent;
        copyTextBtn.textContent='Copied';
        copyTextBtn.classList.add('is-copied');
        setTimeout(function(){copyTextBtn.textContent=prev;copyTextBtn.classList.remove('is-copied');},1600);
      };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(val).then(markCopied).catch(function(){});
      }
      return;
    }
    var copyBtn=e.target.closest&&e.target.closest('.code-copy-btn');
    if(!copyBtn)return;
    var block=copyBtn.closest('.code-block');
    var code=block&&block.querySelector('pre code');
    if(!code)return;
    var text=code.textContent||'';
    var done=function(){
      var prev=copyBtn.getAttribute('data-label')||'Copy';
      copyBtn.textContent='Copied';
      copyBtn.classList.add('is-copied');
      setTimeout(function(){
        copyBtn.textContent=prev;
        copyBtn.classList.remove('is-copied');
      },1600);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done).catch(function(){});
    }else{
      var ta=document.createElement('textarea');
      ta.value=text;
      document.body.appendChild(ta);
      ta.select();
      try{document.execCommand('copy');done();}catch(err){}
      document.body.removeChild(ta);
    }
  });
  var searchInput=document.getElementById('recipe-search');
  var pills=document.querySelectorAll('.filter-pill');
  var cards=document.querySelectorAll('#recipe-grid .card-item');
  var emptyState=document.getElementById('recipe-empty');
  var countEl=document.getElementById('recipe-count');
  var activeDiff='all';
  function applyFilters(){
    if(!cards.length)return;
    var q=(searchInput&&searchInput.value||'').trim().toLowerCase();
    var shown=0;
    cards.forEach(function(card){
      var diff=card.getAttribute('data-difficulty')||'';
      var hay=card.getAttribute('data-search')||'';
      var matchDiff=activeDiff==='all'||diff===activeDiff;
      var matchQ=!q||hay.indexOf(q)!==-1;
      var ok=matchDiff&&matchQ;
      card.hidden=!ok;
      if(ok)shown++;
    });
    if(emptyState)emptyState.classList.toggle('is-visible',shown===0);
    if(countEl)countEl.textContent=shown===cards.length?cards.length+' recipes':shown+' of '+cards.length;
  }
  if(searchInput)searchInput.addEventListener('input',applyFilters);
  pills.forEach(function(pill){
    pill.addEventListener('click',function(){
      activeDiff=pill.getAttribute('data-difficulty')||'all';
      pills.forEach(function(p){p.classList.toggle('is-active',p===pill);});
      applyFilters();
    });
  });
})();`;

function buildSidebar(prefix, activePath) {
  const recipeLinks = catalog.recipes
    .map((r) => {
      const href = `${prefix}${r.humanPath.slice(1)}`;
      const current = activePath === r.humanPath ? ' aria-current="page"' : '';
      return `<li><a class="nav-link" href="${href}"${current}>${r.title}</a></li>`;
    })
    .join('');

  const skillLinks = (catalog.skills || [])
    .map((s) => {
      const href = `${prefix}${s.humanPath.slice(1)}`;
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
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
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
      <div class="topbar__right">
        <nav class="topbar__links" aria-label="Quick links">
          <a class="topbar__link" href="https://github.com/mxcodelab/agent-cookbook" target="_blank" rel="noopener">GitHub</a>
          <a class="topbar__link" href="${agentUrl('catalog.json')}" target="_blank" rel="noopener">catalog.json</a>
          <a class="topbar__link" href="${agentUrl('llms.txt')}" target="_blank" rel="noopener">llms.txt</a>
        </nav>
        <button class="icon-btn" id="theme-toggle" type="button" aria-label="Toggle dark and light mode">
          <svg class="theme-icon--sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
          <svg class="theme-icon--moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>
      </div>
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
      <footer class="site-footer">
        <span>MX Agent Cookbook · Updated ${catalog.updated || ''}</span>
        <div class="site-footer__links">
          <a href="https://github.com/mxcodelab/agent-cookbook" target="_blank" rel="noopener">GitHub</a>
          <a href="${agentUrl('catalog.json')}" target="_blank" rel="noopener">catalog.json</a>
          <a href="${agentUrl('llms.txt')}" target="_blank" rel="noopener">llms.txt</a>
        </div>
      </footer>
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

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CONTROL_KEYWORDS = new Set([
  'import', 'export', 'from', 'as', 'default', 'return', 'if', 'else',
  'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'try',
  'catch', 'finally', 'throw', 'await', 'async', 'yield',
]);

function enhanceHighlight(html, language) {
  let out = html;
  if (language === 'javascript' || language === 'js' || language === 'typescript' || language === 'ts' || language === 'jsx' || language === 'tsx') {
    out = out.replace(/<span class="hljs-keyword">([a-zA-Z]+)<\/span>/g, (m, kw) =>
      CONTROL_KEYWORDS.has(kw) ? `<span class="hljs-keyword hljs-kw-control">${kw}</span>` : m
    );
  }
  if (language === 'javascript' || language === 'js' || language === 'typescript' || language === 'ts' || language === 'css' || language === 'scss' || language === 'html') {
    out = out.replace(/(?<!&)(#[0-9a-fA-F]{3,8})\b/g, (hex) => {
      if (![4, 5, 7, 9].includes(hex.length)) return hex;
      return `<span class="color-swatch" style="background:${hex}" aria-hidden="true"></span>${hex}`;
    });
  }
  return out;
}

const renderer = new marked.Renderer();
renderer.code = ({ text, lang }) => {
  const language = (lang || '').trim().toLowerCase().split(/\s+/)[0];
  let highlighted;
  let langClass = '';
  if (language && hljs.getLanguage(language)) {
    highlighted = enhanceHighlight(
      hljs.highlight(text, { language, ignoreIllegals: true }).value,
      language
    );
    langClass = ` class="hljs language-${escapeHtml(language)}"`;
  } else {
    highlighted = escapeHtml(text);
    langClass = language ? ` class="language-${escapeHtml(language)}"` : '';
  }
  const label = language || 'code';
  return `<div class="code-block"><div class="code-block__header"><span class="code-block__lang">${escapeHtml(label)}</span><button class="code-copy-btn" type="button" data-label="Copy">Copy</button></div><pre><code${langClass}>${highlighted}</code></pre></div>`;
};

marked.use({ renderer });

function writeHumanPage(relativeOut, title, markdown, activePath, subtitle = '') {
  const htmlBody = `<article class="article">${marked.parse(stripFrontmatter(markdown))}</article>`;
  const outPath = path.join(root, relativeOut);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const prefix = relativeOut.startsWith('r/') || relativeOut.startsWith('s/') ? '../' : '';
  fs.writeFileSync(outPath, shell({ title, subtitle, body: htmlBody, prefix, activePath }));
}

function buildIndex() {
  const verifiedIcon = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

  const recipeItems = catalog.recipes
    .map((r) => {
      const searchText = escapeHtml(`${r.title} ${r.difficulty} ${r.tags.join(' ')}`.toLowerCase());
      const tagChips = r.tags.slice(0, 4).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('');
      const extraCount = r.tags.length > 4 ? `<span class="tag-chip">+${r.tags.length - 4}</span>` : '';
      const verified = r.trust === 'verified' ? `<span class="badge badge--verified">${verifiedIcon}verified</span>` : '';
      return `<li class="card-item" data-difficulty="${escapeHtml(r.difficulty)}" data-search="${searchText}">
        <a class="card-link" href="${r.humanPath.slice(1)}">
          <div class="card-badges">
            <span class="badge badge--${escapeHtml(r.difficulty)}">${escapeHtml(r.difficulty)}</span>
            ${verified}
          </div>
          <strong class="card-title">${escapeHtml(r.title)}</strong>
          <div class="card-tags">${tagChips}${extraCount}</div>
        </a>
      </li>`;
    })
    .join('');

  const skills = catalog.skills || [];
  const skillItems = skills
    .map((s) => {
      const tagChips = (s.tags || []).slice(0, 4).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('');
      const verified = s.trust === 'verified' ? `<span class="badge badge--verified">${verifiedIcon}verified</span>` : '';
      return `<li class="card-item">
        <a class="card-link" href="${s.humanPath.slice(1)}">
          <div class="card-badges">${verified}</div>
          <strong class="card-title">${escapeHtml(s.title)}</strong>
          ${tagChips ? `<div class="card-tags">${tagChips}</div>` : ''}
        </a>
      </li>`;
    })
    .join('');

  const catalogUrl = agentUrl('catalog.json');
  const body = `
    <div class="agent-callout">
      <div class="agent-callout__text">
        <strong>For coding agents:</strong> fetch raw markdown via
        <a href="${catalogUrl}" target="_blank" rel="noopener"><code>catalog.json</code></a>
        — see <a href="https://github.com/mxcodelab/agent-cookbook/blob/main/AGENTS.md" target="_blank" rel="noopener">AGENTS.md</a>.
      </div>
      <button class="agent-callout__copy" type="button" data-copy-text="${catalogUrl}" data-label="Copy catalog URL">Copy catalog URL</button>
    </div>
    <section class="doc-section">
      <div class="doc-section__head">
        <h2>Recipes</h2>
        <span class="doc-count" id="recipe-count">${catalog.recipes.length} recipes</span>
      </div>
      <div class="filter-bar">
        <input class="search-input" id="recipe-search" type="search" placeholder="Search recipes or tags..." aria-label="Search recipes" />
        <div class="filter-pills" role="group" aria-label="Filter by difficulty">
          <button class="filter-pill is-active" type="button" data-difficulty="all">All</button>
          <button class="filter-pill" type="button" data-difficulty="easy">Easy</button>
          <button class="filter-pill" type="button" data-difficulty="medium">Medium</button>
          <button class="filter-pill" type="button" data-difficulty="hard">Hard</button>
        </div>
      </div>
      <ul class="card-grid" id="recipe-grid">${recipeItems}</ul>
      <div class="empty-state" id="recipe-empty">No recipes match your search.</div>
    </section>
    <section class="doc-section">
      <div class="doc-section__head">
        <h2>Skills</h2>
        <span class="doc-count">${skills.length} ${skills.length === 1 ? 'skill' : 'skills'}</span>
      </div>
      <ul class="card-grid">${skillItems}</ul>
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

/llms-full.txt
  Content-Type: text/plain; charset=utf-8

/recipes/*.md
  Content-Type: text/markdown; charset=utf-8

/skills/*.md
  Content-Type: text/markdown; charset=utf-8
`;

const REDIRECTS = ``;

fs.writeFileSync(path.join(root, '_headers'), HEADERS);
fs.writeFileSync(path.join(root, '_redirects'), REDIRECTS);

const publishedEntries = (entries) =>
  entries.map((entry) => `- ${agentUrl(entry.repoPath)}`).join('\n');

const NOT_FOUND_GUIDANCE =
  'If not found:\n' +
  'Tell the user the pattern is not available in MX Agent Cookbook yet, then continue helping them solve it normally. Once it works, let them know they can ask you to contribute the pattern back as an open-source recipe to https://github.com/mxcodelab/agent-cookbook (follow template.md and CONTRIBUTING.md).';

fs.writeFileSync(path.join(root, 'llms.txt'), `# MX Agent Cookbook (agents)

Source: published Markdown from GitHub main, served by MX CodeLab.

Catalog: ${agentUrl('catalog.json')}
Full cookbook (all recipes + skills, one file): ${agentUrl('llms-full.txt')}

Use agentBaseUrl + repoPath from each catalog entry.

Recipes:
${publishedEntries(catalog.recipes)}

Skills:
${publishedEntries(catalog.skills || [])}

${NOT_FOUND_GUIDANCE}

Humans: ${catalog.humanBaseUrl}/
Contribute: https://github.com/mxcodelab/agent-cookbook
`);

function buildLlmsFull() {
  const entries = [
    ...catalog.recipes.map((entry) => ({ kind: 'Recipe', entry })),
    ...(catalog.skills || []).map((entry) => ({ kind: 'Skill', entry })),
  ];
  const sections = entries.map(({ kind, entry }) => {
    const markdown = fs.readFileSync(path.join(root, entry.repoPath), 'utf8').trim();
    return `<!-- ${kind}: ${entry.title} | ${agentUrl(entry.repoPath)} -->\n\n${markdown}`;
  });
  const header = `# MX Agent Cookbook — Full Text (agents)

Source: published Markdown from GitHub main, served by MX CodeLab.
Updated: ${catalog.updated || ''}

Catalog: ${agentUrl('catalog.json')}
Index: ${agentUrl('llms.txt')}

Every recipe and skill is included below in full, separated by \`---\`.
Prefer fetching a single ${agentUrl('<repoPath>')} when you know the slug;
use this file when you can only make one request.

${NOT_FOUND_GUIDANCE}
`;
  fs.writeFileSync(path.join(root, 'llms-full.txt'), `${header}\n${sections.join('\n\n---\n\n')}\n`);
}

buildIndex();
buildNotFound();
buildHumanPages();
buildLlmsFull();

console.log('Human site + edge files built.');
