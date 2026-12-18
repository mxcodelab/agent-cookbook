#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

const HEADERS = `/raw/*
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=300, s-maxage=3600

/recipes/*
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=300, s-maxage=3600

/skills/*
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=300, s-maxage=3600

/catalog.json
  Content-Type: application/json; charset=utf-8
  Cache-Control: public, max-age=300, s-maxage=3600

/llms.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=300, s-maxage=3600
`;

const REDIRECTS = `/raw/recipes/*                /recipes/:splat             200
/raw/skills/*                 /skills/:splat              200
/raw/recipes/:slug/RECIPE.md  /recipes/:slug.md           200
/raw/skills/:topic/SKILL.md   /skills/:topic.md            200
`;

fs.writeFileSync(path.join(root, '_headers'), HEADERS);
fs.writeFileSync(path.join(root, '_redirects'), REDIRECTS);
console.log('Pages edge files written.');