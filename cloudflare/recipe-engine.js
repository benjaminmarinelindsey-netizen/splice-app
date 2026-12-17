/**
 * Splice™ v21.0 — Deterministic 5-Stage Action-Recipe Rule Engine & Multi-Seat Bipartite Solver
 * Pure zero-import ES module (zero eval, zero generative LLM calls on decision paths).
 * Runs identically in Cloudflare Workers (D1) and Node.js E2E / Shadow-Mode replay harnesses.
 */

export const CLEARANCE_RANK = Object.freeze({
  general: 1,
  driver_attested: 2,
  adult_screened: 3,
  youth_two_adult: 4,
  ordained_clergy: 5
});

const ADJACENT_H3_MAP = Object.freeze({
  H3_STMICHAEL_CORE: ['H3_I94_EAST', 'H3_I94_WEST', 'H3_HWY101_NORTH', 'H3_HWY55_SOUTH'],
  H3_I94_EAST: ['H3_STMICHAEL_CORE', 'H3_HWY101_NORTH'],
  H3_I94_WEST: ['H3_STMICHAEL_CORE', 'H3_HWY55_SOUTH'],
  H3_HWY101_NORTH: ['H3_STMICHAEL_CORE', 'H3_I94_EAST'],
  H3_HWY55_SOUTH: ['H3_STMICHAEL_CORE', 'H3_I94_WEST'],
  H3_REMOTE_FLEX: []
});

function safeJsonParse(raw, fallback = {}) {
  if (!raw) return fallback;
  if (typeof raw === 'object') return raw;
  try { return JSON.parse(raw); } catch { return fallback; }
}

function clamp01(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.min(1, Math.max(0, num));
}

// ============================================================================
// STAGE 1: 2-Hop D1 Local Subgraph Hydration (Explicit Columns, Zero OFFSET)
// ============================================================================
export async function hydrateHouseholdAndCandidatePool(env, tenantId, householdHash) {
  if (!env?.DB) {
    return {
      householdGraph: { householdHash, h3Corridor: 'H3_STMICHAEL_CORE', nodes: [], edges: [], keepSeparateSet: new Set() },
      candidateHelpers: []
    };
  }

  const [hhNodesRes, hhEdgesRes, acuityRow, capRes, helperNodesRes, sepEdgesRes] = await Promise.all([
    env.DB.prepare(
      `SELECT node_id, entity_type, taxonomy_code, label, attributes_json, visibility_tier, h3_corridor
       FROM body_graph_nodes
       WHERE tenant_id = ? AND owner_hash = ? AND confidence >= 1.0
       ORDER BY node_id ASC LIMIT 120`
    ).bind(tenantId, householdHash).all().catch(() => ({ results: [] })),
    env.DB.prepare(
      `SELECT src_node_id, edge_verb, dst_node_id, weight
       FROM body_graph_edges
       WHERE tenant_id = ? AND owner_hash = ?
       LIMIT 120`
    ).bind(tenantId, householdHash).all().catch(() => ({ results: [] })),
    env.DB.prepare(
      `SELECT acuity_points, h3_corridor, assigned_primary_hash
       FROM household_acuity_state
       WHERE tenant_id = ? AND household_hash = ?`
    ).bind(tenantId, householdHash).first().catch(() => null),
    env.DB.prepare(
      `SELECT member_hash, display_name, responsibility_tier, monthly_points_max, points_allocated,
              max_acuity_willing, home_h3, work_h3, spoken_langs_json, clearance_tier, driver_attested
       FROM care_team_capacity
       WHERE tenant_id = ? AND active = 1
       LIMIT 200`
    ).bind(tenantId).all().catch(() => ({ results: [] })),
    env.DB.prepare(
      `SELECT owner_hash, taxonomy_code, label, attributes_json, smart_match_paused, h3_corridor
       FROM body_graph_nodes
       WHERE tenant_id = ? AND visibility_tier IN ('care_match', 'care_lead', 'church_body') AND confidence >= 1.0
       ORDER BY node_id ASC LIMIT 200`
    ).bind(tenantId).all().catch(() => ({ results: [] })),
    env.DB.prepare(
      `SELECT owner_hash, src_node_id, edge_verb, dst_node_id
       FROM body_graph_edges
       WHERE tenant_id = ? AND edge_verb IN ('KEEP_SEPARATE', 'TEACHES', 'WANTS_TO_LEARN', 'TRUSTS', 'CHOSEN_KIN')
       LIMIT 200`
    ).bind(tenantId).all().catch(() => ({ results: [] }))
  ]);

  const hhNodes = (hhNodesRes?.results || []).map(n => ({ ...n, attrs: safeJsonParse(n.attributes_json, {}) }));
  const hhEdges = hhEdgesRes?.results || [];
  const h3Corridor = acuityRow?.h3_corridor || hhNodes[0]?.h3_corridor || 'H3_STMICHAEL_CORE';

  const keepSeparateSet = new Set();
  const teachesByOwner = new Map();
  const learnsCodes = new Set();
  const trustedHelpers = new Set();

  for (const e of (sepEdgesRes?.results || [])) {
    if (e.edge_verb === 'KEEP_SEPARATE') {
      if (e.owner_hash === householdHash || String(e.dst_node_id).includes(`:${householdHash}:`)) {
        keepSeparateSet.add(e.owner_hash);
        const parts = String(e.dst_node_id || '').split(':');
        if (parts[1]) keepSeparateSet.add(parts[1]);
      }
    } else if (e.edge_verb === 'TEACHES') {
      const list = teachesByOwner.get(e.owner_hash) || [];
      list.push(e.dst_node_id);
      teachesByOwner.set(e.owner_hash, list);
    } else if (e.edge_verb === 'WANTS_TO_LEARN') {
      const tax = String(e.dst_node_id || '').split(':').slice(2).join(':');
      if (tax) learnsCodes.add(tax);
    } else if ((e.edge_verb === 'TRUSTS' || e.edge_verb === 'CHOSEN_KIN') && e.owner_hash === householdHash) {
      const parts = String(e.dst_node_id || '').split(':');
      if (parts[1]) trustedHelpers.add(parts[1]);
    }
  }

  const nodesByHelper = new Map();
  for (const n of (helperNodesRes?.results || [])) {
    const arr = nodesByHelper.get(n.owner_hash) || [];
    arr.push({ ...n, attrs: safeJsonParse(n.attributes_json, {}) });
    nodesByHelper.set(n.owner_hash, arr);
  }

  const candidateHelpers = (capRes?.results || []).map(row => {
    const hNodes = nodesByHelper.get(row.member_hash) || [];
    const paceNode = hNodes.find(n => n.taxonomy_code === 'PERSON:PACE_ENVELOPE');
    const paceAttrs = paceNode?.attrs || {};
    const capabilities = hNodes.map(n => n.taxonomy_code);
    const storesPassed = hNodes.filter(n => n.taxonomy_code.startsWith('STORE:')).map(n => n.taxonomy_code);
    const hasVsoAttest = hNodes.some(n => n.attrs?.cfr38Compliant === true || n.attrs?.accreditedVsoReferralOnly === true);
    const hasVita501rAttest = hNodes.some(n => n.attrs?.publishedFormsAndCertifiedVitaOnly === true || /501R|VITA|CPA/i.test(n.taxonomy_code));
    const hasLicensedButcherAttest = hNodes.some(n => n.attrs?.licensedProcessorAttested === true);

    return {
      memberHash: row.member_hash,
      displayName: row.display_name,
      responsibilityTier: row.responsibility_tier || 'care_helper',
      monthlyPointsMax: Number(row.monthly_points_max) || 15,
      pointsAllocated: Number(row.points_allocated) || 0,
      maxAcuityWilling: Number(row.max_acuity_willing) || 4.5,
      homeH3: row.home_h3 || paceNode?.h3_corridor || 'H3_STMICHAEL_CORE',
      workH3: row.work_h3 || '',
      spokenLangs: safeJsonParse(row.spoken_langs_json, ['en']),
      clearanceTier: row.responsibility_tier === 'ordained_pastor'
        ? 'ordained_clergy'
        : (row.clearance_tier || paceAttrs.clearanceTier || 'general'),
      driverAttested: Boolean(row.driver_attested || paceAttrs.driverAttested),
      sabbathDay: paceAttrs.sabbathDay || 'Sunday',
      howThisWeekFeels: paceAttrs.howThisWeekFeels || 'steady',
      mentorShadowOpen: Boolean(paceAttrs.mentorShadowOpen || (teachesByOwner.get(row.member_hash)?.length > 0)),
      smartMatchPaused: hNodes.some(n => Number(n.smart_match_paused) === 1),
      tcpaServingShiftsAllowed: true,
      servesInLast14d: 0,
      daysSinceLastServe: 18,
      relationTier: (trustedHelpers.has(row.member_hash) || acuityRow?.assigned_primary_hash === row.member_hash)
        ? 'close_tie'
        : ((row.home_h3 && row.home_h3 === h3Corridor) ? 'same_squad' : 'body'),
      capabilities,
      storesPassed,
      hasVsoAttest,
      hasVita501rAttest,
      hasLicensedButcherAttest
    };
  });

  return {
    householdGraph: {
      householdHash,
      h3Corridor,
      primaryLang: 'en',
      acuityPoints: Number(acuityRow?.acuity_points) || 1.0,
      clergyLockOnly: hhNodes.some(n => n.taxonomy_code === 'SAFETY:CLERGY_LOCK_ONLY' || n.taxonomy_code === 'SAFETY:DOMESTIC_ABUSE_SINGLE_PARTY'),
      domesticSafetyLock: hhNodes.some(n => n.taxonomy_code === 'SAFETY:DOMESTIC_ABUSE_SINGLE_PARTY'),
      isUnconsentedProxy: hhNodes.some(n => n.taxonomy_code === 'INTAKE:UNCONSENTED_PROXY'),
      nodes: hhNodes,
      edges: hhEdges,
      keepSeparateSet,
      apprenticeDemandCodes: learnsCodes
    },
    candidateHelpers
  };
}

// ============================================================================
// STAGE 2: 8 Hard Red-Line Boolean Vetoes (Zero-Tolerance Pre-Scoring Sieve)
// ============================================================================
export function evaluateHelperVetoes(helper, seat, householdGraph, evalContext = {}) {
  const reasons = [];
  if (!helper || helper.memberHash === householdGraph?.householdHash) {
    return { eligible: false, vetoCodes: ['SELF_MATCH_BLOCKED'] };
  }

  // Veto 1: Clergy & Domestic-Safety Single-Party Wall
  if (householdGraph?.clergyLockOnly || seat.requires_ordained_clergy || seat.required_clearance === 'ordained_clergy') {
    if (helper.responsibilityTier !== 'ordained_pastor' && helper.clearanceTier !== 'ordained_clergy') {
      reasons.push('VETO_1_CLERGY_OR_DOMESTIC_WALL');
    }
  }
  if (householdGraph?.domesticSafetyLock && seat.is_joint_couple_seat) {
    reasons.push('VETO_1_DOMESTIC_NO_JOINT_COUPLE');
  }

  // Veto 2: Symmetric KEEP_SEPARATE Graph Block
  const hhSep = householdGraph?.keepSeparateSet;
  const helperSep = Array.isArray(helper.keepSeparateHashes) ? helper.keepSeparateHashes : [];
  if ((hhSep && hhSep.has(helper.memberHash)) || helperSep.includes(householdGraph?.householdHash)) {
    reasons.push('VETO_2_KEEP_SEPARATE');
  }

  // Veto 3: Screening Clearance Rank & Expiry Floor
  const reqRank = CLEARANCE_RANK[seat.required_clearance || 'general'] || 1;
  const helperRank = CLEARANCE_RANK[helper.clearanceTier || 'general'] || 1;
  if (helperRank < reqRank || helper.clearanceExpired === true) {
    reasons.push('VETO_3_CLEARANCE_FLOOR');
  }

  // Veto 4: Statutory UPL, Clinical, Licensed-Trade, 38 CFR VSO, VITA/501(r) & Licensed-Butcher Floor
  if (seat.licensed_vendor_only || seat.clinical_dosing_or_upl) {
    reasons.push('VETO_4_LICENSED_VENDOR_OR_CLINICAL_BOUNDARY');
  }
  if (seat.requires_vso_38cfr && !helper.hasVsoAttest) {
    reasons.push('VETO_4_38CFR_ACCREDITED_VSO_ONLY');
  }
  if (seat.requires_501r_or_vita && !helper.hasVita501rAttest) {
    reasons.push('VETO_4_PUBLISHED_501R_OR_CERTIFIED_VITA_ONLY');
  }
  if (seat.requires_licensed_butcher && !helper.hasLicensedButcherAttest) {
    reasons.push('VETO_4_STATE_USDA_LICENSED_BUTCHER_REQUIRED');
  }

  // Veto 5: Vehicle Liability & Church HNOA Gate
  const needsVehicle = Boolean(seat.requires_vehicle_transport || seat.required_clearance === 'driver_attested');
  if (needsVehicle) {
    if (!helper.driverAttested) reasons.push('VETO_5_DRIVER_ATTESTATION_REQUIRED');
    if (seat.passenger_transport && evalContext.hnoaVerified === false) {
      reasons.push('VETO_5_CHURCH_HNOA_REQUIRED_FOR_PASSENGERS');
    }
  }

  // Veto 6: Rest, Sabbath, Quiet Hours, 3-in-14d Breather, Willingness & 85% Care-Point Ceiling
  const seatCost = Number(seat.care_points_cost) || 1.5;
  const maxUsablePoints = 0.85 * (Number(helper.monthlyPointsMax) || 15);
  const currentUsed = Number(helper.pointsAllocated) || 0;
  if (evalContext.dayName && helper.sabbathDay === evalContext.dayName) {
    reasons.push('VETO_6_PROTECTED_SABBATH');
  }
  if (helper.inQuietHours || helper.quietWeek || helper.howThisWeekFeels === 'heavy_week') {
    reasons.push('VETO_6_REST_OR_HEAVY_MARGIN_SHIELD');
  }
  if (Number(helper.servesInLast14d || 0) >= 3) {
    reasons.push('VETO_6_AUTO_14D_BREATHER');
  }
  if ((currentUsed + seatCost) > maxUsablePoints + 1e-6) {
    reasons.push('VETO_6_EXCEEDS_85PCT_CARE_POINT_CAP');
  }
  if (Number(evalContext.recipeAcuity || 1) > Number(helper.maxAcuityWilling || 8.0)) {
    reasons.push('VETO_6_ABOVE_WILLING_ACUITY_SCOPE');
  }

  // Veto 7: MN CDPA Automated-Profiling Opt-Out & FCC TCPA Category Consent
  if (helper.smartMatchPaused === true) {
    reasons.push('VETO_7_MNCDPA_SMART_MATCH_PAUSED');
  }
  if (helper.tcpaServingShiftsAllowed === false) {
    reasons.push('VETO_7_TCPA_CATEGORY_OPTED_OUT');
  }

  // Veto 8: Unconsented Third-Party Proxy Hold (blocks lay seats until Care Lead confirms permission)
  if (householdGraph?.isUnconsentedProxy && !seat.is_proxy_verification_seat) {
    reasons.push('VETO_8_PROXY_CONSENT_PENDING');
  }

  return { eligible: reasons.length === 0, vetoCodes: reasons };
}

// ============================================================================
// STAGE 3: Declarative JSON Predicate AST Evaluator (Zero eval())
// ============================================================================
export function evaluatePredicateAst(ast, householdGraph) {
  if (!ast || typeof ast !== 'object') return true;
  const nodes = householdGraph?.nodes || [];
  const edges = householdGraph?.edges || [];

  if (Array.isArray(ast.all)) {
    return ast.all.every(sub => evaluatePredicateAst(sub, householdGraph));
  }
  if (Array.isArray(ast.any)) {
    return ast.any.some(sub => evaluatePredicateAst(sub, householdGraph));
  }
  if (Array.isArray(ast.none)) {
    return ast.none.every(sub => !evaluatePredicateAst(sub, householdGraph));
  }
  if (ast.node_exists) {
    return nodes.some(n => n.taxonomy_code === ast.node_exists);
  }
  if (ast.node_prefix) {
    return nodes.some(n => String(n.taxonomy_code || '').startsWith(ast.node_prefix));
  }
  if (Array.isArray(ast.node_attr_eq)) {
    const [tax, attrKey, expectedVal] = ast.node_attr_eq;
    return nodes.some(n => n.taxonomy_code === tax && (n.attrs || safeJsonParse(n.attributes_json))[attrKey] === expectedVal);
  }
  if (Array.isArray(ast.node_attr_gte)) {
    const [tax, attrKeyOrThreshold, maybeThreshold] = ast.node_attr_gte;
    if (maybeThreshold === undefined) {
      return nodes.some(n => {
        if (n.taxonomy_code !== tax) return false;
        const a = n.attrs || safeJsonParse(n.attributes_json);
        return Number(a.value ?? a.miles ?? a.count ?? 0) >= Number(attrKeyOrThreshold);
      });
    }
    return nodes.some(n => n.taxonomy_code === tax && Number((n.attrs || safeJsonParse(n.attributes_json))[attrKeyOrThreshold]) >= Number(maybeThreshold));
  }
  if (ast.edge_exists) {
    return edges.some(e => e.edge_verb === ast.edge_exists);
  }
  return false;
}

// ============================================================================
// STAGE 4: 6-Axis Helper Affinity Score & Disjoint Multi-Seat Bipartite Solver
// S(h,s) = 25*G + 25*C + 20*R + 15*M + 10*L + 5*F
// ============================================================================
export function scoreHelperForSeat(helper, seat, householdGraph) {
  const hhCorridor = householdGraph?.h3Corridor || 'H3_STMICHAEL_CORE';
  const adjList = ADJACENT_H3_MAP[hhCorridor] || [];

  // Axis 1: Geography / Zero-Detour Route G (25 pts)
  let gNorm = 0;
  if (seat.phone_only) {
    gNorm = 1.0;
  } else if (helper.homeH3 === hhCorridor || helper.workH3 === hhCorridor) {
    gNorm = 1.0;
  } else if (seat.preferred_store && (helper.storesPassed || []).includes(seat.preferred_store)) {
    gNorm = 1.0;
  } else if (adjList.includes(helper.homeH3) || adjList.includes(helper.workH3) || helper.homeH3 === 'H3_REMOTE_FLEX') {
    gNorm = 0.6;
  }

  // Axis 2: Capability & Apprentice Multiplier C (25 pts)
  const reqCaps = Array.isArray(seat.required_capabilities) ? seat.required_capabilities : [];
  const helperCaps = helper.capabilities || [];
  let cNorm = 1.0;
  if (reqCaps.length > 0) {
    const matched = reqCaps.filter(req =>
      helperCaps.some(hc => hc === req || hc.includes(req) || req.includes(hc))
    ).length;
    cNorm = matched / reqCaps.length;
  }
  if (cNorm > 0 && helper.mentorShadowOpen) {
    cNorm = clamp01(cNorm + 0.15);
  }

  // Axis 3: Warm Relational Tie R (20 pts)
  const rNorm = helper.relationTier === 'close_tie'
    ? 1.0
    : (helper.relationTier === 'same_squad' ? 0.5 : 0.1);

  // Axis 4: Remaining Care-Point Margin Below 85% Cap M (15 pts)
  const ceiling85 = 0.85 * (Number(helper.monthlyPointsMax) || 15);
  const used = Number(helper.pointsAllocated) || 0;
  const cost = Number(seat.care_points_cost) || 1.5;
  const mNorm = ceiling85 > 0 ? clamp01((ceiling85 - used - cost) / ceiling85) : 0;

  // Axis 5: Heart Language & ASL L (10 pts)
  const targetLang = String(householdGraph?.primaryLang || 'en').toLowerCase();
  const hLangs = (helper.spokenLangs || ['en']).map(l => String(l).toLowerCase());
  const lNorm = hLangs.some(l => l === targetLang || l.startsWith(targetLang))
    ? 1.0
    : (targetLang === 'en' ? 1.0 : 0.0);

  // Axis 6: Freshness Since Last Serve F (5 pts)
  const fNorm = clamp01((Number(helper.daysSinceLastServe) || 14) / 30);

  const totalScore = Number(
    (25 * gNorm + 25 * cNorm + 20 * rNorm + 15 * mNorm + 10 * lNorm + 5 * fNorm).toFixed(2)
  );

  return {
    totalScore,
    breakdown: {
      geo25: Number((25 * gNorm).toFixed(1)),
      cap25: Number((25 * cNorm).toFixed(1)),
      rel20: Number((20 * rNorm).toFixed(1)),
      margin15: Number((15 * mNorm).toFixed(1)),
      lang10: Number((10 * lNorm).toFixed(1)),
      fresh5: Number((5 * fNorm).toFixed(1))
    }
  };
}

export function solveDisjointSeatWhispers(seats, candidateHelpers, householdGraph, evalContext = {}) {
  const primaryClaimedHelpers = new Set();
  const vetoTally = {};

  // Order harder/higher-clearance seats first so scarce specialists are not consumed by general errands
  const orderedSeats = [...seats].sort((a, b) => {
    const rankDiff = (CLEARANCE_RANK[b.required_clearance] || 1) - (CLEARANCE_RANK[a.required_clearance] || 1);
    if (rankDiff !== 0) return rankDiff;
    return (Number(b.min_helpers) || 1) - (Number(a.min_helpers) || 1);
  });

  const assignmentsBySeatId = new Map();

  for (const seat of orderedSeats) {
    const minHelpers = Math.max(1, Number(seat.min_helpers) || 1);
    const scoredEligible = [];

    for (const helper of candidateHelpers) {
      const veto = evaluateHelperVetoes(helper, seat, householdGraph, evalContext);
      if (!veto.eligible) {
        for (const code of veto.vetoCodes) vetoTally[code] = (vetoTally[code] || 0) + 1;
        continue;
      }
      const scored = scoreHelperForSeat(helper, seat, householdGraph);
      // Require actual capability match when seat lists explicit specialty capabilities
      if (Array.isArray(seat.required_capabilities) && seat.required_capabilities.length > 0 && scored.breakdown.cap25 === 0) {
        vetoTally.CAPABILITY_UNMATCHED = (vetoTally.CAPABILITY_UNMATCHED || 0) + 1;
        continue;
      }
      scoredEligible.push({
        memberHash: helper.memberHash,
        displayName: helper.displayName,
        totalScore: scored.totalScore,
        breakdown: scored.breakdown
      });
    }

    scoredEligible.sort((a, b) => b.totalScore - a.totalScore);

    // Pick disjoint Stage-1 Primary Whisper(s) not already assigned as Primary on a sibling seat
    const stage1Primaries = [];
    const remainingPool = [];
    for (const cand of scoredEligible) {
      if (stage1Primaries.length < minHelpers && !primaryClaimedHelpers.has(cand.memberHash)) {
        stage1Primaries.push(cand);
        primaryClaimedHelpers.add(cand.memberHash);
      } else {
        remainingPool.push(cand);
      }
    }

    const stage2Backups = remainingPool.slice(0, 2);
    const hasFullPrimarySlate = stage1Primaries.length >= minHelpers;

    assignmentsBySeatId.set(seat.seat_id, {
      seat_id: seat.seat_id,
      role_title: seat.role_title,
      min_helpers: minHelpers,
      care_points_cost: Number(seat.care_points_cost) || 1.5,
      delay_days: Number(seat.delay_days) || 0,
      status: hasFullPrimarySlate ? 'whisper_stage_1' : 'escalated_backup',
      stage1Primaries,
      stage2Backups,
      whisperCandidates: [...stage1Primaries, ...stage2Backups]
    });
  }

  return {
    seatAssignments: seats.map(s => assignmentsBySeatId.get(s.seat_id)),
    vetoTally
  };
}

// ============================================================================
// STAGE 5: End-to-End Synthesis & Plain-English Decision Trace + Override Governor
// ============================================================================
export function synthesizeRecipePlan({
  recipe,
  householdGraph,
  candidateHelpers = [],
  evalContext = {}
}) {
  if (!recipe || typeof recipe !== 'object') {
    return { matched: false, reason: 'invalid_recipe' };
  }

  // Check Third-Party Unconsented Proxy Hold first (Veto 8)
  if (householdGraph?.isUnconsentedProxy) {
    const proxySeat = {
      seat_id: 'SEAT_PROXY_CONSENT_VERIFY',
      role_title: 'Care Lead Warm Permission Check (Third-Party Referral Hold)',
      min_helpers: 1,
      required_clearance: 'adult_screened',
      care_points_cost: 1.0,
      is_proxy_verification_seat: true
    };
    const solved = solveDisjointSeatWhispers([proxySeat], candidateHelpers, householdGraph, evalContext);
    return {
      matched: true,
      proxyHoldActive: true,
      recipeId: recipe.recipe_id,
      recipeVersion: recipe.version || '21.0',
      acuityPoints: 2.5,
      seatAssignments: solved.seatAssignments,
      decisionTrace: {
        whySurfaced: 'Third-party referral held for direct household consent before activating peer helpers.',
        activeAmplifiers: [],
        enforcedRedlines: ['PROXY_PERMISSION_HOLD_ACTIVE', ...(recipe.prohibited_redlines || [])],
        vetoSummary: solved.vetoTally
      }
    };
  }

  if (!evaluatePredicateAst(recipe.trigger_pattern, householdGraph)) {
    return { matched: false, recipeId: recipe.recipe_id, reason: 'trigger_pattern_not_satisfied' };
  }

  let acuityPoints = Number(recipe.base_acuity_points) || 2.5;
  const injectedSeatIds = new Set();
  const activeAmplifiers = [];

  for (const amp of (recipe.cascade_amplifiers || [])) {
    if (evaluatePredicateAst(amp.when, householdGraph)) {
      if (amp.inject_seat_id) injectedSeatIds.add(amp.inject_seat_id);
      if (amp.acuity_delta) acuityPoints = Math.min(12.0, acuityPoints + Number(amp.acuity_delta));
      activeAmplifiers.push(amp.label || amp.inject_seat_id || 'cascade_boost');
    }
  }

  // Filter seats: include default seats + cascade-injected optional seats; strip joint-couple seats on domestic lock
  const activeSeats = (recipe.generated_seats || []).filter(seat => {
    if (householdGraph?.domesticSafetyLock && seat.is_joint_couple_seat) return false;
    if (seat.optional_cascade_only && !injectedSeatIds.has(seat.seat_id)) return false;
    return true;
  });

  const mergedContext = { ...evalContext, recipeAcuity: acuityPoints };
  const solved = solveDisjointSeatWhispers(activeSeats, candidateHelpers, householdGraph, mergedContext);

  const whyParts = [`Matched ${recipe.recipe_id} (${acuityPoints.toFixed(1)} Care Pts)`];
  if (activeAmplifiers.length) whyParts.push(`Cascade amplifiers active: ${activeAmplifiers.join(', ')}`);
  if (householdGraph?.domesticSafetyLock) whyParts.push('Domestic-safety single-party lock enforced');

  return {
    matched: true,
    proxyHoldActive: false,
    recipeId: recipe.recipe_id,
    recipeVersion: recipe.version || '21.0',
    acuityPoints,
    decaySchedule: recipe.decay_schedule || [],
    seatAssignments: solved.seatAssignments,
    decisionTrace: {
      whySurfaced: whyParts.join(' · '),
      howToModify: 'Members can adjust route, rest day, skill chips, or pause Smart Matching anytime in My House.',
      activeAmplifiers,
      enforcedRedlines: [
        ...(householdGraph?.domesticSafetyLock ? ['DOMESTIC_SINGLE_PARTY_LOCK_NO_JOINT_COUPLE'] : []),
        ...(recipe.prohibited_redlines || [])
      ],
      vetoSummary: solved.vetoTally
    }
  };
}

export function evaluateRecipeOverrideHealth(runs = []) {
  const totalRuns = Array.isArray(runs) ? runs.length : 0;
  const overriddenCount = (runs || []).filter(r => Number(r.leader_overridden) === 1 || r.leaderOverridden === true).length;
  const overrideRate = totalRuns > 0 ? Number((overriddenCount / totalRuns).toFixed(3)) : 0;
  return {
    totalRuns,
    overriddenCount,
    overrideRate,
    needsThresholdTune: totalRuns >= 5 && overrideRate > 0.30
  };
}
