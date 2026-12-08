/**
 * Splice™ v19.8 — End-to-End Safeguards, Compliance & Architecture Contract Tests
 * Run via: node tests/test-e2e-safeguards.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Node v26 headless browser stubs so Tier-1/Tier-2 modules evaluate cleanly outside a browser
const memStore = new Map();
globalThis.localStorage = {
  getItem: k => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => { memStore.set(k, String(v)); },
  removeItem: k => { memStore.delete(k); },
  clear: () => { memStore.clear(); }
};
globalThis.sessionStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {}
};

const noop = () => {};
const dummyEl = () => ({
  style: {},
  dataset: {},
  classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  setAttribute: noop,
  removeAttribute: noop,
  appendChild: noop,
  append: noop,
  remove: noop,
  addEventListener: noop,
  removeEventListener: noop,
  querySelector: () => null,
  querySelectorAll: () => [],
  focus: noop,
  isConnected: false,
  hidden: false
});

globalThis.document = {
  documentElement: { setAttribute: noop, removeAttribute: noop, dataset: {}, style: {} },
  body: dummyEl(),
  createElement: dummyEl,
  createElementNS: dummyEl,
  createTextNode: txt => ({ textContent: txt }),
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: noop,
  removeEventListener: noop,
  dispatchEvent: noop,
  visibilityState: 'visible'
};

globalThis.window = {
  location: { search: '', pathname: '/', origin: 'https://www.splicetogether.com', replace: noop, reload: noop },
  history: { replaceState: noop },
  matchMedia: () => ({ matches: false, addEventListener: noop }),
  addEventListener: noop,
  removeEventListener: noop,
  setTimeout: globalThis.setTimeout,
  clearTimeout: globalThis.clearTimeout,
  setInterval: globalThis.setInterval,
  clearInterval: globalThis.clearInterval,
  requestAnimationFrame: fn => setTimeout(fn, 0),
  scrollTo: noop,
  scrollY: 0
};

if (typeof globalThis.CustomEvent === 'undefined') {
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
    }
  };
}

const { state } = await import('../js/core/state.js');
const { addSafetySeparationPair } = await import('../js/core/bus.js');
const {
  filterSafePairs,
  isVolunteerClearedForRole,
  formatChurchVerifiedBadge,
  sanitizeCustomGiftTag,
  isBreakGlassAllowed
} = await import('../js/services/safety.js');
const {
  evaluateNotificationGate,
  applyImmediateRevocation,
  isTcpaRevocationKeyword
} = await import('../js/core/notify-gate.js');
const {
  evaluateOutboundNudge,
  recordRoutineNudge,
  canSendBackupCallout,
  recordBackupCallout,
  setStormSuppression
} = await import('../js/services/notify-governor.js');
const {
  protectContactTokens,
  restoreContactTokens,
  isTranslationBlockedCategory
} = await import('../js/core/i18n.js');

const root = process.cwd();

// 1. Cross-Campus Safety Separation Filter
state.memberHash = 'member_alice';
addSafetySeparationPair('member_alice', 'member_bob', 'member_private');
const peers = [
  { memberHash: 'member_bob', name: 'Bob' },
  { memberHash: 'member_carol', name: 'Carol' }
];
const safePeers = filterSafePairs('member_alice', peers);
assert.equal(safePeers.length, 1, 'Must filter out safety-separated peer');
assert.equal(safePeers[0].name, 'Carol');

// 2. Screened Short-Notice Backup Clearances & Expiration
const activeVol = {
  clearances: { backgroundChecked: true, verifiedAt: '2026-01-15', expiresAt: '2028-01-15' }
};
const expiredVol = {
  clearances: { backgroundChecked: true, verifiedAt: '2023-01-15', expiresAt: '2025-01-15' }
};
const unscreenedVol = {
  clearances: { backgroundChecked: false, verifiedAt: '', expiresAt: '' }
};
assert.equal(isVolunteerClearedForRole(activeVol, 'nursery'), true, 'Active clearance must pass nursery');
assert.equal(isVolunteerClearedForRole(expiredVol, 'nursery'), false, 'Expired clearance must fail nursery');
assert.equal(isVolunteerClearedForRole(unscreenedVol, 'kids'), false, 'Unscreened volunteer must fail kids');
assert.equal(isVolunteerClearedForRole(unscreenedVol, 'meals'), true, 'General porch meal does not require youth clearance');
assert.ok(formatChurchVerifiedBadge(activeVol.clearances, 'Grace Church').label.includes('Church-Verified'));

// 3. Custom Gift Tag Sanitizer & Clergy-Wall Break-Glass Exclusion
assert.equal(sanitizeCustomGiftTag('Sewing & mending quilts').ok, true, 'Neighborly skill should pass');
assert.equal(sanitizeCustomGiftTag('Financial advisor & crypto investing').ok, false, 'Solicitation must be blocked');
assert.equal(sanitizeCustomGiftTag('Licensed electrician wiring').ok, false, 'Regulated trade claim must be blocked');
assert.equal(sanitizeCustomGiftTag('Overnight babysitting at my house').ok, false, 'Unsupervised childcare must be blocked');
assert.equal(sanitizeCustomGiftTag('Armed security guard').ok, false, 'Armed security must be blocked');
assert.equal(isBreakGlassAllowed('private_pastor_talk'), false, 'Break-Glass must never unlock Private Pastor Talk');
assert.equal(isBreakGlassAllowed('deck7_hard_roads'), false, 'Break-Glass must never unlock Deck 7');
assert.equal(isBreakGlassAllowed('care_queue'), true, 'Break-Glass may cover general emergency care queue');

// 4. FCC Nov 25, 2026 TCPA 7 Revocation Keywords, 3-Category Opt-Outs & Global Nudge Budget
for (const kw of ['STOP', 'Quit', 'end', 'REVOKE', 'opt out', 'Cancel', 'UNSUBSCRIBE', 'STOP ALL']) {
  assert.equal(isTcpaRevocationKeyword(kw), true, `Must recognize TCPA revocation keyword: ${kw}`);
}

const testProfile = {
  timezone: 'America/Chicago',
  alertDiet: 'weekly',
  maxRoutineNudgesPerWeek: 2,
  smsOptOuts: { global: false, emergency: false, care: false, digest: false, shifts: false },
  smsConsentCategories: { events_tables: true, serving_shifts: true, weather_urgent: true }
};

const noonUtc = new Date('2026-12-08T18:00:00Z');
const lateUtc = new Date('2026-12-09T05:00:00Z');

assert.equal(
  evaluateNotificationGate({ category: 'solicitation', profile: testProfile, now: noonUtc }).allow,
  false,
  'Commercial/fundraising solicitation must always be blocked'
);
assert.equal(
  evaluateNotificationGate({ category: 'care', profile: testProfile, now: lateUtc }).allow,
  false,
  'Routine care ping must be blocked during 8 PM–9 AM quiet hours'
);
assert.equal(
  evaluateNotificationGate({ category: 'emergency', isEmergencyRollCall: true, profile: testProfile, now: lateUtc }).allow,
  true,
  'Emergency weather roll call must bypass quiet hours'
);

applyImmediateRevocation('events_tables', testProfile);
assert.equal(
  evaluateNotificationGate({ category: 'digest', profile: testProfile, now: noonUtc }).allow,
  false,
  'Opted-out events_tables bucket must block digest/event pings'
);
assert.equal(
  evaluateNotificationGate({ category: 'shifts', profile: testProfile, now: noonUtc }).allow,
  true,
  'Independent serving_shifts bucket must remain active when events_tables is opted out'
);

const mId = 'member_budget_test';
assert.equal(evaluateOutboundNudge({ category: 'shifts', recipientId: mId, profile: testProfile, now: noonUtc }).allow, true);
recordRoutineNudge(mId, 't1', noonUtc.getTime());
recordRoutineNudge(mId, 't2', noonUtc.getTime() + 1000);
assert.equal(
  evaluateOutboundNudge({ category: 'shifts', recipientId: mId, profile: testProfile, now: new Date(noonUtc.getTime() + 2000) }).reason,
  'weekly_nudge_cap_reached',
  '3rd routine nudge in 7 days must be paced by weekly budget'
);

setStormSuppression(true);
assert.equal(
  evaluateOutboundNudge({ category: 'shifts', recipientId: 'member_other', profile: testProfile, now: noonUtc }).reason,
  'storm_mode_suppression',
  'Routine nudges must pause during active storm suppression'
);
setStormSuppression(false);

assert.equal(canSendBackupCallout('nursery_sun_930', noonUtc.getTime()).allow, true);
recordBackupCallout('nursery_sun_930', noonUtc.getTime());
assert.equal(canSendBackupCallout('nursery_sun_930', noonUtc.getTime() + 60000).allow, false, 'Cooldown must block duplicate team callouts in same window');

// 5. Contact Token Freezing & Safety Translation Blocklist
const sampleInvite = 'Join us at https://www.splicetogether.com/?mode=pew or call (763) 555-0199 or email care@example.org!';
const { masked, tokens } = protectContactTokens(sampleInvite);
assert.ok(!masked.includes('https://') && !masked.includes('763') && !masked.includes('care@example.org'), 'Tokens must be masked before translation');
const restored = restoreContactTokens(`Únete a nosotros en ${masked}`, tokens);
assert.ok(restored.includes('https://www.splicetogether.com/?mode=pew'), 'URL must restore verbatim');
assert.ok(restored.includes('(763) 555-0199'), 'Phone must restore verbatim');
assert.ok(restored.includes('care@example.org'), 'Email must restore verbatim');
assert.equal(isTranslationBlockedCategory('allergy'), true, 'Allergies must block machine translation');
assert.equal(isTranslationBlockedCategory('crisis'), true, 'Crisis must block machine translation');
assert.equal(isTranslationBlockedCategory('private_pastor_talk'), true, 'Private Pastor Talk must block machine translation');

// 6. Data Integrity: 20 Private Pastor Talk Playbooks & 51-Jurisdiction Clergy Reporting
const playbooks = JSON.parse(fs.readFileSync(path.join(root, 'data/safeharbor_playbooks.json'), 'utf8'));
assert.ok(playbooks.length >= 20, `Expected >= 20 Private Pastor Talk playbooks, got ${playbooks.length}`);
assert.ok(!JSON.stringify(playbooks).includes('Open Table'), 'safeharbor_playbooks.json must use Shared Table');

const compliance = JSON.parse(fs.readFileSync(path.join(root, 'data/state_compliance_packs.json'), 'utf8'));
assert.ok(compliance.universalFloor?.clergyReportingBaseline, 'Missing universal clergyReportingBaseline');
for (const [code, j] of Object.entries(compliance.jurisdictions || {})) {
  assert.ok(j.clergyReporting?.tier && j.clergyReporting?.summary, `Jurisdiction ${code} missing clergyReporting metadata`);
}

console.log('ALL SPLICE v19.8 E2E SAFEGUARD, COMPLIANCE & ARCHITECTURE CONTRACT TESTS PASSED.');