#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import yaml from 'yaml';

const CI = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(CI, '..');

const REQUIRED_HEADINGS = [
  '## Agent brief',
  '## Copy-paste implementation',
  '## Integration steps',
  '## Pitfalls',
  '## Verification'
];

const SECRET_PATTERNS = [
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/,
  /xox[baprs]-[0-9A-Za-z-]{10,}/,
  /ghp_[0-9A-Za-z]{20,}/,
  /sk_live_[0-9a-zA-Z]{16,}/
];

// Lowercase angle-bracket tokens that are real HTML/SVG tags, not placeholders.
const HTML_TAGS = new Set([
  'a', 'abbr', 'address', 'area', 'article', 'aside', 'audio', 'b', 'base',
  'bdi', 'bdo', 'blockquote', 'body', 'br', 'button', 'canvas', 'caption',
  'cite', 'code', 'col', 'colgroup', 'data', 'datalist', 'dd', 'del',
  'details', 'dfn', 'dialog', 'div', 'dl', 'dt', 'em', 'embed', 'fieldset',
  'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5',
  'h6', 'head', 'header', 'hgroup', 'hr', 'html', 'i', 'iframe', 'img',
  'input', 'ins', 'kbd', 'label', 'legend', 'li', 'link', 'main', 'map',
  'mark', 'menu', 'meta', 'meter', 'nav', 'noscript', 'object', 'ol',
  'optgroup', 'option', 'output', 'p', 'picture', 'pre', 'progress', 'q',
  'rp', 'rt', 'ruby', 's', 'samp', 'script', 'search', 'section', 'select',
  'slot', 'small', 'source', 'span', 'strong', 'style', 'sub', 'summary',
  'sup', 'table', 'tbody', 'td', 'template', 'textarea', 'tfoot', 'th',
  'thead', 'time', 'title', 'tr', 'track', 'u', 'ul', 'var', 'video', 'wbr',
  'svg', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'g',
  'defs', 'use', 'symbol', 'clippath', 'mask', 'lineargradient',
  'radialgradient', 'stop', 'text', 'tspan'
]);

const MAX_KEY_MEANING_WORDS = 12;
const MAX_BRIEF_BULLETS = 10;
const MAX_BRIEF_BULLET_WORDS = 35;

const MAINTAINERS = new Set(
  (process.env.COOKBOOK_MAINTAINERS || 'MrPpant,mxcodelab')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
);

const AGENT_BASE = 'https://mxcodelab.com/cookbook';
const HUMAN_BASE = 'https://mxcodelab.com/cookbook';

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(CI, rel), 'utf8'));
}

function readCookbook(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function readCookbookJson(rel) {
  return JSON.parse(readCookbook(rel));
}

function listRecipeFiles() {
  const recipesDir = path.join(ROOT, 'recipes');
  if (!fs.existsSync(recipesDir)) return [];
  return fs
    .readdirSync(recipesDir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.md'))
    .map((d) => {
      const slug = d.name.replace(/\.md$/, '');
      return { slug, file: path.join(recipesDir, d.name) };
    });
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { error: 'Missing YAML frontmatter delimiters' };
  try {
    const data = yaml.parse(match[1]);
    if (!data || typeof data !== 'object') return { error: 'Frontmatter must be an object' };
    return { data, body: content.slice(match[0].length) };
  } catch (err) {
    return { error: `Invalid YAML: ${err.message}` };
  }
}

function assertNoSecrets(text, label) {
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(`Possible secret detected in ${label}`);
    }
  }
}

function extractKeySection(content) {
  const match = content.match(/^## Key\s*$/m);
  if (!match) return null;
  const after = content.slice(match.index + match[0].length);
  const nextHeading = after.search(/^## /m);
  return nextHeading === -1 ? after : after.slice(0, nextHeading);
}

function parseKeyTable(content, label) {
  const keySection = extractKeySection(content);
  if (!keySection) return [];

  const tableLines = keySection
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of tableLines) {
    if (!line.startsWith('|') || !line.endsWith('|')) {
      throw new Error(`${label}: "## Key" must contain only a Markdown table`);
    }
  }
  if (tableLines.length < 2) {
    throw new Error(`${label}: "## Key" must contain a Markdown table`);
  }

  const separator = tableLines[1]
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim());
  if (separator.length < 2 || !separator.every((cell) => /^:?-{3,}:?$/.test(cell))) {
    throw new Error(`${label}: "## Key" table needs a header and separator row`);
  }

  return tableLines.slice(2).map((line) => {
    const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 2) {
      throw new Error(`${label}: "## Key" rows need a token and meaning`);
    }
    const [token, ...meaningParts] = cells;
    const meaning = meaningParts.join(' | ');
    const wordCount = (meaning.match(/\S+/g) || []).length;
    if (wordCount > MAX_KEY_MEANING_WORDS) {
      throw new Error(
        `${label}: "## Key" definition for ${token} exceeds ${MAX_KEY_MEANING_WORDS} words`
      );
    }
    return token;
  });
}

function assertPlaceholdersDocumented(content, label) {
  const placeholders = new Set();
  for (const match of content.matchAll(/<([a-z][a-z0-9-]*)>/g)) {
    if (!HTML_TAGS.has(match[1])) {
      placeholders.add(`<${match[1]}>`);
    }
  }

  const keyTokens = parseKeyTable(content, label);
  if (placeholders.size === 0) return;

  const missing = [...placeholders].filter(
    (placeholder) => !keyTokens.some((token) => token.includes(placeholder))
  );
  if (missing.length > 0) {
    throw new Error(
      `${label}: placeholder(s) ${missing.join(', ')} must be documented in the "## Key" table`
    );
  }
}

function assertBriefConcise(body, label) {
  const match = body.match(/^## Agent brief\s*$/m);
  if (!match) return;
  const after = body.slice(match.index + match[0].length);
  const nextHeading = after.search(/^## /m);
  const section = nextHeading === -1 ? after : after.slice(0, nextHeading);
  const bullets = section.split(/\r?\n/).filter((line) => /^\s*-\s+/.test(line));

  if (bullets.length > MAX_BRIEF_BULLETS) {
    throw new Error(
      `${label}: "## Agent brief" has ${bullets.length} bullets; max ${MAX_BRIEF_BULLETS}`
    );
  }
  for (const bullet of bullets) {
    const text = bullet.replace(/^\s*-\s+/, '');
    const wordCount = (text.match(/\S+/g) || []).length;
    if (wordCount > MAX_BRIEF_BULLET_WORDS) {
      throw new Error(
        `${label}: "## Agent brief" bullet has ${wordCount} words; max ${MAX_BRIEF_BULLET_WORDS}`
      );
    }
  }
}

function validateSchemas(catalog, frontmatterList) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validateCatalog = ajv.compile(readJson('schemas/catalog.schema.json'));
  const validateFm = ajv.compile(readJson('schemas/recipe-frontmatter.schema.json'));

  if (!validateCatalog(catalog)) {
    throw new Error(`catalog.json schema: ${ajv.errorsText(validateCatalog.errors)}`);
  }

  for (const { slug, data } of frontmatterList) {
    if (!validateFm(data)) {
      throw new Error(`${slug} frontmatter: ${ajv.errorsText(validateFm.errors)}`);
    }
  }
}

function listSkillFiles() {
  const dir = path.join(ROOT, 'skills');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.md'))
    .map((d) => ({
      slug: d.name.replace(/\.md$/, ''),
      file: path.join(dir, d.name)
    }));
}

function syncCatalogWithDisk(catalog, recipesOnDisk, skillsOnDisk) {
  if (catalog.agentBaseUrl !== AGENT_BASE) {
    throw new Error(`agentBaseUrl must be ${AGENT_BASE}`);
  }
  if (catalog.humanBaseUrl !== HUMAN_BASE) {
    throw new Error(`humanBaseUrl must be ${HUMAN_BASE}`);
  }

  const bySlugDisk = new Map(recipesOnDisk.map((r) => [r.slug, r]));
  const bySlugCatalog = new Map(catalog.recipes.map((r) => [r.slug, r]));

  for (const slug of bySlugDisk.keys()) {
    if (!bySlugCatalog.has(slug)) {
      throw new Error(`recipes/${slug}.md exists but catalog.json has no entry`);
    }
  }

  for (const entry of catalog.recipes) {
    if (!bySlugDisk.has(entry.slug)) {
      throw new Error(`catalog.json lists ${entry.slug} but recipes/${entry.slug}.md is missing`);
    }
    const expectedRepo = `recipes/${entry.slug}.md`;
    const expectedHuman = `/r/${entry.slug}`;
    if (entry.repoPath !== expectedRepo || entry.humanPath !== expectedHuman) {
      throw new Error(`catalog paths mismatch for ${entry.slug}`);
    }
  }

  if (bySlugDisk.size !== bySlugCatalog.size) {
    throw new Error('catalog.json recipe count does not match recipes/*.md');
  }

  const skillsCatalog = catalog.skills || [];
  const bySkillDisk = new Map(skillsOnDisk.map((s) => [s.slug, s]));
  for (const s of skillsOnDisk) {
    if (!skillsCatalog.find((x) => x.slug === s.slug)) {
      throw new Error(`skills/${s.slug}.md exists but catalog.json has no skills entry`);
    }
  }
  for (const entry of skillsCatalog) {
    if (!bySkillDisk.has(entry.slug)) {
      throw new Error(`catalog skills lists ${entry.slug} but file missing`);
    }
    const expectedRepo = `skills/${entry.slug}.md`;
    const expectedHuman = `/s/${entry.slug}`;
    if (entry.repoPath !== expectedRepo || entry.humanPath !== expectedHuman) {
      throw new Error(`catalog skill paths mismatch for ${entry.slug}`);
    }
  }
}

function validateRecipeBodies(recipesOnDisk) {
  const catalog = readCookbookJson('catalog.json');

  for (const { slug, file } of recipesOnDisk) {
    const raw = fs.readFileSync(file, 'utf8');
    assertNoSecrets(raw, slug);

    const parsed = parseFrontmatter(raw);
    if (parsed.error) throw new Error(`${slug}: ${parsed.error}`);

    if (parsed.data.slug !== slug) {
      throw new Error(`${slug}: frontmatter slug must match filename`);
    }

    const catalogEntry = catalog.recipes.find((r) => r.slug === slug);
    if (catalogEntry && catalogEntry.trust !== parsed.data.trust) {
      throw new Error(`${slug}: catalog trust must match frontmatter trust`);
    }

    for (const heading of REQUIRED_HEADINGS) {
      if (!parsed.body.includes(heading)) {
        throw new Error(`${slug}: missing required heading "${heading}"`);
      }
    }

    const actor = (process.env.GITHUB_ACTOR || '').toLowerCase();
    const isMaintainer = !actor || MAINTAINERS.has(actor);
    if (!isMaintainer && parsed.data.trust === 'verified') {
      throw new Error(`${slug}: only maintainers may set trust: verified`);
    }

    assertBriefConcise(parsed.body, slug);
    assertPlaceholdersDocumented(raw, slug);
  }
}

function validateSkillBodies(skillsOnDisk) {
  for (const { slug, file } of skillsOnDisk) {
    const raw = fs.readFileSync(file, 'utf8');
    assertNoSecrets(raw, slug);

    const parsed = parseFrontmatter(raw);
    if (parsed.error) throw new Error(`${slug}: ${parsed.error}`);

    assertPlaceholdersDocumented(raw, slug);
  }
}

const catalog = readCookbookJson('catalog.json');
const recipesOnDisk = listRecipeFiles();
const skillsOnDisk = listSkillFiles();
const frontmatterList = [];

for (const { slug, file } of recipesOnDisk) {
  const raw = fs.readFileSync(file, 'utf8');
  const parsed = parseFrontmatter(raw);
  if (parsed.error) throw new Error(`${slug}: ${parsed.error}`);
  frontmatterList.push({ slug, data: parsed.data });
}

validateSchemas(catalog, frontmatterList);
syncCatalogWithDisk(catalog, recipesOnDisk, skillsOnDisk);
validateRecipeBodies(recipesOnDisk);
validateSkillBodies(skillsOnDisk);

console.log(`OK: ${recipesOnDisk.length} recipe(s), catalog v${catalog.version}`);
