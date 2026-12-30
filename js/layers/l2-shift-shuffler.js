import { renderHomeboundAndEncouragementCard } from '../core/frontier-care-kits-v3062.js';
import { isHouseholdShieldedFromShifts } from '../core/clean-fit-wave-a-v305.js';
import { renderLiveSquadBalancerStrip } from './w5-desk-safeguards.js';
/**
 * Splice™ v20.2 — 12-Household Neighborhood Care Teams + Weekend & Team Coverage (Step 2C-4)
 * Preserves exported renderShiftShuffler and #l2-shuffler anchor losslessly.
 * Enforces:
 *  - 12-Household Neighborhood Care Team balancing (Two-Deep Captain + Co-Captain, helper pace health)
 *  - Active, unexpired Church-Verified clearances on sensitive roles (Kids/Nursery/Youth/Driving/Safety)
 *  - Centralized Safety Separation via filterSafePairs() & isSafetySeparated()
 *  - Two-Adult staffing floors & 1 callout per ministry team per service window cooldown
 *  - Overshare protection on handoff notes & 409 offline conflict safety
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getTerm, pushCareQueueItem, addAuditEntry, notify
} from '../core/state.js';
import { isSafetySeparated, emitBus } from '../core/bus.js';
import { evaluateNotificationGate } from '../core/notify-gate.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { enqueueOfflineAction } from '../core/offline-queue.js';
import {
  filterSafePairs, isVolunteerClearedForRole, formatChurchVerifiedBadge, detectPeerOvershare
} from '../services/safety.js';
import {
  canSendBackupCallout, recordBackupCallout, formatTcpaDisclosure
} from '../services/notify-governor.js';

const SHIFTS_KEY = 'splice_v196_shift_shuffler';
const SQUADS_KEY = 'splice_v202_neighborhood_care_squads';

const DEFAULT_SQUADS = [
  {
    id: 'sq_north',
    name: 'Northside Neighborhood Squad',
    captain: 'Sarah M.',
    coCaptain: 'David P.',
    householdCount: 11,
    targetCap: 12,
    readyHelpers: 6,
    restingHelpers: 1,
    focusNote: '2 post-surgery meal drops active · 2 standby storm/utility kits in area'
  },
  {
    id: 'sq_west',
    name: 'West Corridor & Riverview Squad',
    captain: 'Mark D.',
    coCaptain: 'Claire P.',
    householdCount: 12,
    targetCap: 12,
    readyHelpers: 5,
    restingHelpers: 2,
    focusNote: 'Full 12-home circle · Newborn Care Page covered through Sunday'
  },
  {
    id: 'sq_nw',
    name: 'Northwest Area Squad',
    captain: 'Thomas W.',
    coCaptain: 'Open (Co-Captain Needed)',
    householdCount: 8,
    targetCap: 12,
    readyHelpers: 3,
    restingHelpers: 1,
    focusNote: 'Room for 4 newcomer households · Needs +1 Co-Captain & 1 standby gear helper'
  },
  {
    id: 'sq_east',
    name: 'Eastside Area Squad',
    captain: 'Hannah K.',
    coCaptain: 'Grace T.',
    householdCount: 10,
    targetCap: 12,
    readyHelpers: 5,
    restingHelpers: 0,
    focusNote: 'Hosting Friday Shared Table · Steady helper margin'
  }
];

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
    handoffNote: 'Extra allergy tags in top cabinet; check-in tablet #2 charged.',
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
    handoffNote: '2 visiting families saved chairs via Open Seat Next to Me.',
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
    handoffNote: 'Channel 2 radio; AED green indicator verified Saturday.',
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
    handoffNote: 'Kiosk auto-clears at 60s; printed Fridge Sheets stocked in lower tray.',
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

function getSquads() {
  return idbGet(SQUADS_KEY, DEFAULT_SQUADS.map(sq => ({ ...sq })));
}

function saveSquads(list) {
  idbSet(SQUADS_KEY, list);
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

// ===== 1. 12-HOUSEHOLD NEIGHBORHOOD CARE SQUAD BALANCING SHEET =====
function openSquadBalanceSheet(squad, allSquads, onUpdated) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const coCapIn = el('input', {
    class: 'input',
    maxlength: '48',
    value: squad.coCaptain.startsWith('Open') ? '' : squad.coCaptain,
    placeholder: 'Co-Captain first name & last initial (Two-Deep leadership)'
  });
  const countSel = el('select', { class: 'select', 'aria-label': 'Active households in squad' },
    [6, 7, 8, 9, 10, 11, 12, 13, 14].map(n =>
      el('option', {
        value: String(n),
        text: n > 12 ? `${n} Households (Ready to Multiply Into 2 Teams)` : `${n} of 12 Households`,
        selected: Number(squad.householdCount) === n
      })
    )
  );
  const noteIn = el('input', {
    class: 'input',
    maxlength: '120',
    value: squad.focusNote || '',
    placeholder: 'Logistical squad note (e.g., "Room for 2 newcomer families · 1 standby storm kit")'
  });

  openSheet({
    title: `Balance 12-Home Care Squad — ${squad.name}`,
    subtitle: `Captain: ${squad.captain} · Optimal circle size is 8–12 nearby households`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Why 12-Home Care Teams Prevent Burnout: Routing everyday meals and favors to 8–12 nearby households first builds real street friendships and stops church-wide blast fatigue. When a squad passes 12 homes, multiply cleanly with your Co-Captain.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Co-Captain (Two-Deep Backup)' }), coCapIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Current Household Count' }), countSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Logistical Focus Note (Zero Private Addresses)' }), noteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Squad Balance ✓',
        onClick: () => {
          const candidateCo = coCapIn.value.trim();
          if (candidateCo && isSafetySeparated(squad.captain, candidateCo)) {
            showToast('Unable to pair that Co-Captain due to active Safety Separation boundaries.');
            return;
          }
          const over = detectPeerOvershare(noteIn.value, { maxChars: 120 });
          if (over.flagged) {
            showToast('Keep squad notes logistical only — omit street addresses, phone numbers, or diagnoses.');
            return;
          }
          squad.coCaptain = candidateCo || 'Open (Co-Captain Needed)';
          squad.householdCount = Number(countSel.value) || 10;
          squad.focusNote = over.cleanText || squad.focusNote;
          saveSquads(allSquads);
          addAuditEntry(careTeamTerm, `Updated 12-Home Care Squad balance for ${squad.name} (${squad.householdCount} homes)`);
          closeShell(true);
          showToast(`Saved ${squad.name} (${squad.householdCount} households).`);
          if (onUpdated) onUpdated();
          notify();
        }
      })
    ]
  });
}

function renderNeighborhoodSquadsSection(container) {
  const card = el('div', { id: 'l2-squads', class: 'card card-emerald card-spaced' });
  container.appendChild(card);

  const drawSquads = () => {
    clear(card);
    const squads = getSquads();
    const needsCoCap = squads.filter(sq => sq.coCaptain.startsWith('Open') || sq.readyHelpers < 4).length;

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '12-Household Neighborhood Care Teams' }),
        el('p', {
          class: 'muted',
          text: 'First-ring care circles (8–12 nearby homes each) with Captain + Co-Captain coverage so practical favors get met locally within 4 hours.'
        })
      ]),
      el('span', {
        class: needsCoCap ? 'badge badge-amber' : 'badge badge-emerald',
        text: needsCoCap ? `${needsCoCap} Squad Needs Bench Support` : `${squads.length} Squads Balanced ✓`
      })
    ]));

    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, squads.map(sq => {
      const openCo = sq.coCaptain.startsWith('Open');
      const overCap = sq.householdCount > sq.targetCap;
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: sq.name }),
            el('span', {
              class: overCap ? 'badge badge-amber' : 'badge badge-emerald',
              text: `${sq.householdCount}/${sq.targetCap} Homes`
            }),
            el('span', {
              class: sq.readyHelpers >= 4 ? 'badge badge-harbor' : 'badge badge-rose',
              text: `${sq.readyHelpers} Ready · ${sq.restingHelpers} Resting`
            }),
            openCo ? el('span', { class: 'badge badge-amber', text: 'Needs Co-Captain' }) : null
          ].filter(Boolean)),
          el('p', {
            class: 'muted block-gap-sm',
            text: `Captain: ${sq.captain} · Co-Captain: ${sq.coCaptain} · ${sq.focusNote}`
          })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: openCo ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
            text: openCo ? '+ Pair Co-Captain' : 'Balance Squad',
            onClick: () => openSquadBalanceSheet(sq, squads, drawSquads)
          })
        ])
      ]);
    })));
  };

  drawSquads();
}

// ===== 2. SHORT-NOTICE BACKUP CALLOUT & POLICY-CLEARED SWAP SHEETS =====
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
              text: `Team Cooldown Active: Limited to 1 short-notice callout per ministry team per service window to prevent notification fatigue (next window opens in ~${cooldown.retryInMins} min).`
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
          showToast(`Short-notice callout sent to ${eligible.length} eligible helper(s). First tap covers the spot and sends a warm "Already covered — thank you!" to everyone else.`);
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
      : [el('option', { value: '', text: 'No eligible local substitute — hand off to the Team Lead' })]
  );

  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '180',
    placeholder: 'Logistical handoff note for the incoming volunteer (keys, allergy tags, supplies — omit private member details)…'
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
            ? 'Policy Guard Active: Kids, Nursery & Safety teams only list volunteers with active, unexpired Church-Verified screenings and enforce Two-Adult floors & Safety Separation.'
            : 'Policy Guard Active: Safety Separation, weekly rest days, and monthly pace caps are checked before sending any swap invite.'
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
          const over = detectPeerOvershare(noteIn.value, { maxChars: 180 });
          if (over.flagged) {
            showToast('Keep team handoff notes logistical — omit private member addresses, phone numbers, or diagnoses.');
            return;
          }
          shift.handoffNote = over.cleanText;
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
          const over = detectPeerOvershare(noteIn.value, { maxChars: 180 });
          if (over.flagged) {
            showToast('Keep team handoff notes logistical — omit private member addresses, phone numbers, or diagnoses.');
            return;
          }
          const picked = subSel.value;
          shift.handoffNote = over.cleanText;
          if (!picked) {
            shift.status = 'Needs Backup';
            pushCareQueueItem({
              label: `Team Coverage Needed (${shift.slot}): ${shift.ministry}`,
              tier: 'Ministry / Care Lead Cascade',
              category: 'care'
            });
            saveShifts(allShifts);
            closeShell(true);
            showToast('No cleared sub open — handed off cleanly to the Team Lead.');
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
                : `Swap saved with ${picked} ✓ (notification held cleanly for quiet hours).`));
          if (onUpdated) onUpdated();
          notify();
        }
      })
    ]
  });
}

// ===== 3. MAIN EXPORT: 12-HOME CARE SQUADS + WEEKEND & TEAM COVERAGE =====
export function renderShiftShuffler(container) {
  /* R5-W3B-COVERAGE */
  if (isHouseholdShieldedFromShifts()) {
    container.appendChild(el('div', { class: 'notice-bar notice-amber block-gap-sm', id: 'v3061-shift-shield-banner', text: 'Rest Shield Active: Households currently in Shelter Mode, Quiet Week, or an active Meal & Care Train are automatically protected from new coverage requests.' }));
  }

  const card = el('div', { id: 'l2-shuffler', class: 'card card-harbor card-spaced' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const shifts = getShifts();
    const isCovered = s => s.status === 'Covered' && s.currentAdults >= s.minAdults;
    const openShifts = shifts.filter(s => !isCovered(s));
    const coveredShifts = shifts.filter(s => isCovered(s));
    const openCount = openShifts.length;

    const renderRow = s => {
      const floorMet = s.currentAdults >= s.minAdults;
      const isFullyCovered = isCovered(s);
      const needed = Math.max(1, (s.minAdults || 2) - (s.currentAdults || 0));
      const statusCls = isFullyCovered
        ? 'badge badge-emerald'
        : (s.status === 'Swap Requested' ? 'badge badge-amber' : 'badge badge-rose');
      const statusText = floorMet ? s.status : `Needs ${needed} More (${s.currentAdults}/${s.minAdults})`;

      const primaryBtn = el('button', {
        type: 'button',
        class: isFullyCovered ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm r5-action-primary r5-btn-full',
        text: isFullyCovered ? 'Swap / Note' : 'Fill Spot \u2192',
        onClick: () => openSwapOrNoteSheet(s, shifts, draw)
      });

      const secondaryBtns = [];
      if (!isFullyCovered) {
        secondaryBtns.push(el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Short-Notice Backup',
          onClick: () => openShortNoticeBackupSheet(s, shifts, draw)
        }));
      }
      if (isFullyCovered) {
        secondaryBtns.push(el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Need a Sub',
          onClick: () => {
            s.status = 'Swap Requested';
            saveShifts(shifts);
            showToast(`Opened peer swap for ${s.ministry} \u2014 verified backups notified within quiet hours.`);
            draw();
          }
        }));
      } else if (s.status === 'Swap Requested') {
        secondaryBtns.push(el('button', {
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
        }));
      }

      const actionsWrap = isFullyCovered
        ? el('div', { class: 'r5-btn-pair block-gap-xs' }, [primaryBtn, ...secondaryBtns])
        : el('div', { class: 'data-list block-gap-xs' }, [
            primaryBtn,
            secondaryBtns.length ? el('div', { class: secondaryBtns.length > 1 ? 'r5-btn-pair' : 'stack-row' }, secondaryBtns) : null
          ].filter(Boolean));

      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: `${s.ministry.replace(/Two-Adult Floor/gi, '2-Adult Rule')} \u2014 ${s.slot}` }),
            el('span', { class: statusCls, text: statusText }),
            s.requiresClearance ? el('span', { class: 'badge badge-harbor', text: 'Church-Verified Only' }) : null,
            s.backupCalloutActive ? el('span', { class: 'badge badge-amber', text: 'Backup Callout Live' }) : null
          ].filter(Boolean)),
          el('p', { class: 'muted', text: `Assigned: ${s.assignedTo} \u00b7 Note: ${s.handoffNote || 'None'}` })
        ]),
        actionsWrap
      ]);
    };

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Sunday & Team Coverage' }),
        el('p', {
          class: 'muted',
          text: 'Quick swaps, verified backups, and handoff notes \u2014 background checks and 2-adult rules stay enforced automatically.'
        })
      ]),
      el('span', {
        class: openCount ? 'badge badge-amber' : 'badge badge-emerald',
        text: openCount ? `${openCount} Need Coverage` : 'All Teams Covered \u2713'
      })
    ]));

    if (openShifts.length) {
      card.appendChild(el('div', { class: 'data-list block-gap-sm' }, openShifts.map(renderRow)));
    } else {
      card.appendChild(el('div', { class: 'notice-bar notice-emerald block-gap-sm', text: 'All Sunday and weekly team spots are covered right now.' }));
    }

    if (coveredShifts.length) {
      card.appendChild(el('details', { class: 'v285-drawer block-gap-sm', open: openShifts.length === 0 ? '' : undefined }, [
        el('summary', { class: 'v285-drawer-summary', text: `Covered Spots (${coveredShifts.length})` }),
        el('div', { class: 'data-list block-gap-xs' }, coveredShifts.map(renderRow))
      ]));
    }
  };

  draw();
}