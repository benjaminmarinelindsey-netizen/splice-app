import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  normalizeMemberContact,
  scrubPiiForAi,
  evaluateShedItemSafety,
  evaluateLeaderOverride
} from '../cloudflare/coexistence-v203.js';
if (typeof globalThis.document === 'undefined') {
  globalThis.document = {
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getElementById() { return null; },
    documentElement: { setAttribute() {}, dataset: {} }
  };
}
if (typeof globalThis.window === 'undefined') {
  globalThis.window = {
    addEventListener() {},
    removeEventListener() {},
    matchMedia() { return { matches: false, addEventListener() {} }; },
    location: { search: '', pathname: '/', href: 'https://www.splicetogether.com/' }
  };
}
if (typeof globalThis.localStorage === 'undefined') {
  globalThis.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
}
const { lintOutgoingCareCopy } = await import('../js/layers/w28-v285-leader-pack.js');

// 1. Deterministic contact normalization (phone formatting equivalence)
assert.equal(normalizeMemberContact('(763) 555-0144'), '+17635550144');
assert.equal(normalizeMemberContact('763-555-0144'), '+17635550144');
assert.equal(normalizeMemberContact('17635550144'), '+17635550144');
assert.equal(normalizeMemberContact('Ben@Example.ORG '), 'ben@example.org');

// 2. Pre-Flight AI PII Scrubber
const scrubbed = scrubPiiForAi('Call Ben at 763-555-0144 or ben@example.org at 124 Oak Street about a ride.');
assert.ok(!scrubbed.includes('763-555-0144'), 'Phone must be redacted');
assert.ok(!scrubbed.includes('ben@example.org'), 'Email must be redacted');
assert.ok(!scrubbed.includes('124 Oak Street'), 'Street address must be redacted');

// 3. CPSC Hard-Refusal Gate
assert.equal(evaluateShedItemSafety('Graco Car Seat', 'baby').allowed, false);
assert.equal(evaluateShedItemSafety('Drop-side crib', 'furniture').allowed, false);
assert.equal(evaluateShedItemSafety('Opened formula cans', 'baby').allowed, false);
assert.equal(evaluateShedItemSafety('Folding aluminum walker', 'mobility').allowed, true);

// 4. Two-Tier Leader Override (Soft-Stop vs Hard-Stop)
assert.equal(evaluateLeaderOverride('fair_window', 'urgent_family_need', true).permitted, true);
assert.equal(evaluateLeaderOverride('fair_window', 'urgent_family_need', false).permitted, false);
assert.equal(evaluateLeaderOverride('keep_separate_safety', 'pastor_call', true).permitted, false);
assert.equal(evaluateLeaderOverride('cpsc_recall_block', 'urgent_family_need', true).permitted, false);
assert.equal(evaluateLeaderOverride('pa_act_153_youth_clearance', 'pastor_call', true).permitted, false);
assert.equal(evaluateLeaderOverride('door3_clergy_encryption', 'pastor_call', true).permitted, false);

// 5. Outgoing Privacy & Empathy Pre-Send Lint
assert.equal(lintOutgoingCareCopy('Praying for a family in our church recovering from surgery.').clean, true);
assert.equal(lintOutgoingCareCopy('The 3rd grade teacher at 410 Maple Ave needs meals.').clean, false);

// 6. Demo Slug Hygiene (Choice 2A)
const stateSrc = fs.readFileSync('js/core/state.js', 'utf8');
assert.ok(!stateSrc.includes('rawChurchParam === "westbridge"'), 'Bare westbridge must not trigger demo mode');
assert.ok(stateSrc.includes('rawChurchParam === "meadowbrook"'), 'Meadowbrook remains demo alias');

// 7. SW Precache Parity for all v28.5.0 modules
const swSrc = fs.readFileSync('sw.js', 'utf8');
for (const mod of ['/js/core/audio-tones.js', '/js/layers/w28-v285-porch-pack.js', '/js/layers/w28-v285-leader-pack.js']) {
  assert.ok(swSrc.includes(mod), `Missing from sw.js PRECACHE_URLS: ${mod}`);
}

// 8. Member Plain-English / Zero-Internal-Jargon Gate on v28.5.0 Member Pack
const porchSrc = fs.readFileSync('js/layers/w28-v285-porch-pack.js', 'utf8');
assert.ok(!/barney/i.test(porchSrc), 'Forbidden word must never appear in member code');
const btnLabels = [...porchSrc.matchAll(/text:\s*'([^']+)'/g)].map(m => m[1]);
for (const lbl of btnLabels) {
  assert.ok(!/\b(tenant|payload|kiosk|module|override)\b/i.test(lbl), `Internal jargon leaked to member UI: ${lbl}`);
}

const w18Check = fs.readFileSync('js/layers/w18-visual-micro-sheets.js', 'utf8');
assert.ok(!/Surprise Table/i.test(w18Check), 'Retired "Surprise Table" copy must never appear in UI');

console.log('ALL SPLICE v28.5.0 IDENTITY, FAIRNESS, SAFETY, OVERRIDE & PLAIN-ENGLISH GATES PASSED.');
process.exit(0);
