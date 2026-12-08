import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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
class DummyNode {
  constructor() {
    this.style = {};
    this.dataset = {};
    this.classList = { add: noop, remove: noop, toggle: noop, contains: () => false };
    this.childNodes = [];
    this.children = [];
    this.isConnected = false;
    this.hidden = false;
  }
  setAttribute() {}
  removeAttribute() {}
  getAttribute() { return null; }
  appendChild(c) { this.childNodes.push(c); return c; }
  append(...cs) { this.childNodes.push(...cs); }
  remove() {}
  addEventListener() {}
  removeEventListener() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  focus() {}
}

globalThis.Node = DummyNode;
globalThis.Element = DummyNode;
globalThis.HTMLElement = DummyNode;
globalThis.BroadcastChannel = class {
  postMessage() {}
  close() {}
  addEventListener() {}
  removeEventListener() {}
};

globalThis.document = {
  documentElement: new DummyNode(),
  body: new DummyNode(),
  createElement: () => new DummyNode(),
  createElementNS: () => new DummyNode(),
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
globalThis.location = globalThis.window.location;

if (typeof globalThis.CustomEvent === 'undefined') {
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
    }
  };
}

const busMod = await import('../js/core/bus.js');
const safetyMod = await import('../js/services/safety.js');
const ngMod = await import('../js/core/notify-gate.js');
const govMod = await import('../js/services/notify-governor.js');
const i18nMod = await import('../js/core/i18n.js');

const root = process.cwd();

// 1. Screened Short-Notice Backup Clearances & Expiration
const activeVol = { clearances: { backgroundChecked: true, verifiedAt: '2026-01-15', expiresAt: '2028-01-15' } };
const expiredVol = { clearances: { backgroundChecked: true, verifiedAt: '2023-01-15', expiresAt: '2025-01-15' } };
const unscreenedVol = { clearances: { backgroundChecked: false, verifiedAt: '', expiresAt: '' } };

assert.equal(safetyMod.isVolunteerClearedForRole(activeVol, 'nursery'), true, 'Active clearance must pass nursery');
assert.equal(safetyMod.isVolunteerClearedForRole(expiredVol, 'nursery'), false, 'Expired clearance must fail nursery');
assert.equal(safetyMod.isVolunteerClearedForRole(unscreenedVol, 'kids'), false, 'Unscreened volunteer must fail kids');
assert.equal(safetyMod.isVolunteerClearedForRole(unscreenedVol, 'meals'), true, 'General porch meal does not require youth clearance');
assert.ok(safetyMod.formatChurchVerifiedBadge(activeVol.clearances, 'Grace Church').label.includes('Church-Verified'));

// 2. Custom Gift Tag Sanitizer & Clergy-Wall Break-Glass Exclusion
assert.equal(safetyMod.sanitizeCustomGiftTag('Sewing & mending quilts').ok, true);
assert.equal(safetyMod.sanitizeCustomGiftTag('Financial advisor & crypto investing').ok, false);
assert.equal(safetyMod.sanitizeCustomGiftTag('Licensed electrician wiring').ok, false);
assert.equal(safetyMod.sanitizeCustomGiftTag('Overnight babysitting at my house').ok, false);
assert.equal(safetyMod.sanitizeCustomGiftTag('Armed security guard').ok, false);
assert.equal(safetyMod.isBreakGlassAllowed('private_pastor_talk'), false, 'Break-Glass must never unlock Private Pastor Talk');
assert.equal(safetyMod.isBreakGlassAllowed('deck7_hard_roads'), false, 'Break-Glass must never unlock Deck 7');
assert.equal(safetyMod.isBreakGlassAllowed('care_queue'), true);

// 3. 2026 IRS Fiduciary Guards (Employee IRC 102(c), Officer 4958 & Dual-Leader Approval)
const staffBlocked = busMod.issueBusinessVoucher({
  vendorName: 'Local Grocery', vendorType: 'grocery_goods', paymentMethod: 'check_ach',
  payeeState: 'MN', amountDollars: '150', householdLabel: 'Test', approver1: 'Sarah', approver2: 'Eli',
  isEmployeeOrStaff: true, isOfficerOrBoard: false, dualApproved: true, w9OnFile: true
});
assert.equal(staffBlocked.ok, false, 'Must block vouchers to paid church staff');

const singleApproverBlocked = busMod.issueBusinessVoucher({
  vendorName: 'Local Grocery', vendorType: 'grocery_goods', paymentMethod: 'check_ach',
  payeeState: 'MN', amountDollars: '150', householdLabel: 'Test', approver1: 'Sarah', approver2: 'Sarah',
  isEmployeeOrStaff: false, isOfficerOrBoard: false, dualApproved: true, w9OnFile: true
});
assert.equal(singleApproverBlocked.ok, false, 'Must require two distinct approvers');

// 4. Quiet Hours, Solicitation Block, 3-Category TCPA Opt-Outs & Team Cooldown
const testProfile = {
  timezone: 'America/Chicago',
  alertDiet: 'weekly',
  maxRoutineNudgesPerWeek: 2,
  smsOptOuts: { global: false, emergency: false, care: false, digest: false, shifts: false },
  smsConsentCategories: { events_tables: true, serving_shifts: true, weather_urgent: true }
};
const noonUtc = new Date('2026-12-08T18:00:00Z');
const lateUtc = new Date('2026-12-09T05:00:00Z');

assert.equal(ngMod.evaluateNotificationGate({ category: 'solicitation', profile: testProfile, now: noonUtc }).allow, false);
assert.equal(ngMod.evaluateNotificationGate({ category: 'care', profile: testProfile, now: lateUtc }).allow, false);
assert.equal(ngMod.evaluateNotificationGate({ category: 'emergency', isEmergencyRollCall: true, profile: testProfile, now: lateUtc }).allow, true);

ngMod.applyImmediateRevocation('events_tables', testProfile);
assert.equal(govMod.canSendBackupCallout('nursery_sun_930', noonUtc.getTime()).allow, true);
govMod.recordBackupCallout('nursery_sun_930', noonUtc.getTime());
assert.equal(govMod.canSendBackupCallout('nursery_sun_930', noonUtc.getTime() + 60000).allow, false);
assert.ok(govMod.formatTcpaDisclosure('Westbridge Church').includes('STOP'));

// 5. Contact Token Freezing & Safety Translation Blocklist
const sampleInvite = 'Join us at https://www.splicetogether.com/?mode=pew or call (763) 555-0199 or email care@example.org!';
const { masked, tokens } = i18nMod.protectContactTokens(sampleInvite);
assert.ok(!masked.includes('https://') && !masked.includes('763') && !masked.includes('care@example.org'));
const restored = i18nMod.restoreContactTokens('Welcome: ' + masked, tokens);
assert.ok(restored.includes('https://www.splicetogether.com/?mode=pew'));
assert.ok(restored.includes('(763) 555-0199'));
assert.ok(restored.includes('care@example.org'));
assert.equal(i18nMod.isTranslationBlockedCategory('allergy'), true);
assert.equal(i18nMod.isTranslationBlockedCategory('crisis'), true);
assert.equal(i18nMod.isTranslationBlockedCategory('private_pastor_talk'), true);

// 6. Data Integrity: 20 Private Pastor Talk Playbooks & 51-Jurisdiction Clergy Reporting
const playbooks = JSON.parse(fs.readFileSync(path.join(root, 'data/safeharbor_playbooks.json'), 'utf8'));
assert.ok(playbooks.length >= 20, 'Expected >= 20 Private Pastor Talk playbooks');
assert.ok(!JSON.stringify(playbooks).includes('Open Table'));

const compliance = JSON.parse(fs.readFileSync(path.join(root, 'data/state_compliance_packs.json'), 'utf8'));
assert.ok(compliance.universalFloor?.clergyReportingBaseline);
for (const [code, j] of Object.entries(compliance.jurisdictions || {})) {
  assert.ok(j.clergyReporting?.tier && j.clergyReporting?.summary, 'Missing clergyReporting for ' + code);
}

console.log('ALL SPLICE v19.8 E2E SAFEGUARD, COMPLIANCE & ARCHITECTURE CONTRACT TESTS PASSED.');
process.exit(0);