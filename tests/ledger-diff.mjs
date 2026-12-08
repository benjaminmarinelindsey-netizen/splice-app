import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const LEDGER_REL = 'docs/SPLICE-CANONICAL-LEDGER.json';
const BASELINE_TAG = process.env.SPLICE_BASELINE_TAG || 'v19.5';
const ALLOWED_RETIRED = new Set(['RETIRED-BY-USER', 'CONSOLIDATED-IN-PLAYBOOKS']);

function loadCurrent() {
  const full = path.join(root, LEDGER_REL);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing current ledger at ${LEDGER_REL}`);
  }
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

function loadBaseline() {
  try {
    const raw = execFileSync('git', ['show', `${BASELINE_TAG}:${LEDGER_REL}`], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    });
    return { source: `git tag ${BASELINE_TAG}`, ledger: JSON.parse(raw) };
  } catch {
    const snapPath = path.join(root, 'docs/SPLICE-CANONICAL-LEDGER.v19.5.baseline.json');
    if (fs.existsSync(snapPath)) {
      return { source: 'baseline JSON file', ledger: JSON.parse(fs.readFileSync(snapPath, 'utf8')) };
    }
    return { source: 'self (no v19.5 git tag yet)', ledger: loadCurrent() };
  }
}

const current = loadCurrent();
const { source, ledger: baseline } = loadBaseline();

const baseMap = new Map((baseline.features || []).map(f => [f.id, f]));
const currMap = new Map((current.features || []).map(f => [f.id, f]));

const violations = [];
const added = [];
const promoted = [];
const retired = [];

for (const [id, bf] of baseMap.entries()) {
  const cf = currMap.get(id);
  if (!cf) {
    violations.push(`LAW-1 VIOLATION: Feature ${id} ("${bf.name}") was silently removed.`);
    continue;
  }
  if (bf.status === 'LIVE' && cf.status !== 'LIVE') {
    if (ALLOWED_RETIRED.has(cf.status) && cf.note) {
      retired.push(`${id} (${bf.status} -> ${cf.status})`);
    } else {
      violations.push(`LAW-1 VIOLATION: LIVE feature ${id} downgraded to "${cf.status}" without valid retirement note.`);
    }
  }
  if (bf.status === 'QUEUED' && cf.status !== 'QUEUED' && cf.status !== 'LIVE') {
    if (ALLOWED_RETIRED.has(cf.status) && cf.note) {
      retired.push(`${id} (${bf.status} -> ${cf.status})`);
    } else {
      violations.push(`LAW-1 VIOLATION: QUEUED feature ${id} changed to "${cf.status}" without valid retirement note.`);
    }
  }
  if (bf.status === 'QUEUED' && cf.status === 'LIVE') {
    promoted.push(id);
  }
}

for (const [id, cf] of currMap.entries()) {
  if (!baseMap.has(id)) added.push(`${id} [${cf.status}]`);
}

console.log(`Ledger Diff Gate (${source} -> current schema ${current.schemaVersion})`);
console.log(`  Baseline: ${baseMap.size} total | Current: ${currMap.size} total`);
console.log(`  Added: ${added.length} | Promoted QUEUED->LIVE: ${promoted.length} | Retired: ${retired.length}`);

if (violations.length) {
  console.error('\nLEDGER DIFF FAILED:');
  violations.forEach(v => console.error(`  x ${v}`));
  process.exit(1);
}

console.log('LEDGER DIFF PASSED (Zero silent drops or downgrades).');