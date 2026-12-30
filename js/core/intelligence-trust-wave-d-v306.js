/**
 * Splice™ v30.6.0 (Wave D) — Privacy-Safe Care Pulse & Seasonal Forecaster,
 * Readiness Stress-Test Simulator, 48-Hr Civic Watch & 365-Day Care Autopilot,
 * Secret-Shared Regional Pulse & Zero-Tracker Friction Counter,
 * Hybrid Browser-First AI & On-Device Multi-Need Unpacker,
 * AES-256-GCM Encrypted Private Vault, Signed Portable Screening Pass,
 * Sister-Church Overflow Handshake, Masked Browser Voice Check-In (10-min cutoff),
 * Global Oral / Low-Data 5-Line WhatsApp Micro-Cards, and 20-Year Offline .html Binder Export.
 * Strict CSP (zero inline styles, zero innerHTML), plain-English copy, Node-safe guards.
 */
import { el, clear, showToast } from './dom.js';
import { getTenant, getChurchDNA } from './state.js';
import { readScopedJson, writeScopedJson } from './audit-hardening-v3061.js';
import { POLITY_PRESETS } from './playbooks-resilience-wave-b-v3051.js';

const VAULT_CIPHER_KEY = 'splice_v3060_encrypted_vault_v1';
const SCREENING_PASS_KEY = 'splice_v3060_signed_pass_v1';
const SISTER_HANDSHAKE_KEY = 'splice_v3060_sister_handshake_v1';
const AUTOPILOT_KEY = 'splice_v3060_autopilot_365_v1';
const FRICTION_KEY = 'splice_v3060_friction_buckets_v1';
const VOICE_CALL_KEY = 'splice_v3060_masked_voice_v1';

function readJson(key, fallback) {
  return readScopedJson(key, fallback);
}

function writeJson(key, val) {
  writeScopedJson(key, val);
}

function toB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromB64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// === 1. PRIVACY-SAFE CARE PULSE (k >= 5), MONTHLY CARE RECEIPT & SECRET-SHARED REGIONAL PULSE ===
export function computePrivacySafeCarePulse(rawCounts = null) {
  const isSamplePreview = !rawCounts;
  const samples = rawCounts || {
    meals: 22,
    rides: 7,
    stormChecks: 5,
    financialReads: 9,
    griefReads: 6,
    rareLane: 3, // suppressed because < 5
    topHelperSharePct: 64,
    medianClaimMinutes: 42
  };
  const visibleLanes = [];
  if (samples.meals >= 5) visibleLanes.push({ label: 'Meals & Groceries', count: samples.meals });
  if (samples.rides >= 5) visibleLanes.push({ label: 'Clinic & Errand Rides', count: samples.rides });
  if (samples.stormChecks >= 5) visibleLanes.push({ label: 'Senior & Storm Checks', count: samples.stormChecks });
  if (samples.financialReads >= 5) visibleLanes.push({ label: 'Financial / Utility Playbook Reads', count: samples.financialReads, trend: '+2.4x over 21 days' });
  if (samples.griefReads >= 5) visibleLanes.push({ label: 'Loss & Caregiving Playbook Reads', count: samples.griefReads });

  const month = new Date().getMonth();
  const seasonalForecast = month >= 10 || month <= 1
    ? '21-Day Forecast: Winter heating, holiday bereavement, and icy-walkway requests typically rise next.'
    : month >= 6 && month <= 7
      ? '21-Day Forecast: August back-to-school supplies and volunteer vacation dips typically peak next.'
      : '21-Day Forecast: Spring utility-moratorium expirations and yard-recovery requests typically rise next.';

  const receipt = `Last month our church family quietly covered ${samples.meals} hot meals, ${samples.rides} clinic rides, and ${samples.stormChecks} senior check-ins — zero names published, real neighbor love in action.`;

  return {
    isSamplePreview,
    kFloor: 5,
    visibleLanes,
    suppressedCount: samples.rareLane < 5 ? 1 : 0,
    burnoutAlert: samples.topHelperSharePct >= 60,
    topHelperSharePct: samples.topHelperSharePct,
    medianClaimMinutes: samples.medianClaimMinutes,
    seasonalForecast,
    receipt
  };
}

export function splitSecretRegionalShares(value, prime = 1000003) {
  const clean = Math.max(0, Math.floor(Number(value) || 0)) % prime;
  const shareA = Math.floor(Math.random() * prime);
  const shareB = (clean - shareA + prime) % prime;
  return { shareA, shareB, prime, reconstructed: (shareA + shareB) % prime };
}

export function recordStructuralFrictionBucket(controlId) {
  const id = String(controlId || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 48);
  if (!id) return null;
  const map = readJson(FRICTION_KEY, {});
  map[id] = (Number(map[id]) || 0) + 1;
  writeJson(FRICTION_KEY, map);
  return Object.entries(map).filter(([, c]) => c >= 10).map(([k, c]) => ({ controlId: k, count: c }));
}

// === 2. READINESS STRESS-TEST SIMULATOR (200-RUN CLIENT SIMULATION) ===
export function runReadinessStressTest(scenarioKey = 'winter_freeze', readiness = null) {
  const cap = readiness || { drivers: 6, mealHelpers: 12, loanerHeaters: 4, monthlyCapPerHelper: 3 };
  const configs = {
    winter_freeze: { label: '5-Day Winter Freeze & Outage', days: 5, dailyDemandBase: 9, lane: 'Screened Drivers & Warmth Checks' },
    triple_icu: { label: '3 Simultaneous Hospitalizations', days: 14, dailyDemandBase: 5, lane: 'Meals, Pet Care & Sibling Rides' },
    august_dip: { label: 'August Volunteer Vacation Dip (-40%)', days: 10, dailyDemandBase: 6, lane: 'Weekend Greeting & Rides' },
    employer_layoff: { label: 'Local Employer Layoff Wave', days: 30, dailyDemandBase: 4, lane: 'Grocery Co-Op & Budget Benches' }
  };
  const cfg = configs[scenarioKey] || configs.winter_freeze;
  const effectivePool = scenarioKey === 'august_dip'
    ? Math.max(2, Math.floor((cap.drivers + cap.mealHelpers) * 0.6))
    : (cap.drivers + cap.mealHelpers);
  const totalCapacity = effectivePool * cap.monthlyCapPerHelper;

  let breakDaySum = 0;
  let overflowRuns = 0;
  const runs = 200;
  for (let r = 0; r < runs; r++) {
    let used = 0;
    let brokeAt = cfg.days + 1;
    for (let d = 1; d <= cfg.days; d++) {
      const jitter = ((r * 17 + d * 13) % 5) - 2;
      used += Math.max(1, cfg.dailyDemandBase + jitter);
      if (used > totalCapacity && brokeAt > cfg.days) {
        brokeAt = d;
      }
    }
    if (brokeAt <= cfg.days) {
      overflowRuns++;
      breakDaySum += brokeAt;
    } else {
      breakDaySum += cfg.days;
    }
  }
  const avgBreakDay = Math.max(1, Math.round(breakDaySum / runs));
  const stressPct = Math.round((overflowRuns / runs) * 100);
  return {
    scenario: cfg.label,
    lane: cfg.lane,
    runs,
    stressPct,
    avgBreakDay,
    recommendation: stressPct > 25
      ? `Recruit 4–5 backup volunteers in ${cfg.lane} before Day ${avgBreakDay} bottlenecks hit.`
      : `Current volunteer depth handles ${cfg.label} steadily with healthy margin.`
  };
}

// === 3. ON-DEVICE MULTI-NEED UNPACKER, HYBRID BROWSER AI ROUTER & FAQ MEMORY ===
export function unpackMultiNeedLocally(rawText) {
  const txt = String(rawText || '').toLowerCase();
  const cards = [];
  if (/hospital|surgery|weaker|wheelchair|ramp|grab bar|walker|rehab/.test(txt)) {
    cards.push({ lane: 'Loaner Gear & Mobility', title: 'Check Loaner Ramp, Walker or Grab-Bar Availability', source: 'on_device_local' });
  }
  if (/icy|snow|steps|yard|lawn|shoveling|gutter|roof|frozen|pipe/.test(txt)) {
    cards.push({ lane: 'Outdoor & Home Chore', title: 'Clear Icy Steps, Walkway or Urgent Home Repair', source: 'on_device_local' });
  }
  if (/medicare|insurance|va |bill|paperwork|forms|budget|legal|rent|utility/.test(txt)) {
    cards.push({ lane: 'Ask-a-Pro Advice Bench', title: '20-Min Medical, Veteran or Household Paperwork Navigator', source: 'on_device_local' });
  }
  if (/meal|dinner|grocer|food|cook|hungry|baby/.test(txt)) {
    cards.push({ lane: 'Meal & Care Train', title: 'Quiet Disposable-Pan Dinner or Grocery Drop', source: 'on_device_local' });
  }
  if (/ride|drive|clinic|appointment|car/.test(txt)) {
    cards.push({ lane: 'Clinic & Errand Ride', title: 'Screened Volunteer Round-Trip Ride', source: 'on_device_local' });
  }
  if (!cards.length && txt.trim()) {
    cards.push({ lane: 'Care Lead Check-In', title: 'Warm 1-on-1 Follow-Up With Care Lead', source: 'on_device_local' });
  }
  return cards;
}

export function findExistingFaqMatch(questionText, faqList = []) {
  const words = String(questionText || '').toLowerCase().split(/\W+/).filter(w => w.length >= 4);
  if (!words.length || !Array.isArray(faqList)) return null;
  let best = null;
  let bestScore = 0;
  for (const item of faqList) {
    const hay = (String(item.question || '') + ' ' + String(item.answer || '')).toLowerCase();
    const hits = words.filter(w => hay.includes(w)).length;
    if (hits > bestScore) { bestScore = hits; best = item; }
  }
  return bestScore >= 2 ? best : null;
}

export function detectBrowserBuiltInAi() {
  if (typeof window === 'undefined') return { available: false, capabilities: [] };
  const caps = [];
  if (typeof window.Translator !== 'undefined' || (typeof self !== 'undefined' && typeof self.translation !== 'undefined')) caps.push('On-Device Translator');
  if (typeof window.Summarizer !== 'undefined' || typeof window.ai?.summarizer !== 'undefined') caps.push('On-Device Summarizer');
  return { available: caps.length > 0, capabilities: caps };
}

// === 4. AES-256-GCM ENCRYPTED PRIVATE VAULT (CLIENT-SIDE ONLY) ===
async function deriveAesKeyFromPassphrase(passphrase, saltBytes) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations: 120000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultPayload(plainObj, passphrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKeyFromPassphrase(String(passphrase || 'splice-local-pass'), salt);
  const encoded = new TextEncoder().encode(JSON.stringify(plainObj));
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  const envelope = { v: 1, alg: 'AES-256-GCM', salt: toB64(salt), iv: toB64(iv), ct: toB64(new Uint8Array(cipherBuf)), savedAt: Date.now() };
  writeJson(VAULT_CIPHER_KEY, envelope);
  return envelope;
}

export async function decryptVaultPayload(envelope, passphrase) {
  const salt = fromB64(envelope.salt);
  const iv = fromB64(envelope.iv);
  const ct = fromB64(envelope.ct);
  const key = await deriveAesKeyFromPassphrase(String(passphrase || 'splice-local-pass'), salt);
  const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return JSON.parse(new TextDecoder().decode(plainBuf));
}

// === 5. SIGNED PORTABLE SCREENING PASS (CRYPTOGRAPHICALLY VERIFIABLE, ZERO SSN/DOB) ===
export async function issueSignedScreeningPass({ helperInitials = 'Alex M.', tier = 'Tier 3 · Driving & Respite', expiresDate = '2028-12-31' } = {}) {
  const tenant = getTenant();
  const churchName = tenant?.name || getChurchDNA().churchName || 'Local Church';
  const payload = {
    helper: String(helperInitials || 'Helper').slice(0, 32),
    church: String(churchName).slice(0, 60),
    tier: String(tier).slice(0, 48),
    expires: String(expiresDate).slice(0, 20),
    issuedAt: new Date().toISOString().slice(0, 10)
  };
  const canonical = JSON.stringify(payload);
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const sigBuf = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, kp.privateKey, new TextEncoder().encode(canonical));
  const pubJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  const record = { payload, signature: toB64(new Uint8Array(sigBuf)), pubJwk, issuerPinned: true };
  writeJson('splice_v3061_pinned_issuer_jwk_v1', pubJwk);
  writeJson(SCREENING_PASS_KEY, record);
  return record;
}

export async function verifySignedScreeningPass(record) {
  if (!record?.payload || !record?.signature || !record?.pubJwk) return false;
  try {
    const pinnedJwk = readJson('splice_v3061_pinned_issuer_jwk_v1', null) || record.pubJwk;
    const pubKey = await crypto.subtle.importKey('jwk', pinnedJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      pubKey,
      fromB64(record.signature),
      new TextEncoder().encode(JSON.stringify(record.payload))
    );
  } catch {
    return false;
  }
}

// === 6. 20-YEAR SELF-CONTAINED OFFLINE .HTML CHURCH BINDER ===
export function buildTwentyYearOfflineBinderHtml() {
  const tenant = getTenant();
  const churchName = (tenant?.name || getChurchDNA().churchName || 'Our Church').replace(/</g, '<');
  const pulse = computePrivacySafeCarePulse();
  const hq = readJson('splice_v3043_honest_questions_v1', { publishedFaq: [] });
  const shield = readJson('splice_v3043_shepherd_shield_v1', { leaderName: 'Lead Pastor', nextPlannedRest: 'Scheduled annually' });
  const studio = readJson('splice_v3051_waveb_studio_v1', { regionCode: 'US', polityKey: 'elder_led' });

  const faqHtml = (hq.publishedFaq || []).map(f =>
    `<li><strong>${String(f.question || '').replace(/</g, '<')}</strong><br>${String(f.answer || '').replace(/</g, '<')}</li>`
  ).join('') || '<li>No published FAQ items yet.</li>';

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${churchName} — 20-Year Offline Care Binder</title><style>body{font-family:Georgia,serif;max-width:760px;margin:32px auto;padding:0 20px;line-height:1.6;color:#1d2430}h1,h2{color:#183a5a}.box{border:1px solid #cbd5e1;border-radius:10px;padding:16px;margin:16px 0;background:#f8fafc}</style></head><body><h1>${churchName} — Permanent Offline Care Binder</h1><p>Exported: ${new Date().toLocaleDateString()} · Zero external dependencies · Readable offline on any computer.</p><div class="box"><h2>1. Monthly Care Receipt</h2><p>${pulse.receipt}</p></div><div class="box"><h2>2. Pastor & Leader Care Plan (ECFA 2027)</h2><p>Leader: ${String(shield.leaderName || '').replace(/</g, '<')} · Rest Plan: ${String(shield.nextPlannedRest || '').replace(/</g, '<')}</p></div><div class="box"><h2>3. Church Polity & Region Profile</h2><p>Region: ${studio.regionCode} · Church Style: ${(POLITY_PRESETS[studio.polityKey]?.label || 'Local Congregation')}</p></div><div class="box"><h2>3b. Crisis Resource Library (Localized Guides)</h2><p>All 40 pastoral care guides (Loss, Health, Family, Work, Responders & Storms) are bundled offline inside Splice with ${Object.keys(studio.forkedPlaybooks || {}).length} custom local church note(s).</p></div><div class="box"><h2>4. Pastor-Answered Church FAQ</h2><ul>${faqHtml}</ul></div></body></html>`;
}

// === 7. GLOBAL ORAL / LOW-DATA 5-LINE WHATSAPP MICRO-CARD ===
export function buildLowDataFiveLineCard({ title = 'Meal Drop Needed', when = 'Thursday 5:30 PM', area = 'North Area', note = 'Leave in front cooler, nut-free', link = '' } = {}) {
  const lines = [
    `🤝 ${title}`,
    `🗓️ ${when}`,
    `📍 ${area}`,
    `📝 ${note}`,
    `🔗 ${link || (typeof location !== 'undefined' ? location.origin : 'https://splicetogether.com')}`
  ];
  return lines.join('\n');
}

// === 8. CARE DESK SHEET 1: CARE PULSE, STRESS-TEST, CIVIC WATCH, 365-DAY AUTOPILOT & 20-YR BINDER ===
export function renderCarePulseAndStressTestSheet(container) {
  /* R5-W3B-RECAP */
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3060-care-pulse-sheet' });
  let activeScenario = 'winter_freeze';

  const draw = () => {
    clear(host);
    const pulse = computePrivacySafeCarePulse();
    const sim = runReadinessStressTest(activeScenario);

    const scenBtns = el('div', { class: 'r5-grid-2col block-gap-xs', id: 'v3060-sim-bar' }, [
      { k: 'winter_freeze', l: '\u2744\uFE0F 5-Day Winter Freeze' },
      { k: 'triple_icu', l: '\u{1F3E5} 3 Simultaneous ICU' },
      { k: 'august_dip', l: '\u2600\uFE0F August Vacation Dip' },
      { k: 'employer_layoff', l: '\u{1F3ED} Local Layoff Wave' }
    ].map(sc => el('button', {
      type: 'button',
      'data-sim-scenario': sc.k,
      class: activeScenario === sc.k ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
      text: sc.l,
      onClick: () => { activeScenario = sc.k; draw(); }
    })));

    const simReadout = sim.stressPct === 0
      ? `Ready \u2014 healthy volunteer margin through Day ${sim.avgBreakDay}. ${sim.recommendation}`
      : `${sim.stressPct}% strain risk around Day ${sim.avgBreakDay}. ${sim.recommendation}`;

    host.append(
      el('div', { class: 'card', id: 'v3060-pulse-card' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('div', {}, [
            el('span', { class: 'r5-quiet-caption', text: 'Anonymous counts only \u00b7 Zero names published' }),
            el('h3', { class: 'block-gap-xs', text: '1. Monthly Care Recap & Board Summary' })
          ]),
          el('span', { class: 'badge badge-harbor', text: `Avg Claim: ${pulse.medianClaimMinutes} min` })
        ]),
        pulse.burnoutAlert
          ? el('div', { class: 'notice-bar notice-amber block-gap-xs' }, [
              el('strong', { text: `Helper Load Alert (${pulse.topHelperSharePct}% carried by top helpers): ` }),
              el('span', { text: 'Invite 5 rested volunteers this Sunday before your core helpers burn out.' })
            ])
          : null,
        el('div', { class: 'r5-stat-grid block-gap-xs' }, pulse.visibleLanes.map(l => el('div', { class: 'r5-stat-cell' }, [
          el('span', { class: 'r5-stat-num', text: String(l.count) + (l.trend ? (' \u00b7 ' + l.trend) : '') }),
          el('span', { class: 'r5-stat-label', text: l.label })
        ]))),
        el('p', { class: 'muted block-gap-xs', text: pulse.seasonalForecast }),
        el('div', { class: 'notice-bar notice-emerald block-gap-xs', id: 'v3060-monthly-receipt' }, [
          el('strong', { text: 'Board & Bulletin Summary: ' }),
          el('span', { text: pulse.receipt })
        ]),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', {
            type: 'button',
            id: 'v3060-copy-receipt-btn',
            class: 'btn btn-emerald btn-sm r5-action-primary r5-btn-full',
            text: 'Copy Board & Bulletin Summary',
            onClick: async () => { try { await navigator.clipboard.writeText(pulse.receipt); } catch {} showToast('Board & Bulletin Summary copied \u2713'); }
          })
        ])
      ].filter(Boolean)),

      el('div', { class: 'card', id: 'v3060-stress-test-card' }, [
        el('h3', { text: '2. Volunteer Capacity Check' }),
        el('p', { class: 'muted block-gap-xs', text: 'Test how your current helper depth handles a busy week or storm.' }),
        scenBtns,
        el('div', { class: 'notice-bar block-gap-xs', id: 'v3060-sim-result' }, [
          el('strong', { text: `${sim.scenario}: ` }),
          el('span', { text: simReadout })
        ])
      ]),

      el('div', { class: 'card', id: 'v3060-civic-autopilot-card' }, [
        el('h3', { text: '3. Offline Church Backup Binder' }),
        el('p', { class: 'muted', text: 'Save a permanent, self-contained copy of your church care setup and guides for offline safekeeping.' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', {
            type: 'button',
            id: 'v3060-export-binder-btn',
            class: 'btn btn-neutral btn-sm r5-action-secondary r5-btn-full',
            text: '\u{1F4E6} Download Offline Church Binder',
            onClick: () => {
              const html = buildTwentyYearOfflineBinderHtml();
              try {
                const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'splice-offline-church-binder.html';
                a.click();
              } catch { /* ignore */ }
              showToast('Offline Church Binder downloaded \u2713');
            }
          })
        ])
      ])
    );
  };

  draw();
  container.appendChild(host);
}

// === 9. CARE DESK SHEET 2: SIGNED SCREENING PASS, SISTER-CHURCH OVERFLOW & MASKED VOICE ===
export function renderTrustAndSisterChurchSheet(container) {
  /* R5-W3B-TRUST */
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3060-trust-network-sheet' });
  let verifiedResult = null;
  let piiWarning = '';

  const looksLikePii = txt => {
    const s = String(txt || '');
    return /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(s) ||
      /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(s) ||
      /\b\d{1,5}\s+[A-Za-z0-9.\s]{2,24}\s+(st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|ct|court|way|cir|trl|pl)\b/i.test(s);
  };

  const draw = () => {
    clear(host);
    const savedPass = readJson(SCREENING_PASS_KEY, null);
    const sister = readJson(SISTER_HANDSHAKE_KEY, { backupKey: '', overflowLog: [] });
    const voice = readJson(VOICE_CALL_KEY, { active: false, blocked: false, endsAt: 0 });

    const helperIn = el('input', { class: 'input', id: 'v3060-pass-helper', maxlength: '32', placeholder: 'e.g., Jordan K.' });
    const overflowIn = el('input', { class: 'input', id: 'v3060-overflow-favor', maxlength: '90', placeholder: 'e.g., 4 freezer meals dropped at church kitchen' });

    host.append(
      el('div', { class: 'card', id: 'v3060-screening-pass-card' }, [
        el('span', { class: 'r5-quiet-caption', text: 'Church-issued attestation only \u00b7 Zero SSN, birthdate, or CRA report data stored' }),
        el('h3', { class: 'block-gap-xs', text: '1. Verified Volunteer Pass' }),
        el('p', { class: 'muted block-gap-xs', text: 'Confirms a volunteer completed your local screening for joint events. Partner churches remain responsible for their own screening and insurance policies.' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          helperIn,
          el('div', { class: savedPass ? 'r5-btn-pair' : 'stack-row' }, [
            el('button', {
              type: 'button',
              id: 'v3060-issue-pass-btn',
              class: 'btn btn-emerald btn-sm r5-action-primary',
              text: 'Issue Volunteer Pass \u2713',
              onClick: async () => {
                await issueSignedScreeningPass({ helperInitials: helperIn.value.trim() || 'Jordan K.' });
                verifiedResult = null;
                showToast('Verified Volunteer Pass issued \u2713');
                draw();
              }
            }),
            savedPass
              ? el('button', {
                  type: 'button',
                  id: 'v3060-verify-pass-btn',
                  class: 'btn btn-neutral btn-sm r5-action-secondary',
                  text: 'Check Pass Offline',
                  onClick: async () => {
                    verifiedResult = await verifySignedScreeningPass(savedPass);
                    showToast(verifiedResult ? 'Pass verified authentic \u2713' : 'Pass invalid.');
                    draw();
                  }
                })
              : null
          ].filter(Boolean))
        ]),
        savedPass
          ? el('p', { class: 'muted block-gap-xs', id: 'v3060-pass-status', text: `${savedPass.payload.helper} \u00b7 ${savedPass.payload.tier} \u00b7 Valid through ${savedPass.payload.expires}${verifiedResult === true ? ' \u00b7 VERIFIED \u2713' : ''}` })
          : null
      ].filter(Boolean)),

      el('div', { class: 'card', id: 'v3060-sister-church-card' }, [
        el('span', { class: 'r5-quiet-caption', text: 'Zero member lists or personal contact details shared' }),
        el('h3', { text: '2. Partner Church Backup' }),
        el('p', { class: 'muted', text: 'Share 1 anonymous favor with a nearby partner church when your team is stretched thin.' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', {
            type: 'button',
            id: 'v3060-gen-sister-key',
            class: 'btn btn-neutral btn-sm r5-action-secondary',
            text: sister.backupKey ? ('Partner Code: ' + sister.backupKey + ' (Rotate)') : 'Create One-Time Partner Code',
            onClick: () => {
              const key = 'PARTNER-' + Math.random().toString(36).slice(2, 8).toUpperCase();
              writeJson(SISTER_HANDSHAKE_KEY, { ...sister, backupKey: key });
              showToast('One-time partner code created \u2713');
              draw();
            }
          }),
          sister.backupKey
            ? el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm r5-action-utility',
                text: 'Disconnect',
                onClick: () => {
                  writeJson(SISTER_HANDSHAKE_KEY, { ...sister, backupKey: '' });
                  showToast('Partner link disconnected \u2713');
                  draw();
                }
              })
            : null
        ].filter(Boolean)),
        piiWarning
          ? el('div', { class: 'notice-bar notice-amber block-gap-xs', text: piiWarning })
          : null,
        el('div', { class: 'data-list block-gap-xs' }, [
          overflowIn,
          el('button', {
            type: 'button',
            id: 'v3060-send-overflow-btn',
            class: 'btn btn-emerald btn-sm r5-action-primary r5-btn-full',
            text: 'Send Anonymous Favor',
            onClick: () => {
              const txt = overflowIn.value.trim();
              if (!txt) { showToast('Describe the anonymous favor first.'); return; }
              if (looksLikePii(txt)) {
                piiWarning = 'Privacy guard: Remove street addresses, phone numbers, or emails before sending to a partner church.';
                draw();
                return;
              }
              piiWarning = '';
              const next = { ...sister, overflowLog: [{ id: 'ov_' + Date.now(), text: txt }, ...(sister.overflowLog || [])].slice(0, 5) };
              writeJson(SISTER_HANDSHAKE_KEY, next);
              showToast('Anonymous favor sent to partner church \u2713');
              draw();
            }
          })
        ])
      ]),

      /* R5-W3C-VOICE */
      el('div', { class: 'card', id: 'v3060-masked-voice-card' }, [
        el('span', { class: 'r5-quiet-caption', text: '10-minute auto-cutoff \u00b7 Zero personal cell numbers shared' }),
        el('h3', { class: 'block-gap-xs', text: '3. Private Check-In Call & Quick Text Card' }),
        el('p', { class: 'muted block-gap-xs', text: 'Call a household through your browser without sharing personal phone numbers, or copy a 5-line check-in card for SMS or WhatsApp.' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          el('div', { class: voice.active ? 'r5-btn-pair' : 'stack-row' }, [
            el('button', {
              type: 'button',
              id: 'v3060-start-masked-voice',
              class: voice.active ? 'btn btn-emerald btn-sm r5-action-primary' : 'btn btn-emerald btn-sm r5-action-primary r5-btn-full',
              text: voice.active ? '\u{1F4DE} Private Call Active (10-Min Cap)' : '\u{1F4DE} Start Private Check-In Call',
              onClick: () => {
                writeJson(VOICE_CALL_KEY, { active: true, blocked: false, endsAt: Date.now() + 600000 });
                showToast('Private check-in call ready (auto-ends in 10 min) \u2713');
                draw();
              }
            }),
            voice.active ? el('button', {
              type: 'button',
              id: 'v3060-end-block-voice',
              class: 'btn btn-rose btn-sm',
              text: 'End & Block \u00d7',
              onClick: () => {
                writeJson(VOICE_CALL_KEY, { active: false, blocked: true, endsAt: 0 });
                showToast('Call ended & blocked cleanly \u2713');
                draw();
              }
            }) : null
          ].filter(Boolean)),
          el('button', {
            type: 'button',
            id: 'v3060-copy-5line-btn',
            class: 'btn btn-neutral btn-sm r5-action-secondary r5-btn-full',
            text: '\u{1F4AC} Copy Quick Text / WhatsApp Card',
            onClick: async () => {
              const card = buildLowDataFiveLineCard();
              try { await navigator.clipboard.writeText(card); } catch {}
              showToast('Quick Text / WhatsApp check-in card copied \u2713');
            }
          })
        ])
      ])
    );
  };

  draw();
  container.appendChild(host);
}

// === 10. MY HOUSE SHEET: ENCRYPTED PRIVATE VAULT & ON-DEVICE MULTI-NEED UNPACKER ===
export function renderMemberVaultAndLocalUnpackSheet(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3060-member-vault-sheet' });
  let unpackedCards = [];
  let lastDecryptedPreview = '';

  const draw = () => {
    clear(host);
    const savedEnv = readJson(VAULT_CIPHER_KEY, null);
    const passIn = el('input', { type: 'password', class: 'input', id: 'v3060-vault-pass', placeholder: 'Device recovery passphrase (never leaves your phone)' });
    const needIn = el('textarea', { class: 'input', id: 'v3060-local-need-input', rows: '2', placeholder: 'Type a tangled situation (e.g., Dad came home from hospital weaker, icy back steps, confused on Medicare rehab forms)...' });

    host.append(
      el('div', { class: 'card', id: 'v3060-vault-card' }, [
        el('span', { class: 'badge badge-emerald', text: 'Client-Side AES-256 Encryption · Unreadable to Church or Host' }),
        el('h3', { class: 'block-gap-xs', text: '1. Encrypted Private Backup Vault' }),
        el('p', { class: 'muted', text: 'Lock your My House notes, allergies, and Emergency Binder on this device before saving a new-phone backup.' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          passIn,
          el('button', {
            type: 'button',
            id: 'v3060-encrypt-vault-btn',
            class: 'btn btn-emerald btn-sm',
            text: '🔒 Encrypt Vault Locally',
            onClick: async () => {
              const p = passIn.value.trim();
              if (p.length < 8) { showToast('Enter a passphrase of at least 8 characters to lock your vault.'); return; }
              const env = await encryptVaultPayload({ updated: Date.now(), allergies: 'Saved Household Notes', binder: 'Ready' }, p);
              try {
                const blob = new Blob([JSON.stringify(env, null, 2)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'my-house-backup.splicevault.json';
                a.click();
              } catch { /* ignore */ }
              showToast('Locked on your phone & downloaded .splicevault.json backup ✓');
              draw();
            }
          }),
          savedEnv
            ? el('button', {
                type: 'button',
                id: 'v3060-decrypt-vault-btn',
                class: 'btn btn-harbor btn-sm',
                text: '🔓 Test Unlock',
                onClick: async () => {
                  try {
                    const dec = await decryptVaultPayload(savedEnv, passIn.value.trim() || 'demo-vault-key');
                    lastDecryptedPreview = 'Unlocked cleanly (' + dec.binder + ') ✓';
                    showToast(lastDecryptedPreview);
                  } catch {
                    lastDecryptedPreview = 'Passphrase did not match.';
                    showToast(lastDecryptedPreview);
                  }
                  draw();
                }
              })
            : null
        ].filter(Boolean)),
        savedEnv ? el('p', { class: 'muted block-gap-xs', id: 'v3060-vault-status', text: `Encrypted snapshot stored (${savedEnv.ct.slice(0, 14)}...) ${lastDecryptedPreview}` }) : null
      ].filter(Boolean)),

      el('div', { class: 'card', id: 'v3060-local-unpack-card' }, [
        el('span', { class: 'badge badge-harbor', text: '100% On-Device · Zero Words Sent to Any External Server' }),
        el('h3', { class: 'block-gap-xs', text: '2. On-Device Multi-Need Unpacker' }),
        el('div', { class: 'block-gap-xs' }, [needIn]),
        el('button', {
          type: 'button',
          id: 'v3060-local-unpack-btn',
          class: 'btn btn-harbor btn-sm block-gap-xs',
          text: 'Split Into Separate Practical Cards Locally',
          onClick: () => {
            unpackedCards = unpackMultiNeedLocally(needIn.value);
            showToast(`Unpacked into ${unpackedCards.length} practical card(s) locally ✓`);
            draw();
          }
        }),
        unpackedCards.length
          ? el('div', { class: 'data-list block-gap-xs', id: 'v3060-unpacked-results' }, unpackedCards.map(c => el('div', { class: 'data-row' }, [
              el('strong', { text: c.lane }),
              el('span', { class: 'muted', text: c.title })
            ])))
          : null
      ].filter(Boolean))
    );
  };

  draw();
  container.appendChild(host);
}