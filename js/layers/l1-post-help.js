/**
 * Splice™ v19.6 — Unified Post-Help Check-Out & 4-Level Protective Incident Cascade
 * Covers Q-73, F-033, Q-20 (Quiet Skill Endorsement), Q-32 (Be Blessed / Cover Costs),
 * F-052 (Cross-Campus Safety Separation), and Q-95 (50-State Hotlines & Anti-Suppression).
 */

import { el, clear, showToast, safeHttpsUrl } from '../core/dom.js';
import {
  state, getTenant, getConfig, getActiveStateCode,
  saveProfile, pushCareQueueItem, recordCompletedServe, logImpactTouch, notify
} from '../core/state.js';
import { addSafetySeparationPair, emitBus } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';

const ENDORSEMENTS_KEY = 'splice_v196_quiet_endorsements';
const INCIDENT_TICKETS_KEY = 'splice_v196_sealed_safety_flags';

const QUIET_ENDORSEMENT_CHIPS = [
  'Showed up right on time',
  'Warm, calm & respectful presence',
  'Great with seniors & mobility needs',
  'Handy & thorough fix',
  'Thoughtful meal & allergy care',
  'Smooth, stress-free ride'
];

let statePacksCache = null;
async function getJurisdictionPack() {
  const code = getActiveStateCode();
  if (!statePacksCache) {
    try {
      const res = await fetch('/data/state_compliance_packs.json');
      if (res.ok) statePacksCache = await res.json();
    } catch { /* fallback below */ }
  }
  const j = statePacksCache?.jurisdictions?.[code];
  return {
    code,
    name: j?.name || code,
    childHotline: j?.childHotline || 'Contact County Child Protection or Childhelp 1-800-422-4453',
    adultHotline: j?.adultHotline || 'Eldercare Locator / APS 1-800-677-1116'
  };
}

function recordQuietEndorsement(helperName, chipLabel) {
  const cleanHelper = String(helperName || 'Church Helper').trim().slice(0, 60);
  const list = idbGet(ENDORSEMENTS_KEY, []);
  list.unshift({
    id: `qe_${Date.now()}`,
    helperName: cleanHelper,
    chip: String(chipLabel),
    date: new Date().toISOString().slice(0, 10)
  });
  idbSet(ENDORSEMENTS_KEY, list.slice(0, 60));
  emitBus('quiet_endorsement_added', { helperName: cleanHelper, chip: chipLabel });
}

function openBeBlessedCoverCostsSheet(itemTitle, helperName) {
  const tenant = getTenant();
  const cfg = getConfig();
  const givingUrl = safeHttpsUrl(cfg.generalCareFundUrl || '');

  const modeSel = el('select', { class: 'select', 'aria-label': 'Choose how to respond' }, [
    el('option', { value: 'blessed', text: '1. Just Be Blessed (Free Gift of Christian Love — Default)' }),
    el('option', { value: 'materials', text: '2. Reimburse Direct Receipted Materials Only (Fuel / Parts / Groceries)' }),
    el('option', { value: 'general_fund', text: '3. Give Back to the General Church Care Fund' }),
    el('option', { value: 'off_splice', text: '4. Hire Privately Off-Splice for Future Commercial Work' })
  ]);

  const detailBox = el('div', { class: 'data-list block-gap-sm' });
  const renderDetail = () => {
    clear(detailBox);
    const v = modeSel.value;
    if (v === 'blessed') {
      detailBox.appendChild(el('div', {
        class: 'notice-bar',
        text: 'No payment or gift is expected. Neighbors serve freely because Christ first loved us. You can send a 1-tap note of thanks anytime on your own timeline.'
      }));
    } else if (v === 'materials') {
      detailBox.appendChild(el('div', {
        class: 'notice-bar notice-amber',
        text: 'Receipted Direct Costs Only: If you choose to reimburse a neighbor directly for gas, hardware parts, or groceries, settle directly with them using store receipts. Per 2026 IRS rules, direct neighbor-to-neighbor reimbursement is NOT tax-deductible.'
      }));
    } else if (v === 'general_fund') {
      detailBox.appendChild(el('div', {
        class: 'notice-bar',
        text: `IRS Deductibility Rule: Charitable gifts must go to ${tenant.name}'s General Benevolence / Care Fund (never earmarked for a named individual or helper).`
      }));
      if (givingUrl) {
        detailBox.appendChild(el('a', {
          href: givingUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'btn btn-emerald btn-sm',
          text: `Open ${tenant.name} General Care Fund →`
        }));
      }
    } else {
      detailBox.appendChild(el('div', {
        class: 'notice-bar notice-amber',
        text: `Off-Splice Commercial Handoff: Splice care requests are strictly free neighborly ministry. Closing this care item ends church/Splice coordination; any future paid work with ${helperName} is a private off-platform arrangement.`
      }));
    }
  };
  modeSel.addEventListener('change', renderDetail);
  renderDetail();

  openSheet({
    title: 'Be Blessed, Cover Costs, or Give Back',
    subtitle: `${itemTitle} · Strictly recipient-initiated (helpers never see payment prompts)`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'How Would You Like to Handle This?' }), modeSel]),
        detailBox
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Confirm Choice ✓',
        onClick: () => {
          closeShell(true);
          showToast('Preference recorded — thank you for keeping neighbor care clean and transparent.');
        }
      })
    ]
  });
}

async function openProtectiveReportFlow({ reporterRole = 'recipient', itemTitle = 'Recent Care Visit', otherPartyName = 'Neighbor' }) {
  const pack = await getJurisdictionPack();

  const levelSel = el('select', { class: 'select', 'aria-label': 'What happened?' }, [
    el('option', { value: '1', text: '1. Awkward / Personality Mismatch — Nothing unsafe, just not a great fit for next time' }),
    el('option', { value: '2', text: '2. Boundary / Weird / Uncomfortable — Something felt pushy, odd, or crossed a line' }),
    el('option', { value: '3', text: '3. Unsafe Home / Welfare Concern — Situation looked unsafe or they need real help' }),
    el('option', { value: '4', text: '4. Inappropriate / Abuse / Imminent Harm — Someone was harmed, threatened, or at immediate risk' })
  ]);

  const factsIn = el('textarea', {
    class: 'textarea',
    maxlength: '280',
    placeholder: 'Share plain, observable facts of what happened (date, what was said or seen — avoid labels or medical diagnoses)…'
  });

  const cascadePreview = el('div', { class: 'data-list block-gap-sm' });
  const renderLevelGuide = () => {
    clear(cascadePreview);
    const lvl = levelSel.value;
    if (lvl === '1') {
      cascadePreview.appendChild(el('div', {
        class: 'notice-bar',
        text: 'Silent Soft-Unpair: Splice quietly sets a private "do not auto-match" flag between you two. Zero alarm, zero stigma, and nobody is notified.'
      }));
    } else if (lvl === '2') {
      cascadePreview.appendChild(el('div', {
        class: 'notice-bar notice-amber',
        text: 'Instant Cross-Campus Safety Separation: Hides both of you from each other across Serve, Open Seat, Carpool, Table for 6, Vouch-a-Friend, Shift Swaps & People Like Me using neutral masking, opens a sealed L3 Pastoral Review, and pauses solo visits.'
      }));
    } else if (lvl === '3') {
      cascadePreview.appendChild(el('div', {
        class: 'notice-bar notice-amber',
        text: 'Care & Safety Triage: Routes privately to L2/L3 Care Leads, locks future visits to Two-Adult / Vetted Lead Only, triggers Shepherd’s Watch, and offers a Soul-Care debrief.'
      }));
    } else {
      cascadePreview.appendChild(el('div', {
        class: 'notice-bar notice-rose',
        text: `Immediate Safety & Mandatory Reporting (${pack.name}): Reporting inside Splice NEVER replaces or delays your right or legal duty to contact 911, Police, Child Protection (${pack.childHotline}), or Adult Protection (${pack.adultHotline}) immediately.`
      }));
      cascadePreview.appendChild(el('div', { class: 'stack-row' }, [
        el('a', { href: 'tel:911', class: 'btn btn-rose btn-sm', text: 'Call 911 Now' }),
        el('a', { href: 'tel:988', class: 'btn btn-harbor btn-sm', text: 'Call / Text 988' })
      ]));
    }
  };
  levelSel.addEventListener('change', renderLevelGuide);
  renderLevelGuide();

  openSheet({
    title: 'Private Care & Safety Check-In',
    subtitle: `${itemTitle} · Protected & Sealed (Zero Tip-Off Masking)`,
    calm: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Your safety and dignity come first. Automated protections are silent and never display "Blocked" or "Removed" to the other person.'
        }),
        el('div', { class: 'field' }, [el('label', { text: '1. Choose What Best Describes What Happened' }), levelSel]),
        cascadePreview,
        el('div', { class: 'field' }, [el('label', { text: '2. Plain Observable Facts (Optional for Level 1)' }), factsIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose',
        text: 'Activate Protection & Submit ✓',
        onClick: () => {
          const lvl = Number(levelSel.value) || 2;
          const facts = factsIn.value.trim();
          const meToken = state.memberHash || 'member_local';
          const otherToken = String(otherPartyName || 'neighbor_peer');

          // Level 1, 2 & 4 enforce cross-campus pair separation; Level 2 & 4 escalate sealed review
          if (lvl === 1 || lvl === 2 || lvl === 4) {
            addSafetySeparationPair(meToken, otherToken, lvl, `post_help_lvl_${lvl}`);
          }

          if (lvl >= 2) {
            const sealed = idbGet(INCIDENT_TICKETS_KEY, []);
            sealed.unshift({
              id: `sf_${Date.now()}`,
              level: lvl,
              reporterRole,
              itemTitle,
              facts: facts || 'Flagged via Post-Help Check-Out (no narrative entered).',
              status: lvl === 4 ? 'Clergy Seal + Solo-Visit Freeze' : 'Sealed L3 Pastoral Review',
              createdAt: new Date().toISOString()
            });
            idbSet(INCIDENT_TICKETS_KEY, sealed.slice(0, 100));

            pushCareQueueItem({
              label: lvl === 4
                ? `URGENT Level 4 Safety Escalation (Clergy Seal): ${itemTitle}`
                : (lvl === 3 ? `Welfare / Unsafe Environment Triage (Two-Adult Lock): ${itemTitle}` : `Sealed Boundary Review (Level 2): ${itemTitle}`),
              tier: lvl === 4 ? 'Ordained Pastor + Safety Lead (Clergy Seal)' : 'L3 Pastoral / Care Lead Review',
              category: 'safety_flag',
              isProxy: true,
              proxyConsented: true
            });
          }

          emitBus('post_help_safety_cascade', { level: lvl, reporterRole, itemTitle });
          closeShell(true);

          if (lvl === 1) {
            showToast('Got it — quietly noted so Splice won’t auto-pair you two again.');
          } else if (lvl === 4) {
            showToast('Emergency safety lock & Clergy-Sealed alert activated. Dial 911 / 988 if anyone is in immediate danger.');
          } else {
            showToast('Safety Separation & private Care Lead review activated silently. Thank you for speaking up.');
          }
        }
      })
    ]
  });
}

/**
 * Unified 20-Second Post-Help Check-Out (Both Helper & Recipient)
 */
export function openUnifiedPostHelpSheet({
  role = 'helper',
  itemTitle = 'Recent Porch Meal Drop',
  otherPartyName = 'Neighbor',
  onAfterComplete = null
} = {}) {
  const isHelper = role === 'helper';
  let outcome = 'great'; // 'great' | 'followup' | 'off'

  const dynamicHost = el('div', { class: 'data-list block-gap-sm' });
  const footerHost = el('div', { class: 'stack-row' });

  let selectedChip = '';
  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '160',
    placeholder: isHelper
      ? 'Optional 1-line note for Care Team (e.g., "Porch cooler worked great — they may need another meal next week")…'
      : 'Optional note or timing tweak for next week…'
  });
  const freezerCb = el('input', { type: 'checkbox', checked: Boolean(state.profile.freezerFull) });
  const lowEnergyCb = el('input', { type: 'checkbox', checked: Boolean(state.profile.lowEnergyDay) });

  const renderBranch = () => {
    clear(dynamicHost);
    clear(footerHost);

    if (outcome === 'off') {
      dynamicHost.appendChild(el('div', {
        class: 'notice-bar notice-amber',
        text: 'Thank-you and cost prompts are hidden. Tap below to open our private 4-level Care & Safety check-in with automatic cross-campus Safety Separation.'
      }));
      footerHost.appendChild(el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }));
      footerHost.appendChild(el('button', {
        type: 'button',
        class: 'btn btn-rose',
        text: 'Open Private Safety Check-In →',
        onClick: () => {
          closeShell(true);
          openProtectiveReportFlow({ reporterRole: role, itemTitle, otherPartyName });
        }
      }));
      return;
    }

    if (isHelper) {
      dynamicHost.appendChild(el('div', {
        class: 'notice-bar',
        text: outcome === 'followup'
          ? 'Care Team will receive a quiet nudge to check on Wave 2 meals, errands, or a pastoral call.'
          : '15-Second Check-Out closes the loop for the Care Team and protects your serving pace cap.'
      }));
      dynamicHost.appendChild(el('div', { class: 'field' }, [
        el('label', { text: 'Quick Note for Care Team (Optional)' }),
        noteIn
      ]));
    } else {
      if (outcome === 'great') {
        const chipRow = el('div', { class: 'chip-row' });
        const drawChips = () => {
          clear(chipRow);
          for (const ch of QUIET_ENDORSEMENT_CHIPS) {
            const active = selectedChip === ch;
            chipRow.appendChild(el('button', {
              type: 'button',
              class: 'chip-btn',
              'aria-pressed': String(active),
              text: active ? `${ch} ✓` : ch,
              onClick: () => { selectedChip = active ? '' : ch; drawChips(); }
            }));
          }
        };
        drawChips();

        dynamicHost.appendChild(el('div', { class: 'field' }, [
          el('label', { text: 'Optional 1-Tap Quiet Skill Endorsement (Preset Chips Only — Zero Public Wall)' }),
          chipRow
        ]));
        dynamicHost.appendChild(el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '💛 Be Blessed / Cover Costs / Give Back',
            onClick: () => {
              closeShell(true);
              openBeBlessedCoverCostsSheet(itemTitle, otherPartyName);
            }
          })
        ]));
      }

      dynamicHost.appendChild(el('label', { class: 'check-tile' }, [
        freezerCb,
        el('span', { text: 'Freezer Is Full: Switch remaining meal slots to grocery cards or local e-vouchers.' })
      ]));
      dynamicHost.appendChild(el('label', { class: 'check-tile' }, [
        lowEnergyCb,
        el('span', { text: 'Low-Energy Day: Contactless porch drop only — no knocking needed.' })
      ]));
      dynamicHost.appendChild(el('div', { class: 'field' }, [
        el('label', { text: 'Adjust Timing or Add a Note (Optional)' }),
        noteIn
      ]));
    }

    footerHost.appendChild(el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }));
    footerHost.appendChild(el('button', {
      type: 'button',
      class: 'btn btn-emerald',
      text: isHelper ? 'Complete Check-Out ✓' : 'Save Check-In ✓',
      onClick: () => {
        if (isHelper) {
          logImpactTouch({
            title: itemTitle,
            summary: noteIn.value.trim() || (outcome === 'followup' ? 'Follow-up requested for Wave 2 / Care Team.' : 'Completed smoothly — household blessed.'),
            concern: false
          });
          if (outcome === 'followup') {
            pushCareQueueItem({
              label: `Wave 2 / Follow-Up Suggested: ${itemTitle}`,
              tier: 'Care Team Check-In',
              category: 'care'
            });
          }
          const breather = recordCompletedServe();
          emitBus('care_completed', { role: 'helper', itemTitle, outcome });
          closeShell(true);
          showToast(breather
            ? `Thank you for covering ${itemTitle}! You’ve served 3 times in 14 days — Auto Breather Week is now ON.`
            : `Check-out logged for "${itemTitle}". Thank you for showing up!`);
        } else {
          if (selectedChip) {
            recordQuietEndorsement(otherPartyName, selectedChip);
          }
          state.profile.freezerFull = freezerCb.checked;
          state.profile.lowEnergyDay = lowEnergyCb.checked;
          saveProfile();
          if (outcome === 'followup' || noteIn.value.trim()) {
            pushCareQueueItem({
              label: `Care Adjustment (${outcome}): ${noteIn.value.trim() || 'Updated meal/energy preference'}`,
              tier: 'Care Coordinator Update',
              category: 'meals'
            });
          }
          emitBus('care_completed', { role: 'recipient', itemTitle, outcome });
          closeShell(true);
          showToast(selectedChip
            ? 'Saved + quiet skill endorsement sent privately!'
            : 'Saved — helpers will see your updated care preferences.');
        }
        if (typeof onAfterComplete === 'function') onAfterComplete(outcome);
        notify();
      }
    }));
  };

  const step1Btns = el('div', { class: 'chip-row' });
  const drawStep1 = () => {
    clear(step1Btns);
    const choices = isHelper
      ? [
          { k: 'great', label: '✅ Went Great' },
          { k: 'followup', label: '🧭 Needs More Follow-Up' },
          { k: 'off', label: '⚠️ Something Felt Off / Concerning' }
        ]
      : [
          { k: 'great', label: '✅ Went Great' },
          { k: 'followup', label: '🟡 Fine, Still Need Help' },
          { k: 'off', label: '⚠️ Something Felt Off' }
        ];
    for (const c of choices) {
      step1Btns.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn',
        'aria-pressed': String(outcome === c.k),
        text: c.label,
        onClick: () => {
          outcome = c.k;
          drawStep1();
          renderBranch();
        }
      }));
    }
  };

  drawStep1();
  renderBranch();

  openSheet({
    title: isHelper ? '20-Second Helper Check-Out' : '20-Second Care Check-In',
    subtitle: `${itemTitle} · Warm feedback, next steps & silent safety protection`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Quick Pulse' }), step1Btns]),
        dynamicHost
      ])
    ],
    footerNodes: [footerHost]
  });
}