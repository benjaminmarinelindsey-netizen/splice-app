/**
 * Splice™ v20.1 — Public-Only Cloudflare Pages Asset Stager
 * Prevents `wrangler pages deploy` from publishing `cloudflare/`, `wrangler.toml`,
 * `schema.sql`, `tests/`, `tools/`, or `docs/` to the public static CDN.
 */

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, '.pages-dist');

const ALLOWLIST_FILES = [
  'index.html',
  'manifest.json',
  'sw.js',
  '_headers',
  '_redirects',
  'robots.txt',
  'terms.html',
  'privacy.html', 'consumer-health-privacy.html', 'trust.html',
  'llms.txt',
  'sitemap.xml'
];

const ALLOWLIST_DIRS = [
  'assets',
  'js',
  'data',
  'guides',
  '.well-known'
];

function copyRecursiveFiltered(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry.startsWith('.') || entry.endsWith('.bak') || entry.endsWith('.map')) continue;
      copyRecursiveFiltered(path.join(src, entry), path.join(dest, entry));
    }
    return 1;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  return 1;
}

// 1. Clean and rebuild .pages-dist
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

let copiedCount = 0;

for (const file of ALLOWLIST_FILES) {
  const srcPath = path.join(root, file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(outDir, file));
    copiedCount += 1;
  }
}

for (const dir of ALLOWLIST_DIRS) {
  const srcDir = path.join(root, dir);
  if (fs.existsSync(srcDir)) {
    copyRecursiveFiltered(srcDir, path.join(outDir, dir));
  }
}

// 2. Ensure .pages-dist/ is ignored by Git
const gitignorePath = path.join(root, '.gitignore');
if (fs.existsSync(gitignorePath)) {
  const cur = fs.readFileSync(gitignorePath, 'utf8');
  if (!cur.includes('.pages-dist/')) {
    fs.writeFileSync(gitignorePath, `${cur.trimEnd()}\n.pages-dist/\n`, 'utf8');
  }
}

// 3. Verify zero sensitive server files exist in .pages-dist
for (const forbidden of ['cloudflare', 'wrangler.toml', 'tests', 'tools', 'docs', 'package.json']) {
  if (fs.existsSync(path.join(outDir, forbidden))) {
    console.error(`FATAL OPSEC ERROR: Forbidden artifact staged in .pages-dist: ${forbidden}`);
    process.exit(1);
  }
}

// 4. Count staged files
function countFiles(dir) {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    count += entry.isDirectory() ? countFiles(full) : 1;
  }
  return count;
}

console.log(`Staged ${countFiles(outDir)} public client files cleanly in .pages-dist/ (zero server/SQL/config files exposed).`);