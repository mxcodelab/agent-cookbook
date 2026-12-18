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

const MAINTAINERS = new Set(
  (process.env.COOKBOOK_MAINTAINERS || 'MrPpant,mxcodelab')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
);

const AGENT_BASE = 'https://raw.githubusercontent.com/mxcodelab/agent-cookbook/main';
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

console.log(`OK: ${recipesOnDisk.length} recipe(s), catalog v${catalog.version}`);