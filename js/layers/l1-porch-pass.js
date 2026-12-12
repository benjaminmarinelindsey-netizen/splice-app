/**
 * Splice™ v22.1.5 — Whole-Person My Care Adapter & Op-Log Synchronizer
 */
import { idbGet, idbSet } from '../core/storage-idb.js';
import { state, getTenant, saveProfileSilent } from '../core/state.js';
import { emitBus } from '../core/bus.js';
import { apiPushPorchOplog, apiPullPorchOplog } from '../core/api.js';
import {
  createInitialPorchJournal,
  appendLocalPorchOp,
  applyPorchDeltaOp,
  acknowledgeStoredOps,
  createActiveThumbLock,
  projectJournalToLegacyProfile
} from '../services/porch-oplog.js';
import { compileProfileToBodyGraph } from '../services/body-graph.js';
import { renderWholePersonCareSurface } from './l1-whole-person-care.js';

export const PORCH_JOURNAL_KEY = 'splice_v22_porch_journal';

let cachedTaxonomy = null;

async function loadSignalTaxonomy() {
  if (cachedTaxonomy && Array.isArray(cachedTaxonomy.signals) && cachedTaxonomy.signals.length) return cachedTaxonomy;
  try {
    const res = await fetch('/data/signal_taxonomy_v22.json');
    if (res && res.ok) {
      const parsed = await res.json();
      if (parsed && Array.isArray(parsed.signals)) {
        cachedTaxonomy = parsed;
        return cachedTaxonomy;
      }
    }
  } catch { /* offline cache fallback */ }
  return cachedTaxonomy || { signals: [] };
}

function readStoredJournal() {
  const stored = idbGet(PORCH_JOURNAL_KEY, null);
  return (stored && typeof stored === "object" && stored.equipped) ? stored : createInitialPorchJournal();
}

function syncJournalToAppState(journal, taxonomy) {
  const projected = projectJournalToLegacyProfile(journal, taxonomy, state.profile || {}, state.deckState || {});
  if (state.profile && projected?.profile) Object.assign(state.profile, projected.profile);
  if (projected?.deckState) state.deckState = projected.deckState;
  try { if (typeof saveProfileSilent === "function") saveProfileSilent(); } catch {}
}

export async function wipeHealthSignalsInPorchJournal() {
  const taxonomy = await loadSignalTaxonomy();
  const cur = readStoredJournal();
  const ownerHash = state?.profile?.memberHash || state?.memberHash || "local_household";
  const { journal: wiped } = appendLocalPorchOp(cur, {
    ownerHash,
    opVerb: "WIPE_HEALTH_EPOCH",
    taxonomy
  });
  idbSet(PORCH_JOURNAL_KEY, wiped);
  syncJournalToAppState(wiped, taxonomy);
  emitBus("porch_journal_updated", { epoch: wiped.epoch, lastSeq: wiped.lastSeq });
  if (Array.isArray(wiped.outbox) && wiped.outbox.length > 0) {
    const tenantId = getTenant()?.id || "westbridge";
    apiPushPorchOplog({
      tenantId,
      ownerHash,
      epoch: wiped.epoch,
      ops: wiped.outbox,
      lifeScene: wiped.lifeScene || "open_porch",
      equippedSnapshot: wiped.equipped || {},
      householdMeta: wiped.householdMeta || wiped.meta || {}
    }).then(res => {
      if (res?.ok && res.data) {
        const ack = acknowledgeStoredOps(readStoredJournal(), res.data);
        if (ack.verified) idbSet(PORCH_JOURNAL_KEY, ack.journal);
      }
    }).catch(() => {});
  }
  return { ok: true, epoch: wiped.epoch };
}

export async function renderLivingPorchPassView(host, opts = {}) {
  if (!host) return;
  const thumbLock = createActiveThumbLock({ cooldownMs: 1600 });
  const taxonomy = await loadSignalTaxonomy();

  const porchTabChannel = (typeof window !== "undefined" && typeof BroadcastChannel === "function")
    ? new BroadcastChannel("splice_porch_journal_v22")
    : null;

  const drawPass = () => {
    renderWholePersonCareSurface({
      host,
      taxonomy,
      readJournal: readStoredJournal,
      commitJournal: nextJournal => {
        thumbLock.markThumbTap();
        idbSet(PORCH_JOURNAL_KEY, nextJournal);
        syncJournalToAppState(nextJournal, taxonomy);
        emitBus("porch_journal_updated", { epoch: nextJournal.epoch, lastSeq: nextJournal.lastSeq });
        if (porchTabChannel) {
          try { porchTabChannel.postMessage({ epoch: nextJournal.epoch, lastSeq: nextJournal.lastSeq }); } catch {}
        }
        drawPass();

        const outbox = Array.isArray(nextJournal.outbox) ? nextJournal.outbox : [];
        if (outbox.length > 0) {
          const tenantId = getTenant()?.id || "westbridge";
          const ownerHash = state?.profile?.memberHash || state?.memberHash || "local_household";
          try {
            compileProfileToBodyGraph({ tenantId, memberHash: ownerHash, profile: state.profile, deckState: state.deckState });
          } catch {}
          thumbLock.setPushInFlight(true);
          apiPushPorchOplog({
            tenantId,
            ownerHash,
            epoch: nextJournal.epoch || 1,
            ops: outbox,
            lifeScene: nextJournal.lifeScene || "open_porch",
            equippedSnapshot: nextJournal.equipped || {},
            householdMeta: nextJournal.householdMeta || nextJournal.meta || {}
          }).then(res => {
            thumbLock.setPushInFlight(false);
            if (res?.ok && res.data) {
              const ack = acknowledgeStoredOps(readStoredJournal(), res.data);
              if (ack.verified) idbSet(PORCH_JOURNAL_KEY, ack.journal);
            }
          }).catch(() => { thumbLock.setPushInFlight(false); });
        }
      },
      onOpenPrivacySheet: (opts && typeof opts === "object") ? opts.onOpenPrivacySheet : undefined
    });
  };

  if (porchTabChannel) {
    porchTabChannel.onmessage = () => {
      if (!host.isConnected) { try { porchTabChannel.close(); } catch {} return; }
      if (thumbLock.canPull(readStoredJournal())) drawPass();
    };
  }

  const initialJ = readStoredJournal();
  syncJournalToAppState(initialJ, taxonomy);
  drawPass();

  if (state?.profile?.memberHash) {
    const tenantId = getTenant()?.id || "westbridge";
    apiPullPorchOplog(tenantId, initialJ.epoch || 1, initialJ.lastSeq || 0).then(pullRes => {
      if (pullRes?.ok && Array.isArray(pullRes.data?.ops) && pullRes.data.ops.length > 0) {
        let cur = readStoredJournal();
        if (thumbLock.canPull(cur)) {
          for (const remoteOp of pullRes.data.ops) {
            cur = applyPorchDeltaOp(cur, remoteOp, taxonomy);
          }
          idbSet(PORCH_JOURNAL_KEY, cur);
          syncJournalToAppState(cur, taxonomy);
          if (host.isConnected) drawPass();
        }
      }
    }).catch(() => {});
  }
}
