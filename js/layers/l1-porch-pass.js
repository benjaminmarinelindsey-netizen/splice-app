/**
 * Splice™ v22.1.4 — Verified Whole-Person My Care Adapter & Op-Log Synchronizer
 */
import { idbGet, idbSet } from '../core/storage-idb.js';
import { state, getTenant } from '../core/state.js';
import { emitBus } from '../core/bus.js';
import { apiPushPorchOplog, apiPullPorchOplog } from '../core/api.js';
import { createInitialPorchJournal, projectJournalToLegacyProfile } from '../services/porch-oplog.js';
import { compileProfileToBodyGraph } from '../services/body-graph.js';
import { renderWholePersonCareSurface } from './l1-whole-person-care.js';
export const PORCH_JOURNAL_KEY = 'splice_v22_porch_journal';
export function wipeHealthSignalsInPorchJournal(...args) { return renderLivingPorchPassView(...args); }
function _makeThumbLock(ms = 1600) {
  let until = 0;
  return {
    markTouch() { until = Date.now() + ms; },
    canPull(j) { return Date.now() > until && !(Array.isArray(j?.pendingOps) && j.pendingOps.length > 0); }
  };
}
let cachedTaxonomy = null;
async function loadSignalTaxonomy() {
  if (cachedTaxonomy && Array.isArray(cachedTaxonomy.signals) && cachedTaxonomy.signals.length) return cachedTaxonomy;
  try {
    const res = await fetch('/data/signal_taxonomy_v22.json');
    if (res && res.ok) {
      const parsed = await res.json();
      if (parsed && Array.isArray(parsed.signals)) { cachedTaxonomy = parsed; return cachedTaxonomy; }
    }
  } catch { /* offline cache fallback */ }
  return cachedTaxonomy || { signals: [] };
}
export async function renderLivingPorchPassView(host, opts = {}) {
  if (!host) return;
  const thumbLock = _makeThumbLock(1600);
  const taxonomy = await loadSignalTaxonomy();
  const readJournal = () => {
    const stored = idbGet(PORCH_JOURNAL_KEY, null);
    return (stored && typeof stored === "object" && stored.equipped) ? stored : createInitialPorchJournal();
  };
  const porchTabChannel = (typeof window !== "undefined" && typeof BroadcastChannel === "function")
    ? new BroadcastChannel("splice_porch_journal_v22")
    : null;
  const drawPass = () => {
    renderWholePersonCareSurface({
      host,
      taxonomy,
      readJournal,
      commitJournal: nextJournal => {
        thumbLock.markTouch();
        idbSet(PORCH_JOURNAL_KEY, nextJournal);
        const projected = projectJournalToLegacyProfile(nextJournal, taxonomy, state.profile || {}, state.deckState || {});
        if (state.profile && projected?.profile) Object.assign(state.profile, projected.profile);
        if (projected?.deckState) state.deckState = projected.deckState;
        emitBus("porch_journal_updated", { epoch: nextJournal.epoch, lastSeq: nextJournal.lastSeq });
        if (porchTabChannel) {
          try { porchTabChannel.postMessage({ epoch: nextJournal.epoch, lastSeq: nextJournal.lastSeq }); } catch {}
        }
        drawPass();
        const pendingOps = Array.isArray(nextJournal.pendingOps) ? nextJournal.pendingOps : [];
        if (pendingOps.length > 0) {
          const tenantId = (getTenant()?.id) || "westbridge";
          const ownerHash = state?.profile?.memberHash || "local_household";
          try { compileProfileToBodyGraph({ tenantId, memberHash: ownerHash, profile: state.profile, deckState: state.deckState }); } catch {}
          apiPushPorchOplog({
            tenantId,
            ownerHash,
            epoch: nextJournal.epoch || 1,
            ops: pendingOps,
            scene: nextJournal.scene || "steady",
            equippedSnapshot: nextJournal.equipped || {},
            householdMeta: nextJournal.householdMeta || {}
          }).then(res => {
            if (res?.ok) {
              const latest = readJournal();
              const sentIds = new Set(pendingOps.map(o => o.opId));
              latest.pendingOps = (latest.pendingOps || []).filter(o => !sentIds.has(o.opId));
              idbSet(PORCH_JOURNAL_KEY, latest);
            }
          }).catch(() => {});
        }
      },
      onOpenPrivacySheet: (opts && typeof opts === "object") ? opts.onOpenPrivacySheet : undefined
    });
  };
  if (porchTabChannel) {
    porchTabChannel.onmessage = () => {
      if (!host.isConnected) { try { porchTabChannel.close(); } catch {} return; }
      if (thumbLock.canPull(readJournal())) drawPass();
    };
  }
  const initialJ = readJournal();
  const initProj = projectJournalToLegacyProfile(initialJ, taxonomy, state.profile || {}, state.deckState || {});
  if (state.profile && initProj?.profile) Object.assign(state.profile, initProj.profile);
  drawPass();
}
