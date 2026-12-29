
function formatScrapedHoursHuman(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (!/\b(?:Mo|Tu|We|Th|Fr|Sa|Su)\s+\d{1,2}:\d{2}/i.test(s)) return s.slice(0, 90);
  const dayNames = { mo: 'Mon', tu: 'Tue', we: 'Wed', th: 'Thu', fr: 'Fri', sa: 'Sat', su: 'Sun' };
  const to12 = (hhmm) => {
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr || '0', 10);
    if (Number.isNaN(h)) return hhmm;
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return m ? `${h}:${String(m).padStart(2, '0')} ${ap}` : `${h} ${ap}`;
  };
  const entries = [];
  for (const part of s.split(/[,;\u00B7]+/)) {
    const m = part.trim().match(/^(Mo|Tu|We|Th|Fr|Sa|Su)\s+(\d{1,2}:\d{2})\s*[-\u2013]\s*(\d{1,2}:\d{2})$/i);
    if (!m) continue;
    entries.push({ d: dayNames[m[1].toLowerCase()], rng: `${to12(m[2])}\u2013${to12(m[3])}` });
  }
  if (!entries.length) return s.slice(0, 90);
  const grouped = [];
  for (const e of entries) {
    const prev = grouped[grouped.length - 1];
    if (prev && prev.rng === e.rng) prev.end = e.d;
    else grouped.push({ start: e.d, end: e.d, rng: e.rng });
  }
  return grouped.map(g => (g.start === g.end ? `${g.start} ${g.rng}` : `${g.start}\u2013${g.end} ${g.rng}`)).join(' \u00B7 ').slice(0, 90);
}
/**
 * Splice™ v21.1 — Watchtower Horizon Scanner, Shadow-Mode Backtester & HMAC Pack Signer
 * Covers Ideas 61–70 · Zero generative hot-path dependencies; human-signed release authority.
 */

import { synthesizeRecipePlan, evaluateRecipeOverrideHealth } from './recipe-engine.js';

export const WATCHED_FEDERAL_AGENCIES = Object.freeze([
  { code: 'IRS_26CFR1', agency: 'internal-revenue-service', cfrTitle: 26, topic: 'Charitable & 1099/501(r) Thresholds' },
  { code: 'VA_38CFR14', agency: 'veterans-affairs-department', cfrTitle: 38, topic: '38 CFR Part 14 Accredited VSO Representation' },
  { code: 'FCC_47CFR64', agency: 'federal-communications-commission', cfrTitle: 47, topic: 'TCPA Consent & Opt-Out Revocation Rules' },
  { code: 'FTC_16CFR312', agency: 'federal-trade-commission', cfrTitle: 16, topic: 'COPPA Under-13 Privacy Safeguards' }
]);

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'need', 'help', 'our', 'from', 'that', 'this',
  'have', 'can', 'who', 'some', 'any', 'looking', 'someone', 'church', 'neighbor'
]);

const ONET_KEYWORD_TO_ABCD = Object.freeze([
  { re: /\b(nurse|clinical|health|patient|rehab|elder|care)\b/i, chip: '72h Hospital-to-Home Checklist Buddy (Non-Clinical)' },
  { re: /\b(tax|account|audit|financial|budget|credit)\b/i, chip: '30-Min Mortgage Escrow & VITA Tax Checkup' },
  { re: /\b(grid|solar|hvac|electrical|weatheriz|repair|maint)\b/i, chip: 'Widow & Solo-Senior Safe Home Upkeep & Utility Audit' },
  { re: /\b(vehicle|fleet|mechanic|diesel|transport)\b/i, chip: 'Quarterly Preventive Oil/Brake/Battery Clinic' },
  { re: /\b(teach|special|autism|counsel|tutor|youth)\b/i, chip: 'School IEP & Age 17–21 Transition Runway Buddy' },
  { re: /\b(cyber|software|data|network|portal|it)\b/i, chip: 'Senior Scam-Shield & Benefits Portal Upload Buddy' }
]);

async function hmacSignHex(secret, payloadStr) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret || 'splice_watchtower_pack_secret_v21')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payloadStr));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeHexEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

// ============================================================================
// 1. Idea #61: FederalRegister.gov & 50-State Statutory Diff Watchdog
// ============================================================================
export async function scanFederalRegisterAndStateDiffs({
  fetchImpl = globalThis.fetch,
  sinceDate = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10),
  stateBillDiffs = [],
  mockFederalDocs = null
} = {}) {
  const proposals = [];
  let fedDocs = Array.isArray(mockFederalDocs) ? mockFederalDocs : [];

  if (!mockFederalDocs && typeof fetchImpl === 'function') {
    const agencyParams = WATCHED_FEDERAL_AGENCIES
      .map(a => `conditions[agencies][]=${encodeURIComponent(a.agency)}`)
      .join('&');
    const frUrl = `https://www.federalregister.gov/api/v1/documents.json?per_page=15&order=newest&conditions[publication_date][gte]=${encodeURIComponent(sinceDate)}&${agencyParams}`;
    try {
      const resp = await fetchImpl(frUrl, { headers: { Accept: 'application/json' } });
      if (resp.ok) {
        const json = await resp.json();
        fedDocs = Array.isArray(json?.results) ? json.results : [];
      }
    } catch { /* handled cleanly by Canary R2 vault */ }
  }

  for (const doc of fedDocs.slice(0, 12)) {
    const title = String(doc.title || '').trim();
    if (!title) continue;
    if (!/\b(charit|1099|exempt|veteran|accredit|consent|robocall|text|child|coppa|privacy|volunteer)\b/i.test(title)) {
      continue;
    }
    proposals.push({
      proposalId: `reg_fed_${String(doc.document_number || proposals.length).replace(/[^a-zA-Z0-9_-]/g, '')}`,
      kind: 'regulatory_diff',
      jurisdiction: 'US-FED',
      title: title.slice(0, 140),
      effectiveOn: doc.effective_on || doc.publication_date || sinceDate,
      primarySourceUrl: doc.html_url || 'https://www.federalregister.gov/',
      operationalNote: 'Church operational guardrail update only (not legal advice). Requires Founder review & HMAC signature.',
      leverageScore: 92
    });
  }

  for (const bill of (stateBillDiffs || [])) {
    if (!bill?.stateCode || !bill?.summary) continue;
    proposals.push({
      proposalId: `reg_st_${bill.stateCode}_${String(bill.billNumber || 'diff').replace(/[^a-zA-Z0-9]/g, '')}`,
      kind: 'state_statutory_diff',
      jurisdiction: String(bill.stateCode).toUpperCase().slice(0, 2),
      title: `${bill.stateCode} ${bill.billNumber || 'Statute'}: ${String(bill.summary).slice(0, 120)}`,
      effectiveOn: bill.effectiveOn || sinceDate,
      primarySourceUrl: bill.sourceUrl || 'https://openstates.org/',
      proposedPackDiff: { stateCode: bill.stateCode, field: bill.field || 'statutoryNotice', nextValue: bill.nextValue || bill.summary },
      operationalNote: 'Operational compliance pack diff — verify statutory citation before signing.',
      leverageScore: 89
    });
  }

  return proposals;
}

// ============================================================================
// 2. Idea #62: Zero-PII k-Anonymous "Unknown-Unknowns" Residual Clustering
// ============================================================================
export function sanitizeResidualPhrase(rawText) {
  const cleaned = String(rawText || '')
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/\b\d[\d\s().-]{4,}\b/g, ' ')
    .replace(/\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g, ' ')
    .toLowerCase()
    .replace(/[^a-z\s-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3 && !STOPWORDS.has(w))
    .slice(0, 3);
  return cleaned.join(' ');
}

export function clusterUnknownUnknownTokens(residualEvents = [], {
  minTenants = 3,
  minOccurrences = 15
} = {}) {
  const buckets = new Map();

  for (const ev of (residualEvents || [])) {
    const stem = sanitizeResidualPhrase(ev?.phrase || ev?.query || '');
    const tenantId = String(ev?.tenantId || '').trim();
    if (!stem || stem.split(' ').length < 2 || !tenantId) continue;

    if (!buckets.has(stem)) {
      buckets.set(stem, { stem, count: 0, tenants: new Set() });
    }
    const b = buckets.get(stem);
    b.count += Number(ev?.count || 1);
    b.tenants.add(tenantId);
  }

  const emerging = [];
  for (const b of buckets.values()) {
    if (b.tenants.size >= minTenants && b.count >= minOccurrences) {
      emerging.push({
        proposalId: `unk_${b.stem.replace(/\s+/g, '_').slice(0, 32)}`,
        kind: 'unknown_unknown_cluster',
        stem: b.stem,
        tenantQuorum: b.tenants.size,
        totalOccurrences: b.count,
        kAnonymous: true,
        suggestedTaxonomyCode: `NEED:EMERGING_${b.stem.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 28)}`,
        leverageScore: Math.min(95, 70 + b.tenants.size * 3 + Math.floor(b.count / 5))
      });
    }
  }

  return emerging.sort((a, b) => b.leverageScore - a.leverageScore);
}

// ============================================================================
// 3. Ideas #63 & #64: HSDS 3.0 + 211 Macro Surge & Quarterly O*NET Crosswalk
// ============================================================================
export function diffHsdsCivicFeedAnd211Pulse(currentAgencies = [], incomingHsds = [], pulse211 = []) {
  const byId = new Map((currentAgencies || []).map(a => [a.id, a]));
  const directoryDiffs = [];

  for (const inc of (incomingHsds || [])) {
    if (!inc?.id || !inc?.name) continue;
    const prev = byId.get(inc.id);
    if (!prev) {
      directoryDiffs.push({ action: 'add_agency', id: inc.id, name: inc.name, schedule: inc.schedule || 'Mon-Fri' });
    } else if (prev.schedule !== inc.schedule || prev.status !== inc.status || prev.phone !== inc.phone) {
      directoryDiffs.push({ action: 'update_agency', id: inc.id, name: inc.name, prevStatus: prev.status, nextStatus: inc.status || 'Open', schedule: inc.schedule });
    }
  }

  const macroSurges = (pulse211 || [])
    .filter(p => Number(p.baselinePer1k) > 0 && ((Number(p.currentPer1k) - Number(p.baselinePer1k)) / Number(p.baselinePer1k)) >= 0.25)
    .map(p => ({
      proposalId: `surge211_${p.zipOrRegion}_${p.category}`,
      kind: 'macro_211_surge',
      region: p.zipOrRegion,
      category: p.category,
      pctIncrease: Math.round(((Number(p.currentPer1k) - Number(p.baselinePer1k)) / Number(p.baselinePer1k)) * 100),
      leverageScore: 86
    }));

  return { directoryDiffs, macroSurges };
}

export function diffOnetOccupationCrosswalk(existingCodes = [], incomingOccupations = []) {
  const known = new Set(existingCodes || []);
  const additions = [];

  for (const occ of (incomingOccupations || [])) {
    if (!occ?.onetCode || known.has(occ.onetCode)) continue;
    const text = `${occ.title || ''} ${occ.skillsSummary || ''}`;
    const mappedChips = ONET_KEYWORD_TO_ABCD
      .filter(rule => rule.re.test(text))
      .map(rule => rule.chip);
    if (mappedChips.length) {
      additions.push({
        proposalId: `onet_${String(occ.onetCode).replace(/[^A-Za-z0-9]/g, '_')}`,
        kind: 'onet_crosswalk_addition',
        onetCode: occ.onetCode,
        title: occ.title,
        suggestedMosaicChips: mappedChips,
        leverageScore: 76
      });
    }
  }
  return additions;
}

// ============================================================================
// 4. Ideas #65 & #66: Lead-User Cross-Pollination & Cross-Silo Cascade Miner
// ============================================================================
export function extractLeadUserPlaybookCandidates(customPlaybooks = [], { minTenants = 3 } = {}) {
  const byPattern = new Map();
  for (const pb of (customPlaybooks || [])) {
    if (!pb?.patternKey || !pb?.tenantId || Number(pb.safetyFlags || 0) > 0) continue;
    if (Number(pb.completionRate || 0) < 0.85) continue;
    if (!byPattern.has(pb.patternKey)) {
      byPattern.set(pb.patternKey, { patternKey: pb.patternKey, title: pb.genericTitle || pb.patternKey, tenants: new Set(), avgCompletion: [] });
    }
    const g = byPattern.get(pb.patternKey);
    g.tenants.add(pb.tenantId);
    g.avgCompletion.push(Number(pb.completionRate));
  }

  const promoted = [];
  for (const g of byPattern.values()) {
    if (g.tenants.size >= minTenants) {
      const meanRate = g.avgCompletion.reduce((s, v) => s + v, 0) / g.avgCompletion.length;
      promoted.push({
        proposalId: `lead_${g.patternKey}`,
        kind: 'lead_user_template',
        title: g.title,
        corroboratingChurches: g.tenants.size,
        completionRate: Number(meanRate.toFixed(2)),
        leverageScore: 84
      });
    }
  }
  return promoted;
}

export function mineCrossSiloCascadeSequences(sequences = [], {
  minTenants = 3,
  minSupport = 15,
  minConditionalProb = 0.45,
  minLift = 1.8
} = {}) {
  const totalHouseholds = Math.max(1, sequences.length);
  const fromCounts = new Map();
  const toCounts = new Map();
  const pairStats = new Map();

  for (const seq of (sequences || [])) {
    if (!seq?.tenantId || !seq?.fromCode || !seq?.toCode) continue;
    if (Number(seq.deltaDays ?? 999) > 90) continue;
    fromCounts.set(seq.fromCode, (fromCounts.get(seq.fromCode) || 0) + 1);
    toCounts.set(seq.toCode, (toCounts.get(seq.toCode) || 0) + 1);

    const key = `${seq.fromCode}=>${seq.toCode}`;
    if (!pairStats.has(key)) {
      pairStats.set(key, { fromCode: seq.fromCode, toCode: seq.toCode, count: 0, tenants: new Set() });
    }
    const p = pairStats.get(key);
    p.count += 1;
    p.tenants.add(seq.tenantId);
  }

  const discovered = [];
  for (const p of pairStats.values()) {
    if (p.tenants.size < minTenants || p.count < minSupport) continue;
    const condProb = p.count / Math.max(1, fromCounts.get(p.fromCode) || 1);
    const baseProb = (toCounts.get(p.toCode) || 1) / totalHouseholds;
    const lift = condProb / Math.max(0.01, baseProb);

    if (condProb >= minConditionalProb && lift >= minLift) {
      discovered.push({
        proposalId: `casc_${p.fromCode}_${p.toCode}`.replace(/[^A-Za-z0-9_]/g, '_').slice(0, 48),
        kind: 'discovered_cascade_amplifier',
        fromCode: p.fromCode,
        toCode: p.toCode,
        supportCount: p.count,
        tenantQuorum: p.tenants.size,
        conditionalProb: Number(condProb.toFixed(2)),
        liftRatio: Number(lift.toFixed(2)),
        leverageScore: 88
      });
    }
  }
  return discovered;
}

// ============================================================================
// 5. Ideas #67 & #68: 90-Day Replay, 14-Day Shadow Scorer & Self-Pruning Governor
// ============================================================================
export function runHistoricalReplayBacktest(candidateRecipe, historicalCases = []) {
  let firedCount = 0;
  let fullPrimaryMatchCount = 0;
  let breached85CapCount = 0;

  for (const c of (historicalCases || [])) {
    const res = synthesizeRecipePlan({
      recipe: candidateRecipe,
      householdGraph: c.householdGraph,
      candidateHelpers: c.candidateHelpers || [],
      evalContext: c.evalContext || {}
    });
    if (!res.matched) continue;
    firedCount += 1;

    const allSeatsCovered = (res.seatAssignments || []).every(s => s.status === 'whisper_stage_1');
    if (allSeatsCovered) fullPrimaryMatchCount += 1;

    // Double-verify zero primary helpers breached their 85% usable Care-Point cap
    for (const s of (res.seatAssignments || [])) {
      for (const prim of (s.stage1Primaries || [])) {
        const helperObj = (c.candidateHelpers || []).find(h => h.memberHash === prim.memberHash);
        if (helperObj) {
          const cap85 = 0.85 * (Number(helperObj.monthlyPointsMax) || 15);
          if ((Number(helperObj.pointsAllocated) || 0) + Number(s.care_points_cost || 1.5) > cap85 + 1e-6) {
            breached85CapCount += 1;
          }
        }
      }
    }
  }

  const primaryMatchRate = firedCount > 0 ? Number((fullPrimaryMatchCount / firedCount).toFixed(2)) : 1.0;
  return {
    recipeId: candidateRecipe?.recipe_id || 'unknown',
    casesEvaluated: historicalCases.length,
    firedCount,
    fullPrimaryMatchCount,
    primaryMatchRate,
    breached85CapCount,
    safeToPromote: breached85CapCount === 0 && primaryMatchRate >= 0.70
  };
}

export function evaluateShadowModeAlignment(shadowComparisons = []) {
  const total = shadowComparisons.length;
  if (!total) return { total: 0, alignedCount: 0, alignmentRate: 1.0, readyForLive: false };
  const alignedCount = shadowComparisons.filter(c =>
    Array.isArray(c.shadowTop3Hashes) && c.shadowTop3Hashes.includes(c.humanChosenHash)
  ).length;
  const alignmentRate = Number((alignedCount / total).toFixed(2));
  return {
    total,
    alignedCount,
    alignmentRate,
    readyForLive: total >= 5 && alignmentRate >= 0.75
  };
}

export function auditSelfPruningAndOverrides(telemetryItems = []) {
  const flags = [];
  for (const item of (telemetryItems || [])) {
    const ovHealth = evaluateRecipeOverrideHealth(item.runs || []);
    if (ovHealth.needsThresholdTune) {
      flags.push({
        itemId: item.itemId,
        action: 'tune_threshold',
        reason: `Care Lead override rate ${(ovHealth.overrideRate * 100).toFixed(0)}% exceeds 30% ceiling across ${ovHealth.totalRuns} runs.`
      });
    } else if (Number(item.daysObserved || 0) >= 180 && Number(item.activationRate || 0) < 0.01) {
      flags.push({
        itemId: item.itemId,
        action: 'archive_candidate',
        reason: `Activation rate below 1% across ${item.daysObserved} days — archive candidate to keep UI lean.`
      });
    }
  }
  return flags;
}

// ============================================================================
// 6. Idea #69: External Contract Canary & R2 / KV Last-Known-Good Vault
// ============================================================================
export async function verifyUpstreamCanaryWithVault({
  env,
  feedKey,
  fetchLiveFn,
  validateSchemaFn
}) {
  const vaultKey = `watchtower_lkg:${feedKey}`;
  try {
    const liveData = await fetchLiveFn();
    if (!validateSchemaFn(liveData)) {
      throw new Error('upstream_schema_drift');
    }
    const serialized = JSON.stringify({ savedAt: new Date().toISOString(), data: liveData });
    if (env?.SPLICE_R2 && typeof env.SPLICE_R2.put === 'function') {
      await env.SPLICE_R2.put(vaultKey, serialized).catch(() => {});
    }
    if (env?.SPLICE_KV && typeof env.SPLICE_KV.put === 'function') {
      await env.SPLICE_KV.put(vaultKey, serialized, { expirationTtl: 15552000 }).catch(() => {});
    }
    return { ok: true, source: 'live', fallbackActive: false, data: liveData };
  } catch (err) {
    let rawSnap = null;
    if (env?.SPLICE_R2 && typeof env.SPLICE_R2.get === 'function') {
      const obj = await env.SPLICE_R2.get(vaultKey).catch(() => null);
      if (obj && typeof obj.text === 'function') rawSnap = await obj.text();
    }
    if (!rawSnap && env?.SPLICE_KV && typeof env.SPLICE_KV.get === 'function') {
      rawSnap = await env.SPLICE_KV.get(vaultKey).catch(() => null);
    }
    if (rawSnap) {
      const parsed = JSON.parse(rawSnap);
      return {
        ok: true,
        source: 'r2_last_known_good',
        fallbackActive: true,
        driftReason: String(err?.message || 'upstream_unreachable'),
        savedAt: parsed.savedAt,
        data: parsed.data
      };
    }
    return { ok: false, source: 'none', fallbackActive: false, driftReason: String(err?.message || 'no_snapshot') };
  }
}

// ============================================================================
// 7. Idea #70: Top-5 Monthly Founder Command Brief & HMAC-SHA256 Pack Signer
// ============================================================================
export function compileMonthlyFounderBrief({
  regulatoryProposals = [],
  unknownClusters = [],
  macroSurges = [],
  cascadeProposals = [],
  leadUserTemplates = [],
  onetAdditions = [],
  pruningFlags = []
} = {}) {
  const allCandidates = [
    ...regulatoryProposals,
    ...unknownClusters,
    ...cascadeProposals,
    ...macroSurges,
    ...leadUserTemplates,
    ...onetAdditions
  ].sort((a, b) => (Number(b.leverageScore) || 0) - (Number(a.leverageScore) || 0));

  return {
    generatedAt: new Date().toISOString(),
    totalSignalsScanned: allCandidates.length,
    top5Decisions: allCandidates.slice(0, 5),
    deferredBacklogCount: Math.max(0, allCandidates.length - 5),
    pruningAndOverrideFlags: pruningFlags.slice(0, 10)
  };
}

export async function signWatchtowerPack(env, {
  packType = 'recipes',
  version = '21.1.0',
  releaseMode = 'LIVE',
  signedBy = 'Founder',
  payload = {}
} = {}) {
  const secret = env?.PACK_SIGNING_SECRET || env?.SESSION_HMAC_SECRET || env?.HASH_PEPPER || 'splice_watchtower_pack_secret_v21';
  const issuedAt = new Date().toISOString();
  const canonicalBody = JSON.stringify({ packType, version, releaseMode, issuedAt, payload });
  const signature = await hmacSignHex(secret, canonicalBody);
  return {
    algorithm: 'HMAC-SHA256',
    packType,
    version,
    releaseMode,
    signedBy,
    issuedAt,
    payload,
    signature
  };
}

export async function verifySignedWatchtowerPack(env, envelope) {
  if (!envelope || typeof envelope !== 'object' || !envelope.signature) return false;
  const secret = env?.PACK_SIGNING_SECRET || env?.SESSION_HMAC_SECRET || env?.HASH_PEPPER || 'splice_watchtower_pack_secret_v21';
  const canonicalBody = JSON.stringify({
    packType: envelope.packType,
    version: envelope.version,
    releaseMode: envelope.releaseMode,
    issuedAt: envelope.issuedAt,
    payload: envelope.payload
  });
  const expected = await hmacSignHex(secret, canonicalBody);
  return timingSafeHexEqual(envelope.signature, expected);
}

// ============================================================================
// 8. v23.2.0 Automated Watchtower AI Horizon Radar, Declarative Web Push & Founder Email Digest
// ============================================================================
export const WATCHED_TECH_FEEDS = Object.freeze([
  { id: 'cf_changelog', label: 'Cloudflare Workers / D1 / Workflows Changelog', url: 'https://developers.cloudflare.com/changelog/rss/index.xml' },
  { id: 'webkit_blog', label: 'WebKit / Safari PWA & WebAuthn Updates', url: 'https://webkit.org/feed/' }
]);

const TECH_RELEVANCE_RE =
  /\b(d1|sqlite|workers\s+ai|workflows|webauthn|passkey|prf|declarative\s+web\s+push|web\s+push|service\s+worker|indexeddb|turnstile|1099|tcpa|coppa|accessibility|wcag)\b/i;

export function parseRssItemsBounded(xmlText = "", sourceLabel = "Tech Feed", maxItems = 6) {
  const items = [];
  const raw = String(xmlText || "").slice(0, 120000);
  const blocks = raw.match(/<(?:item|entry)[\s>][\s\S]*?<\/(?:item|entry)>/gi) || [];
  for (const blk of blocks) {
    const titleMatch = blk.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = blk.match(/<link[^>]*href=["']([^"']+)["']/i) || blk.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const cleanTitle = String(titleMatch?.[1] || "")
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (!cleanTitle || !TECH_RELEVANCE_RE.test(cleanTitle)) continue;
    const cleanUrl = String(linkMatch?.[1] || "https://developers.cloudflare.com/changelog/").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
    items.push({
      proposalId: "tech_" + cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 34),
      kind: 'platform_capability_upgrade',
      jurisdiction: sourceLabel,
      title: cleanTitle.slice(0, 140),
      effectiveOn: new Date().toISOString().slice(0, 10),
      primarySourceUrl: cleanUrl.slice(0, 180),
      packType: "recipes",
      operationalNote: sourceLabel + " advancement matched Splice edge/PWA stack — review for potential upgrade.",
      leverageScore: 85
    });
    if (items.length >= maxItems) break;
  }
  return items;
}

export function buildDeclarativeWebPushPayload({
  title = "Splice Care Update",
  body = "Open your church Care Porch to view details.",
  navigateUrl = "https://www.splicetogether.com/",
  badgeCount = 1
} = {}) {
  return {
    web_push: 8030,
    notification: {
      title: String(title || "Splice Care Update").slice(0, 72),
      body: String(body || "").slice(0, 180),
      navigate: String(navigateUrl || "https://www.splicetogether.com/"),
      lang: "en",
      dir: "ltr",
      app_badge: Math.max(0, Number(badgeCount) || 0),
      mutable: false
    }
  };
}

function buildRfc5322Mime({ from, to, subject, textBody }) {
  const cleanSubj = String(subject || "Splice Update").replace(/[\r\n]+/g, " ").slice(0, 160);
  return [
    `From: Splice Watchtower <${from}>`,
    `To: <${to}>`,
    `Subject: ${cleanSubj}`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "",
    String(textBody || "")
  ].join("\r\n");
}

export async function dispatchOutboundEmail(env, { to, subject, textBody, fetchImpl = globalThis.fetch } = {}) {
  const recipient = String(to || "").trim();
  if (!recipient || !recipient.includes("@")) return { ok: false, channel: "invalid_recipient" };
  const fromAddr = env?.SUPPORT_FROM_EMAIL || "support@splicetogether.com";

  // 1. Cloudflare Native Email Binding (env.OUTBOUND_EMAIL or env.FOUNDER_EMAIL when recipient matches)
  const cfBinding = env?.OUTBOUND_EMAIL || (recipient.toLowerCase() === String(env?.FOUNDER_ALERT_EMAIL || "ben@splicetogether.com").toLowerCase() ? env?.FOUNDER_EMAIL : null);
  if (cfBinding && typeof cfBinding.send === "function") {
    try {
      const rawMime = buildRfc5322Mime({ from: fromAddr, to: recipient, subject, textBody });
      await cfBinding.send({ from: fromAddr, to: recipient, raw: rawMime });
      return { ok: true, channel: "cloudflare_send_email" };
    } catch { /* fall through to HTTP relay */ }
  }

  // 2. Resend / Purelymail HTTP Bridge / Custom Webhook Relay
  if (env?.RESEND_API_KEY && typeof fetchImpl === "function") {
    try {
      const r = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: `Splice <${fromAddr}>`, to: [recipient], subject, text: textBody })
      });
      if (r.ok) return { ok: true, channel: "resend_https" };
    } catch {}
  }
  if (env?.EMAIL_RELAY_URL && typeof fetchImpl === "function") {
    try {
      const r = await fetchImpl(env.EMAIL_RELAY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from: fromAddr, to: recipient, subject, text: textBody })
      });
      if (r.ok) return { ok: true, channel: "email_relay_webhook" };
    } catch {}
  }
  return { ok: false, channel: "queued_in_console" };
}

export async function dispatchFounderAlert(env, { subject, textBody, fetchImpl = globalThis.fetch } = {}) {
  const founderEmail = env?.FOUNDER_ALERT_EMAIL || "ben@splicetogether.com";
  const emailRes = await dispatchOutboundEmail(env, { to: founderEmail, subject, textBody, fetchImpl });
  let webhookSent = false;
  if (env?.FOUNDER_WEBHOOK_URL && typeof fetchImpl === "function") {
    try {
      const wr = await fetchImpl(env.FOUNDER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `${subject}\n\n${textBody}` })
      });
      webhookSent = Boolean(wr?.ok);
    } catch {}
  }
  return { ok: Boolean(emailRes.ok || webhookSent), channel: emailRes.ok ? emailRes.channel : (webhookSent ? "founder_webhook" : "d1_founder_console") };
}

export async function runWatchtowerHorizonRadarScan(env, {
  fetchImpl = globalThis.fetch,
  triggerSource = "weekly_cron",
  mockFederalDocs = null,
  mockTechProposals = null
} = {}) {
  // 1. Regulatory & Statutory Horizon (IRS, FCC, FTC, VA)
  const regulatoryProposals = await scanFederalRegisterAndStateDiffs({ fetchImpl, mockFederalDocs }).catch(() => []);

  // 2. Platform, Cloudflare & Browser Standards Horizon
  let techProposals = Array.isArray(mockTechProposals) ? [...mockTechProposals] : [];
  if (!mockTechProposals && typeof fetchImpl === "function") {
    for (const feed of WATCHED_TECH_FEEDS) {
      const canary = await verifyUpstreamCanaryWithVault({
        env,
        feedKey: feed.id,
        fetchLiveFn: async () => {
          const ctrl = typeof AbortController === "function" ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => ctrl.abort(), 4200) : null;
          try {
            const resp = await fetchImpl(feed.url, ctrl ? { signal: ctrl.signal } : {});
            if (!resp.ok) throw new Error("http_" + resp.status);
            return await resp.text();
          } finally {
            if (timer) clearTimeout(timer);
          }
        },
        validateSchemaFn: txt => typeof txt === "string" && txt.length > 60
      });
      if (canary.ok && typeof canary.data === "string") {
        techProposals.push(...parseRssItemsBounded(canary.data, feed.label, 3));
      }
    }
  }

  // 3. Internal k-Anonymous Search Misses, Builder Feedback & New Self-Serve Churches
  const residuals = env?.SPLICE_KV ? (await env.SPLICE_KV.get("watchtower:residuals", "json").catch(() => [])) : [];
  const unknownClusters = clusterUnknownUnknownTokens(Array.isArray(residuals) ? residuals : []);

  let openFeedback = [];
  let newChurches = [];
  if (env?.DB && typeof env.DB.prepare === "function") {
    const dbPrimary = typeof env.DB.withSession === "function" ? env.DB.withSession("first-primary") : env.DB;
    const fbRes = await dbPrimary.prepare(
      "SELECT feedback_id AS feedbackId, tenant_id AS tenantId, sender_role AS senderRole, message_text AS messageText FROM feedback_suggestions WHERE lane = 'founder_product' AND status = 'open' ORDER BY created_at DESC LIMIT 10"
    ).all().catch(() => ({ results: [] }));
    openFeedback = fbRes.results || [];

    const chRes = await dbPrimary.prepare(
      "SELECT id, name, state_code AS stateCode, size_tier AS sizeTier, created_at AS createdAt FROM tenants WHERE id NOT IN ('westbridge', 'grace') ORDER BY created_at DESC LIMIT 10"
    ).all().catch(() => ({ results: [] }));
    newChurches = chRes.results || [];
  }

  const brief = compileMonthlyFounderBrief({
    regulatoryProposals: [...regulatoryProposals, ...techProposals],
    unknownClusters
  });

  // 4. Workers AI (env.AI) Executive Upgrade Synthesis (with 100% deterministic fallback)
  const headlineList = brief.top5Decisions.map(d => `- [${d.kind}] ${d.title}`).join("\n");
  const fbList = openFeedback.slice(0, 4).map(f => `- [${f.senderRole}] ${f.messageText}`).join("\n");
  let aiSummary = [
    `Scanned ${brief.totalSignalsScanned} external regulatory/platform signals, ${openFeedback.length} open builder note(s), and ${newChurches.length} live provisioned church(es).`,
    brief.top5Decisions[0] ? `Top Horizon Item: ${brief.top5Decisions[0].title}.` : "No urgent statutory or platform breaking changes detected this week.",
    openFeedback[0] ? `Latest Pastor/User Note: "${openFeedback[0].messageText}".` : "Builder feedback inbox is clear."
  ].join(" ");

  if (env?.AI && typeof env.AI.run === "function" && (brief.top5Decisions.length > 0 || openFeedback.length > 0)) {
    try {
      const aiResp = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        max_tokens: 220,
        messages: [
          { role: "system", content: "You are the Splice Church Care CTO Horizon Scout. Summarize in 3 crisp plain-English sentences which platform, tax/regulatory, or pastor feedback item deserves founder attention this week. Zero hype." },
          { role: "user", content: `Horizon Signals:\n${headlineList || "None"}\n\nOpen User/Pastor Notes:\n${fbList || "None"}\n\nProvisioned Churches: ${newChurches.length}` }
        ]
      });
      const candidateText = String(aiResp?.response || "").trim();
      if (candidateText.length >= 25) aiSummary = candidateText.slice(0, 700);
    } catch { /* deterministic fallback preserved */ }
  }

  // 5. Dispatch Monday / On-Demand Digest to ben@splicetogether.com & Persist in D1 + KV
  const dateStr = new Date().toISOString().slice(0, 10);
  const digestBody = [
    `SPLICE WATCHTOWER HORIZON DIGEST (${dateStr} · ${triggerSource})`,
    "==========================================================",
    "",
    "EXECUTIVE SUMMARY:",
    aiSummary,
    "",
    `LIVE SELF-SERVE CHURCHES (${newChurches.length}):`,
    newChurches.length ? newChurches.map(c => `  - ${c.name} (?church=${c.id} · ${c.stateCode} · ${c.sizeTier})`).join("\n") : "  - None yet beyond demo sandboxes.",
    "",
    `OPEN BUILDER FEEDBACK (${openFeedback.length}):`,
    openFeedback.length ? openFeedback.map(f => `  - [${f.senderRole} @ ${f.tenantId}] ${f.messageText}`).join("\n") : "  - Zero unarchived notes.",
    "",
    "WEEKLY SWOT SNAPSHOT:",
    `  - STRENGTHS: ${newChurches.length} live self-serve church(es); 8-axis ChurchDNA + Contradiction Firewall active.`,
    `  - WEAKNESSES: ${openFeedback.length} open user/pastor note(s); ${unknownClusters.length} recurring unmet search pattern(s).`,
    `  - OPPORTUNITIES: ${brief.top5Decisions.length} platform/civic horizon signal(s) queued for upgrade review.`,
    `  - THREATS: Automated 4-hour CISA KEV + Cloudflare Deprecation pager active.`,
    "",
    `TOP HORIZON PROPOSALS (${brief.top5Decisions.length}):`,
    brief.top5Decisions.length ? brief.top5Decisions.map(d => `  - (${d.leverageScore}) ${d.title} -> ${d.primarySourceUrl || ""}`).join("\n") : "  - All watched federal & platform feeds steady.",
    "",
    "Review & sign packs at: https://www.splicetogether.com/?ops=1"
  ].join("\n");

  const alertRes = await dispatchFounderAlert(env, {
    subject: `[Splice Watchtower] Weekly Horizon & Feedback Brief (${brief.top5Decisions.length} signals, ${openFeedback.length} notes)`,
    textBody: digestBody,
    fetchImpl
  });

  const runId = "wtr_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
  const record = {
    runId,
    triggerSource,
    signalsFound: brief.totalSignalsScanned,
    newChurchesCount: newChurches.length,
    openFeedbackCount: openFeedback.length,
    aiSummary,
    top5Decisions: brief.top5Decisions,
    digestDispatched: Boolean(alertRes.ok),
    deliveryChannel: alertRes.channel,
    createdAt: new Date().toISOString()
  };

  if (env?.DB && typeof env.DB.prepare === "function") {
    const dbPrimary = typeof env.DB.withSession === "function" ? env.DB.withSession("first-primary") : env.DB;
    await dbPrimary.prepare(
      "CREATE TABLE IF NOT EXISTS watchtower_radar_runs (run_id TEXT PRIMARY KEY, trigger_source TEXT NOT NULL DEFAULT 'weekly_cron', signals_found INTEGER NOT NULL DEFAULT 0, new_churches_count INTEGER NOT NULL DEFAULT 0, open_feedback_count INTEGER NOT NULL DEFAULT 0, ai_summary TEXT NOT NULL, proposals_json TEXT NOT NULL DEFAULT '[]', digest_dispatched INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')))"
    ).run().catch(() => {});
    await dbPrimary.prepare(
      "INSERT INTO watchtower_radar_runs (run_id, trigger_source, signals_found, new_churches_count, open_feedback_count, ai_summary, proposals_json, digest_dispatched, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))"
    ).bind(runId, triggerSource, record.signalsFound, record.newChurchesCount, record.openFeedbackCount, aiSummary, JSON.stringify(brief.top5Decisions), record.digestDispatched ? 1 : 0).run().catch(() => {});
  }
  if (env?.SPLICE_KV && typeof env.SPLICE_KV.put === "function") {
    await env.SPLICE_KV.put("watchtower:latest_radar_digest", JSON.stringify(record), { expirationTtl: 2592000 }).catch(() => {});
  }

  return record;
}

// ============================================================================
// 9. v23.2.0 Deep Public Church Website Auto-Fill Crawler (RFC 9309 + JSON-LD + OpenGraph + App/ICS Discovery)
// ============================================================================
const VALID_US_STATES_SET = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
  'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
  'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'
]);

export function isSafePublicHttpsChurchUrl(rawUrl) {
  try {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return null;
    const u = new URL(trimmed);
    if (u.protocol !== "https:") return null;
    if (u.username || u.password) return null;
    if (u.port && u.port !== "443") return null;
    const host = u.hostname.toLowerCase();
    if (!host || !host.includes(".") || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".arpa") || host.startsWith("[")) {
      return null;
    }
    const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4) {
      const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
      if (a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 100 && b >= 64 && b <= 127) || a >= 224) {
        return null;
      }
    }
    return u;
  } catch {
    return null;
  }
}

function decodeBasicEntities(str = "") {
  return String(str || "")
    .replace(/&amp;/gi, "&")
    .replace(/&apos;|&#39;|&#x27;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&ndash;|&#8211;/gi, "-")
    .replace(/&mdash;|&#8212;/gi, " - ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanChurchTitle(raw = "") {
  return decodeBasicEntities(raw)
    .replace(/\s*[-|\u2013\u2014\u00B7]\s*(?:Home|Welcome|Official[^|]*|Main|Index).*$/i, "")
    .replace(/^Welcome\s+to\s+/i, "")
    .trim()
    .slice(0, 72);
}

function mapHexToBrandAccent(hexStr = "") {
  const m = String(hexStr || "").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return "";
  const raw = m[1].length === 3 ? m[1].split("").map(c => c + c).join("") : m[1];
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  const palettes = [
    { id: "evergreen", r: 35, g: 83, b: 71 },
    { id: "navy", r: 39, g: 66, b: 99 },
    { id: "sage", r: 68, g: 98, b: 74 },
    { id: "amber", r: 142, g: 82, b: 34 },
    { id: "terracotta", r: 163, g: 77, b: 44 }
  ];
  let best = "evergreen";
  let bestDist = Infinity;
  for (const p of palettes) {
    const d = (r - p.r) ** 2 + (g - p.g) ** 2 + (b - p.b) ** 2;
    if (d < bestDist) { bestDist = d; best = p.id; }
  }
  return best;
}

export function extractPublicChurchMetadataFromHtml(rawHtml = "", pageUrl = "https://example.org") {
  const html = String(rawHtml || "").slice(0, 240000);
  let targetHost = "church";
  try { targetHost = new URL(pageUrl).hostname.replace(/^www\./i, ""); } catch {}

  let churchName = "";
  const GENERIC_CHURCH_TITLE_RE = /^(?:home|homepage|welcome|welcome home|index|main|church|start|about|about us|plan a visit|visit us|watch live|live|giving|give|contact|contact us|log ?in|sign ?in)$/i;
  const pickNonGenericChurchName = raw => {
    const str = String(raw || "").trim();
    if (!str) return "";
    const parts = str.split(/\s*[|\u2013\u2014\u2022\u00B7:]\s*|\s+-\s+/).map(p => p.trim()).filter(Boolean);
    if (parts.length > 1) {
      for (const part of parts) {
        const candidate = cleanChurchTitle(part);
        if (candidate && candidate.length >= 3 && !GENERIC_CHURCH_TITLE_RE.test(candidate)) return candidate;
      }
    }
    const direct = cleanChurchTitle(str);
    if (direct && direct.length >= 3 && !GENERIC_CHURCH_TITLE_RE.test(direct)) return direct;
    return "";
  };
  let city = "";
  let stateCode = "";
  let zipCode = "";
  let phone = "";
  let publicEmail = "";
  let serviceTimes = "";

  // 1. Parse Schema.org JSON-LD blocks (Church, PlaceOfWorship, Organization, LocalBusiness, Event)
  const ldBlocks = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  const inspectLdNode = node => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(inspectLdNode); return; }
    if (Array.isArray(node["@graph"])) inspectLdNode(node["@graph"]);
    const t = String(Array.isArray(node["@type"]) ? node["@type"].join(" ") : (node["@type"] || ""));
    if (/Church|PlaceOfWorship|Organization|LocalBusiness|CivicStructure/i.test(t)) {
      if (!churchName && typeof node.name === "string") churchName = pickNonGenericChurchName(node.name);
      if (!phone && typeof node.telephone === "string") phone = decodeBasicEntities(node.telephone).slice(0, 28);
      if (!publicEmail && typeof node.email === "string") publicEmail = node.email.replace(/^mailto:/i, "").trim().slice(0, 110);
      const addr = Array.isArray(node.address) ? node.address[0] : node.address;
      if (addr && typeof addr === "object") {
        if (!city && typeof addr.addressLocality === "string") city = decodeBasicEntities(addr.addressLocality).slice(0, 45);
        const st = String(addr.addressRegion || "").trim().toUpperCase().slice(0, 2);
        if (!stateCode && VALID_US_STATES_SET.has(st)) stateCode = st;
        if (!zipCode && typeof addr.postalCode === "string") zipCode = String(addr.postalCode).trim().slice(0, 10);
      }
      if (!serviceTimes && typeof node.openingHours === "string") serviceTimes = formatScrapedHoursHuman(decodeBasicEntities(node.openingHours));
      if (!serviceTimes && Array.isArray(node.openingHours)) serviceTimes = formatScrapedHoursHuman(decodeBasicEntities(node.openingHours.join(", ")));
    }
  };
  for (const blk of ldBlocks.slice(0, 8)) {
    const inner = blk.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "").trim();
    try { inspectLdNode(JSON.parse(inner)); } catch {}
  }

  // 2. OpenGraph, theme-color & <title> fallbacks
  const metaTag = (attrName, attrVal) => {
    const re1 = new RegExp(`<meta[^>]*${attrName}=["']${attrVal}["'][^>]*content=["']([^"']+)["']`, "i");
    const re2 = new RegExp(`<meta[^>]*content=["']([^"']+)["'][^>]*${attrName}=["']${attrVal}["']`, "i");
    return (html.match(re1)?.[1] || html.match(re2)?.[1] || "").trim();
  };
  if (!churchName) churchName = pickNonGenericChurchName(metaTag("property", "og:site_name")) || pickNonGenericChurchName(metaTag("property", "og:title"));
  if (!churchName) {
    const tMatch = html.match(/<title[^>]*>([^<]{2,110})<\/title>/i);
    if (tMatch) churchName = pickNonGenericChurchName(tMatch[1]);
  }
  if (!churchName) {
    churchName = targetHost.split(".")[0].replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase()).slice(0, 64);
  }
  const brandAccent = mapHexToBrandAccent(metaTag("name", "theme-color")) || "evergreen";

  // 3. Tel / Mailto / Visible Address & Service-Times Extraction
  if (!phone) {
    const telHref = html.match(/href=["']tel:([^"'?#]+)["']/i);
    if (telHref) {
      const digits = decodeURIComponent(telHref[1]).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
      if (digits.length === 10) phone = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
  }
  const plainText = decodeBasicEntities(
    html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  );
  if (!phone) {
    const pm = plainText.match(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/);
    if (pm) phone = pm[0].trim();
  }
  if (!publicEmail) {
    const mailMatch = html.match(/href=["']mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
    if (mailMatch && !/example\.com|sentry|wixpress|squarespace|wordpress/i.test(mailMatch[1])) {
      publicEmail = mailMatch[1].trim().slice(0, 110);
    }
  }
  if (!city || !stateCode || !zipCode) {
    const FULL_STATE_MAP = {
      alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT", delaware: "DE",
      florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY",
      louisiana: "LA", maine: "ME", maryland: "MD", massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO",
      montana: "MT", nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY",
      "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA", "rhode island": "RI",
      "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT", virginia: "VA",
      washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY"
    };
    const addrRe = /\b([A-Z][a-zA-Z .'-]{1,30}),\s*(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\s+(\d{5})(?:-\d{4})?\b/;
    const am = plainText.match(addrRe);
    if (am) {
      const rawCity = am[1].trim().split(/\s+/).slice(-3).join(" ");
      if (!city) city = rawCity.slice(0, 45);
      if (!stateCode) stateCode = am[2];
      if (!zipCode) zipCode = am[3];
    } else {
      const fullStateNames = Object.keys(FULL_STATE_MAP).join("|");
      const fullRe = new RegExp(`\\b([A-Z][a-zA-Z .\x27-]{1,28}),\\s*(${fullStateNames})(?:\\s+(\\d{5}))?\\b`, "i");
      const fm = plainText.match(fullRe);
      if (fm) {
        const rawCity = fm[1].trim().split(/\s+/).slice(-3).join(" ");
        if (!city) city = rawCity.slice(0, 45);
        const mappedSt = FULL_STATE_MAP[fm[2].toLowerCase()];
        if (!stateCode && mappedSt) stateCode = mappedSt;
        if (!zipCode && fm[3]) zipCode = fm[3];
      }
    }
  }
  if (!serviceTimes) {
    const svcRe = /\b((?:Sunday|Sundays|Worship|Service\s+Times?)(?:\s+[A-Za-z:&,-]{1,22})?\s+\d{1,2}(?::\d{2})?\s*(?:AM|PM|a\.m\.|p\.m\.)(?:\s*(?:&|and|,|\/)\s*\d{1,2}(?::\d{2})?\s*(?:AM|PM|a\.m\.|p\.m\.))?)/i;
    const sm = plainText.match(svcRe);
    if (sm) serviceTimes = sm[1].trim().slice(0, 90);
  }

  // 4. Existing Church App Platform & Public .ics Calendar Discovery
  let detectedPlatform = null;
  if (/churchcenter\.com|planningcenteronline\.com/i.test(html)) {
    detectedPlatform = { id: "pco", label: "Planning Center (Church Center)", guideUrl: "/guides/planning-center-care-tab" };
  } else if (/subsplash\.com|subsplash\.io/i.test(html)) {
    detectedPlatform = { id: "subsplash", label: "Subsplash Mobile App", guideUrl: "/guides/subsplash-care-tab" };
  } else if (/tithe\.ly|tithely\.com|breezechms\.com|getbreeze\.com/i.test(html)) {
    detectedPlatform = { id: "tithely", label: "Tithe.ly / Breeze", guideUrl: "/guides/tithely-care-tab" };
  } else if (/pushpay\.com|ccbchurch\.com/i.test(html)) {
    detectedPlatform = { id: "pushpay", label: "Pushpay / Church App", guideUrl: "/guides/" };
  }

  let icsUrl = "";
  const icsMatch = html.match(/href=["']((?:https?|webcal):\/\/[^"'\s>]+\.ics(?:\?[^"'\s>]*)?)["']/i);
  if (icsMatch) {
    const normalizedIcs = icsMatch[1].replace(/^webcal:\/\//i, "https://");
    if (isSafePublicHttpsChurchUrl(normalizedIcs)) icsUrl = normalizedIcs.slice(0, 260);
  }

  const suggestedSizeTier = /\b(?:our\s+campuses|all\s+campuses|select\s+a\s+campus|multiple\s+locations)\b/i.test(plainText)
    ? "multicampus_900"
    : "";

  return {
    churchName,
    city,
    stateCode,
    zipCode,
    phone,
    publicEmail,
    serviceTimes,
    brandAccent,
    detectedPlatform,
    icsUrl,
    suggestedSizeTier,
    websiteUrl: pageUrl
  };
}

// ============================================================================
// 9B. v27.1.0 Deep Church Website, Sermon Feed (YouTube UULF / Podcast) & Workers AI Intake
// ============================================================================
function stripHtmlToPlainText(html = '', maxChars = 4000) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<\/(?:h[1-6]|p|li|div|tr|section|article)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim()
    .slice(0, maxChars);
}

function collectHighSignalSubpages(html, baseUrl, targetOrigin) {
  // Check staff/team BEFORE visit/about so /about/our-team or /about-us/team is never swallowed by 'visit'
  const buckets = [
    { key: 'staff', re: /\b(?:our-team|meet-the-team|meet-our-team|staff|team|leadership|pastors?|elders?|clergy|people)\b/i, textRe: /\b(?:our\s+team|meet\s+(?:the|our)\s+team|staff|leadership|pastors?|elders?)\b/i },
    { key: 'visit', re: /\b(?:visit|plan-a-visit|times|service|about|location|contact|directions)\b/i },
    { key: 'ministries', re: /\b(?:kids|children|youth|student|ministries|ministry|groups|small-group|connect|care)\b/i },
    { key: 'events', re: /\b(?:events|calendar|upcoming|happenings)\b/i },
    { key: 'watch', re: /\b(?:watch|live|sermon|media|message|stream)\b/i },
    { key: 'resources', re: /\b(?:resources|give|giving|serve|volunteer|next-steps)\b/i }
  ];
  const chosen = new Map();
  const seenUrls = new Set([baseUrl]);
  const matches = String(html || '').matchAll(/<a\b[^>]*href=["']([^"'#\s>]+)["'][^>]*>([\s\S]{0,160}?)<\/a>/gi);
  for (const m of matches) {
    if (chosen.size >= 6) break;
    const rawHref = String(m[1] || '').trim();
    const linkText = String(m[2] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!rawHref || /^(?:mailto:|tel:|javascript:)/i.test(rawHref)) continue;
    let resolved;
    try { resolved = new URL(rawHref, baseUrl); } catch { continue; }
    if (resolved.origin !== targetOrigin) continue;
    if (/\.(?:pdf|jpg|jpeg|png|gif|webp|svg|css|js|xml|ico|mp4|mp3|zip)$/i.test(resolved.pathname)) continue;
    const cleanHref = resolved.origin + resolved.pathname;
    if (seenUrls.has(cleanHref)) continue;
    for (const b of buckets) {
      const matched = b.re.test(resolved.pathname) || (b.textRe && b.textRe.test(linkText));
      if (!chosen.has(b.key) && matched) {
        if (isSafePublicHttpsChurchUrl(cleanHref)) {
          chosen.set(b.key, { key: b.key, url: cleanHref });
          seenUrls.add(cleanHref);
        }
        break;
      }
    }
  }
  return [...chosen.values()];
}

async function collectSitemapSubpages(origin, existingTargets, fetchImpl, ua) {
  if (existingTargets.length >= 5 && existingTargets.some(t => t.key === 'staff')) return existingTargets;
  const buckets = [
    { key: 'staff', re: /\b(?:our-team|meet-the-team|meet-our-team|staff|team|leadership|pastors?|elders?|clergy)\b/i },
    { key: 'visit', re: /\b(?:visit|plan-a-visit|times|service|about|location|contact)\b/i },
    { key: 'ministries', re: /\b(?:kids|children|youth|student|ministries|ministry|groups|connect|care)\b/i },
    { key: 'events', re: /\b(?:events|calendar|upcoming)\b/i },
    { key: 'watch', re: /\b(?:watch|live|sermon|media|message)\b/i },
    { key: 'resources', re: /\b(?:resources|give|giving|serve|next-steps)\b/i }
  ];
  const chosen = new Map(existingTargets.map(t => [t.key, t]));
  try {
    const r = await fetchImpl(`${origin}/sitemap.xml`, {
      headers: { 'User-Agent': ua, Accept: 'application/xml,text/xml' },
      redirect: 'follow',
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(2500) : undefined
    });
    if (!r?.ok) return [...chosen.values()];
    const xml = (await r.text()).slice(0, 120000);
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
      if (chosen.size >= 6) break;
      const loc = String(m[1] || '').trim();
      let u;
      try { u = new URL(loc); } catch { continue; }
      if (u.origin !== origin || !isSafePublicHttpsChurchUrl(u.href)) continue;
      for (const b of buckets) {
        if (!chosen.has(b.key) && b.re.test(u.pathname)) {
          chosen.set(b.key, { key: b.key, url: u.origin + u.pathname });
          break;
        }
      }
    }
  } catch { /* no sitemap */ }
  return [...chosen.values()];
}

function extractDeterministicDeepSignals(pages = []) {
  const socialLinks = {};
  let livestreamUrl = '';
  let externalGivingUrl = '';
  let icsUrl = '';
  const events = [];
  const ministries = [];
  const resources = [];
  const seenEvents = new Set();
  const seenMin = new Set();
  const seenRes = new Set();
  const sevenDaysAgoMs = Date.now() - 7 * 86400000;

  for (const p of pages) {
    const html = String(p.html || '');
    const pageUrl = p.url || '';

    // 1. JSON-LD Event blocks
    for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const parsed = JSON.parse(m[1].trim());
        const nodes = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.['@graph']) ? parsed['@graph'] : [parsed]);
        for (const n of nodes) {
          if (!n || typeof n !== 'object') continue;
          const t = String(n['@type'] || '');
          if (/Event/i.test(t) && n.name) {
            const startRaw = String(n.startDate || '').trim();
            const startMs = startRaw ? Date.parse(startRaw) : NaN;
            if (Number.isFinite(startMs) && startMs < sevenDaysAgoMs) continue;
            const title = String(n.name).trim().slice(0, 90);
            const k = title.toLowerCase();
            if (title && !seenEvents.has(k) && events.length < 12) {
              seenEvents.add(k);
              events.push({
                title,
                dateText: startRaw ? startRaw.slice(0, 16).replace('T', ' ') : 'Upcoming',
                location: String(n.location?.name || n.location?.address?.streetAddress || '').trim().slice(0, 70),
                url: String(n.url || pageUrl).trim().slice(0, 220),
                source: 'Website Event Schema'
              });
            }
          }
        }
      } catch { /* ignore invalid JSON-LD */ }
    }

    // 2. Outbound links: YouTube, Vimeo, Livestream, Facebook, Instagram, Giving, .ics
    for (const m of html.matchAll(/href=["'](https?:\/\/[^"'\s>]+)["']/gi)) {
      const href = String(m[1] || '').trim();
      if (!socialLinks.youtube && /(?:youtube\.com\/(?:@|channel\/|c\/|user\/)|youtu\.be\/)/i.test(href)) {
        socialLinks.youtube = href.slice(0, 220);
      }
      if (!socialLinks.facebook && /facebook\.com\/(?!sharer)/i.test(href)) {
        socialLinks.facebook = href.slice(0, 220);
      }
      if (!socialLinks.instagram && /instagram\.com\//i.test(href)) {
        socialLinks.instagram = href.slice(0, 220);
      }
      if (!livestreamUrl && /(?:live\.church|boxcast\.tv|vimeo\.com\/|youtube\.com\/(?:@|channel\/|live))/i.test(href)) {
        livestreamUrl = href.slice(0, 220);
      }
      if (!externalGivingUrl && /(?:tithe\.ly|pushpay\.com|subsplash\.com\/.*give|churchcenter\.com\/giving|breezechms\.com\/give|easytithe\.com)/i.test(href)) {
        externalGivingUrl = href.slice(0, 220);
      }
      if (!icsUrl && /(?:\.ics(?:\?|$)|calendar\.google\.com\/calendar\/ical\/)/i.test(href)) {
        icsUrl = href.slice(0, 240);
      }
    }

    // 3. Deterministic ministry & resource headings on targeted pages
    if (p.key === 'ministries' || p.key === 'home') {
      const minPatterns = [
        { re: /\b(?:kids|children|nursery|preschool|awana|sunday school)\b/i, lane: 'kids' },
        { re: /\b(?:youth|students|middle school|high school|teen)\b/i, lane: 'youth' },
        { re: /\b(?:small group|life group|community group|bible study|men['’]?s|women['’]?s)\b/i, lane: 'groups' },
        { re: /\b(?:care|prayer|recovery|griefshare|celebrate recovery|food pantry|meal)\b/i, lane: 'care' }
      ];
      for (const hm of html.matchAll(/<h[2-4][^>]*>([\s\S]{3,90}?)<\/h[2-4]>/gi)) {
        const heading = hm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (!heading || heading.length < 3 || heading.length > 72) continue;
        const matched = minPatterns.find(mp => mp.re.test(heading));
        if (matched && !seenMin.has(heading.toLowerCase()) && ministries.length < 10) {
          seenMin.add(heading.toLowerCase());
          ministries.push({ name: heading, lane: matched.lane, schedule: '', summary: '', url: pageUrl });
        }
      }
    }

    if (p.key === 'resources' || p.key === 'watch') {
      if (pageUrl && !seenRes.has(pageUrl) && resources.length < 8) {
        seenRes.add(pageUrl);
        resources.push({
          title: p.key === 'watch' ? 'Watch Sermons & Livestream' : 'Church Resources & Next Steps',
          category: p.key === 'watch' ? 'Sermons' : 'Resources',
          url: pageUrl
        });
      }
    }
  }

  return { socialLinks, livestreamUrl, externalGivingUrl, icsUrl, events, ministries, resources };
}

async function fetchYoutubeRecentSermons(youtubeUrl, fetchImpl, ua) {
  if (!youtubeUrl) return [];
  try {
    let channelId = (youtubeUrl.match(/\/channel\/(UC[A-Za-z0-9_-]{18,})/) || [])[1] || '';
    if (!channelId) {
      const resp = await fetchImpl(youtubeUrl, {
        headers: { 'User-Agent': ua, Accept: 'text/html' },
        redirect: 'follow',
        signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(2500) : undefined
      });
      if (resp?.ok) {
        const ytHtml = (await resp.text()).slice(0, 120000);
        channelId = (ytHtml.match(/channel_id=(UC[A-Za-z0-9_-]{18,})/) || ytHtml.match(/"channelId":"(UC[A-Za-z0-9_-]{18,})"/) || [])[1] || '';
      }
    }
    if (!channelId) return [];
    // Prefer UULF playlist (long-form Sunday sermons only, excluding Shorts), fall back to channel_id
    const uulfId = 'UULF' + channelId.slice(2);
    let feedResp = await fetchImpl(`https://www.youtube.com/feeds/videos.xml?playlist_id=${uulfId}`, {
      headers: { 'User-Agent': ua, Accept: 'application/xml,text/xml' },
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(2500) : undefined
    });
    if (!feedResp?.ok) {
      feedResp = await fetchImpl(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
        headers: { 'User-Agent': ua, Accept: 'application/xml,text/xml' },
        signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(2500) : undefined
      });
    }
    if (!feedResp?.ok) return [];
    const xml = (await feedResp.text()).slice(0, 80000);
    const sermons = [];
    for (const em of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)) {
      if (sermons.length >= 4) break;
      const block = em[1];
      const title = ((block.match(/<title>([^<]+)<\/title>/i) || [])[1] || '').trim().slice(0, 100);
      const videoId = ((block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i) || [])[1] || '').trim();
      const published = ((block.match(/<published>([^<]+)<\/published>/i) || [])[1] || '').slice(0, 10);
      if (title && videoId) {
        sermons.push({ title, url: `https://www.youtube.com/watch?v=${videoId}`, publishedAt: published, source: 'Live YouTube Feed' });
      }
    }
    return sermons;
  } catch {
    return [];
  }
}

async function fetchChurchPodcastFeed(churchName, city, fetchImpl) {
  const q = String(churchName || '').trim() || String(city || '').trim();
  if (!q || q.length < 4) return '';
  try {
    const resp = await fetchImpl(`https://itunes.apple.com/search?media=podcast&limit=2&term=${encodeURIComponent(q)}`, {
      headers: { Accept: 'application/json' },
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(3500) : undefined
    });
    if (!resp?.ok) return '';
    const json = await resp.json();
    const first = Array.isArray(json?.results) ? json.results[0] : null;
    const feedUrl = String(first?.feedUrl || '').trim();
    return /^https:\/\//i.test(feedUrl) ? feedUrl.slice(0, 240) : '';
  } catch {
    return '';
  }
}

async function enrichChurchWithWorkersAi(env, churchName, combinedText) {
  if (!env?.AI || typeof env.AI.run !== 'function') return { data: null, status: 'ai_unbound' };
  if (!combinedText || combinedText.length < 100) return { data: null, status: 'text_too_short' };
  const models = [
    '@cf/meta/llama-3.1-8b-instruct-fast',
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    '@cf/meta/llama-3.2-3b-instruct'
  ];
  const payload = {
    messages: [
      {
        role: 'system',
        content: 'You extract public church website information into valid JSON only. No markdown fences, no commentary. Public ministry info only: never include personal cell phones, home addresses, or children/minor names.'
      },
      {
        role: 'user',
        content: [
          'Return ONLY a JSON object with this exact shape:',
          '{"serviceTimes":[""],"staff":[{"name":"","roleTitle":"","publicEmail":""}],"ministries":[{"name":"","lane":"kids|youth|groups|care|serve","schedule":"","summary":""}],"events":[{"title":"","dateText":"","location":""}],"resources":[{"title":"","category":"","url":""}]}',
          `Church: ${churchName || 'Unknown'}`,
          'Website text:',
          combinedText.slice(0, 6000)
        ].join('\n')
      }
    ],
    max_tokens: 800,
    temperature: 0.1
  };
  let lastErr = 'no_models';
  for (const model of models) {
    try {
      const aiOut = await env.AI.run(model, payload);
      const raw = typeof aiOut?.response === 'string'
        ? aiOut.response.trim()
        : JSON.stringify(aiOut?.response || '');
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) {
        lastErr = `no_json(${model.split('/').pop()})`;
        continue;
      }
      const parsed = JSON.parse(match[0]);
      if (parsed && typeof parsed === 'object') {
        return { data: parsed, status: `ok:${model.split('/').pop()}` };
      }
    } catch (err) {
      lastErr = `${model.split('/').pop()}:${String(err?.message || 'err').slice(0, 120)}`;
    }
  }
  return { data: null, status: lastErr };
}

function normalizeStaffNameTokens(name = '') {
  return String(name || '')
    .replace(/\b(?:pastor|rev\.?|reverend|dr\.?|elder|deacon|minister|father|fr\.?|mr\.?|mrs\.?|ms\.?)\b/gi, ' ')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(w => w.length >= 2);
}

function isLikelyHeadshotUrl(url = '') {
  const u = String(url || '').trim();
  if (!/^https:\/\//i.test(u) || u.length > 280) return false;
  if (/\.(?:svg|ico|gif)(?:\?|$)/i.test(u)) return false;
  if (/(?:logo|icon|favicon|sprite|spacer|placeholder|blank|pixel|avatar-default|banner|hero|header-bg|facebook|instagram|youtube|twitter)/i.test(u)) return false;
  return true;
}

function extractStaffHeadshotsFromPages(pages = []) {
  const candidates = [];
  const seenUrls = new Set();

  for (const p of pages) {
    const pageUrl = String(p?.url || '');
    const isStaffPage = p?.key === 'staff' || /\/(?:staff|team|leadership|pastors?|elders?|clergy|our-team|meet-the-team)\b/i.test(pageUrl);
    if (!isStaffPage) continue;
    const html = String(p?.html || '');

    // 1. Schema.org Person JSON-LD (highest confidence)
    for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const parsed = JSON.parse(m[1].trim());
        const nodes = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.['@graph']) ? parsed['@graph'] : [parsed]);
        for (const n of nodes) {
          if (!n || typeof n !== 'object' || !/Person/i.test(String(n['@type'] || ''))) continue;
          const rawImg = typeof n.image === 'string' ? n.image : (n.image?.url || '');
          if (!n.name || !rawImg) continue;
          let resolved = '';
          try { resolved = new URL(rawImg, pageUrl).href; } catch { continue; }
          if (!isLikelyHeadshotUrl(resolved) || seenUrls.has(resolved)) continue;
          seenUrls.add(resolved);
          candidates.push({ url: resolved, hint: String(n.name).toLowerCase(), strong: true });
        }
      } catch { /* ignore malformed JSON-LD */ }
    }

    // 2. Deterministic <img> tags on the /staff page with alt or immediate card context
    for (const im of html.matchAll(/<img\b([^>]{8,600})>/gi)) {
      const attrs = im[1] || '';
      const srcMatch = attrs.match(/(?:data-src|src)=["']([^"'\s>]+)["']/i);
      if (!srcMatch) continue;
      let resolved = '';
      try { resolved = new URL(srcMatch[1].trim(), pageUrl).href; } catch { continue; }
      if (!isLikelyHeadshotUrl(resolved) || seenUrls.has(resolved)) continue;

      const alt = ((attrs.match(/alt=["']([^"']{2,140})["']/i) || [])[1] || '').trim();
      const idx = im.index || 0;
      const nearby = html
        .slice(Math.max(0, idx - 180), Math.min(html.length, idx + im[0].length + 280))
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      seenUrls.add(resolved);
      candidates.push({
        url: resolved,
        altLower: alt.toLowerCase(),
        hint: `${alt} ${nearby}`.toLowerCase(),
        strong: Boolean(alt && alt.length >= 4)
      });
    }
  }
  return candidates;
}

function matchStaffHeadshot(staffName, candidates = []) {
  const tokens = normalizeStaffNameTokens(staffName);
  if (tokens.length < 2 || !candidates.length) return '';
  const first = tokens[0];
  const last = tokens[tokens.length - 1];
  const full = `${first} ${last}`;

  // Pass 1: exact full name in alt text or JSON-LD Person
  for (const c of candidates) {
    if (c.strong && (c.altLower?.includes(full) || c.hint.includes(full))) return c.url;
  }
  // Pass 2: both first and last name in immediate card text around the <img>
  for (const c of candidates) {
    if (c.hint.includes(first) && c.hint.includes(last)) return c.url;
  }
  return '';
}

function isLikelyNavNoiseMinistry(name = '') {
  const s = String(name || '').trim().toLowerCase();
  if (!s || s.length < 3) return true;
  return /^(?:home|about(?:\s+us)?|plan\s+a\s+visit|new\s+here|i(?:'|’)?m\s+new|visit(?:\s+us)?|welcome|contact(?:\s+us)?|give|giving|donate|watch(?:\s+live)?|sermons?|messages?|media|podcast|blog|news|events?|calendar|staff|leadership|our\s+team|beliefs?|what\s+we\s+believe|values|mission|vision|locations?|campuses?|service\s+times?|times?|christmas|easter|good\s+friday|store|shop|careers?|jobs?|login|sign\s+in|sign\s+up|register|privacy|terms)$/i.test(s);
}

function deriveSourcePath(url = '', homeUrl = '') {
  try {
    const u = new URL(url);
    const h = homeUrl ? new URL(homeUrl) : null;
    if (h && u.origin !== h.origin) return u.hostname.replace(/^www\./i, '');
    const p = u.pathname.replace(/\/+$/, '');
    return p || '/';
  } catch {
    return '/';
  }
}

function dedupeMinistriesSmart(list = [], homeUrl = '') {
  const genericLaneRe = {
    kids: /\b(?:kids?|children(?:'|’)?s?|nursery|preschool|elementary|early\s+childhood|sunday\s+school)\b/i,
    youth: /\b(?:youth|students?|middle\s+school|high\s+school|jr\.?\s*high|sr\.?\s*high)\b/i,
    groups: /\b(?:small\s+groups?|life\s+groups?|community\s+groups?|home\s+groups?|connect\s+groups?)\b/i,
    care: /\b(?:care\s+ministr|pastoral\s+care|prayer\s+team|support\s+groups?)\b/i,
    serve: /\b(?:serve\s+team|volunteer|dream\s+team|hospitality|welcome\s+team)\b/i
  };
  const scoreItem = m => {
    let sc = 0;
    const p = deriveSourcePath(m.url, homeUrl);
    if (p && p !== '/') sc += 3;
    if (m.schedule) sc += 2;
    if (m.summary && m.summary.length > 18) sc += 1;
    if (m.name && m.name.length <= 36) sc += 1;
    return sc;
  };
  const buckets = new Map();
  for (const m of list) {
    if (!m?.name || isLikelyNavNoiseMinistry(m.name)) continue;
    const lane = ['kids', 'youth', 'groups', 'care', 'serve'].includes(m.lane) ? m.lane : 'groups';
    const norm = m.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const isGeneric = genericLaneRe[lane] && genericLaneRe[lane].test(m.name);
    // Collapse generic same-lane duplicates (e.g. "Westbridge Kids", "Kids Ministry", "Nursery") into one clean entry
    const bucketKey = isGeneric ? `lane:${lane}` : `exact:${lane}:${norm}`;
    const prev = buckets.get(bucketKey);
    if (!prev || scoreItem(m) > scoreItem(prev)) {
      buckets.set(bucketKey, {
        ...m,
        lane,
        schedule: m.schedule || prev?.schedule || '',
        summary: (m.summary && m.summary.length >= (prev?.summary?.length || 0)) ? m.summary : (prev?.summary || '')
      });
    }
  }
  return Array.from(buckets.values()).slice(0, 12);
}

function scoreImportConfidence(kind, item, homeUrl = '') {
  const sp = deriveSourcePath(item?.url || '', homeUrl);
  const hasDeepUrl = Boolean(sp && sp !== '/');
  if (kind === 'ministries') {
    const knownWord = /\b(?:kids?|children|youth|students?|groups?|bible|men|women|young\s+adults?|seniors?|care|prayer|recovery|grief|outreach|missions?|serve|worship|choir|nursery|preschool|marriage|family|food\s+pantry)\b/i.test(String(item?.name || ''));
    return (knownWord || hasDeepUrl || Boolean(item?.schedule)) ? 'high' : 'review';
  }
  if (kind === 'events') {
    const dt = String(item?.dateText || '').trim();
    const hasSpecificDate = Boolean(dt && !/^(?:upcoming|tba|tbd)$/i.test(dt));
    return (hasSpecificDate || (item?.source && item.source !== 'Website Page')) ? 'high' : 'review';
  }
  if (kind === 'staff') {
    const hasRole = Boolean(item?.roleTitle && !/^staff$/i.test(String(item.roleTitle).trim()));
    return (item?.photoUrl || item?.publicEmail || hasRole) ? 'high' : 'review';
  }
  return hasDeepUrl ? 'high' : 'review';
}

function deriveStateFromZip(zip = '') {
  const z = String(zip || '').trim().slice(0, 5);
  if (!/^\d{5}$/.test(z)) return '';
  const p = Number(z.slice(0, 3));
  if (p === 5) return 'NY';
  if (p >= 10 && p <= 27) return 'MA';
  if (p >= 28 && p <= 29) return 'RI';
  if (p >= 30 && p <= 38) return 'NH';
  if (p >= 39 && p <= 49) return 'ME';
  if (p >= 50 && p <= 59) return 'VT';
  if (p >= 60 && p <= 69) return 'CT';
  if (p >= 70 && p <= 89) return 'NJ';
  if (p >= 100 && p <= 149) return 'NY';
  if (p >= 150 && p <= 196) return 'PA';
  if (p >= 197 && p <= 199) return 'DE';
  if (p === 200 || (p >= 202 && p <= 205)) return 'DC';
  if (p === 201 || (p >= 220 && p <= 246)) return 'VA';
  if (p >= 206 && p <= 219) return 'MD';
  if (p >= 247 && p <= 268) return 'WV';
  if (p >= 270 && p <= 289) return 'NC';
  if (p >= 290 && p <= 299) return 'SC';
  if ((p >= 300 && p <= 319) || p === 398 || p === 399) return 'GA';
  if (p >= 320 && p <= 349) return 'FL';
  if (p >= 350 && p <= 369) return 'AL';
  if (p >= 370 && p <= 385) return 'TN';
  if (p >= 386 && p <= 397) return 'MS';
  if (p >= 400 && p <= 427) return 'KY';
  if (p >= 430 && p <= 459) return 'OH';
  if (p >= 460 && p <= 479) return 'IN';
  if (p >= 480 && p <= 499) return 'MI';
  if (p >= 500 && p <= 528) return 'IA';
  if (p >= 530 && p <= 549) return 'WI';
  if (p >= 550 && p <= 567) return 'MN';
  if (p >= 570 && p <= 577) return 'SD';
  if (p >= 580 && p <= 588) return 'ND';
  if (p >= 590 && p <= 599) return 'MT';
  if (p >= 600 && p <= 629) return 'IL';
  if (p >= 630 && p <= 658) return 'MO';
  if (p >= 660 && p <= 679) return 'KS';
  if (p >= 680 && p <= 693) return 'NE';
  if (p >= 700 && p <= 714) return 'LA';
  if (p >= 716 && p <= 729) return 'AR';
  if (p === 733 || (p >= 750 && p <= 799) || p === 885) return 'TX';
  if ((p >= 730 && p <= 731) || (p >= 734 && p <= 749)) return 'OK';
  if (p >= 800 && p <= 816) return 'CO';
  if (p >= 820 && p <= 831) return 'WY';
  if (p >= 832 && p <= 838) return 'ID';
  if (p >= 840 && p <= 847) return 'UT';
  if (p >= 850 && p <= 865) return 'AZ';
  if (p >= 870 && p <= 884) return 'NM';
  if (p >= 889 && p <= 898) return 'NV';
  if (p >= 900 && p <= 961) return 'CA';
  if (p >= 967 && p <= 968) return 'HI';
  if (p >= 970 && p <= 979) return 'OR';
  if (p >= 980 && p <= 994) return 'WA';
  if (p >= 995 && p <= 999) return 'AK';
  return '';
}

function isLikelyServiceTime(txt = '') {
  const s = String(txt || '').trim();
  if (!s || s.length > 160) return false;
  return /\b\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?|[ap])\b|\b\d{1,2}:\d{2}\b/i.test(s);
}

function isValidPublicStaffMember(item, churchName = '') {
  const name = String(item?.name || '').trim();
  const role = String(item?.roleTitle || item?.role || '').trim();
  if (!name || name.length < 3) return false;
  const normName = name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const normChurch = String(churchName || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (normChurch && normChurch.length >= 4 && (normName === normChurch || normName.includes(normChurch))) return false;
  if (/\b(?:church|fellowship|chapel|ministries|ministry|parish|cathedral)\b/i.test(name)) return false;
  if (/^(?:church|organization|ministry|website|staff)$/i.test(role)) return false;
  // Zero-fake-pastor guard: reject generic placeholders and title + single-word names like "Pastor John"
  if (/^(?:pastor\s+john|john\s+doe|jane\s+doe|pastor\s+smith|sample\s+pastor)$/i.test(normName)) return false;
  const withoutHonorifics = normName.replace(/\b(?:pastor|rev|reverend|dr|doctor|elder|deacon|fr|father|bishop|minister)\b/g, '').trim();
  const nameTokens = withoutHonorifics.split(/\s+/).filter(tok => tok.length >= 2);
  if (nameTokens.length < 2) return false;
  return true;
}

function isUpcomingOrRecurringEvent(dateText = '') {
  const raw = String(dateText || '').trim();
  if (!raw || /^(?:upcoming|weekly|monthly|tba|tbd|every\b|sundays?\b|wednesdays?\b)/i.test(raw)) return true;
  const parsed = Date.parse(raw);
  if (!Number.isFinite(parsed)) return true;
  return parsed >= (Date.now() - 7 * 86400000);
}

const DNA_EVIDENCE_FIELD_SCHEMA = (valueSchema) => ({
  type: 'object',
  properties: {
    value: valueSchema,
    status: { type: 'string', enum: ['found', 'not_present', 'ambiguous', 'conflicting'] },
    source_span: { type: ['string', 'null'] },
    source_url: { type: ['string', 'null'] }
  },
  required: ['value', 'status', 'source_span', 'source_url']
});

const GROUNDED_DNA_JSON_SCHEMA = {
  type: 'object',
  properties: {
    venueType: DNA_EVIDENCE_FIELD_SCHEMA({
      type: ['string', 'null'],
      enum: ['owned_building', 'portable_school', 'portable_other', 'shared_roof', 'house_network', null]
    }),
    polityFamily: DNA_EVIDENCE_FIELD_SCHEMA({
      type: ['string', 'null'],
      enum: ['non_denom', 'congregational', 'presbyterian', 'episcopal', 'connexional', 'pentecostal', 'house', null]
    }),
    smallGroupTerm: DNA_EVIDENCE_FIELD_SCHEMA({ type: ['string', 'null'] }),
    careTeamTerm: DNA_EVIDENCE_FIELD_SCHEMA({ type: ['string', 'null'] }),
    multiCampus: DNA_EVIDENCE_FIELD_SCHEMA({ type: ['boolean', 'null'] }),
    worshipLanguages: DNA_EVIDENCE_FIELD_SCHEMA({ type: ['array', 'null'], items: { type: 'string' } }),
    benevolenceMentioned: DNA_EVIDENCE_FIELD_SCHEMA({ type: ['boolean', 'null'] })
  },
  required: ['venueType', 'polityFamily', 'smallGroupTerm', 'careTeamTerm', 'multiCampus', 'worshipLanguages', 'benevolenceMentioned']
};

function normalizeSpanText(raw) {
  return String(raw || '')
    .replace(/ /gi, ' ')
    .replace(/&/gi, '&')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^a-z0-9\s&'/-]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function verifyVerbatimSpanAgainstPages(span, sourceUrl, scannedPages = []) {
  const normSpan = normalizeSpanText(span);
  if (normSpan.length < 6) return { verified: false, matchedUrl: null };
  const ordered = [...scannedPages].sort((a, b) => (a?.url === sourceUrl ? -1 : (b?.url === sourceUrl ? 1 : 0)));
  for (const p of ordered) {
    const plain = normalizeSpanText(stripHtmlToPlainText(p?.html || '', 24000));
    if (plain.includes(normSpan)) {
      return { verified: true, matchedUrl: p.url || sourceUrl || null };
    }
  }
  return { verified: false, matchedUrl: null };
}

export function extractDeterministicOperationalCues(scannedPages = []) {
  const allHtml = scannedPages.map(p => String(p?.html || '')).join('\n');
  const allText = scannedPages.map(p => stripHtmlToPlainText(p?.html || '', 8000)).join('\n');
  const cues = {
    venueType: null,
    venueSpan: null,
    internationalPlatform: null,
    detectedLanguages: [],
    multiCampusDetected: false,
    safeguardingMentioned: false
  };

  if (/churchsuite\.com|login\.churchsuite/i.test(allHtml)) {
    cues.internationalPlatform = { id: 'churchsuite', label: 'ChurchSuite', guideUrl: '/guides/' };
  } else if (/elvanto\.com|elvanto\.net/i.test(allHtml)) {
    cues.internationalPlatform = { id: 'elvanto', label: 'Elvanto', guideUrl: '/guides/' };
  }

  const portableSchoolMatch = allText.match(/(?:meets?\s+(?:at|in)|gathering\s+at|located\s+at|worship\s+at)[^.\n]{0,70}\b(?:high school|middle school|elementary school|school auditorium|school gym|academy)\b[^.\n]{0,40}/i);
  const portableOtherMatch = allText.match(/(?:meets?\s+(?:at|in)|gathering\s+at)[^.\n]{0,70}\b(?:theater|theatre|cinema|hotel ballroom|community center|ymca|civic center)\b[^.\n]{0,40}/i);
  if (portableSchoolMatch) {
    cues.venueType = 'portable_school';
    cues.venueSpan = portableSchoolMatch[0].trim().slice(0, 140);
  } else if (portableOtherMatch) {
    cues.venueType = 'portable_other';
    cues.venueSpan = portableOtherMatch[0].trim().slice(0, 140);
  }

  const langs = new Set(['en']);
  if (/\b(?:en espa[nñ]ol|servicio en espa[nñ]ol|iglesia en espa[nñ]ol|spanish service)\b/i.test(allText)) langs.add('es');
  if (/\b(?:mandarin|cantonese|chinese ministry|中文)\b/i.test(allText)) langs.add('zh');
  if (/\b(?:vietnamese|tiếng việt)\b/i.test(allText)) langs.add('vi');
  if (/\b(?:korean ministry|한국어)\b/i.test(allText)) langs.add('ko');
  if (/\b(?:portugu[eê]s|brazilian ministry)\b/i.test(allText)) langs.add('pt');
  if (/\b(?:arabic ministry|العربية)\b/i.test(allText)) langs.add('ar');
  cues.detectedLanguages = Array.from(langs);

  if (/\b(?:our campuses|all campuses|multiple locations|find a campus|choose a location|north san jose.*south san jose)\b/i.test(allText)) {
    cues.multiCampusDetected = true;
  }
  if (/\b(?:safeguarding|child protection|background check|dbs check|working with children)\b/i.test(allText)) {
    cues.safeguardingMentioned = true;
  }
  return cues;
}

export async function compileGroundedChurchDnaWithAi(env, churchName, scannedPages = []) {
  if (!env?.AI || typeof env.AI.run !== 'function') {
    return { status: 'ai_unbound', fields: {}, verifiedCount: 0, rejectedCount: 0 };
  }
  const pageText = scannedPages
    .slice(0, 4)
    .map(p => `[URL: ${p.url}]\n${stripHtmlToPlainText(p.html || '', 2600)}`)
    .join('\n\n');
  if (!pageText.trim()) return { status: 'empty_text', fields: {}, verifiedCount: 0, rejectedCount: 0 };

  let rawOut = null;
  try {
    const resp = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [
        {
          role: 'system',
          content: 'You are a strict evidence extraction engine for church onboarding. ONLY return values explicitly stated in the provided text. For EVERY field: if explicitly stated, set status="found", value=<extracted>, and source_span=<exact verbatim quote copied character-for-character from the provided text, 8-140 chars>. If not explicitly stated, set status="not_present", value=null, source_span=null, source_url=null. NEVER guess or infer from general knowledge.'
        },
        {
          role: 'user',
          content: `Church: ${churchName || 'Unknown'}\n\nExtract grounded attributes strictly from these crawled pages:\n\n${pageText.slice(0, 9500)}`
        }
      ],
      response_format: { type: 'json_schema', json_schema: GROUNDED_DNA_JSON_SCHEMA },
      temperature: 0,
      max_tokens: 750
    });
    const body = resp?.response ?? resp;
    if (body && typeof body === 'object') {
      rawOut = body;
    } else if (typeof body === 'string') {
      const m = body.match(/\{[\s\S]*\}/);
      if (m) rawOut = JSON.parse(m[0]);
    }
  } catch {
    return { status: 'ai_error', fields: {}, verifiedCount: 0, rejectedCount: 0 };
  }

  if (!rawOut || typeof rawOut !== 'object') {
    return { status: 'ai_empty', fields: {}, verifiedCount: 0, rejectedCount: 0 };
  }

  // Firewall A + B + C: Keep ONLY Zone 2/3 allow-listed keys (Zone 1 lifelines/laws/hazards are AI-forbidden)
  const ALLOWED_KEYS = ['venueType', 'polityFamily', 'smallGroupTerm', 'careTeamTerm', 'multiCampus', 'worshipLanguages', 'benevolenceMentioned'];
  const fields = {};
  let verifiedCount = 0;
  let rejectedCount = 0;

  for (const key of ALLOWED_KEYS) {
    const entry = rawOut[key];
    if (!entry || typeof entry !== 'object') {
      fields[key] = { value: null, status: 'not_present', verified: false, source_span: null, source_url: null };
      continue;
    }
    const status = ['found', 'not_present', 'ambiguous', 'conflicting'].includes(entry.status) ? entry.status : 'not_present';
    if (status !== 'found' || entry.value === null || entry.value === undefined || entry.value === '') {
      fields[key] = { value: null, status: status === 'found' ? 'not_present' : status, verified: false, source_span: null, source_url: null };
      continue;
    }
    const check = verifyVerbatimSpanAgainstPages(entry.source_span, entry.source_url, scannedPages);
    if (!check.verified) {
      rejectedCount++;
      fields[key] = {
        value: null,
        status: 'rejected_ungrounded',
        verified: false,
        source_span: null,
        source_url: null
      };
    } else {
      verifiedCount++;
      fields[key] = {
        value: entry.value,
        status: 'found',
        verified: true,
        source_span: String(entry.source_span).trim().slice(0, 140),
        source_url: check.matchedUrl || entry.source_url || null
      };
    }
  }

  return { status: 'ok', fields, verifiedCount, rejectedCount };
}

export function buildDynamicGapQuestions(groundedDna = {}, data = {}) {
  const qs = [];
  const f = groundedDna?.fields || {};

  if (!data.venueType && !f.venueType?.verified) {
    qs.push({
      id: 'venueType',
      zone: 2,
      prompt: 'Where does your church normally gather?',
      options: [
        { value: 'owned_building', label: 'Own / Permanent Building' },
        { value: 'portable_school', label: 'Portable (School / Rental)' },
        { value: 'shared_roof', label: 'Shared Roof w/ Partner Church' },
        { value: 'house_network', label: 'Home / House Network' }
      ]
    });
  }

  if (data.multiCampusDetected || f.multiCampus?.value === true) {
    qs.push({
      id: 'governanceModel',
      zone: 3,
      prompt: 'How do your campuses coordinate neighbor care?',
      options: [
        { value: 'hub_and_spoke', label: 'Central Care Team Across Campuses' },
        { value: 'hybrid', label: 'Shared Tools + Local Campus Teams' },
        { value: 'affiliate', label: 'Independent Campus Care Teams' }
      ]
    });
  }

  qs.push({
    id: 'insuranceDriving',
    zone: 3,
    prompt: 'Insurance Shield: Allow volunteers to offer clinic/appointment rides?',
    options: [
      { value: 'allow', label: 'Yes — Rides Active on Porch' },
      { value: 'restrict', label: 'No — Hide Rides (Meals/Errands Only)' }
    ]
  });

  if (qs.length < 3) {
    qs.push({
      id: 'benevolenceSpectrum',
      zone: 3,
      prompt: 'Care Fund Approach: How do you prefer to handle financial help?',
      options: [
        { value: 'guided_stewardship', label: 'Guided Stewardship (Vendor-Direct)' },
        { value: 'immediate_mercy', label: 'Immediate Mercy (Low Friction)' },
        { value: 'developmental', label: 'Developmental (Coaching + Relief)' }
      ]
    });
  }

  return qs.slice(0, 3);
}

export async function crawlPublicChurchWebsite(rawUrl, {
  env = null,
  ip = "anon",
  isLeader = false,
  fetchImpl = globalThis.fetch
} = {}) {
  const target = isSafePublicHttpsChurchUrl(rawUrl);
  if (!target) return { ok: false, status: 400, error: "invalid_public_https_url" };

  // 10-minute KV cache for repeat lookups (skips rate-limit & AI cost; bypassed for unit-test mock fetchImpl)
  const useKvCache = (fetchImpl === globalThis.fetch) && env?.SPLICE_KV && typeof env.SPLICE_KV.get === "function";
  const cacheKey = `crawl_cache:v3034:${target.origin}${target.pathname}`.slice(0, 220);
  if (useKvCache) {
    const cached = await env.SPLICE_KV.get(cacheKey, "json").catch(() => null);
    if (cached && typeof cached === "object" && cached.deepImport) {
      return { ok: true, status: 200, data: { ...cached, cached: true } };
    }
  }

  // Per-IP 10-minute rate limit for unauthenticated self-serve lookups (prevents proxy abuse)
  if (!isLeader && env?.SPLICE_KV && typeof env.SPLICE_KV.get === "function") {
    const rlKey = `crawl_rl:${String(ip || "anon").slice(0, 48)}`;
    const curCount = Number(await env.SPLICE_KV.get(rlKey).catch(() => "0")) || 0;
    if (curCount >= 30) return { ok: false, status: 429, error: "rate_limited" };
    await env.SPLICE_KV.put(rlKey, String(curCount + 1), { expirationTtl: 600 }).catch(() => {});
  }

  const ua = "SpliceBot/23.2 (+https://www.splicetogether.com; RFC9309 public church onboarding)";
  try {
    const robotsResp = await fetchImpl(`${target.origin}/robots.txt`, {
      headers: { "User-Agent": ua },
      redirect: "follow",
      signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(3500) : undefined
    });
    if (robotsResp?.ok) {
      const robotsTxt = (await robotsResp.text()).toLowerCase();
      if (/user-agent:\s*(\*|splicebot)[\s\S]{0,120}disallow:\s*\/\s*$/m.test(robotsTxt)) {
        return { ok: false, status: 403, error: "disallowed_by_robots_txt" };
      }
    }
  } catch { /* proceed if robots.txt unreachable */ }

  let pageResp;
  try {
    pageResp = await fetchImpl(target.href, {
      headers: { "User-Agent": ua, Accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
      signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(5000) : undefined
    });
  } catch {
    return { ok: false, status: 502, error: "homepage_unreachable" };
  }
  if (!pageResp?.ok) return { ok: false, status: 502, error: "homepage_unreachable" };
  if (pageResp.url && !isSafePublicHttpsChurchUrl(pageResp.url)) {
    return { ok: false, status: 400, error: "invalid_public_https_url" };
  }

  const html = (await pageResp.text()).slice(0, 240000);
  const data = extractPublicChurchMetadataFromHtml(html, pageResp.url || target.href);

  // Fallback: if homepage omitted ZIP/city/state, prioritize /locations, /campuses, /visit, /contact ahead of /about
  const locationSubpages = [];
  if (!data.zipCode || !data.city || !data.stateCode) {
    const seenSub = new Set();
    const scoredSubs = [];
    const scoreHref = (pathname) => {
      if (/(?:locations?|campuses|campus|where-we-gather)/i.test(pathname)) return 40;
      if (/(?:visit|plan-your-visit|directions|find-us|new-here|sundays?)/i.test(pathname)) return 30;
      if (/(?:contact|connect|get-in-touch)/i.test(pathname)) return 20;
      if (/(?:about|who-we-are|beliefs)/i.test(pathname)) return 10;
      return 0;
    };
    const linkMatches = html.matchAll(/href=["']([^"'#?\s>]+)["']/gi);
    for (const m of linkMatches) {
      const href = String(m[1] || '').trim();
      try {
        const resolved = new URL(href, pageResp.url || target.href);
        if (resolved.origin !== target.origin || resolved.pathname === target.pathname) continue;
        const sc = scoreHref(resolved.pathname);
        if (sc <= 0 || seenSub.has(resolved.href) || !isSafePublicHttpsChurchUrl(resolved.href)) continue;
        seenSub.add(resolved.href);
        scoredSubs.push({ url: resolved.href, score: sc });
      } catch { /* ignore malformed href */ }
    }
    scoredSubs.sort((a, b) => b.score - a.score);
    for (const fallbackPath of ['/locations', '/contact', '/visit']) {
      const cand = `${target.origin}${fallbackPath}`;
      if (!seenSub.has(cand)) {
        seenSub.add(cand);
        scoredSubs.push({ url: cand, score: 5 });
      }
    }
    for (const cand of scoredSubs.slice(0, 3)) {
      if (data.zipCode && data.city && data.stateCode) break;
      try {
        const subResp = await fetchImpl(cand.url, {
          headers: { 'User-Agent': ua, Accept: 'text/html,application/xhtml+xml' },
          redirect: 'follow',
          signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(3500) : undefined
        });
        if (subResp?.ok && (!subResp.url || isSafePublicHttpsChurchUrl(subResp.url))) {
          const subHtml = (await subResp.text()).slice(0, 240000);
          locationSubpages.push({ key: 'locations', url: subResp.url || cand.url, html: subHtml });
          const subData = extractPublicChurchMetadataFromHtml(subHtml, subResp.url || cand.url);
          if (!data.city && subData.city) data.city = subData.city;
          if (!data.stateCode && subData.stateCode) data.stateCode = subData.stateCode;
          if (!data.zipCode && subData.zipCode) data.zipCode = subData.zipCode;
          if (!data.phone && subData.phone) data.phone = subData.phone;
          if (!data.publicEmail && subData.publicEmail) data.publicEmail = subData.publicEmail;
          if (!data.serviceTimes && subData.serviceTimes) data.serviceTimes = subData.serviceTimes;
        }
      } catch { /* ignore unreachable secondary page */ }
    }
  }

  // Resolve 5-digit US ZIP to town-level coordinates for Community Map centering
  const cleanZip5 = String(data.zipCode || '').trim().slice(0, 5);
  if (/^\d{5}$/.test(cleanZip5)) {
    try {
      const zResp = await fetchImpl(`https://api.zippopotam.us/us/${cleanZip5}`, {
        headers: { Accept: 'application/json' },
        signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(2500) : undefined
      });
      if (zResp?.ok) {
        const zJson = await zResp.json();
        const place = Array.isArray(zJson?.places) ? zJson.places[0] : null;
        const lat = Number(place?.latitude);
        const lng = Number(place?.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          data.lat = lat;
          data.lng = lng;
          if (!data.city && place['place name']) data.city = String(place['place name']).slice(0, 45);
          if (!data.stateCode && place['state abbreviation']) data.stateCode = String(place['state abbreviation']).toUpperCase().slice(0, 2);
        }
      }
    } catch { /* offline or rate-limited fallback uses state coords */ }
    if (!data.stateCode) {
      const zSt = deriveStateFromZip(cleanZip5);
      if (zSt) data.stateCode = zSt;
    }
  }

  // Phase A (v27.1.0): Bounded Multi-Page Crawl + YouTube UULF + Podcast RSS + Workers AI Extraction
  const finalUrl = pageResp.url || target.href;
  let finalOrigin = target.origin;
  try { finalOrigin = new URL(finalUrl).origin; } catch { /* keep target.origin */ }
  const scannedPages = [{ key: 'home', url: finalUrl, html }];
  let subTargets = collectHighSignalSubpages(html, finalUrl, finalOrigin);
  subTargets = await collectSitemapSubpages(finalOrigin, subTargets, fetchImpl, ua);
  if (subTargets.length) {
    const subResults = await Promise.allSettled(
      subTargets.map(async st => {
        const r = await fetchImpl(st.url, {
          headers: { 'User-Agent': ua, Accept: 'text/html,application/xhtml+xml' },
          redirect: 'follow',
          signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(3500) : undefined
        });
        if (!r?.ok || (r.url && !isSafePublicHttpsChurchUrl(r.url))) return null;
        const subHtml = (await r.text()).slice(0, 120000);
        return { key: st.key, url: r.url || st.url, html: subHtml };
      })
    );
    for (const sr of subResults) {
      if (sr.status === 'fulfilled' && sr.value) scannedPages.push(sr.value);
    }
  }

  const det = extractDeterministicDeepSignals(scannedPages);
  if (!data.icsUrl && det.icsUrl) data.icsUrl = det.icsUrl;

  const [sermons, podcastFeedUrl] = await Promise.all([
    fetchYoutubeRecentSermons(det.socialLinks.youtube, fetchImpl, ua),
    fetchChurchPodcastFeed(data.churchName || '', data.city || '', fetchImpl)
  ]);

  for (const lp of locationSubpages) {
    if (!scannedPages.some(sp => sp.url === lp.url)) scannedPages.push(lp);
  }
  const opCues = extractDeterministicOperationalCues(scannedPages);
  if (!data.detectedPlatform && opCues.internationalPlatform) data.detectedPlatform = opCues.internationalPlatform;
  if (opCues.venueType) data.venueType = opCues.venueType;
  if (opCues.detectedLanguages.length > 1) {
    data.detectedLanguages = Array.from(new Set([...(Array.isArray(data.detectedLanguages) ? data.detectedLanguages : []), ...opCues.detectedLanguages]));
  }
  if (opCues.multiCampusDetected) data.multiCampusDetected = true;

  const combinedText = scannedPages
    .map(p => `[${p.key.toUpperCase()} · ${p.url}]\n${stripHtmlToPlainText(p.html, 1800)}`)
    .join('\n\n');
  const [aiResult, groundedDna] = await Promise.all([
    enrichChurchWithWorkersAi(env, data.churchName || '', combinedText),
    compileGroundedChurchDnaWithAi(env, data.churchName || '', scannedPages)
  ]);
  const aiExtracted = aiResult?.data || null;

  // Apply Zone 2 Verbatim-Span-Verified AI findings only (never touching Zone 1 lifelines/laws/hazards)
  const gf = groundedDna?.fields || {};
  if (!data.venueType && gf.venueType?.verified && gf.venueType.value) data.venueType = gf.venueType.value;
  if (gf.multiCampus?.verified && gf.multiCampus.value === true) data.multiCampusDetected = true;
  if (gf.worshipLanguages?.verified && Array.isArray(gf.worshipLanguages.value)) {
    const cleanLangs = gf.worshipLanguages.value.map(x => String(x || '').trim().toLowerCase().slice(0, 5)).filter(Boolean);
    if (cleanLangs.length) {
      data.detectedLanguages = Array.from(new Set([...(Array.isArray(data.detectedLanguages) ? data.detectedLanguages : []), ...cleanLangs]));
    }
  }
  data.groundedDna = {
    status: groundedDna.status,
    verifiedCount: groundedDna.verifiedCount || 0,
    rejectedCount: groundedDna.rejectedCount || 0,
    fields: gf,
    deterministicCues: {
      venueType: opCues.venueType,
      venueSpan: opCues.venueSpan,
      internationalPlatform: opCues.internationalPlatform?.label || null,
      safeguardingMentioned: opCues.safeguardingMentioned
    }
  };
  data.gapQuestions = buildDynamicGapQuestions(groundedDna, data);

  const mergeBy = (arr, keyFn, cap) => {
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const k = String(keyFn(item) || '').trim().toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(item);
      if (out.length >= cap) break;
    }
    return out;
  };

  if (data.serviceTimes && !isLikelyServiceTime(data.serviceTimes)) data.serviceTimes = '';
  if (!data.serviceTimes && Array.isArray(aiExtracted?.serviceTimes) && aiExtracted.serviceTimes.length) {
    const cleanTimes = aiExtracted.serviceTimes.map(s => String(s || '').trim()).filter(isLikelyServiceTime).slice(0, 4);
    if (cleanTimes.length) data.serviceTimes = cleanTimes.join(' · ');
  }

  const staffHeadshotCandidates = extractStaffHeadshotsFromPages(scannedPages);
  const cleanStaff = mergeBy(
    Array.isArray(aiExtracted?.staff) ? aiExtracted.staff.map(s => {
      const name = String(s?.name || '').trim().slice(0, 60);
      return {
        name,
        roleTitle: String(s?.roleTitle || s?.role || 'Staff').trim().slice(0, 60),
        publicEmail: /@/.test(String(s?.publicEmail || '')) ? String(s.publicEmail).trim().slice(0, 90) : '',
        photoUrl: matchStaffHeadshot(name, staffHeadshotCandidates)
      };
    }).filter(s => isValidPublicStaffMember(s, data.churchName || '')) : [],
    s => s.name,
    12
  );

  const cleanMinistries = mergeBy(
    [
      ...(Array.isArray(aiExtracted?.ministries) ? aiExtracted.ministries.map(m => ({
        name: String(m?.name || '').trim().slice(0, 70),
        lane: ['kids', 'youth', 'groups', 'care', 'serve'].includes(String(m?.lane || '').toLowerCase())
          ? String(m.lane).toLowerCase() : 'groups',
        schedule: String(m?.schedule || '').trim().slice(0, 70),
        summary: String(m?.summary || '').trim().slice(0, 140),
        url: pageResp.url || target.href
      })).filter(m => m.name) : []),
      ...det.ministries
    ],
    m => m.name,
    12
  );

  const cleanEvents = mergeBy(
    [
      ...det.events,
      ...(Array.isArray(aiExtracted?.events) ? aiExtracted.events.map(ev => ({
        title: String(ev?.title || '').trim().slice(0, 90),
        dateText: String(ev?.dateText || 'Upcoming').trim().slice(0, 40),
        location: String(ev?.location || '').trim().slice(0, 70),
        url: pageResp.url || target.href,
        source: 'Website Page'
      })).filter(ev => ev.title && isUpcomingOrRecurringEvent(ev.dateText)) : [])
    ],
    ev => ev.title,
    12
  );

  const cleanResources = mergeBy(
    [
      ...(Array.isArray(aiExtracted?.resources) ? aiExtracted.resources.map(r => ({
        title: String(r?.title || '').trim().slice(0, 80),
        category: String(r?.category || 'Resource').trim().slice(0, 32),
        url: /^https:\/\//i.test(String(r?.url || '')) ? String(r.url).trim().slice(0, 220) : (pageResp.url || target.href)
      })).filter(r => r.title) : []),
      ...det.resources
    ],
    r => r.title,
    10
  );

  const sectionUrls = {};
  for (const p of scannedPages) {
    if (p?.key && p.key !== 'home' && /^https:\/\//i.test(String(p.url || ''))) {
      sectionUrls[p.key] = String(p.url).slice(0, 220);
    }
  }
  const homeUrl = pageResp.url || target.href;
  const enrichedEvents = cleanEvents.map(ev => {
    const url = (ev.url && ev.url !== homeUrl && ev.url !== target.href) ? ev.url : (sectionUrls.events || ev.url || '');
    return {
      ...ev,
      url,
      sourcePath: deriveSourcePath(url, homeUrl),
      confidence: scoreImportConfidence('events', { ...ev, url }, homeUrl)
    };
  });
  const enrichedMinistries = dedupeMinistriesSmart(
    cleanMinistries.map(m => ({
      ...m,
      url: (m.url && m.url !== homeUrl && m.url !== target.href) ? m.url : (sectionUrls.ministries || m.url || '')
    })),
    homeUrl
  ).map(m => ({
    ...m,
    sourcePath: deriveSourcePath(m.url, homeUrl),
    confidence: scoreImportConfidence('ministries', m, homeUrl)
  }));
  const enrichedStaff = cleanStaff.map(st => {
    const url = st.url || sectionUrls.staff || '';
    return {
      ...st,
      url,
      sourcePath: deriveSourcePath(url, homeUrl),
      confidence: scoreImportConfidence('staff', { ...st, url }, homeUrl)
    };
  });
  const enrichedResources = cleanResources.map(r => ({
    ...r,
    sourcePath: deriveSourcePath(r.url, homeUrl),
    confidence: scoreImportConfidence('resources', r, homeUrl)
  }));

  data.deepImport = {
    pagesScanned: scannedPages.length,
    aiEnriched: Boolean(aiExtracted),
    scanDiag: { finalOrigin, textChars: combinedText.length, subTargetsFound: subTargets.length, aiStatus: aiResult?.status || 'none' },
    livestreamUrl: det.livestreamUrl || (sermons[0]?.url || ''),
    sermons,
    podcastFeedUrl,
    socialLinks: det.socialLinks,
    externalGivingUrl: det.externalGivingUrl,
    sectionUrls,
    staff: enrichedStaff,
    ministries: enrichedMinistries,
    events: enrichedEvents,
    resources: enrichedResources
  };

  if (useKvCache && typeof env.SPLICE_KV.put === "function") {
    await env.SPLICE_KV.put(cacheKey, JSON.stringify(data), { expirationTtl: 600 }).catch(() => {});
  }

  return { ok: true, status: 200, data };
}

// ============================================================================
// 9C. v27.2.0 Phase B — Sunday Bulletin PDF & Weekly Newsletter Intake
// ============================================================================
export async function extractChurchBulletinOrNewsletter(payload = {}, {
  env = null,
  ip = 'anon',
  isLeader = false
} = {}) {
  if (!isLeader && env?.SPLICE_KV && typeof env.SPLICE_KV.get === 'function') {
    const rlKey = `bulletin_rl:${String(ip || 'anon').slice(0, 48)}`;
    const curCount = Number(await env.SPLICE_KV.get(rlKey).catch(() => '0')) || 0;
    if (curCount >= 30) return { ok: false, status: 429, error: 'rate_limited' };
    await env.SPLICE_KV.put(rlKey, String(curCount + 1), { expirationTtl: 600 }).catch(() => {});
  }

  const churchName = String(payload?.churchName || '').trim().slice(0, 80);
  const fileName = String(payload?.fileName || 'bulletin.pdf').trim().slice(0, 80);
  let combinedText = String(payload?.text || '').trim().slice(0, 16000);
  let sourceLabel = 'Weekly Newsletter / Text';

  const rawPdfB64 = String(payload?.pdfBase64 || '').trim();
  if (rawPdfB64) {
    if (rawPdfB64.length > 3600000) {
      return { ok: false, status: 413, error: 'pdf_too_large_max_2_5mb' };
    }
    sourceLabel = `Sunday Bulletin (${fileName})`;
    if (env?.AI && typeof env.AI.toMarkdown === 'function') {
      try {
        const cleanB64 = rawPdfB64.replace(/^data:[^;]+;base64,/, '');
        const binStr = atob(cleanB64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const mdRes = await env.AI.toMarkdown([{ name: fileName, blob }]);
        const first = Array.isArray(mdRes) ? mdRes[0] : mdRes;
        const pdfText = String(first?.data || first?.markdown || '').trim();
        if (pdfText) combinedText = [pdfText, combinedText].filter(Boolean).join('\n\n').slice(0, 16000);
      } catch { /* fall back to pasted text if PDF conversion fails */ }
    }
  }

  if (combinedText.length < 30) {
    return { ok: false, status: 400, error: 'bulletin_text_too_short' };
  }

  const phoneMatch = combinedText.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  const emailMatch = combinedText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const givingMatch = combinedText.match(/https?:\/\/[^\s)>"]*(?:tithe\.ly|pushpay\.com|subsplash\.com\/.*give|churchcenter\.com\/giving|breezechms\.com\/give)[^\s)>"]*/i);
  const streamMatch = combinedText.match(/https?:\/\/[^\s)>"]*(?:youtube\.com\/|youtu\.be\/|vimeo\.com\/|live\.church|boxcast\.tv)[^\s)>"]*/i);

  const aiResult = await enrichChurchWithWorkersAi(env, churchName, combinedText);
  const aiExtracted = aiResult?.data || null;

  const cleanTimes = Array.isArray(aiExtracted?.serviceTimes)
    ? aiExtracted.serviceTimes.map(s => String(s || '').trim()).filter(isLikelyServiceTime).slice(0, 4)
    : [];

  const cleanStaff = (Array.isArray(aiExtracted?.staff) ? aiExtracted.staff : [])
    .map(s => ({
      name: String(s?.name || '').trim().slice(0, 60),
      roleTitle: String(s?.roleTitle || s?.role || 'Staff').trim().slice(0, 60),
      publicEmail: /@/.test(String(s?.publicEmail || '')) ? String(s.publicEmail).trim().slice(0, 90) : ''
    }))
    .filter(s => isValidPublicStaffMember(s, churchName))
    .slice(0, 12);

  const detBulletinMinistries = [];
  const detMinPatterns = [
    { re: /\b(kids?\s+ministr(?:y|ies)|children(?:'|’)?s\s+ministr(?:y|ies)|nursery|preschool|awana|sunday\s+school)\b/i, lane: 'kids', fallbackName: 'Kids Ministry' },
    { re: /\b(youth\s+group|youth\s+ministr(?:y|ies)|student\s+ministr(?:y|ies)|middle\s+school|high\s+school)\b/i, lane: 'youth', fallbackName: 'Youth Group' },
    { re: /\b(small\s+groups?|life\s+groups?|community\s+groups?|bible\s+stud(?:y|ies)|men(?:'|’)?s\s+(?:group|ministry|bible)|women(?:'|’)?s\s+(?:group|ministry|bible))\b/i, lane: 'groups', fallbackName: 'Small Groups' },
    { re: /\b(griefshare|celebrate\s+recovery|food\s+pantry|prayer\s+team|care\s+team|support\s+group)\b/i, lane: 'care', fallbackName: 'Care Ministry' },
    { re: /\b(outreach\s+team|serve\s+team|welcome\s+team|hospitality\s+team)\b/i, lane: 'serve', fallbackName: 'Serve Team' }
  ];
  for (const line of combinedText.split(/\r?\n/)) {
    const cleanLine = line.trim();
    if (!cleanLine) continue;
    for (const mp of detMinPatterns) {
      const m = cleanLine.match(mp.re);
      if (!m) continue;
      const matchedName = String(m[1] || mp.fallbackName).replace(/\s+/g, ' ').trim();
      const titleName = matchedName.replace(/\b[a-z]/g, c => c.toUpperCase()).slice(0, 70);
      const timeHit = cleanLine.match(/\b(?:sun(?:day)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|\d{1,2}(?::\d{2})?\s*(?:am|pm))[^.,;]{0,36}/i);
      detBulletinMinistries.push({
        name: titleName,
        lane: mp.lane,
        schedule: timeHit ? timeHit[0].trim().slice(0, 70) : '',
        summary: cleanLine.slice(0, 140),
        url: ''
      });
    }
  }

  const seenMinKeys = new Set();
  const cleanMinistries = [
    ...(Array.isArray(aiExtracted?.ministries) ? aiExtracted.ministries : []).map(m => ({
      name: String(m?.name || '').trim().slice(0, 70),
      lane: ['kids', 'youth', 'groups', 'care', 'serve'].includes(String(m?.lane || '').toLowerCase())
        ? String(m.lane).toLowerCase() : 'groups',
      schedule: String(m?.schedule || '').trim().slice(0, 70),
      summary: String(m?.summary || '').trim().slice(0, 140),
      url: ''
    })),
    ...detBulletinMinistries
  ].filter(m => {
    const k = m.name.toLowerCase();
    if (!k || seenMinKeys.has(k)) return false;
    seenMinKeys.add(k);
    return true;
  }).slice(0, 12);

  const cleanEvents = (Array.isArray(aiExtracted?.events) ? aiExtracted.events : [])
    .map(ev => ({
      title: String(ev?.title || '').trim().slice(0, 90),
      dateText: String(ev?.dateText || 'Upcoming').trim().slice(0, 40),
      location: String(ev?.location || '').trim().slice(0, 70),
      url: '',
      source: sourceLabel
    }))
    .filter(ev => ev.title && isUpcomingOrRecurringEvent(ev.dateText))
    .slice(0, 12);

  const cleanResources = (Array.isArray(aiExtracted?.resources) ? aiExtracted.resources : [])
    .map(r => ({
      title: String(r?.title || '').trim().slice(0, 80),
      category: String(r?.category || 'Resource').trim().slice(0, 32),
      url: /^https:\/\//i.test(String(r?.url || '')) ? String(r.url).trim().slice(0, 220) : ''
    }))
    .filter(r => r.title)
    .slice(0, 10);

  return {
    ok: true,
    status: 200,
    data: {
      churchName,
      phone: phoneMatch ? phoneMatch[0].slice(0, 28) : '',
      publicEmail: emailMatch ? emailMatch[0].slice(0, 96) : '',
      serviceTimes: cleanTimes.join(' · '),
      deepImport: {
        pagesScanned: 1,
        sourceLabel,
        aiEnriched: Boolean(aiExtracted),
        scanDiag: { textChars: combinedText.length, aiStatus: aiResult?.status || 'none' },
        livestreamUrl: streamMatch ? streamMatch[0].slice(0, 220) : '',
        sermons: [],
        podcastFeedUrl: '',
        socialLinks: {},
        externalGivingUrl: givingMatch ? givingMatch[0].slice(0, 220) : '',
        staff: cleanStaff,
        ministries: cleanMinistries,
        events: cleanEvents,
        resources: cleanResources
      }
    }
  };
}

// ============================================================================
// 10. v24.0.0 Web Crypto ECDSA P-256 VAPID Public-Key Auto-Minter (Zero-Cost Push Subscription)
// ============================================================================
function bytesToBase64Url(bytes) {
  let bin = "";
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function getOrMintVapidPublicKey(env) {
  if (env?.VAPID_PUBLIC_KEY) return String(env.VAPID_PUBLIC_KEY).trim();
  if (env?.SPLICE_KV && typeof env.SPLICE_KV.get === "function") {
    const cached = await env.SPLICE_KV.get("push:vapid_keypair_v24", "json").catch(() => null);
    if (cached?.publicKeyB64Url) return cached.publicKeyB64Url;
  }
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const rawPub = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
  const privJwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const publicKeyB64Url = bytesToBase64Url(rawPub);
  if (env?.SPLICE_KV && typeof env.SPLICE_KV.put === "function") {
    await env.SPLICE_KV.put("push:vapid_keypair_v24", JSON.stringify({ publicKeyB64Url, privJwk, createdAt: new Date().toISOString() })).catch(() => {});
  }
  return publicKeyB64Url;
}


// ============================================================================
// 10. v28.6.1 Watchtower v2 — 4-Hour Immediate Threat Pager (CISA KEV + CF RSS)
// ============================================================================
export const SPLICE_STACK_WATCH_RE = /\b(cloudflare|workers\s*ai|d1|node\.?js|v8|openssl|tls|webauthn|twilio|10dlc|deprecat|waf\s+emergency|llama-3|cve-202[5-9])\b/i;

export async function runWatchtowerImmediateThreatPager(env, {
  fetchImpl = globalThis.fetch,
  kevUrl = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
  cfRssUrl = 'https://developers.cloudflare.com/changelog/rss/index.xml',
  nowIso = new Date().toISOString()
} = {}) {
  const alerts = [];
  const kvKey = 'watchtower:seen_threat_ids_v2';
  const seenList = env?.SPLICE_KV ? (await env.SPLICE_KV.get(kvKey, 'json').catch(() => [])) : [];
  const seen = new Set(Array.isArray(seenList) ? seenList : []);

  // 1. CISA Known Exploited Vulnerabilities (KEV) — highest-signal active exploit feed
  if (typeof fetchImpl === 'function') {
    try {
      const r = await fetchImpl(kevUrl, { headers: { 'User-Agent': 'SpliceWatchtower/28.6 (+https://www.splicetogether.com)' } });
      if (r?.ok) {
        const j = await r.json().catch(() => ({}));
        const vulns = Array.isArray(j.vulnerabilities) ? j.vulnerabilities.slice(-40) : [];
        for (const v of vulns) {
          const text = `${v.cveID || ''} ${v.vendorProject || ''} ${v.product || ''} ${v.vulnerabilityName || ''} ${v.shortDescription || ''}`;
          if (SPLICE_STACK_WATCH_RE.test(text) && !seen.has(v.cveID)) {
            alerts.push({
              id: v.cveID || `kev_${alerts.length}`,
              severity: 'P0',
              source: 'CISA KEV',
              title: `${v.cveID}: ${v.vendorProject} ${v.product}`,
              summary: String(v.shortDescription || v.vulnerabilityName || '').slice(0, 220),
              action: String(v.requiredAction || 'Audit Splice runtime & dependencies immediately.').slice(0, 180)
            });
          }
        }
      }
    } catch { /* non-fatal network error */ }

    // 2. Cloudflare Changelog RSS (Workers AI deprecations, WAF emergency releases, D1/KV breaking changes)
    try {
      const r = await fetchImpl(cfRssUrl, { headers: { 'User-Agent': 'SpliceWatchtower/28.6 (+https://www.splicetogether.com)' } });
      if (r?.ok) {
        const xml = await r.text();
        const items = parseRssItemsBounded(xml, 'Cloudflare Changelog', 12);
        for (const it of items) {
          const blob = `${it.title || ''} ${it.summary || ''}`;
          const isUrgentCf = /deprecat|breaking|emergency|cve-|outage|removed|sunset/i.test(blob) && SPLICE_STACK_WATCH_RE.test(blob);
          const id = `cf:${String(it.link || it.title || '').slice(0, 90)}`;
          if (isUrgentCf && !seen.has(id)) {
            alerts.push({
              id,
              severity: /emergency|cve-|breaking/i.test(blob) ? 'P0' : 'P1',
              source: 'Cloudflare Changelog',
              title: String(it.title || 'Cloudflare Platform Notice').slice(0, 140),
              summary: String(it.summary || '').slice(0, 220),
              action: `Review ${it.link || 'https://developers.cloudflare.com/changelog/'} and update Splice worker/bindings if impacted.`
            });
          }
        }
      }
    } catch { /* non-fatal network error */ }
  }

  let dispatched = false;
  if (alerts.length > 0) {
    const body = [
      `SPLICE WATCHTOWER IMMEDIATE THREAT ALERT (${nowIso.slice(0, 16)}Z)`,
      '==================================================================',
      `Detected ${alerts.length} new stack-relevant threat/deprecation signal(s):`,
      '',
      ...alerts.map(a => `[${a.severity} · ${a.source}] ${a.title}\n  Details: ${a.summary}\n  Action:  ${a.action}`),
      '',
      'Ops Dashboard: https://www.splicetogether.com/?ops=1'
    ].join('\n');

    const res = await dispatchFounderAlert(env, {
      subject: `[Splice P0/P1 Threat] ${alerts[0].title}${alerts.length > 1 ? ` (+${alerts.length - 1} more)` : ''}`,
      textBody: body,
      fetchImpl
    }).catch(() => ({ ok: false }));
    dispatched = Boolean(res?.ok);

    for (const a of alerts) seen.add(a.id);
    if (env?.SPLICE_KV && typeof env.SPLICE_KV.put === 'function') {
      await env.SPLICE_KV.put(kvKey, JSON.stringify([...seen].slice(-200)), { expirationTtl: 60 * 86400 }).catch(() => {});
    }
  }

  return { ok: true, alertsFound: alerts.length, dispatched, alerts, checkedAt: nowIso };
}
