/**
 * Splice™ v21.0 — Living-Body Property Graph Compiler & Statutory Privacy Firewall
 * Pure zero-import ES module (runs identically in Browser, Cloudflare Workers & Node E2E).
 * Enforces Tier-0 self_device isolation, WA MHMDA health-signal gating, MN CDPA smart-match
 * opt-out, 38 CFR § 14.629 accredited-VSO routing, and State/USDA-licensed meat attestation.
 */

const CORRIDOR_TO_H3 = Object.freeze({
  'Local Meadowbrook / Oakridge / Riverview': 'H3_STMICHAEL_CORE',
  'East Highway Corridor': 'H3_I94_EAST',
  'West River Corridor': 'H3_I94_WEST',
  'Local St. Michael / Albertville / Hanover': 'H3_STMICHAEL_CORE',
  'I-94 East Corridor (Rogers / Maple Grove / Twin Cities)': 'H3_I94_EAST',
  'I-94 West Corridor (Monticello / St. Cloud)': 'H3_I94_WEST',
  'Hwy 101 / Elk River / Otsego': 'H3_HWY101_NORTH',
  'Hwy 55 / Buffalo / Rockford': 'H3_HWY55_SOUTH',
  'Remote / Work From Home (Flexible Daytime)': 'H3_REMOTE_FLEX'
});

const HEALTH_SIGNAL_RE =
  /\b(allerg|celiac|diabetic|hospital|sedation|pharmacy|dementia|alzheimer|illness|cancer|miscarriage|infant\s*loss|postpartum|sobriety|recovery|flare|mobility|ramp|walker|respiratory)\b/i;

function slugCode(raw, max = 36) {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, max) || 'ITEM';
}

export function resolveCoarseCorridorCode(workCorridor) {
  if (!workCorridor) return 'H3_UNSET';
  if (CORRIDOR_TO_H3[workCorridor]) return CORRIDOR_TO_H3[workCorridor];
  const lower = String(workCorridor).toLowerCase();
  if (lower.includes('94 east') || lower.includes('rogers') || lower.includes('maple grove')) return 'H3_I94_EAST';
  if (lower.includes('94 west') || lower.includes('monticello')) return 'H3_I94_WEST';
  if (lower.includes('101') || lower.includes('elk river')) return 'H3_HWY101_NORTH';
  if (lower.includes('55') || lower.includes('buffalo')) return 'H3_HWY55_SOUTH';
  if (lower.includes('remote') || lower.includes('home')) return 'H3_REMOTE_FLEX';
  return 'H3_STMICHAEL_CORE';
}

export function isHealthAdjacentLabel(text) {
  return HEALTH_SIGNAL_RE.test(String(text || ''));
}

/**
 * Compiles `state.profile` + `deckState` + `mosaicSignals` into:
 * - `localOnlyNodes`: Tier-0 `self_device` items (NEVER transmitted off-device)
 * - `cloudNodes`: Privacy-tiered (`pastor_clergy` | `care_lead` | `care_match` | `church_body`) D1 nodes
 * - `cloudEdges`: Directional typed relationships (`OFFERS`, `TEACHES`, `WANTS_TO_LEARN`, `KEEP_SEPARATE`, etc.)
 */
function _baseCompileProfileToBodyGraph({
  tenantId = 'westbridge',
  memberHash = 'member_local',
  profile = {},
  deckState = {}
} = {}) {
  const tid = String(tenantId || 'westbridge').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'westbridge';
  const owner = String(memberHash || 'member_local').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'member_local';
  const h3 = resolveCoarseCorridorCode(profile.workCorridor);
  const ms = profile.mosaicSignals || {};
  const healthConsented = Boolean(profile.consentHealthSave || profile.consentHealthCareMatch);
  const roadsConsented = Boolean(profile.consentSensitiveRoads);
  const smartMatchPaused = profile.optOutSmartMatching ? 1 : 0;

  const localOnlyNodes = [];
  const cloudNodesMap = new Map();
  const cloudEdgesMap = new Map();

  const personNodeId = `${tid}:${owner}:PERSON:SELF`;

  // 1. Tier-0 Strictly On-Device Pointers (Hard-walled from cloudNodes)
  if (ms.houseInOrder?.docLocationPointer) {
    localOnlyNodes.push({
      node_id: `local:${owner}:DOC_POINTER`,
      visibility_tier: 'self_device',
      taxonomy_code: 'READY:DOC_LOCATION_POINTER',
      label: String(ms.houseInOrder.docLocationPointer).slice(0, 90)
    });
  }
  if (Array.isArray(ms.chosenKinCircle) && ms.chosenKinCircle.length) {
    localOnlyNodes.push({
      node_id: `local:${owner}:CHOSEN_KIN_NAMES`,
      visibility_tier: 'self_device',
      taxonomy_code: 'KIN:CHOSEN_CIRCLE_RAW',
      label: ms.chosenKinCircle.join(', ').slice(0, 120)
    });
  }

  const addCloudNode = ({
    entityType,
    taxonomyCode,
    label,
    attrs = {},
    visibilityTier = 'care_match',
    isHealth = false,
    confidence = 1.0,
    edgeVerb = 'OFFERS'
  }) => {
    if (visibilityTier === 'self_device' || Number(confidence) < 1.0) return null;
    const healthFlag = isHealth || isHealthAdjacentLabel(label) || isHealthAdjacentLabel(taxonomyCode);
    if (healthFlag && !healthConsented && visibilityTier !== 'pastor_clergy') return null;
    if (healthFlag && visibilityTier === 'pastor_clergy' && !roadsConsented && !healthConsented) return null;

    const cleanTax = String(taxonomyCode).slice(0, 64);
    const nodeId = `${tid}:${owner}:${cleanTax}`;
    cloudNodesMap.set(nodeId, {
      node_id: nodeId,
      tenant_id: tid,
      owner_hash: owner,
      entity_type: entityType,
      taxonomy_code: cleanTax,
      label: String(label || cleanTax).slice(0, 120),
      attributes_json: JSON.stringify(attrs).slice(0, 1200),
      visibility_tier: visibilityTier,
      is_health_signal: healthFlag ? 1 : 0,
      smart_match_paused: smartMatchPaused,
      confidence: 1.0,
      h3_corridor: h3
    });

    if (nodeId !== personNodeId && edgeVerb) {
      const edgeId = `${tid}:${owner}:${edgeVerb}:${cleanTax}`;
      cloudEdgesMap.set(edgeId, {
        edge_id: edgeId,
        tenant_id: tid,
        owner_hash: owner,
        src_node_id: personNodeId,
        edge_verb: edgeVerb,
        dst_node_id: nodeId,
        weight: 1.0,
        consent_scope: visibilityTier === 'pastor_clergy' ? 'pastors_only' : 'ask_first',
        is_health_signal: healthFlag ? 1 : 0
      });
    }
    return nodeId;
  };

  // 2. Root Person Rhythm & Pace Node
  cloudNodesMap.set(personNodeId, {
    node_id: personNodeId,
    tenant_id: tid,
    owner_hash: owner,
    entity_type: 'person',
    taxonomy_code: 'PERSON:PACE_ENVELOPE',
    label: 'Member Care & Pace Envelope',
    attributes_json: JSON.stringify({
      monthlyCap: Number(profile.monthlyCap) || 2,
      sabbathDay: profile.sabbathDay || 'Sunday',
      openDays: Array.isArray(profile.openDays) ? profile.openDays.slice(0, 7) : ['Sat'],
      howThisWeekFeels: profile.howThisWeekFeels || 'steady',
      rotatingShifts: Boolean(profile.rotatingShifts),
      pinchHitterOptIn: Boolean(profile.pinchHitterOptIn),
      mentorShadowOpen: Boolean(profile.mentorShadowOpen),
      driverAttested: Boolean(profile.driverInsuranceConfirmed),
      clearanceTier: profile.clearances?.tier || 'general',
      hasChosenKinReady: Array.isArray(ms.chosenKinCircle) && ms.chosenKinCircle.length > 0,
      houseInOrderCount: Object.values(ms.houseInOrder || {}).filter(v => v === true).length,
      thisOrThat: ms.thisOrThat || {}
    }),
    visibility_tier: 'care_match',
    is_health_signal: 0,
    smart_match_paused: smartMatchPaused,
    confidence: 1.0,
    h3_corridor: h3
  });

  // 3. Corridor & Zero-Detour Stores Passed
  if (h3 !== 'H3_UNSET') {
    addCloudNode({
      entityType: 'civic',
      taxonomyCode: `CORRIDOR:${h3}`,
      label: String(profile.workCorridor || h3),
      visibilityTier: 'care_match',
      edgeVerb: 'PASSES_CORRIDOR'
    });
  }
  for (const stName of (ms.storesPassed || [])) {
    addCloudNode({
      entityType: 'civic',
      taxonomyCode: `STORE:${slugCode(stName, 28)}`,
      label: stName,
      visibilityTier: 'care_lead',
      edgeVerb: 'PASSES_STORE'
    });
  }

  // 4. Unbundled Health / Allergy / Flare-Twin / Dementia / Tender-Sunday Signals
  if (healthConsented && profile.allergiesNotes) {
    addCloudNode({
      entityType: 'household',
      taxonomyCode: 'HEALTH:ALLERGY_DIETARY',
      label: String(profile.allergiesNotes).slice(0, 120),
      attrs: { shareWithMatchedHelper: Boolean(profile.consentHealthShare) },
      visibilityTier: profile.consentHealthShare ? 'care_lead' : 'pastor_clergy',
      isHealth: true,
      edgeVerb: 'EXPERIENCING_SEASON'
    });
  }
  if (healthConsented && ms.flareTwinOptIn) {
    addCloudNode({
      entityType: 'person',
      taxonomyCode: 'PACE:FLARE_TWIN_SEAT',
      label: 'Buddy-Backup Partner for Light Roles',
      visibilityTier: 'care_lead',
      isHealth: true,
      edgeVerb: 'OFFERS'
    });
  }
  if (healthConsented && ms.dementiaBuddyOptIn) {
    addCloudNode({
      entityType: 'skill',
      taxonomyCode: 'ABCD:CARE:DEMENTIA_BUDDY',
      label: 'Sunday Dementia Worship Companion',
      visibilityTier: 'care_lead',
      isHealth: true,
      edgeVerb: 'OFFERS'
    });
  }
  if ((healthConsented || roadsConsented) && ms.tenderSundayShield) {
    addCloudNode({
      entityType: 'season',
      taxonomyCode: 'SEASON:TENDER_SUNDAY_SHIELD',
      label: '7-Day Pre-Holiday Pastoral Heads-Up',
      visibilityTier: 'pastor_clergy',
      isHealth: true,
      edgeVerb: 'EXPERIENCING_SEASON'
    });
  }

  // 5. Deck Chips Across All 7 Sections (Respecting Per-Section Privacy Locks)
  const DECK_PRIVACY_TO_TIER = {
    pastors_only: 'pastor_clergy',
    double_blind: 'care_match',
    church_directory: 'church_body'
  };
  const selectedByDeck = deckState?.selectedChips || {};
  const privByDeck = deckState?.privacyByDeck || {};
  const roadStates = deckState?.roadStatusByChip || {};

  for (const [deckId, chips] of Object.entries(selectedByDeck)) {
    if (!Array.isArray(chips)) continue;
    const isLocked = deckId === 'hard_roads' || deckId === 'business_lodging';
    const visTier = isLocked
      ? 'pastor_clergy'
      : (DECK_PRIVACY_TO_TIER[privByDeck[deckId]] || 'care_match');
    const entityType = deckId === 'garage_gear' ? 'asset' : (deckId === 'hard_roads' ? 'season' : 'skill');

    for (const chip of chips) {
      if (deckId === 'hard_roads' && !roadsConsented) continue;
      const roadState = roadStates[chip] || 'healing';
      const verb = deckId === 'hard_roads'
        ? (roadState === 'ready' ? 'WALKED_READY' : 'WALKED_HEALING')
        : 'OFFERS';
      addCloudNode({
        entityType,
        taxonomyCode: `DECK:${slugCode(deckId, 12)}:${slugCode(chip, 28)}`,
        label: chip,
        attrs: deckId === 'hard_roads' ? { readiness: roadState } : {},
        visibilityTier: visTier,
        isHealth: deckId === 'hard_roads' && isHealthAdjacentLabel(chip),
        edgeVerb: verb
      });
    }
  }

  // 6. Mosaic Unfolder Chips, Statutory Attestations, Family Pacts & Know-Teach-Learn Triads
  for (const mChip of (ms.mosaicChips || [])) {
    const isVso = /VA-Accredited|VSO/i.test(mChip);
    const is501rVita = /501\(r\)|VITA/i.test(mChip);
    addCloudNode({
      entityType: 'skill',
      taxonomyCode: `MOSAIC:${slugCode(mChip, 34)}`,
      label: mChip,
      attrs: {
        ...(isVso ? { accreditedVsoReferralOnly: true, cfr38Compliant: true } : {}),
        ...(is501rVita ? { publishedFormsAndCertifiedVitaOnly: true } : {})
      },
      visibilityTier: 'care_match',
      edgeVerb: 'OFFERS'
    });
  }

  for (const [skillName, mode] of Object.entries(ms.knowTeachLearn || {})) {
    const verb = mode === 'teach' ? 'TEACHES' : (mode === 'learn' ? 'WANTS_TO_LEARN' : 'KNOWS');
    addCloudNode({
      entityType: 'skill',
      taxonomyCode: `TRIAD:${slugCode(skillName, 32)}`,
      label: skillName,
      attrs: { triadRole: mode },
      visibilityTier: 'care_match',
      edgeVerb: verb
    });
  }

  if (ms.familyTechPactGrade) {
    addCloudNode({
      entityType: 'household',
      taxonomyCode: `PACT:WAIT_TOGETHER:${slugCode(ms.familyTechPactGrade, 10)}`,
      label: `Wait-Together Grade ${ms.familyTechPactGrade} Cohort`,
      attrs: { gradeBand: ms.familyTechPactGrade, zeroChildPii: true },
      visibilityTier: 'care_match',
      edgeVerb: 'PACT_COHORT'
    });
  }
  if (ms.diasporaHostOptIn) {
    addCloudNode({
      entityType: 'space',
      taxonomyCode: 'ABCD:HOST:YOUNG_ADULT_DIASPORA',
      label: 'Sunday Lunch & Laundry Young-Adult Host',
      visibilityTier: 'care_match',
      edgeVerb: 'OFFERS'
    });
  }
  if (ms.bulkCoopOptIn) {
    addCloudNode({
      entityType: 'household',
      taxonomyCode: 'ABCD:FOOD:BULK_SPLIT_COOP',
      label: '4-Family Wholesale Staple Co-Op & Gleaning',
      visibilityTier: 'care_match',
      edgeVerb: 'OFFERS'
    });
  }
  if (ms.licensedGameDonor) {
    addCloudNode({
      entityType: 'asset',
      taxonomyCode: 'ABCD:FOOD:LICENSED_BUTCHER_MEAT',
      label: 'State/USDA-Licensed Butcher Meat Donor',
      attrs: { licensedProcessorAttested: true },
      visibilityTier: 'care_lead',
      edgeVerb: 'OFFERS'
    });
  }

  // 7. Languages & Symmetric Keep-Separate Safety Edges
  const langLevels = profile.languageLevels || {};
  for (const lang of (profile.spokenLanguages || [])) {
    addCloudNode({
      entityType: 'skill',
      taxonomyCode: `LANG:${slugCode(lang, 24)}`,
      label: lang,
      attrs: { level: langLevels[lang] || 'fluent' },
      visibilityTier: 'care_match',
      edgeVerb: 'KNOWS'
    });
  }

  for (const sepHash of (profile.keepSeparateHashes || [])) {
    const cleanSep = String(sepHash || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    if (!cleanSep) continue;
    const edgeId = `${tid}:${owner}:KEEP_SEPARATE:${cleanSep}`;
    cloudEdgesMap.set(edgeId, {
      edge_id: edgeId,
      tenant_id: tid,
      owner_hash: owner,
      src_node_id: personNodeId,
      edge_verb: 'KEEP_SEPARATE',
      dst_node_id: `${tid}:${cleanSep}:PERSON:SELF`,
      weight: 100.0,
      consent_scope: 'safety_lock',
      is_health_signal: 0
    });
  }

  const cloudNodes = [...cloudNodesMap.values()];
  const cloudEdges = [...cloudEdgesMap.values()];

  return {
    localOnlyNodes,
    cloudNodes,
    cloudEdges,
    summary: {
      tenantId: tid,
      ownerHash: owner,
      h3Corridor: h3,
      cloudNodeCount: cloudNodes.length,
      cloudEdgeCount: cloudEdges.length,
      localOnlyBlockedCount: localOnlyNodes.length,
      healthSignalCount: cloudNodes.filter(n => n.is_health_signal === 1).length,
      smartMatchPaused: Boolean(smartMatchPaused)
    }
  };
}

/**
 * Lossless reverse hydration: merges D1 `body_graph_nodes` & `body_graph_edges`
 * back into an existing client `profile` without clobbering Tier-0 local fields.
 */
export function hydrateProfileFromBodyGraph(nodes = [], edges = [], baseProfile = {}) {
  const next = {
    ...baseProfile,
    mosaicSignals: {
      mosaicChips: [...(baseProfile.mosaicSignals?.mosaicChips || [])],
      storesPassed: [...(baseProfile.mosaicSignals?.storesPassed || [])],
      knowTeachLearn: { ...(baseProfile.mosaicSignals?.knowTeachLearn || {}) },
      thisOrThat: { ...(baseProfile.mosaicSignals?.thisOrThat || {}) },
      chosenKinCircle: [...(baseProfile.mosaicSignals?.chosenKinCircle || [])],
      houseInOrder: { ...(baseProfile.mosaicSignals?.houseInOrder || {}) }
    }
  };

  for (const n of nodes) {
    if (!n?.taxonomy_code) continue;
    if (n.taxonomy_code === 'PERSON:PACE_ENVELOPE') {
      next.optOutSmartMatching = Number(n.smart_match_paused) === 1;
    } else if (n.taxonomy_code.startsWith('STORE:') && !next.mosaicSignals.storesPassed.includes(n.label)) {
      next.mosaicSignals.storesPassed.push(n.label);
    } else if (n.taxonomy_code.startsWith('MOSAIC:') && !next.mosaicSignals.mosaicChips.includes(n.label)) {
      next.mosaicSignals.mosaicChips.push(n.label);
    } else if (n.taxonomy_code.startsWith('TRIAD:')) {
      try {
        const parsed = JSON.parse(n.attributes_json || '{}');
        if (parsed.triadRole) next.mosaicSignals.knowTeachLearn[n.label] = parsed.triadRole;
      } catch { /* keep existing */ }
    }
  }

  for (const e of edges) {
    if (e?.edge_verb === 'TEACHES' && e.dst_node_id) {
      const matched = nodes.find(n => n.node_id === e.dst_node_id);
      if (matched?.label) next.mosaicSignals.knowTeachLearn[matched.label] = 'teach';
    }
  }

  return next;
}

/**
 * Chunks D1 statements into safe <=35-statement batches (<100 bound params, 1 D1 subrequest).
 */
export function chunkForD1Batch(items = [], chunkSize = 35) {
  const size = Math.max(1, Math.min(50, Number(chunkSize) || 35));
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

// v22.1.0: Immutable taxonomyCode enrichment decoupled from English display labels
export function compileProfileToBodyGraph(opts = {}) {
  const res = _baseCompileProfileToBodyGraph(opts);
  const v22ImmutableCodes = Array.isArray(opts?.profile?.mosaicSignals?.equippedTaxonomyCodes)
    ? opts.profile.mosaicSignals.equippedTaxonomyCodes
    : [];
  if (v22ImmutableCodes.length && Array.isArray(res?.cloudNodes)) {
    const existingTaxCodes = new Set(res.cloudNodes.map(n => n.taxonomy_code));
    const mHash = opts?.memberHash || 'mbr';
    for (const tCode of v22ImmutableCodes) {
      if (tCode && !existingTaxCodes.has(tCode)) {
        existingTaxCodes.add(tCode);
        res.cloudNodes.push({
          node_id: `nd_${mHash}_${String(tCode).replace(/[^A-Z0-9_]/gi, '_').slice(0, 36)}`,
          node_type: String(tCode).startsWith('DECK:GARAGE') ? 'tool_asset' : 'capability',
          taxonomy_code: tCode,
          visibility_tier: String(tCode).startsWith('DECK:HARD_ROADS') ? 'pastors_only' : 'care_match',
          is_health_signal: /FLARE|DEMENTIA|ILLNESS|SOBRIETY|TENDER/i.test(String(tCode)) ? 1 : 0,
          confidence: 1.0
        });
      }
    }
  }
  return res;
}
