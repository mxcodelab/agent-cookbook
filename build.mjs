#!/usr/bin/env node
/**
 * Cloudflare Pages build: copy edge routing files into the publish root.
 * Learning content stays in repo root; edge/ is not for human reading.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const edge = path.join(root, 'edge');

for (const file of ['_headers', '_redirects']) {
  fs.copyFileSync(path.join(edge, file), path.join(root, file));
}

console.log('Edge files ready for Pages deploy.');