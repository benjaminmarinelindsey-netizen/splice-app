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
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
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

const stateMod = await import('../js/core/state.js');
const busMod = await import('../js/core/bus.js');
const safetyMod = await import('../js/services/safety.js');
const ngMod = await import('../js/core/notify-gate.js');
const govMod = await import('../js/services/notify-governor.js');
const i18nMod = await import('../js/core/i18n.js');
const porchPlusMod = await import('../js/layers/l1-porch-plus.js');
const benevMod = await import('../js/layers/l2-benevolence-ops.js');
const reachMod = await import('../js/layers/l3-reach-engine.js');
const edgeV203 = await import('../cloudflare/coexistence-v203.js');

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

// 7. v20.2/v20.3 Peer Overshare, Anonymous-Until-Claimed & Good News Proxy Guards
assert.equal(safetyMod.detectPeerOvershare('Thu evening porch dinner for 4').flagged, false);
assert.equal(safetyMod.detectPeerOvershare('Drop off at 3917 Oak Street please').flagged, true, 'Must block street address in peer summary');
assert.equal(safetyMod.detectGoodNewsProxyRisk('Grateful for clean knee recovery this week!', { hasHouseholdPermission: true }).requiresReview, false);
assert.equal(safetyMod.detectGoodNewsProxyRisk('Praying after neighbor’s chemo biopsy news', { hasHouseholdPermission: false }).requiresReview, true);

const anonInput = porchPlusMod.evaluateStructuredHelpInput('Warm soup drop', {
  isAnonymous: true,
  category: 'Meals',
  windowLabel: 'Thu 5 PM',
  areaLabel: 'Northside'
});
assert.equal(anonInput.dignityMode, 'anonymous_until_claimed');
assert.ok(anonInput.peerTitle.includes('A household in Northside'));

// 8. Soft >2/30d Care-Lead Cooldown, 3-Step Care Progress & ?embed=1 WebView Detection
stateMod.state.profile.peerAskTimestamps = [];
assert.equal(stateMod.recordAndEvaluatePeerHelpAsk().routeToTriageHold, false, '1st ask in 30d goes live');
assert.equal(stateMod.recordAndEvaluatePeerHelpAsk().routeToTriageHold, false, '2nd ask in 30d goes live');
assert.equal(stateMod.recordAndEvaluatePeerHelpAsk().routeToTriageHold, true, '3rd ask in 30d routes quietly to Care Lead triage');

stateMod.pushMyCareTracker({ id: 'trk_1', title: 'Meals', windowLabel: 'Fri 5 PM', stage: 1 });
assert.ok(stateMod.state.activeMyRequests.some(r => r.id === 'trk_1' && r.stage === 1));
stateMod.advanceMyCareTracker('trk_1', 2, 'Sarah M.');
assert.ok(stateMod.state.activeMyRequests.some(r => r.id === 'trk_1' && r.stage === 2));
stateMod.advanceMyCareTracker('trk_1', 4);
assert.ok(!stateMod.state.activeMyRequests.some(r => r.id === 'trk_1'), 'Stage 4 completion clears active tracker');

globalThis.window.location.search = '?embed=1';
assert.equal(stateMod.isEmbeddedAppMode(), true, 'Must detect ?embed=1 church app WebView mode');
globalThis.window.location.search = '';

// 9. Accountable <= $50 Micro-Blessing Receipt Validator (Treas. Reg. § 1.62-2)
const todayIso = new Date().toISOString().slice(0, 10);
const validMicro = benevMod.validateMicroBlessingReimbursement({
  volunteerName: 'Rachel M.',
  approverName: 'Deacon Sarah',
  merchantName: 'Coborns Grocery',
  purchaseDate: todayIso,
  amountDollars: '32.40',
  itemsSummary: 'Soup, bread & pediatric electrolyte drink',
  itemizedReceiptConfirmed: true
}, []);
assert.equal(validMicro.ok, true, 'Valid <=$50 itemized receipt must pass');

assert.equal(benevMod.validateMicroBlessingReimbursement({
  volunteerName: 'Rachel M.', approverName: 'Rachel M.', merchantName: 'Coborns',
  purchaseDate: todayIso, amountDollars: '25', itemsSummary: 'Soup', itemizedReceiptConfirmed: true
}, []).ok, false, 'Self-approval must fail');

assert.equal(benevMod.validateMicroBlessingReimbursement({
  volunteerName: 'Rachel M.', approverName: 'Deacon Sarah', merchantName: 'Coborns',
  purchaseDate: todayIso, amountDollars: '65', itemsSummary: 'Groceries', itemizedReceiptConfirmed: true
}, []).ok, false, 'Over $50 must route to Direct Voucher');

assert.equal(benevMod.validateMicroBlessingReimbursement({
  volunteerName: 'Rachel M.', approverName: 'Deacon Sarah', merchantName: 'Target',
  purchaseDate: todayIso, amountDollars: '40', itemsSummary: 'Visa gift card', itemizedReceiptConfirmed: true
}, []).ok, false, 'Gift cards / cash equivalents must fail');

// 10. Pastor Playbook Commons PII Scrubber
const scrubbed = reachMod.scrubPiiForCommons('Contact Peterson Family at 124 Oak Ave or (763) 555-0144 or bob@test.org');
assert.ok(scrubbed.redactedCount >= 3);
assert.ok(!scrubbed.clean.includes('555-0144') && !scrubbed.clean.includes('bob@test.org'));

// 11. Edge Coexistence v20.3 Routes (Live Captions, Shadow-Hold & Micro-Blessing Edge Guard)
const kvMock = new Map();
const mockEnv = {
  SPLICE_KV: {
    get: async (k, type) => {
      const v = kvMock.get(k);
      if (!v) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    put: async (k, v) => { kvMock.set(k, String(v)); }
  }
};

const runEdge = async (pathname, method, body = null, isLeader = true) => {
  const fullUrl = new URL(`https://www.splicetogether.com${pathname}`);
  const req = new Request(fullUrl, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  return edgeV203.handleCoexistenceV203Routes({
    request: req,
    url: fullUrl,
    env: mockEnv,
    origin: 'https://www.splicetogether.com',
    viewerRole: isLeader ? 'ordained_pastor' : 'member',
    isLeader,
    jsonResp: (data, status) => new Response(JSON.stringify(data), { status }),
    sanitizeText: (s, max = 160) => String(s || '').trim().slice(0, max),
    getHashPepper: () => 'test_pepper',
    sha256Hex: async s => Buffer.from(s).toString('hex').slice(0, 32)
  });
};

const postCap = await runEdge('/api/sanctuary/captions', 'POST', {
  tenantId: 'westbridge',
  lines: ['Welcome home to worship.', 'Opening Galatians 6:2 together.']
}, true);
assert.equal(postCap.status, 200);

const getCap = await runEdge('/api/sanctuary/captions?tenant=westbridge&lang=en', 'GET', null, false);
const capJson = await getCap.json();
assert.equal(capJson.lines.length, 2);

const badHold = await runEdge('/api/care-pages/peterson-recovery/shadow-hold', 'POST', {
  slotId: 's2', guestName: 'Tom', guestContact: '555-0199', note: 'Donate to my venmo link'
}, false);
assert.equal(badHold.status, 422, 'Charleston Principles zero-solicitation must block payment links on Care Pages');

const goodHold = await runEdge('/api/care-pages/peterson-recovery/shadow-hold', 'POST', {
  slotId: 's2', guestName: 'Tom Jenkins', guestContact: '763-555-0199'
}, false);
const holdJson = await goodHold.json();
assert.equal(goodHold.status, 201);
assert.equal(holdJson.addressWithheld, true, 'Zero-login shadow-hold must withhold street address');

// 12. Zero Inline Styles Across All Client JS & D1 Schema Verification
function collectJsFiles(dirPath) {
  const out = [];
  for (const ent of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, ent.name);
    if (ent.isDirectory()) out.push(...collectJsFiles(full));
    else if (ent.name.endsWith('.js')) out.push(full);
  }
  return out;
}
for (const file of collectJsFiles(path.join(root, 'js'))) {
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(!src.includes('.style.cssText'), `Inline style.cssText prohibited in ${path.relative(root, file)}`);
  assert.ok(!/setAttribute\(\s*['"]style['"]/.test(src), `setAttribute('style') prohibited in ${path.relative(root, file)}`);
}

const schemaSql = fs.readFileSync(path.join(root, 'cloudflare/schema.sql'), 'utf8');
assert.ok(schemaSql.includes('CREATE TABLE IF NOT EXISTS good_news_posts'));
assert.ok(schemaSql.includes('CREATE TABLE IF NOT EXISTS care_page_shadow_holds'));
assert.ok(schemaSql.includes('CREATE TABLE IF NOT EXISTS micro_blessing_receipts'));

console.log('ALL SPLICE v20.3 E2E SAFEGUARD, COEXISTENCE, TAX & ARCHITECTURE CONTRACT TESTS PASSED.');
process.exit(0);