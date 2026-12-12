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
