import { renderWholePersonCareSurface } from './l1-whole-person-care.js';
﻿/**
 * Splice™ v22.0.0 — The Living Porch Pass (Ground-Up Mobile-First My Care Experience)
 * Combines 4 Forgiving Life Scenes + Two-Sided Flip Pass (2x2 Control Center <-> Equipped-Only Pills)
 * + 30-Second Smart-Pruned Branching Card Dealer + 6 Spatial Rooms of Life + Verified Delta Op-Log.
 */

import { el, clear, showToast, runViewTransition } from '../core/dom.js';
import { emitBus } from '../core/bus.js';
import { triggerTactileHaptic } from '../core/device.js';
import {
  state, getTenant, getConfig, getTerm, saveProfileSilent,
  setWeekFeeling, isEmbeddedAppMode
} from '../core/state.js';
import {
  apiPushPorchOplog, apiPullPorchOplog, apiSyncBodyGraph, apiReportWatchtowerResidual
} from '../core/api.js';
import { uiIcon } from '../core/art.js';
import { loadSignalTaxonomyV22, getSignalTaxonomyV22 } from '../core/data.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';
import { sanitizeCustomGiftTag, formatChurchVerifiedBadge } from '../services/safety.js';
import {
  SAFE_HARBOR_GUARDRAILS, OCCUPATION_ARCHETYPES, parseNaturalSentenceToSignals
} from '../services/mosaic-unfolder.js';
import { compileProfileToBodyGraph } from '../services/body-graph.js';
import {
  bootstrapJournalFromLegacyProfile, appendLocalPorchOp, applyPorchDeltaOp,
  acknowledgeStoredOps, createActiveThumbLock, projectJournalToLegacyProfile,
  computeBranchingDealerQueue
} from '../services/porch-oplog.js';
import {
  openChosenKinAndHouseInOrderSheet, openThisOrThatMicroStackSheet
} from './l1-mosaic-pass.js';

export const PORCH_JOURNAL_KEY = 'splice_v22_porch_journal';
const VOUCH_INBOX_KEY = 'splice_v196_vouch_inbox';

const LOCK_CYCLE = ['care_match', 'ask_first', 'pastors_only', 'church_body'];
const LOCK_LABELS = {
  care_match: 'Matched Care',
  ask_first: '🔒 Ask First',
  care_lead: '🔒 Care Leads',
  pastors_only: '🔒 Pastors Only',
  church_body: 'Church Directory'
};
const TRIAD_CYCLE = ['know', 'teach', 'learn'];
const TRIAD_LABELS = {
  know: 'Can Do ✓',
  teach: 'Can Teach (+1) ★',
  learn: 'Want to Learn 🌱'
};

let activePassSide = 'porch'; // 'porch' | 'equipped'
let activeEquippedFilter = 'all'; // 'all' | 'active' | 'paused' | 'locked'
let flushTimer = null;
const thumbLock = createActiveThumbLock({ cooldownMs: 1400 });

function ensureJournal(taxonomy, getDeckState) {
  let journal = idbGet(PORCH_JOURNAL_KEY, null);
  if (!journal || typeof journal !== 'object' || !journal.equipped) {
    journal = bootstrapJournalFromLegacyProfile({
      taxonomy,
      profile: state.profile,
      deckState: typeof getDeckState === 'function' ? getDeckState() : {}
    });
    idbSet(PORCH_JOURNAL_KEY, journal);
  }
  return journal;
}

async function flushPorchOutboxNow(getDeckState) {
  if (getConfig().practiceMode || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  const current = idbGet(PORCH_JOURNAL_KEY, null);
  if (!current) return;

  thumbLock.setPushInFlight(true);
  try {
    if (Array.isArray(current.outbox) && current.outbox.length > 0) {
      const res = await apiPushPorchOplog({
        tenantId: getTenant().id,
        ownerHash: state.memberHash,
        epoch: current.epoch,
        lifeScene: current.lifeScene,
        ops: current.outbox.slice(0, 45),
        equippedSnapshot: current.equipped
      });
      if (res.ok && res.data) {
        const latestLocal = idbGet(PORCH_JOURNAL_KEY, current);
        const ack = acknowledgeStoredOps(latestLocal, res.data);
        if (ack.verified) idbSet(PORCH_JOURNAL_KEY, ack.journal);
      }
    }
    if (typeof getDeckState === 'function') {
      const compiled = compileProfileToBodyGraph({
        tenantId: getTenant().id,
        memberHash: state.memberHash,
        profile: state.profile,
        deckState: getDeckState()
      });
      await apiSyncBodyGraph({
        tenantId: getTenant().id,
        ownerHash: state.memberHash,
        nodes: compiled.cloudNodes,
        edges: compiled.cloudEdges
      });
    }
  } catch { /* retained in outbox for safe offline retry */ } finally {
    thumbLock.setPushInFlight(false);
  }
}

function scheduleOutboxFlush(getDeckState) {
  if (typeof window === 'undefined') return;
  window.clearTimeout(flushTimer);
  flushTimer = window.setTimeout(() => { flushPorchOutboxNow(getDeckState); }, 320);
}

export function wipeHealthSignalsInPorchJournal({ getDeckState, saveDeckState } = {}) {
  const tax = getSignalTaxonomyV22();
  const cur = ensureJournal(tax, getDeckState);
  const { journal } = appendLocalPorchOp(cur, {
    ownerHash: state.memberHash,
    opVerb: 'WIPE_HEALTH_EPOCH',
    taxonomy: tax
  });
  idbSet(PORCH_JOURNAL_KEY, journal);
  if (tax && typeof getDeckState === 'function' && typeof saveDeckState === 'function') {
    const proj = projectJournalToLegacyProfile(journal, tax, state.profile, getDeckState());
    Object.assign(state.profile, proj.profile);
    saveDeckState(proj.deckState);
    saveProfileSilent();
  }
  scheduleOutboxFlush(getDeckState);
  return journal;
}

function openPorchDiscoverySheet({
  initialMode = 'dealer',
  initialRoom = 'front_porch',
  taxonomy,
  getJournal,
  commitOp,
  openDeckDeepDetailsSheet,
  onChanged
}) {
  let mode = initialMode; // 'dealer' | 'rooms' | 'bundles'
  let roomCursor = initialRoom;
  let seasonFilter = '';

  const modeBar = el('div', { class: 'porch-flip-bar', role: 'tablist', 'aria-label': 'Discovery modes' });
  const bodyHost = el('div', { class: 'data-list block-gap-sm' });

  const drawBody = () => {
    clear(modeBar);
    for (const [mId, lbl] of [['dealer', '🃏 Quick Picks'], ['rooms', '🏠 Browse by Area'], ['bundles', '💼 Work & Life Groups']]) {
      const on = mode === mId;
      modeBar.appendChild(el('button', {
        type: 'button',
        class: 'porch-flip-btn',
        role: 'tab',
        'aria-selected': String(on),
        'aria-pressed': String(on),
        text: lbl,
        onClick: () => { mode = mId; drawBody(); }
      }));
    }

    clear(bodyHost);
    const journal = getJournal();

    if (mode === 'dealer') {
      const seasonRow = el('div', { class: 'chip-row' }, [
        ['', 'All Quick Picks'],
        ['winter', '❄️ Winter Snow'],
        ['storm', '⚡ Outage & Storm'],
        ['summer', '☀️ Summer Heat']
      ].map(([val, text]) => el('button', {
        type: 'button',
        class: 'chip-btn',
        'aria-pressed': String(seasonFilter === val),
        text,
        onClick: () => { seasonFilter = val; drawBody(); }
      })));
      bodyHost.appendChild(seasonRow);

      const queue = computeBranchingDealerQueue(taxonomy, journal, {
        workCorridor: state.profile.workCorridor,
        seasonFilter
      });

      if (!queue.length) {
        bodyHost.appendChild(el('div', { class: 'empty-state' }, [
          el('strong', { text: 'You’re All Caught Up on Quick Picks ✓' }),
          el('p', { class: 'muted', text: 'Your ways to help are saved. Browse by area anytime or revisit skipped cards below.' }),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Replay Skipped Cards',
              onClick: () => {
                const cur = getJournal();
                cur.dismissedDealerIds = [];
                idbSet(PORCH_JOURNAL_KEY, cur);
                drawBody();
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Browse by Area →',
              onClick: () => { mode = 'rooms'; drawBody(); }
            })
          ])
        ]));
        return;
      }

      const sig = queue[0];
      const roomDef = (taxonomy.rooms || []).find(r => r.id === sig.room) || { title: 'Porch' };
      const guardrail = sig.guardrailKey ? SAFE_HARBOR_GUARDRAILS[sig.guardrailKey] : '';

      bodyHost.appendChild(el('div', { class: 'porch-dealer-card' }, [
        el('div', { class: 'card-head' }, [
          el('span', { class: 'badge badge-harbor', text: `${roomDef.icon || ''} ${roomDef.title}` }),
          el('span', { class: 'badge', text: `${queue.length} quick pick${queue.length === 1 ? '' : 's'} left` })
        ]),
        el('h3', { text: `${sig.icon} ${sig.label}` }),
        el('p', { text: sig.dealerPrompt || sig.label }),
        guardrail ? el('div', { class: 'notice-bar notice-emerald', text: guardrail }) : null,
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '✕ Skip',
            onClick: () => {
              const cur = getJournal();
              cur.dismissedDealerIds = [...new Set([...(cur.dismissedDealerIds || []), sig.id])];
              idbSet(PORCH_JOURNAL_KEY, cur);
              triggerTactileHaptic('light');
              drawBody();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: sig.triadCapable ? '🌱 Want to Learn' : '🔒 Ask Me First',
            onClick: () => {
              commitOp({
                opVerb: 'EQUIP',
                signalId: sig.id,
                isHealthSignal: sig.isHealthSignal,
                payload: {
                  triad: sig.triadCapable ? 'learn' : 'know',
                  lock: sig.room === 'fireside_study' ? 'pastors_only' : 'ask_first',
                  readiness: sig.isLivedRoad ? 'healing' : 'ready'
                }
              });
              drawBody();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: '✓ Count Us In',
            onClick: () => {
              commitOp({
                opVerb: 'EQUIP',
                signalId: sig.id,
                isHealthSignal: sig.isHealthSignal,
                payload: {
                  triad: 'know',
                  lock: sig.defaultLock,
                  readiness: sig.isLivedRoad ? 'ready' : 'healing'
                }
              });
              drawBody();
            }
          })
        ])
      ].filter(Boolean)));
      return;
    }

    if (mode === 'rooms') {
      const rooms = taxonomy.rooms || [];
      const roomGrid = el('div', { class: 'porch-room-grid' }, rooms.map(rm => {
        const eqCount = (taxonomy.signals || []).filter(s => s.room === rm.id && journal.equipped[s.id]).length;
        const selected = rm.id === roomCursor;
        return el('button', {
          type: 'button',
          class: selected ? 'porch-room-btn tile-selected' : 'porch-room-btn',
          'aria-pressed': String(selected),
          onClick: () => { roomCursor = rm.id; drawBody(); }
        }, [
          el('div', { class: 'mosaic-tile-top' }, [
            el('strong', { text: `${rm.icon} ${rm.title}` }),
            eqCount > 0 ? el('span', { class: 'badge badge-emerald', text: `✓ ${eqCount}` }) : null
          ].filter(Boolean)),
          el('span', { class: 'muted', text: rm.subtitle })
        ]);
      }));
      bodyHost.appendChild(roomGrid);

      const roomSignals = (taxonomy.signals || []).filter(s => s.room === roomCursor);
      const roomList = el('div', { class: 'data-list block-gap-sm' }, roomSignals.map(sig => {
        const entry = journal.equipped[sig.id];
        const isOn = Boolean(entry && entry.status === 'active');
        const cb = el('input', { type: 'checkbox', switch: '', checked: isOn });
        cb.addEventListener('change', () => {
          commitOp({
            opVerb: cb.checked ? 'EQUIP' : 'UNEQUIP',
            signalId: sig.id,
            isHealthSignal: sig.isHealthSignal,
            payload: { lock: sig.defaultLock }
          });
          drawBody();
        });
        return el('label', { class: 'check-tile' }, [
          cb,
          el('span', { text: `${sig.icon} ${sig.label}${sig.defaultLock === 'pastors_only' ? ' 🔒' : ''}` })
        ]);
      }));
      bodyHost.appendChild(roomList);

      const deepDeckMap = {
        front_porch: ['rhythm_comfort', 'Pace, Rest Day & Porch Notes…'],
        garage_shed: ['garage_gear', 'Full Standby Tool Shed & Credentials…'],
        work_desk: ['languages_doors', 'All Languages & Certified Interpreter Levels…'],
        fireside_study: ['hard_roads', 'All 25+ Lived Roads & Growth Tracks…']
      };
      const deepTarget = deepDeckMap[roomCursor];
      if (deepTarget) {
        bodyHost.appendChild(el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: deepTarget[1],
          onClick: () => {
            closeShell(true);
            openDeckDeepDetailsSheet(deepTarget[0], onChanged);
          }
        }));
      }
      return;
    }

    // Mode 3: 1-Tap Occupation & Life-Season Bundles
    bodyHost.appendChild(el('div', { class: 'data-list' }, OCCUPATION_ARCHETYPES.map(arch =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: arch.label }),
          el('p', { class: 'muted', text: arch.mosaicChips.slice(0, 2).join(' · ') })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Add Group +',
          onClick: () => {
            const matchedSigs = (taxonomy.signals || []).filter(s =>
              (Array.isArray(arch.signalIds) && arch.signalIds.includes(s.id)) ||
              (s.onetCode && s.onetCode === arch.onetCode) ||
              (s.legacyMosaicChip && arch.mosaicChips.includes(s.legacyMosaicChip)) ||
              (s.legacyDeckId && (arch.deckChips?.[s.legacyDeckId] || []).includes(s.legacyChip))
            );
            for (const s of matchedSigs) {
              commitOp({ opVerb: 'EQUIP', signalId: s.id, isHealthSignal: s.isHealthSignal, payload: { lock: s.defaultLock } });
            }
            showToast(`Added ${Math.max(1, matchedSigs.length)} items from ${arch.label} ✓`);
            drawBody();
          }
        })
      ])
    )));
  };

  drawBody();

  openSheet({
    title: 'Add Ways We Can Pitch In',
    subtitle: 'Flip through quick picks, browse by everyday area, or add a work/life group in one tap.',
    detent: 'full',
    bodyNodes: [modeBar, bodyHost],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Done ✓',
        onClick: () => { closeShell(true); if (onChanged) onChanged(); }
      })
    ]
  });
}

export function renderLivingPorchPassView(container, {
  corridors = [],
  getDeckState,
  saveDeckState,
  ensureCustomByDeckShape,
  openDeckDeepDetailsSheet,
  openVouchAFriendSheet,
  downloadMyInfoJson
}) {
  const host = el('div', { id: 'l1-mycare-card' });
  container.appendChild(host);

  const bootAndPaint = (taxonomy) => {
    if (!taxonomy || !host.isConnected) return;
    const p = state.profile;
    ensureCustomByDeckShape();

    const getJournal = () => ensureJournal(taxonomy, getDeckState);

    const porchTabChannel = (typeof window !== "undefined" && typeof BroadcastChannel === "function")
      ? new BroadcastChannel("splice_porch_journal_v22")
      : null;
    if (porchTabChannel) {
      porchTabChannel.onmessage = () => {
        if (!host.isConnected) { try { porchTabChannel.close(); } catch {} return; }
        if (thumbLock.canPull(idbGet(PORCH_JOURNAL_KEY, null))) drawPass();
      };
    }
    const syncLegacyAndSave = (nextJournal) => {
      idbSet(PORCH_JOURNAL_KEY, nextJournal);
      emitBus("porch_journal_updated", { epoch: nextJournal.epoch, lastSeq: nextJournal.lastSeq });
      if (porchTabChannel) { try { porchTabChannel.postMessage({ epoch: nextJournal.epoch, lastSeq: nextJournal.lastSeq }); } catch {} }
      const projected = projectJournalToLegacyProfile(nextJournal, taxonomy, p, getDeckState());
      Object.assign(p, projected.profile);
      saveDeckState(projected.deckState);
      saveProfileSilent();
      scheduleOutboxFlush(getDeckState);
    };

    const commitOp = ({ opVerb, signalId = '_pass', payload = {}, isHealthSignal = false, silentRepaint = false }) => {
      thumbLock.markThumbTap();
      triggerTactileHaptic('light');
      const cur = getJournal();
      const { journal } = appendLocalPorchOp(cur, {
        ownerHash: state.memberHash,
        opVerb,
        signalId,
        payload,
        isHealthSignal,
        taxonomy
      });
      syncLegacyAndSave(journal);
      if (!silentRepaint) drawPass();
      return journal;
    };

    // Background delta pull when online & thumb is idle
    if (!getConfig().practiceMode && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      const curJ = getJournal();
      if (thumbLock.canPull(curJ)) {
        apiPullPorchOplog(getTenant().id, { epoch: curJ.epoch, sinceSeq: curJ.serverAckSeq || 0 }).then(res => {
          if (!res.ok || !Array.isArray(res.data?.ops) || !res.data.ops.length || !host.isConnected) return;
          if (!thumbLock.canPull(getJournal())) return;
          let updated = getJournal();
          for (const remoteOp of res.data.ops) {
            updated = applyPorchDeltaOp(updated, remoteOp, taxonomy);
          }
          updated.serverAckSeq = Math.max(updated.serverAckSeq || 0, Number(res.data.lastSeq || 0));
          syncLegacyAndSave(updated);
          drawPass();
        }).catch(() => {});
      }
    }

    function drawPass() {
      return renderWholePersonCareSurface({ host, taxonomy, readJournal: () => idbGet(PORCH_JOURNAL_KEY, null) || createInitialPorchJournal(), commitJournal: nextJ => { syncLegacyAndSave(nextJ); drawPass(); }, onOpenPrivacySheet: opts?.onOpenPrivacySheet });
      if (!host.isConnected) return;
      clear(host);
      const journal = getJournal();
      const sigList = taxonomy.signals || [];
      const sigMap = new Map(sigList.map(s => [s.id, s]));
      const equippedEntries = Object.entries(journal.equipped || {}).filter(([id]) => sigMap.has(id));
      const activeCount = equippedEntries.filter(([, v]) => v.status === 'active').length;
      const customAll = Object.entries(ensureCustomByDeckShape()).flatMap(([k, arr]) => (arr || []).map(tag => ({ key: k, tag })));
      const totalEquipped = equippedEntries.length + customAll.length;

      // 0. Embedded App Storage Breakout Pill (Only inside ?embed=1 WebViews)
      if (isEmbeddedAppMode()) {
        host.appendChild(el('div', { class: 'notice-bar notice-amber card-spaced', role: 'status' }, [
          el('div', { class: 'stack-row' }, [
            el('span', { text: 'Open Splice in your main browser once so your private Emergency Binder stays saved on this phone.' }),
            el('a', {
              href: 'https://www.splicetogether.com/?go=mycare',
              target: '_blank',
              rel: 'noopener noreferrer',
              class: 'btn btn-amber btn-sm',
              text: 'Full Screen ↗'
            })
          ])
        ]));
      }

      // 1. Friend Gift-Spotting Inbox (Only when a neighbor nomination is waiting)
      const pendingVouch = idbGet(VOUCH_INBOX_KEY, []).find(v => v.status === 'pending');
      if (pendingVouch) {
        host.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
          el('div', { class: 'card-head' }, [
            el('strong', { text: `A Neighbor Spotted a Gift in You: ${pendingVouch.skill}` }),
            el('span', { class: 'badge badge-amber', text: 'Private Until Accepted' })
          ]),
          pendingVouch.note ? el('p', { class: 'muted', text: `"${pendingVouch.note}"` }) : null,
          el('div', { class: 'stack-row block-gap-sm' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-emerald btn-sm',
              text: 'Add to My Pass ✓',
              onClick: () => {
                pendingVouch.status = 'accepted';
                idbSet(VOUCH_INBOX_KEY, idbGet(VOUCH_INBOX_KEY, []).map(x => x.id === pendingVouch.id ? pendingVouch : x));
                const matchSig = sigList.find(s => s.legacyChip === pendingVouch.skill || s.label.includes(pendingVouch.skill.slice(2).trim()));
                if (matchSig) commitOp({ opVerb: 'EQUIP', signalId: matchSig.id, payload: { lock: matchSig.defaultLock } });
                else drawPass();
                showToast('Added to your Living Porch Pass ✓');
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Dismiss',
              onClick: () => {
                pendingVouch.status = 'declined';
                idbSet(VOUCH_INBOX_KEY, idbGet(VOUCH_INBOX_KEY, []).map(x => x.id === pendingVouch.id ? pendingVouch : x));
                drawPass();
              }
            })
          ])
        ].filter(Boolean)));
      }

      // 2. Top 1-Tap Forgiving Life-Scene Bar (4 Scenes — Zero Form Fatigue)
      const scenes = taxonomy.scenes || [];
      const curSceneObj = scenes.find(s => s.id === journal.lifeScene) || scenes[0];
      const careLeadTerm = getTerm('careLead', 'Care Lead');

      host.appendChild(el('section', { class: 'card card-emerald card-spaced' }, [
        el('div', { class: 'card-head' }, [
          el('strong', { text: 'How Life Feels Right Now' }),
          el('span', { class: 'badge badge-emerald', text: `${activeCount + customAll.length} Active` })
        ]),
        el('div', { class: 'porch-scene-grid', role: 'radiogroup', 'aria-label': 'Household Life Scene' },
          scenes.map(sc => {
            const on = sc.id === curSceneObj.id;
            return el('button', {
              type: 'button',
              class: on ? 'porch-scene-btn tile-selected' : 'porch-scene-btn',
              role: 'radio',
              'aria-checked': String(on),
              onClick: () => {
                const prevSceneId = curSceneObj.id;
                if (prevSceneId === sc.id) return;
                setWeekFeeling(sc.weekFeelingMap || 'steady', { silent: true });
                commitOp({ opVerb: 'SET_SCENE', payload: { scene: sc.id } });
                showToast(
                  sc.cueCareLeadCheckIn
                    ? `Tough Season saved — volunteer asks are paused and a ${careLeadTerm} will check in gently.`
                    : `Updated to: ${sc.icon} ${sc.label}`,
                  {
                    onUndo: () => {
                      const prevObj = scenes.find(x => x.id === prevSceneId) || scenes[0];
                      setWeekFeeling(prevObj.weekFeelingMap || 'steady', { silent: true });
                      commitOp({ opVerb: 'SET_SCENE', payload: { scene: prevSceneId } });
                    }
                  }
                );
              }
            }, [
              el('span', { class: 'porch-scene-icon', 'aria-hidden': 'true', text: sc.icon }),
              el('strong', { text: sc.label })
            ]);
          })
        ),
        el('p', { class: 'muted block-gap-sm', text: curSceneObj.tagline }),
        curSceneObj.id === 'away_sabbatical'
          ? el('div', { class: 'stack-row block-gap-sm' }, [
              el('label', { class: 'muted', for: 'porchAwayDateIn', text: 'Back to normal schedule on:' }),
              el('input', {
                id: 'porchAwayDateIn',
                type: 'date',
                class: 'input',
                value: journal.meta?.awayReturnDate || p.seasonOffUntil || '',
                onChange: e => {
                  p.seasonOffUntil = e.target.value;
                  commitOp({ opVerb: 'SET_META', payload: { awayReturnDate: e.target.value }, silentRepaint: true });
                  showToast(e.target.value ? `Paused through ${e.target.value}.` : 'Return date cleared.');
                }
              })
            ])
          : null
      ].filter(Boolean)));

      // 3. Two-Sided Flip Pass Switcher ([ 🏡 Our Household & Pace ] <-> [ 🛠️ Ways We Pitch In ])
      host.appendChild(el('div', { class: 'porch-flip-bar card-spaced', role: 'tablist', 'aria-label': 'Living Porch Pass Sides' }, [
        el('button', {
          type: 'button',
          class: 'porch-flip-btn',
          role: 'tab',
          'aria-selected': String(activePassSide === 'porch'),
          'aria-pressed': String(activePassSide === 'porch'),
          text: '🏡 Our Household & Pace',
          onClick: () => {
            if (activePassSide === 'porch') return;
            activePassSide = 'porch';
            runViewTransition(drawPass);
          }
        }),
        el('button', {
          type: 'button',
          class: 'porch-flip-btn',
          role: 'tab',
          'aria-selected': String(activePassSide === 'equipped'),
          'aria-pressed': String(activePassSide === 'equipped'),
          text: `🤝 Ways We Pitch In (${totalEquipped})`,
          onClick: () => {
            if (activePassSide === 'equipped') return;
            activePassSide = 'equipped';
            runViewTransition(drawPass);
          }
        })
      ]));

      // 4A. SIDE A: 🏡 OUR PORCH & PACE (Embossed Wallet Mirror + 2x2 iOS Control-Center Grid)
      if (activePassSide === 'porch') {
        const clearanceBadge = formatChurchVerifiedBadge(p.clearances);
        const routeShort = p.workCorridor ? p.workCorridor.split(' (')[0] : 'Tap to pick route';
        const allergySummary = (p.consentHealthSave && p.allergiesNotes) ? p.allergiesNotes : 'No allergy notes';
        const porchSummary = p.porchNotes || 'Standard porch drop';
        const kinCount = (p.mosaicSignals?.chosenKinCircle || []).length;
        const houseChecks = Object.values(p.mosaicSignals?.houseInOrder || {}).filter(v => v === true).length;
        const quietWin = p.personalQuietWindow?.enabled
          ? `Quiet ${p.personalQuietWindow.startHour}:00–${p.personalQuietWindow.endHour}:00`
          : '8 PM–9 AM Quiet';

        const openRouteQuickSheet = () => {
          const corSel = el('select', { class: 'select', 'aria-label': 'Neighborhood or commute route' }, [
            el('option', { value: '', text: 'Choose your neighborhood or daily drive…' }),
            ...corridors.map(c => el('option', { value: c, text: c, selected: p.workCorridor === c }))
          ]);
          openSheet({
            title: 'Route, Rest Day & Monthly Cap',
            subtitle: 'Helps match quick errands right along your normal drive while keeping your rest day off-limits.',
            detent: 'peek',
            bodyNodes: [
              el('div', { class: 'data-list' }, [
                el('div', { class: 'field' }, [el('label', { text: 'Neighborhood or Daily Drive' }), corSel]),
                el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: 'Open Full Schedule, Cap & Rest-Day Controls →',
                  onClick: () => {
                    p.workCorridor = corSel.value;
                    saveProfileSilent();
                    closeShell(true);
                    openDeckDeepDetailsSheet('rhythm_comfort', drawPass);
                  }
                })
              ])
            ],
            footerNodes: [
              el('button', {
                type: 'button',
                class: 'btn btn-amber',
                text: 'Save Route ✓',
                onClick: () => {
                  p.workCorridor = corSel.value;
                  saveProfileSilent();
                  scheduleOutboxFlush(getDeckState);
                  closeShell(true);
                  drawPass();
                  showToast('Neighborhood route saved.');
                }
              })
            ]
          });
        };

        host.appendChild(el('div', { class: 'mosaic-wallet-mirror' }, [
          el('div', { class: 'card-head' }, [
            el('strong', { text: `${curSceneObj.icon} ${curSceneObj.label} · ${routeShort}` }),
            el('span', { class: clearanceBadge.active ? 'badge badge-emerald' : 'badge', text: clearanceBadge.label })
          ]),
          el('p', {
            class: 'mosaic-mirror-sentence',
            text: `“Rest on ${p.sabbathDay || 'Sunday'}s · Up to ${p.monthlyCap || 2}x/mo · ${porchSummary} · ${allergySummary}.”`
          })
        ]));

        host.appendChild(el('div', { class: 'porch-control-grid card-spaced' }, [
          el('button', {
            type: 'button',
            class: 'porch-control-tile',
            onClick: openRouteQuickSheet
          }, [
            el('div', { class: 'mosaic-tile-top' }, [
              uiIcon('compass', { size: 18 }),
              el('span', { class: 'badge badge-emerald', text: `${p.monthlyCap || 2}/mo` })
            ]),
            el('strong', { text: 'Route & Rest Day' }),
            el('span', { class: 'muted', text: `${routeShort} · ${p.sabbathDay || 'Sunday'}s off` })
          ]),
          el('button', {
            type: 'button',
            class: 'porch-control-tile',
            onClick: () => openDeckDeepDetailsSheet('rhythm_comfort', drawPass)
          }, [
            el('div', { class: 'mosaic-tile-top' }, [
              uiIcon('home', { size: 18 }),
              el('span', { class: p.allergiesNotes ? 'badge badge-amber' : 'badge', text: p.allergiesNotes ? 'Allergy Set' : 'Porch' })
            ]),
            el('strong', { text: 'Porch & Allergies' }),
            el('span', { class: 'muted', text: `${porchSummary} · ${allergySummary}` })
          ]),
          el('button', {
            type: 'button',
            class: 'porch-control-tile',
            onClick: () => openChosenKinAndHouseInOrderSheet(drawPass)
          }, [
            el('div', { class: 'mosaic-tile-top' }, [
              uiIcon('lantern', { size: 18 }),
              el('span', { class: 'badge badge-harbor', text: '🔒 On-Device' })
            ]),
            el('strong', { text: 'Emergency Contacts & Binder' }),
            el('span', { class: 'muted', text: `${kinCount}/3 Contacts · ${houseChecks}/4 Checklist items` })
          ]),
          el('button', {
            type: 'button',
            class: 'porch-control-tile',
            onClick: () => {
              document.dispatchEvent(new CustomEvent('splice:set-l1-subview', {
                detail: { tab: 'mycare', sub: 'boundaries' }
              }));
            }
          }, [
            el('div', { class: 'mosaic-tile-top' }, [
              uiIcon('shield', { size: 18 }),
              el('span', { class: 'badge', text: p.optOutSmartMatching ? 'Browse Only' : 'Suggestions On' })
            ]),
            el('strong', { text: 'Quiet Hours & Rights' }),
            el('span', { class: 'muted', text: `${quietWin} · Health erase & export` })
          ])
        ]));

        host.appendChild(el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: '+ Add Ways to Pitch In →',
            onClick: () => openPorchDiscoverySheet({
              initialMode: 'dealer',
              taxonomy,
              getJournal,
              commitOp,
              openDeckDeepDetailsSheet,
              onChanged: drawPass
            })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '⚡ Quick Style Check',
            onClick: () => openThisOrThatMicroStackSheet({ getDeckState, saveDeckState, onSaved: drawPass })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '💛 Spot Friend’s Gift',
            onClick: openVouchAFriendSheet
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '↓ Backup Copy',
            onClick: downloadMyInfoJson
          })
        ]));
        return;
      }

      // 4B. SIDE B: 🛠️ EQUIPPED TO SHARE (Zero Empty Categories — Only What You Use + Omni-Search)
      const omniIn = el('input', {
        class: 'input',
        type: 'search',
        maxlength: '220',
        placeholder: 'Search or type 1 sentence ("snowblower", "RN I-94 East", "Spanish")…',
        'aria-label': 'Search 200+ skills, tools, routes, or type a sentence'
      });
      const omniResults = el('div', {});

      const drawOmniResults = () => {
        clear(omniResults);
        const q = omniIn.value.trim();
        if (!q) return;

        const directMatches = sigList.filter(s =>
          `${s.label} ${s.room} ${s.dealerPrompt || ''}`.toLowerCase().includes(q.toLowerCase())
        ).slice(0, 8);
        const sentenceCands = parseNaturalSentenceToSignals(q);

        const box = el('div', { class: 'mosaic-candidate-box block-gap-sm' });
        if (directMatches.length) {
          box.appendChild(el('div', { class: 'chip-row' }, directMatches.map(s => {
            const isEq = Boolean(getJournal().equipped[s.id]);
            return el('button', {
              type: 'button',
              class: 'chip-btn',
              'aria-pressed': String(isEq),
              text: `${s.icon} ${s.label} ${isEq ? '✓' : '+'}`,
              onClick: () => {
                commitOp({ opVerb: isEq ? 'UNEQUIP' : 'EQUIP', signalId: s.id, isHealthSignal: s.isHealthSignal, payload: { lock: s.defaultLock } });
              }
            });
          })));
        } else if (sentenceCands.length) {
          box.appendChild(el('div', { class: 'chip-row' }, sentenceCands.map(c =>
            el('button', {
              type: 'button',
              class: 'chip-btn',
              text: `${c.label} +`,
              onClick: () => {
                if (c.kind === 'corridor') { p.workCorridor = c.value; saveProfileSilent(); }
                const matchS = sigList.find(s => s.legacyChip === c.value || s.legacyStore === c.value || s.legacyMosaicChip === c.value);
                if (matchS) commitOp({ opVerb: 'EQUIP', signalId: matchS.id, isHealthSignal: matchS.isHealthSignal });
                else drawPass();
                showToast(`Added ${c.label} ✓`);
              }
            })
          )));
        } else {
          box.appendChild(el('div', { class: 'stack-row' }, [
            el('span', { class: 'muted', text: `Add "${q.slice(0, 36)}" as a private note for Pastors & Care Leads?` }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: '+ Add Privately 🔒',
              onClick: () => {
                const check = sanitizeCustomGiftTag(q);
                if (!check.ok) { showToast(check.warning); return; }
                const curList = p.customByDeck.skills || [];
                if (curList.length >= 5) { showToast('Up to 5 custom notes per section.'); return; }
                p.customByDeck.skills = [...curList, check.tag];
                saveProfileSilent();
                if (!getConfig().practiceMode && q.length >= 12) {
                  apiReportWatchtowerResidual(getTenant().id, q).catch(() => {});
                }
                omniIn.value = '';
                drawPass();
                showToast(`Added "${check.tag}" privately 🔒`);
              }
            })
          ]));
        }
        omniResults.appendChild(box);
      };
      omniIn.addEventListener('input', drawOmniResults);

      const filterRow = el('div', { class: 'chip-row block-gap-sm' }, [
        ['all', `All (${totalEquipped})`],
        ['active', `Active (${activeCount + customAll.length})`],
        ['paused', `Resting (${equippedEntries.length - activeCount})`],
        ['locked', '🔒 Ask-First / Pastors']
      ].map(([fId, lbl]) => el('button', {
        type: 'button',
        class: 'chip-btn',
        'aria-pressed': String(activeEquippedFilter === fId),
        text: lbl,
        onClick: () => { activeEquippedFilter = fId; drawPass(); }
      })));

      const visibleEntries = equippedEntries.filter(([, v]) => {
        if (activeEquippedFilter === 'active') return v.status === 'active';
        if (activeEquippedFilter === 'paused') return v.status === 'paused';
        if (activeEquippedFilter === 'locked') return v.lock === 'pastors_only' || v.lock === 'ask_first' || v.lock === 'care_lead';
        return true;
      });

      const listBody = totalEquipped === 0
        ? el('div', { class: 'empty-state block-gap-sm' }, [
            el('strong', { text: 'No Ways to Help Added Yet — Takes 30 Seconds' }),
            el('p', { class: 'muted', text: 'Flip through a few quick picks or browse by area—only the things you choose will ever show up here.' }),
            el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: '🃏 Try Quick Picks (30 Sec)',
                onClick: () => openPorchDiscoverySheet({ initialMode: 'dealer', taxonomy, getJournal, commitOp, openDeckDeepDetailsSheet, onChanged: drawPass })
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-harbor btn-sm',
                text: '🏠 Browse by Area',
                onClick: () => openPorchDiscoverySheet({ initialMode: 'rooms', taxonomy, getJournal, commitOp, openDeckDeepDetailsSheet, onChanged: drawPass })
              })
            ])
          ])
        : el('div', { class: 'data-list block-gap-sm' }, [
            ...visibleEntries.map(([sigId, entry]) => {
              const sig = sigMap.get(sigId);
              const isPaused = entry.status === 'paused';
              const lockLabel = LOCK_LABELS[entry.lock] || 'Matched Care';

              return el('div', { class: isPaused ? 'data-row porch-row-paused' : 'data-row' }, [
                el('div', {}, [
                  el('strong', { text: `${sig.icon} ${sig.label}` }),
                  el('div', { class: 'row-meta-pills' }, [
                    el('span', {
                      class: isPaused ? 'badge badge-amber' : 'badge badge-emerald',
                      text: isPaused ? 'Paused ⏸️' : (sig.triadCapable ? TRIAD_LABELS[entry.triad || 'know'] : 'Active ✓')
                    }),
                    sig.isLivedRoad
                      ? el('span', { class: 'badge badge-harbor', text: entry.readiness === 'ready' ? 'Ready to Walk ✓' : 'Still Healing' })
                      : null,
                    el('span', { class: 'badge', text: lockLabel })
                  ].filter(Boolean))
                ]),
                el('div', { class: 'stack-row' }, [
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: isPaused ? 'Resume' : 'Pause',
                    onClick: () => commitOp({ opVerb: isPaused ? 'EQUIP' : 'PAUSE', signalId: sigId, isHealthSignal: sig.isHealthSignal })
                  }),
                  sig.triadCapable
                    ? el('button', {
                        type: 'button',
                        class: 'btn btn-neutral btn-sm',
                        text: 'Depth ↻',
                        title: 'Cycle Can Do / Can Teach (+1) / Want to Learn',
                        onClick: () => {
                          const nextTriad = TRIAD_CYCLE[(TRIAD_CYCLE.indexOf(entry.triad || 'know') + 1) % TRIAD_CYCLE.length];
                          commitOp({ opVerb: 'SET_TRIAD', signalId: sigId, payload: { triad: nextTriad } });
                        }
                      })
                    : null,
                  sig.room !== 'fireside_study'
                    ? el('button', {
                        type: 'button',
                        class: 'btn btn-neutral btn-sm',
                        text: '🔒',
                        title: 'Cycle visibility lock',
                        onClick: () => {
                          const nextLock = LOCK_CYCLE[(LOCK_CYCLE.indexOf(entry.lock || 'care_match') + 1) % LOCK_CYCLE.length];
                          commitOp({ opVerb: 'SET_LOCK', signalId: sigId, payload: { lock: nextLock } });
                        }
                      })
                    : null,
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    'aria-label': `Remove ${sig.label}`,
                    text: '✕',
                    onClick: () => {
                      const prevSnap = { ...entry };
                      commitOp({ opVerb: 'UNEQUIP', signalId: sigId, isHealthSignal: sig.isHealthSignal });
                      showToast(`Removed ${sig.label}`, {
                        onUndo: () => commitOp({ opVerb: 'EQUIP', signalId: sigId, isHealthSignal: sig.isHealthSignal, payload: prevSnap })
                      });
                    }
                  })
                ].filter(Boolean))
              ]);
            }),
            ...customAll.map(c =>
              el('div', { class: 'data-row' }, [
                el('div', {}, [
                  el('strong', { text: `✨ ${c.tag}` }),
                  el('div', { class: 'row-meta-pills' }, [el('span', { class: 'badge badge-harbor', text: '🔒 Pastors & Care Leads Only' })])
                ]),
                el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: '✕',
                  onClick: () => {
                    p.customByDeck[c.key] = (p.customByDeck[c.key] || []).filter(x => x !== c.tag);
                    saveProfileSilent();
                    drawPass();
                  }
                })
              ])
            )
          ]);

      host.appendChild(el('section', { class: 'card card-emerald' }, [
        el('div', { class: 'card-head' }, [
          el('h2', { text: 'Ways We Pitch In' }),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: '🏠 By Area',
              onClick: () => openPorchDiscoverySheet({ initialMode: 'rooms', taxonomy, getJournal, commitOp, openDeckDeepDetailsSheet, onChanged: drawPass })
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: '+ Quick Picks',
              onClick: () => openPorchDiscoverySheet({ initialMode: 'dealer', taxonomy, getJournal, commitOp, openDeckDeepDetailsSheet, onChanged: drawPass })
            })
          ])
        ]),
        omniIn,
        omniResults,
        filterRow,
        listBody
      ]));
    }

    drawPass();
  };

  const cachedTax = getSignalTaxonomyV22();
  if (cachedTax) {
    bootAndPaint(cachedTax);
  } else {
    loadSignalTaxonomyV22().then(bootAndPaint);
  }
}
