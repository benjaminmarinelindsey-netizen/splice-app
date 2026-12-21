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


// 9. v28.6.0 Global 8-Axis ChurchDNA & Contradiction Firewall 6-Region Matrix Gate
const dnaMod = await import('../js/core/church-dna.js');
const rpJson = JSON.parse(fs.readFileSync('data/reach_playbooks.json', 'utf8'));
const allPbs = rpJson.outreachTemplates || rpJson.templates || [];

const sanJose = dnaMod.resolveChurchDNA({ id: 'echo', city: 'San Jose, CA', stateCode: 'CA', countryCode: 'US' });
assert.equal(sanJose.climate.id, 'wildfire_smoke');
assert.equal(dnaMod.validateChurchDNA(sanJose).ok, true);
assert.ok(!dnaMod.filterPlaybooksForDNA(allPbs, sanJose).some(p => p.id === 'ot_snow_blitz'), 'San Jose must NEVER receive Snow Blitz');
assert.ok(dnaMod.filterPlaybooksForDNA(allPbs, sanJose).some(p => p.id === 'ot_heat_smoke_relief'), 'San Jose must receive Heat/Smoke Relief');

const stMichael = dnaMod.resolveChurchDNA({ id: 'westbridge', city: 'St. Michael, MN', stateCode: 'MN', countryCode: 'US' });
assert.equal(stMichael.climate.id, 'snow_freeze');
assert.ok(dnaMod.filterPlaybooksForDNA(allPbs, stMichael).some(p => p.id === 'ot_snow_blitz'), 'MN must keep Snow Blitz');

const manhattan = dnaMod.resolveChurchDNA({ id: 'nyc', city: 'Manhattan, NY', stateCode: 'NY', countryCode: 'US' });
assert.equal(manhattan.settlement.id, 'dense_urban');
assert.equal(manhattan.polity.homeSpaceLabel, 'Home');

const nairobi = dnaMod.resolveChurchDNA({ id: 'nbo', city: 'Nairobi', countryCode: 'KE' });
assert.equal(nairobi.economics.rail, 'mobile_money_mpesa');
assert.equal(nairobi.economics.showUsIrsRules, false);
assert.equal(nairobi.civic.emergency, '999 / 112');
assert.equal(dnaMod.validateChurchDNA(nairobi).ok, true);

const saoPaulo = dnaMod.resolveChurchDNA({ id: 'gru', city: 'Sao Paulo', countryCode: 'BR' });
assert.equal(saoPaulo.economics.rail, 'mobile_money_pix');
assert.equal(saoPaulo.civic.emergency, '192 / 190');

const stealth = dnaMod.resolveChurchDNA({ id: 'hidden1', city: 'Restricted City', countryCode: 'AE' }, { securityPosture: 'stealth' });
assert.equal(stealth.posture, 'stealth');
assert.equal(stealth.culture.gatheringDay, 'Friday');
assert.equal(dnaMod.validateChurchDNA(stealth, [dnaMod.formatBespokeCopy('Welcome to {homeSpace} with your {shepherd}', stealth)]).ok, true);
assert.equal(dnaMod.validateChurchDNA(sanJose, ['Bring 4 Snowblowers to San Jose']).ok, false, 'Firewall must reject snowblowers in San Jose');
assert.equal(dnaMod.validateChurchDNA(stealth, ['Join our church prayer service']).ok, false, 'Firewall must reject religious words in Stealth Mode');


// 10. v28.6.1 Watchtower v2 4-Hour Threat Pager + Dedup + l3-reach-engine ChurchDNA Binding Gate
const wtMod = await import('../cloudflare/watchtower.js');
const kvStore = new Map();
const mockKv = {
  async get(k) { return kvStore.has(k) ? JSON.parse(kvStore.get(k)) : null; },
  async put(k, v) { kvStore.set(k, v); }
};
let emailedSubjects = [];
const mockFetch = async (url, opts) => {
  if (String(url).includes('known_exploited_vulnerabilities')) {
    return {
      ok: true,
      async json() {
        return {
          vulnerabilities: [{
            cveID: 'CVE-2026-143945',
            vendorProject: 'Node.js',
            product: 'Node.js 26',
            vulnerabilityName: 'HTTP/2 Frame Flood',
            shortDescription: 'Active exploit against Node.js 26 TLS stack',
            requiredAction: 'Update Node.js runtime immediately'
          }]
        };
      }
    };
  }
  if (String(url).includes('changelog/rss')) {
    return {
      ok: true,
      async text() {
        return '<rss><channel><item><title>Workers AI Deprecation: llama-3.1-8b-instruct</title><link>https://developers.cloudflare.com/changelog/</link><description>Model sunset notice</description></item></channel></rss>';
      }
    };
  }
  if (opts?.method === 'POST') {
    const b = JSON.parse(opts.body || '{}');
    emailedSubjects.push(b.subject || b.text || 'alert');
    return { ok: true, async json() { return { id: 'ok' }; } };
  }
  return { ok: false };
};
const mockEnv = { SPLICE_KV: mockKv, FOUNDER_ALERT_EMAIL: 'ben@splicetogether.com', FOUNDER_WEBHOOK_URL: 'https://hooks.example.test/watchtower' };
const run1 = await wtMod.runWatchtowerImmediateThreatPager(mockEnv, { fetchImpl: mockFetch });
assert.equal(run1.alertsFound, 2, 'Watchtower v2 must catch both CISA KEV CVE and CF Workers AI deprecation');
assert.equal(run1.dispatched, true, 'Watchtower v2 must immediately dispatch alert');
const run2 = await wtMod.runWatchtowerImmediateThreatPager(mockEnv, { fetchImpl: mockFetch });
assert.equal(run2.alertsFound, 0, 'Watchtower v2 must deduplicate already-alerted threats');

const reachSrcCheck = fs.readFileSync('js/layers/l3-reach-engine.js', 'utf8');
assert.ok(reachSrcCheck.includes('filterPlaybooksForDNA'), 'l3-reach-engine.js must filter playbooks via ChurchDNA');
assert.ok(!/Standby Bench:[^\n]*Snowblowers/i.test(reachSrcCheck), 'l3-reach-engine.js must not hardcode Snowblowers on Standby Bench');


// 11. v28.7.0 Phase 3 Universal UI Binding, MemberDNA & Pastor Mirror Check Gate
const stMod3 = await import('../js/core/state.js');
assert.equal(typeof stMod3.getChurchDNA, 'function', 'state.js must export getChurchDNA');
assert.equal(typeof stMod3.getMemberDNA, 'function', 'state.js must export getMemberDNA');
assert.equal(typeof stMod3.updateMemberDNA, 'function', 'state.js must export updateMemberDNA');
const l1Src3 = fs.readFileSync('js/layers/l1-member.js', 'utf8');
assert.ok(l1Src3.includes('getBespokeShedCall'), 'l1-member.js must use climate-aware getBespokeShedCall');
assert.ok(l1Src3.includes('member-dna-drawer'), 'l1-member.js must mount private MemberDNA override drawer');
assert.ok(!l1Src3.includes("sub: 'Utilities, job loss, furnace, storm'"), 'l1-member.js crisis card must not hardcode furnace');
const l3Src3 = fs.readFileSync('js/layers/l3-leader.js', 'utf8');
assert.ok(l3Src3.includes('renderPastorMirrorCheckCard'), 'l3-leader.js must mount 15-Second Pastor Mirror Check');
assert.ok(l3Src3.includes('/api/church-dna/compile'), 'l3-leader.js Mirror Check must call /api/church-dna/compile');


// 12. v28.7.1 Bespoke Demo Seeds Contradiction Firewall Gate (Zero Snow Throwers in San Jose)
const sjSeeds = dnaMod.getBespokeDemoSeeds(sanJose);
const sjCorpus = [sjSeeds.surplusPoolTitle, sjSeeds.surplusNeedPlaceholder, ...sjSeeds.surplusOffers.map(o => o.itemSummary), ...sjSeeds.reconReports.map(r => r.note), ...sjSeeds.tables.map(t => t.title)];
assert.equal(dnaMod.validateChurchDNA(sanJose, sjCorpus).ok, true, 'San Jose demo seeds must pass Contradiction Firewall with zero snow leaks');
assert.ok(!sjCorpus.join(' ').toLowerCase().includes('snow'), 'San Jose demo seeds must never mention snow');

const mnSeeds = dnaMod.getBespokeDemoSeeds(stMichael);
assert.ok(mnSeeds.surplusOffers.some(o => /snow|winter/i.test(o.itemSummary)), 'MN demo seeds must retain winter gear');

const stealthSeeds = dnaMod.getBespokeDemoSeeds(stealth);
const stealthCorpus = [stealthSeeds.surplusPoolTitle, ...stealthSeeds.tables.map(t => t.title), ...stealthSeeds.myUpcoming.map(u => u.title)];
assert.equal(dnaMod.validateChurchDNA(stealth, stealthCorpus).ok, true, 'Stealth demo seeds must contain zero religious keywords');

const w11SrcCheck = fs.readFileSync('js/layers/w11-wave3-village-tables.js', 'utf8');
assert.ok(!w11SrcCheck.includes('2-stage electric snow thrower'), 'w11 must not hardcode snow thrower outside ChurchDNA');


// 13. v28.7.2 Tools & Neighbor Sharing + Open Neighbor Needs Zero-Snow-Leak Gate
const sjFull = dnaMod.getBespokeDemoSeeds(sanJose);
const sjCheckStr = [sjFull.freeGearItem, sjFull.youthCrewTitle, sjFull.openNeedPatches.n1.revealTitle, sjFull.openNeedPatches.n2.title, sjFull.openNeedPatches.n4.title].join(' ');
assert.ok(!/snow|winter|walkway clearing|Rogers/i.test(sjCheckStr), 'San Jose Tools & Needs seeds must have zero snow/winter/Rogers leaks');
const l1Check2872 = fs.readFileSync('js/layers/l1-member.js', 'utf8');
assert.ok(!l1Check2872.includes('resolvePostalToRegionAndPlaybooks(cfg.zipCode || cfg.churchZip || "55101"'), 'l1-member.js Shed must not fall back to 55101');
assert.ok(l1Check2872.includes('syncBespokeOpenNeeds()'), 'l1-member.js must sync Open Neighbor Needs from ChurchDNA');

console.log('ALL SPLICE v28.5.0 IDENTITY, FAIRNESS, SAFETY, OVERRIDE & PLAIN-ENGLISH GATES PASSED.');
process.exit(0);
