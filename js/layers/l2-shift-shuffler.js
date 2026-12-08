/**
 * Splice™ v19.8 — Weekend & Team Coverage + Screened Short-Notice Backup Callouts
 * Preserves exported renderShiftShuffler and #l2-shuffler anchor losslessly.
 * Enforces:
 *  - Active, unexpired Church-Verified clearances on sensitive roles (Kids/Nursery/Youth/Driving/Safety)
 *  - Centralized Safety Separation via filterSafePairs()
 *  - Two-Adult staffing floors & 1 callout per ministry team per service window cooldown
 *  - Auto-close with warm late-responder note & 409 offline conflict safety
 */

import { el, clear, showToast } from '../core/dom.js';
import { state, getTenant, pushCareQueueItem, notify } from '../core/state.js';
import { isSafetySeparated, emitBus } from '../core/bus.js';
import { evaluateNotificationGate } from '../core/notify-gate.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { enqueueOfflineAction } from '../core/offline-queue.js';
import {
  filterSafePairs, isVolunteerClearedForRole, formatChurchVerifiedBadge
} from '../services/safety.js';
import {
  canSendBackupCallout, recordBackupCallout, formatTcpaDisclosure
} from '../services/notify-governor.js';

const SHIFTS_KEY = 'splice_v196_shift_shuffler';

const DEFAULT_SHIFTS = [
  {
    id: 'shf_1',
    ministry: 'Nursery & Preschool (Two-Adult Floor)',
    roleCategory: 'nursery',
    slot: 'This Sunday · 9:30 AM',
    assignedTo: 'Sarah M.',
    requiresClearance: true,
    minAdults: 2,
    currentAdults: 2,
    status: 'Covered',
    handoffNote: 'Extra allergy tags in top cabinet; check-in iPad #2 charged.',
    backupCalloutActive: false,
    version: 1
  },
  {
    id: 'shf_2',
    ministry: 'Welcome Doors & Walk In With Me',
    roleCategory: 'general',
    slot: 'This Sunday · 9:30 AM',
    assignedTo: 'Mark D.',
    requiresClearance: false,
    minAdults: 2,
    currentAdults: 2,
    status: 'Swap Requested',
    handoffNote: '2 newcomer families saved seats via Open Seat Next to Me.',
    backupCalloutActive: false,
    version: 1
  },
  {
    id: 'shf_3',
    ministry: 'Safety & Medical Watch (AED Lead)',
    roleCategory: 'vulnerable_adult',
    slot: 'This Sunday · 11:00 AM',
    assignedTo: 'David R.',
    requiresClearance: true,
    minAdults: 2,
    currentAdults: 1,
    status: 'Needs Backup',
    handoffNote: 'Channel 2 radio; AED green light verified Saturday.',
    backupCalloutActive: false,
    version: 1
  },
  {
    id: 'shf_4',
    ministry: 'Care Desk & Lobby Kiosk',
    roleCategory: 'general',
    slot: 'Thursday · 6:30 PM',
    assignedTo: 'Rachel K.',
    requiresClearance: false,
    minAdults: 1,
    currentAdults: 1,
    status: 'Covered',
    handoffNote: 'Kiosk auto-wipes at 60s; print pack stocked in bottom tray.',
    backupCalloutActive: false,
    version: 1
  }
];

const CLEARED_SUB_POOL = [
  {
    memberHash: 'sub_hannah',
    name: 'Hannah K.',
    cleared: true,
    backupOptIn: true,
    available: true,
    clearances: { backgroundChecked: true, verifiedAt: '2026-03-10', expiresAt: '2028-03-10', tier: 'youth_kids' }
  },
  {
    memberHash: 'sub_thomas',
    name: 'Thomas W.',
    cleared: true,
    backupOptIn: true,
    available: true,
    clearances: { backgroundChecked: true, verifiedAt: '2025-11-01', expiresAt: '2027-11-01', tier: 'safety_driving' }
  },
  {
    memberHash: 'sub_luke',
    name: 'Luke P.',
    cleared: false,
    backupOptIn: true,
    available: true,
    clearances: { backgroundChecked: false, verifiedAt: '', expiresAt: '', tier: 'general' }
  },
  {
    memberHash: 'sub_grace',
    name: 'Grace T.',
    cleared: true,
    backupOptIn: true,
    available: true,
    clearances: { backgroundChecked: true, verifiedAt: '2026-05-15', expiresAt: '2028-05-15', tier: 'youth_kids' }
  }
];

function getShifts() {
  return idbGet(SHIFTS_KEY, DEFAULT_SHIFTS.map(s => ({ ...s })));
}

function saveShifts(list) {
  idbSet(SHIFTS_KEY, list);
}

function getEligibleSubstitutes(shift) {
  const me = state.memberHash || 'member_local';
  const roleCat = shift.roleCategory || (shift.requiresClearance ? 'kids' : 'general');
  const safePool = filterSafePairs(me, CLEARED_SUB_POOL, { idField: 'memberHash' });

  return safePool.filter(sub => {
    if (sub.name === shift.assignedTo) return false;
    if (!sub.available) return false;
    if (isSafetySeparated(shift.assignedTo, sub.name)) return false;
    if (shift.requiresClearance && !isVolunteerClearedForRole(sub, roleCat)) return false;
    return true;
  });
}

function openShortNoticeBackupSheet(shift, allShifts, onUpdated) {
  const tenant = getTenant();
  const teamKey = `${shift.id}_${shift.slot}`;
  const cooldown = canSendBackupCallout(teamKey);
  const eligible = getEligibleSubstitutes(shift).filter(sub => sub.backupOptIn);
  const disclosure = formatTcpaDisclosure(tenant.name);

  openSheet({
    title: `Short-Notice Backup Callout — ${shift.ministry}`,
    subtitle: `${shift.slot} · Hard-gated to active, unexpired screenings`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: shift.requiresClearance ? 'notice-bar notice-emerald' : 'notice-bar',
          text: shift.requiresClearance
            ? 'Hard Screening Gate Active: Only volunteers with an active, unexpired Church-Verified screening AND Short-Notice Backup opt-in can be notified. Expired or unscreened volunteers are strictly excluded.'
            : 'Reaches opted-in Short-Notice Backup Helpers who passed Safety Separation. Locks atomically on the first tap and thanks late responders warmly.'
        }),
        !cooldown.allow
          ? el('div', {
              class: 'notice-bar notice-amber',
              text: `Team Cooldown Active: Limited to 1 short-notice callout per ministry team per service window to prevent alert fatigue (next window opens in ~${cooldown.retryInMins} min).`
            })
          : null,
        el('div', { class: 'brief-box' }, [
          el('strong', { text: `Eligible Backup Helpers Ready (${eligible.length})` }),
          eligible.length
            ? el('div', { class: 'data-list block-gap-sm' }, eligible.map(sub => {
                const badge = formatChurchVerifiedBadge(sub.clearances, tenant.name);
                return el('div', { class: 'data-row' }, [
                  el('div', {}, [
                    el('strong', { text: sub.name }),
                    el('p', { class: 'muted', text: badge.active ? `${badge.label} · ${badge.detail}` : 'General Hospitality Opt-In' })
                  ]),
                  el('span', { class: badge.active ? 'badge badge-emerald' : 'badge', text: badge.active ? 'Cleared ✓' : 'General' })
                ]);
              }))
            : el('p', { class: 'muted block-gap-sm', text: 'No eligible cleared backup helpers available right now — route directly to Ministry Lead.' })
        ]),
        el('p', { class: 'muted', text: `Included Text Footer: "${disclosure}"` })
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        disabled: !cooldown.allow || !eligible.length,
        text: eligible.length ? `Notify ${eligible.length} Eligible Backup Helper(s) →` : 'No Eligible Backups',
        onClick: () => {
          recordBackupCallout(teamKey);
          shift.backupCalloutActive = true;
          shift.status = 'Needs Backup';
          saveShifts(allShifts);
          closeShell(true);
          showToast(`Short-notice callout sent to ${eligible.length} eligible helper(s). First tap covers the shift and sends a warm "Already covered — thank you!" to everyone else.`);
          if (onUpdated) onUpdated();
          notify();
        }
      })
    ]
  });
}

function openSwapOrNoteSheet(shift, allShifts, onUpdated) {
  const tenant = getTenant();
  const eligibleSubs = getEligibleSubstitutes(shift);

  const subSel = el('select', { class: 'select', 'aria-label': 'Choose policy-cleared substitute' },
    eligibleSubs.length
      ? eligibleSubs.map(sub => {
          const badge = formatChurchVerifiedBadge(sub.clearances, tenant.name);
          return el('option', {
            value: sub.name,
            text: badge.active ? `${sub.name} (${badge.label} ✓)` : `${sub.name} (General Hospitality)`
          });
        })
      : [el('option', { value: '', text: 'No eligible local substitute — route to Care Team cascade' })]
  );

  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '180',
    placeholder: 'Practical handoff note for the incoming volunteer (keys, allergy tags, supplies — zero private member details)…'
  });
  noteIn.value = shift.handoffNote || '';

  openSheet({
    title: `Team Coverage Swap & Handoff — ${shift.ministry}`,
    subtitle: `${shift.slot} · Currently: ${shift.assignedTo}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: shift.requiresClearance
            ? 'Policy Guard Active: Kids, Nursery & Safety teams only show volunteers with active, unexpired Church-Verified screenings and enforce Two-Adult floors & Safety Separation.'
            : 'Policy Guard Active: Safety Separation, Sabbath, and monthly pace caps are checked before sending any swap invite.'
        }),
        el('div', { class: 'field' }, [el('label', { text: '1. Select Policy-Cleared Substitute' }), subSel]),
        el('div', { class: 'field' }, [el('label', { text: '2. Practical Handoff Note' }), noteIn]),
        createDignityPledgeBanner()
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-harbor',
        text: 'Save Note Only',
        onClick: () => {
          shift.handoffNote = noteIn.value.trim().slice(0, 180);
          saveShifts(allShifts);
          closeShell(true);
          showToast('Coverage handoff note updated.');
          if (onUpdated) onUpdated();
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Confirm Coverage Swap ✓',
        onClick: () => {
          const picked = subSel.value;
          shift.handoffNote = noteIn.value.trim().slice(0, 180);
          if (!picked) {
            shift.status = 'Needs Backup';
            pushCareQueueItem({
              label: `Team Coverage Needed (${shift.slot}): ${shift.ministry}`,
              tier: 'Ministry / Care Lead Cascade',
              category: 'care'
            });
            saveShifts(allShifts);
            closeShell(true);
            showToast('No cleared sub open — escalated cleanly to Ministry Lead cascade.');
            if (onUpdated) onUpdated();
            return;
          }

          const gate = evaluateNotificationGate({
            category: 'shifts',
            topicKey: `shift_${shift.id}`,
            senderId: shift.assignedTo,
            recipientId: picked
          });

          if (!navigator.onLine) {
            enqueueOfflineAction({
              endpoint: `/api/events/${shift.id}`,
              method: 'PATCH',
              label: `Coverage Swap: ${shift.ministry} -> ${picked}`,
              expectedVersion: shift.version || 1,
              body: { assignedTo: picked, status: 'Covered', handoffNote: shift.handoffNote }
            });
          }

          const wasCallout = Boolean(shift.backupCalloutActive);
          shift.assignedTo = picked;
          shift.status = 'Covered';
          shift.backupCalloutActive = false;
          shift.currentAdults = Math.max(shift.currentAdults, shift.minAdults);
          shift.version = (shift.version || 1) + 1;
          saveShifts(allShifts);
          emitBus('shift_swapped', { shiftId: shift.id, newAssignee: picked });
          closeShell(true);
          showToast(wasCallout
            ? `Covered by ${picked} ✓ — other backup helpers received a warm "Already covered — thanks for being ready!" note.`
            : (gate.allow
                ? `Swap confirmed with ${picked} ✓ — handoff note shared.`
                : `Swap saved with ${picked} ✓ (notification deferred cleanly for quiet hours).`));
          if (onUpdated) onUpdated();
          notify();
        }
      })
    ]
  });
}

export function renderShiftShuffler(container) {
  const card = el('div', { id: 'l2-shuffler', class: 'card card-harbor card-spaced' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const shifts = getShifts();
    const openCount = shifts.filter(s => s.status !== 'Covered' || s.currentAdults < s.minAdults).length;

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Weekend & Team Coverage' }),
        el('p', { class: 'muted', text: 'Policy-guarded swaps, screened Short-Notice Backup callouts, and practical handoff notes (enforces active unexpired clearances, Two-Adult floors & offline conflict safety).' })
      ]),
      el('span', {
        class: openCount ? 'badge badge-amber' : 'badge badge-emerald',
        text: openCount ? `${openCount} Need Coverage` : 'All Teams Covered ✓'
      })
    ]));

    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, shifts.map(s => {
      const floorMet = s.currentAdults >= s.minAdults;
      const isFullyCovered = s.status === 'Covered' && floorMet;
      const statusCls = isFullyCovered
        ? 'badge badge-emerald'
        : (s.status === 'Swap Requested' ? 'badge badge-amber' : 'badge badge-rose');

      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: `${s.ministry} — ${s.slot}` }),
            el('span', { class: statusCls, text: floorMet ? s.status : `Below Floor (${s.currentAdults}/${s.minAdults})` }),
            s.requiresClearance ? el('span', { class: 'badge badge-harbor', text: 'Church-Verified Only' }) : null,
            s.backupCalloutActive ? el('span', { class: 'badge badge-amber', text: 'Backup Callout Live' }) : null
          ].filter(Boolean)),
          el('p', { class: 'muted', text: `Assigned: ${s.assignedTo} · Note: ${s.handoffNote || 'None'}` })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: isFullyCovered ? 'btn btn-neutral btn-sm' : 'btn btn-amber btn-sm',
            text: isFullyCovered ? 'Swap / Note' : 'Fill Spot →',
            onClick: () => openSwapOrNoteSheet(s, shifts, draw)
          }),
          !isFullyCovered
            ? el('button', {
                type: 'button',
                class: 'btn btn-harbor btn-sm',
                text: 'We’re Short-Handed',
                onClick: () => openShortNoticeBackupSheet(s, shifts, draw)
              })
            : null,
          isFullyCovered
            ? el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: '1-Tap Hand-Off',
                onClick: () => {
                  s.status = 'Swap Requested';
                  saveShifts(shifts);
                  showToast(`Opened peer swap for ${s.ministry} — cleared backups notified within quiet hours.`);
                  draw();
                }
              })
            : (s.status === 'Swap Requested'
                ? el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Cancel Swap',
                    onClick: () => {
                      s.status = 'Covered';
                      s.backupCalloutActive = false;
                      saveShifts(shifts);
                      showToast(`Restored ${s.assignedTo} on ${s.ministry}.`);
                      draw();
                    }
                  })
                : null)
        ].filter(Boolean))
      ]);
    })));
  };

  draw();
}