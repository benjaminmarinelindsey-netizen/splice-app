/**
 * Splice™ v22.0 — Idempotent Delta Op-Log, Active-Thumb Lock & Smart-Pruned Card Dealer
 * Pure zero-import ES module (runs identically in Browser, Cloudflare Workers & Node E2E).
 */

export const PORCH_OP_VERBS = Object.freeze([
  'EQUIP', 'PAUSE', 'UNEQUIP', 'SET_TRIAD', 'SET_LOCK', 'SET_SCENE', 'SET_META', 'WIPE_HEALTH_EPOCH'
]);

export const VALID_LIFE_SCENES = Object.freeze([
  'open_porch', 'thin_margin', 'away_sabbatical', 'heavy_season'
]);

const WEEK_FEEL_TO_SCENE = Object.freeze({
  steady: 'open_porch',
  thin_margin: 'thin_margin',
  heavy_week: 'away_sabbatical',
  quiet_checkin: 'heavy_season'
});

export function createInitialPorchJournal() {
  return {
    epoch: 1,
    lastSeq: 0,
    serverAckSeq: 0,
    lifeScene: 'open_porch',
    equipped: {},
    dismissedDealerIds: [],
    meta: { awayReturnDate: '' },
    householdMeta: {},
    appliedOpIds: [],
    outbox: []
  };
}

export function mintPorchOpId(ownerHash = 'mbr', epoch = 1, seq = 1) {
  const cleanOwner = String(ownerHash || 'mbr').replace(/[^a-zA-Z0-9]/g, '').slice(-8) || 'mbr';
  const rand = Math.random().toString(36).slice(2, 8);
  return `pop_${cleanOwner}_e${Number(epoch) || 1}_s${Number(seq) || 1}_${rand}`;
}

/**
 * Lossless one-time bootstrap from existing v19.6–v21.2 `profile` + `deckState` into v22 journal.
 */
export function bootstrapJournalFromLegacyProfile({
  taxonomy,
  profile = {},
  deckState = {}
} = {}) {
  const journal = createInitialPorchJournal();
  journal.lifeScene = WEEK_FEEL_TO_SCENE[profile.howThisWeekFeels] || 'open_porch';
  if (profile.seasonOffUntil) {
    journal.meta.awayReturnDate = String(profile.seasonOffUntil).slice(0, 16);
  }

  const signals = Array.isArray(taxonomy?.signals) ? taxonomy.signals : [];
  const selectedByDeck = deckState?.selectedChips || {};
  const roadStates = deckState?.roadStatusByChip || {};
  const ms = profile.mosaicSignals || {};
  const mosaicChips = Array.isArray(ms.mosaicChips) ? ms.mosaicChips : [];
  const storesPassed = Array.isArray(ms.storesPassed) ? ms.storesPassed : [];
  const ktl = ms.knowTeachLearn || {};
  const nowIso = new Date().toISOString();

  for (const sig of signals) {
    let matched = false;
    let triad = 'know';
    let readiness = 'healing';

    if (sig.legacyDeckId && sig.legacyChip) {
      const arr = selectedByDeck[sig.legacyDeckId] || [];
      if (arr.includes(sig.legacyChip)) {
        matched = true;
        if (sig.isLivedRoad) readiness = roadStates[sig.legacyChip] || 'healing';
      }
    }
    if (!matched && sig.legacyMosaicChip && mosaicChips.includes(sig.legacyMosaicChip)) {
      matched = true;
    }
    if (!matched && sig.legacyStore && storesPassed.includes(sig.legacyStore)) {
      matched = true;
    }
    if (!matched && sig.legacyMosaicFlag && Boolean(ms[sig.legacyMosaicFlag])) {
      matched = true;
    }
    if (sig.triadKey && ktl[sig.triadKey]) {
      matched = true;
      triad = ktl[sig.triadKey];
    }

    if (matched) {
      journal.equipped[sig.id] = {
        status: 'active',
        lock: sig.defaultLock || 'care_match',
        triad,
        readiness,
        isHealthSignal: Boolean(sig.isHealthSignal),
        updatedAt: nowIso
      };
    }
  }

  return journal;
}

/**
 * Pure idempotent delta reducer: applies a single op deterministically without side effects.
 */
export function applyPorchDeltaOp(journalInput, op, taxonomy = null) {
  const j = {
    ...createInitialPorchJournal(),
    ...(journalInput || {}),
    equipped: { ...(journalInput?.equipped || {}) },
    meta: { ...(journalInput?.meta || {}) },
    householdMeta: { ...(journalInput?.householdMeta || {}) },
    appliedOpIds: [...(journalInput?.appliedOpIds || [])],
    outbox: [...(journalInput?.outbox || [])]
  };
  if (!op || !PORCH_OP_VERBS.includes(op.opVerb)) return j;

  const sigLookup = new Map((taxonomy?.signals || []).map(s => [s.id, s]));

  if (op.opVerb === 'WIPE_HEALTH_EPOCH') {
    const nextEpoch = Math.max(j.epoch + 1, Number(op.epoch) || (j.epoch + 1));
    for (const [sigId, entry] of Object.entries(j.equipped)) {
      const def = sigLookup.get(sigId);
      if (entry?.isHealthSignal || def?.isHealthSignal) {
        delete j.equipped[sigId];
      }
    }
    j.epoch = nextEpoch;
    j.lastSeq = 0;
    j.serverAckSeq = 0;
    j.appliedOpIds = [op.opId].filter(Boolean);
    j.outbox = j.outbox.filter(queued => !queued.isHealthSignal);
    return j;
  }

  const opEpoch = Number(op.epoch) || j.epoch;
  if (opEpoch < j.epoch) return j;
  if (opEpoch > j.epoch) {
    j.epoch = opEpoch;
    j.lastSeq = 0;
    j.appliedOpIds = [];
  }

  if (op.opId && j.appliedOpIds.includes(op.opId)) {
    return j;
  }

  const payload = op.payload && typeof op.payload === 'object' ? op.payload : {};
  const sigId = String(op.signalId || '').trim();
  const sigDef = sigLookup.get(sigId);
  const ts = op.clientTs || new Date().toISOString();

  if (op.opVerb === 'SET_SCENE') {
    const nextScene = VALID_LIFE_SCENES.includes(payload.scene) ? payload.scene : 'open_porch';
    j.lifeScene = nextScene;
  } else if (op.opVerb === 'SET_META') {
    if (op.metaKey) {
      const val = Object.prototype.hasOwnProperty.call(payload, 'value') ? payload.value : op.metaValue;
      j.meta = { ...j.meta, [op.metaKey]: val };
      j.householdMeta = { ...j.householdMeta, [op.metaKey]: val };
    } else {
      j.meta = { ...j.meta, ...payload };
      j.householdMeta = { ...j.householdMeta, ...payload };
    }
  } else if (sigId) {
    const prev = j.equipped[sigId] || {
      status: 'active',
      lock: sigDef?.defaultLock || 'care_match',
      triad: 'know',
      readiness: 'healing',
      isHealthSignal: Boolean(op.isHealthSignal || sigDef?.isHealthSignal),
      updatedAt: ts
    };

    if (op.opVerb === 'EQUIP') {
      j.equipped[sigId] = {
        ...prev,
        status: 'active',
        triad: payload.triad || op.triad || prev.triad || 'know',
        readiness: payload.readiness || op.readiness || prev.readiness || 'healing',
        lock: payload.lock || op.lock || prev.lock,
        mastery: payload.mastery || prev.mastery || 'personal',
        energy: payload.energy || prev.energy || 'love',
        updatedAt: ts
      };
    } else if (op.opVerb === 'PAUSE') {
      j.equipped[sigId] = { ...prev, status: 'paused', updatedAt: ts };
    } else if (op.opVerb === 'UNEQUIP') {
      delete j.equipped[sigId];
    } else if (op.opVerb === 'SET_TRIAD') {
      const triadVal = ['know', 'teach', 'learn'].includes(payload.triad) ? payload.triad : 'know';
      j.equipped[sigId] = { ...prev, status: 'active', triad: triadVal, updatedAt: ts };
    } else if (op.opVerb === 'SET_LOCK') {
      const lockVal = sigDef?.room === 'fireside_study'
        ? 'pastors_only'
        : (payload.lock || prev.lock || 'care_match');
      j.equipped[sigId] = { ...prev, lock: lockVal, updatedAt: ts };
    }
  }

  const opSeq = Number(op.seq) || (j.lastSeq + 1);
  if (opSeq > j.lastSeq) j.lastSeq = opSeq;
  if (op.opId) {
    j.appliedOpIds = [...j.appliedOpIds.slice(-180), op.opId];
  }
  return j;
}

/**
 * Appends a local user tap as a compact ~120-byte delta op and queues it in `outbox`.
 */
export function appendLocalPorchOp(journalInput, {
  ownerHash = 'mbr',
  opVerb,
  signalId = '_pass',
  payload = {},
  metaKey = "",
  metaValue = undefined,
  sceneId = "",
  lock = "",
  triad = "",
  readiness = "",
  isHealthSignal = false,
  taxonomy = null
} = {}) {
  const normalizedPayload = { ...(payload && typeof payload === "object" ? payload : {}) };
  if (sceneId && !normalizedPayload.scene) normalizedPayload.scene = sceneId;
  if (lock && !normalizedPayload.lock) normalizedPayload.lock = lock;
  if (triad && !normalizedPayload.triad) normalizedPayload.triad = triad;
  if (readiness && !normalizedPayload.readiness) normalizedPayload.readiness = readiness;
  const base = journalInput || createInitialPorchJournal();
  const isWipe = opVerb === 'WIPE_HEALTH_EPOCH';
  const nextEpoch = isWipe ? base.epoch + 1 : base.epoch;
  const nextSeq = isWipe ? 1 : base.lastSeq + 1;
  const op = {
    opId: mintPorchOpId(ownerHash, nextEpoch, nextSeq),
    epoch: nextEpoch,
    seq: nextSeq,
    opVerb,
    signalId,
    ...(metaKey ? { metaKey, metaValue } : {}),
    payload: normalizedPayload,
    isHealthSignal: Boolean(isHealthSignal),
    clientTs: new Date().toISOString()
  };

  const nextJournal = applyPorchDeltaOp(base, op, taxonomy);
  nextJournal.outbox = [...nextJournal.outbox, op].slice(-200);
  return { journal: nextJournal, op };
}

/**
 * Captive-Portal-Safe Outbox Drain:
 * Drains ONLY ops explicitly echoed in `serverResponse.stored` — bare HTTP 200 without
 * cryptographic/explicit `stored: [opId]` acknowledgment leaves the outbox untouched.
 */
export function acknowledgeStoredOps(journalInput, serverResponse) {
  const j = { ...(journalInput || createInitialPorchJournal()) };
  if (!serverResponse || serverResponse.ok !== true || !Array.isArray(serverResponse.stored)) {
    return { journal: j, drainedCount: 0, verified: false };
  }
  const ackSet = new Set(serverResponse.stored.map(String));
  const beforeLen = (j.outbox || []).length;
  j.outbox = (j.outbox || []).filter(op => !ackSet.has(op.opId));
  if (Number.isFinite(Number(serverResponse.serverSeq))) {
    j.serverAckSeq = Math.max(j.serverAckSeq || 0, Number(serverResponse.serverSeq));
  }
  return {
    journal: j,
    drainedCount: beforeLen - j.outbox.length,
    verified: true
  };
}

/**
 * Active-Thumb Lock (`canPull()`): prevents remote sync pulls from overwriting or
 * bouncing UI pills while a member is mid-tap or while local outbox ops are in flight.
 */
export function createActiveThumbLock({ cooldownMs = 1400 } = {}) {
  let lastThumbTs = 0;
  let pushInFlight = false;

  return {
    markThumbTap(now = Date.now()) {
      lastThumbTs = now;
    },
    setPushInFlight(flag) {
      pushInFlight = Boolean(flag);
    },
    canPull(journal, now = Date.now()) {
      if (pushInFlight) return false;
      if (Array.isArray(journal?.outbox) && journal.outbox.length > 0) return false;
      if ((now - lastThumbTs) < cooldownMs) return false;
      return true;
    }
  };
}

/**
 * Projects active (non-paused) v22 journal items back into `profile` + `deckState`
 * so `compileProfileToBodyGraph` and all Layer 1–3 matching engines stay 100% synchronized.
 */
export function projectJournalToLegacyProfile(journal, taxonomy, baseProfile = {}, baseDeckState = {}) {
  const scenes = taxonomy?.scenes || [];
  const activeScene = scenes.find(s => s.id === journal?.lifeScene) || scenes[0] || { id: 'open_porch', weekFeelingMap: 'steady' };
  const signals = taxonomy?.signals || [];

  const nextProfile = {
    ...baseProfile,
    howThisWeekFeels: activeScene.weekFeelingMap || 'steady',
    mosaicSignals: {
      ...(baseProfile.mosaicSignals || {}),
      mosaicChips: [],
      storesPassed: [],
      knowTeachLearn: {},
      equippedSignalIds: [],
      equippedTaxonomyCodes: [],
      equippedDetails: {},
      wholePersonSeeds: null
    }
  };
  if (activeScene.pauseShortNotice) {
    nextProfile.pinchHitterOptIn = false;
  }

  const nextDeckChips = {};
  for (const [k, arr] of Object.entries(baseDeckState?.selectedChips || {})) {
    nextDeckChips[k] = Array.isArray(arr) ? [...arr] : [];
  }
  const nextRoadStatus = { ...(baseDeckState?.roadStatusByChip || {}) };

  // Clear taxonomy-managed slots first so PAUSE / UNEQUIP removes them cleanly from active matching
  for (const sig of signals) {
    if (sig.legacyDeckId && sig.legacyChip && Array.isArray(nextDeckChips[sig.legacyDeckId])) {
      nextDeckChips[sig.legacyDeckId] = nextDeckChips[sig.legacyDeckId].filter(c => c !== sig.legacyChip);
    }
    if (sig.legacyMosaicFlag) {
      nextProfile.mosaicSignals[sig.legacyMosaicFlag] = false;
    }
  }

  for (const sig of signals) {
    const entry = journal?.equipped?.[sig.id];
    if (!entry || entry.status !== 'active') continue;

    if (!nextProfile.mosaicSignals.equippedSignalIds.includes(sig.id)) nextProfile.mosaicSignals.equippedSignalIds.push(sig.id);
    nextProfile.mosaicSignals.equippedDetails[sig.id] = { title: sig.title || sig.label || sig.id, mastery: entry.mastery || "personal", energy: entry.energy || "love", readiness: entry.readiness || "ready" };
    if (sig.taxonomyCode && !nextProfile.mosaicSignals.equippedTaxonomyCodes.includes(sig.taxonomyCode)) nextProfile.mosaicSignals.equippedTaxonomyCodes.push(sig.taxonomyCode);
    if (entry.isHealthSignal || sig.isHealthSignal) {
      nextProfile.consentHealthSave = true;
      nextProfile.consentHealthCareMatch = true;
    }
    if (sig.isLivedRoad) {
      nextProfile.consentSensitiveRoads = true;
    }
    if (sig.legacyDeckId && sig.legacyChip) {
      const list = nextDeckChips[sig.legacyDeckId] || [];
      if (!list.includes(sig.legacyChip)) nextDeckChips[sig.legacyDeckId] = [...list, sig.legacyChip];
      if (sig.isLivedRoad) nextRoadStatus[sig.legacyChip] = entry.readiness || 'healing';
    }
    if (sig.legacyMosaicChip && !nextProfile.mosaicSignals.mosaicChips.includes(sig.legacyMosaicChip)) {
      nextProfile.mosaicSignals.mosaicChips.push(sig.legacyMosaicChip);
    }
    if (sig.legacyStore && !nextProfile.mosaicSignals.storesPassed.includes(sig.legacyStore)) {
      nextProfile.mosaicSignals.storesPassed.push(sig.legacyStore);
    }
    if (sig.legacyMosaicFlag) {
      nextProfile.mosaicSignals[sig.legacyMosaicFlag] = true;
    }
    if (sig.triadKey) {
      nextProfile.mosaicSignals.knowTeachLearn[sig.triadKey] = entry.triad || 'know';
    }
  }

  const hm = { ...(journal?.meta || {}), ...(journal?.householdMeta || {}) };
  if (hm.seeds && typeof hm.seeds === "object") nextProfile.mosaicSignals.wholePersonSeeds = hm.seeds;
  if (hm.corridor) nextProfile.corridor = String(hm.corridor);
  if (hm.restDay) nextProfile.sabbathDay = String(hm.restDay);
  if (hm.monthlyCap !== undefined) nextProfile.monthlyCap = Number(hm.monthlyCap);
  if (hm.porchNote !== undefined) nextProfile.porchDropNote = String(hm.porchNote);
  return {
    profile: nextProfile,
    deckState: {
      ...baseDeckState,
      selectedChips: nextDeckChips,
      roadStatusByChip: nextRoadStatus
    }
  };
}

/**
 * Smart-Pruned Branching Card Dealer:
 * Prunes irrelevant follow-up cards automatically based on already-equipped items & work route.
 */
export function computeBranchingDealerQueue(taxonomy, journal, {
  workCorridor = '',
  roomFilter = '',
  seasonFilter = '',
  searchQuery = ''
} = {}) {
  const signals = Array.isArray(taxonomy?.signals) ? taxonomy.signals : [];
  const equippedMap = journal?.equipped || {};
  const dismissed = new Set(journal?.dismissedDealerIds || []);
  const q = String(searchQuery || '').trim().toLowerCase();
  const isRemoteWork = /remote|work from home/i.test(String(workCorridor || ''));

  const filtered = signals.filter(sig => {
    if (roomFilter && sig.room !== roomFilter) return false;
    if (seasonFilter && sig.seasonalTag !== seasonFilter) return false;

    if (q) {
      const hay = `${sig.label} ${sig.dealerPrompt || ''} ${sig.room} ${sig.taxonomyCode}`.toLowerCase();
      return hay.includes(q);
    }

    // In discovery-dealer mode (no search query), skip already-equipped or dismissed cards
    if (equippedMap[sig.id] || dismissed.has(sig.id)) return false;

    // Smart Branch 1: Only deal dependent cards (e.g. Trailer, Allergy Cook, Youth Pact) when parent is active
    if (Array.isArray(sig.requiresAny) && sig.requiresAny.length > 0) {
      const parentActive = sig.requiresAny.some(reqId => equippedMap[reqId]?.status === 'active');
      if (!parentActive) return false;
    }

    // Smart Branch 2: Skip conflicting physical load cards (e.g. skip 40+ lb Heavy Lifting when Flare-Twin is active)
    if (Array.isArray(sig.skipIfEquipped) && sig.skipIfEquipped.some(id => Boolean(equippedMap[id]))) {
      return false;
    }

    // Smart Branch 3: Prune weekday commute-store cards for Work-From-Home members during quick swipe setup
    if (isRemoteWork && sig.legacyStore && !roomFilter) {
      return false;
    }

    return true;
  });

  return filtered.sort((a, b) => (Number(a.dealerOrder) || 99) - (Number(b.dealerOrder) || 99));
}
