import { resolveRegionalSeedPack, POLITY_PROFILES } from '../core/church-dna.js';
import { addCustomAidPartner } from '../core/bus.js';
import { openChurchSafetyCompanionCard } from './l2-benevolence-ops.js';
import { renderCarePulseAndStressTestSheet, renderTrustAndSisterChurchSheet } from '../core/intelligence-trust-wave-d-v306.js';
import { renderVisitThresholdAndNfcSheet } from '../core/outreach-physics-wave-c-v3052.js';
import { renderPolityAndPlaybookStudioSheet, renderMacroResilienceAndWarmSlipSheet } from '../core/playbooks-resilience-wave-b-v3051.js';
import { renderYourCurrentToolsSheet, renderQuickUnpackAndIgnitionSheet, getPastorVerificationSeal } from '../core/clean-fit-wave-a-v305.js';
import { CRISIS_PLAYBOOKS_32, renderCareDeskShepherdsShelfSheet, renderCareDeskHonestQuestionsSheet, renderShepherdsShieldSheet } from '../core/next-steps-growth-v304.js';
import { openFrontierPresenceHubSheet } from '../core/frontier-presence-v303.js';
import { openConcentricRingsSheet } from '../core/concentric-rings-v302.js';
import { openPaperAndLandlineKitSheet } from '../core/paper-landline-v302.js';
import { openCareTransitionsHubSheet } from '../core/care-transitions-v302.js';
import { readV29Json, writeV29Json } from '../core/v29-storage.js';
import { openStandaloneCareOsSheet } from '../core/force-multipliers-v294.js';
function openStagedDraftReviewSheet({ storageKey, idx, sourceLabel, item, isCoveredClaim = false }) {
  const title = String(item?.title || (isCoveredClaim ? '2-Tap Claim Covered' : 'Staged Care Draft'));
  const summary = String(item?.publicSummary || item?.scrubbed || item?.title || 'Practical neighbor support request');
  const when = String(item?.when || 'This Week');

  const removeFromStorage = () => {
    const arr = readV29Json(storageKey, []);
    if (Array.isArray(arr)) {
      const next = arr.filter((_, i) => i !== idx);
      writeV29Json(storageKey, next);
    }
  };

  const body = el('div', { class: 'data-list' }, [
    el('p', { class: 'muted', text: `Source: ${sourceLabel} · Scrubbed for household dignity before posting.` }),
    el('div', { class: 'v30-review-preview' }, [
      el('div', { class: 'pre-row-detail', text: isCoveredClaim ? 'CONFIRMED COVERED' : 'EXACT PUBLIC CARD PREVIEW' }),
      el('strong', { text: title }),
      el('p', { class: 'muted', text: `${when} · ${summary}` })
    ])
  ]);

  const dismissBtn = el('button', {
    type: 'button',
    class: 'btn btn-neutral',
    text: isCoveredClaim ? 'Acknowledge & Clear' : 'Dismiss Draft',
    onClick: () => {
      removeFromStorage();
      closeShell(true);
      notify();
      showToast(isCoveredClaim ? 'Claim acknowledged on Care Desk.' : 'Staged draft dismissed.');
    }
  });

  const footer = [dismissBtn];
  if (!isCoveredClaim) {
    footer.push(el('button', {
      type: 'button',
      class: 'btn btn-amber',
      text: 'Approve & Post to Care Queue',
      onClick: () => {
        if (Array.isArray(state.careQueue)) {
          state.careQueue.unshift({
            id: 'care_v30_' + Date.now(),
            title,
            category: String(item?.category || 'practical'),
            when,
            status: 'open',
            source: sourceLabel,
            summary,
            createdAt: new Date().toISOString()
          });
        }
        removeFromStorage();
        closeShell(true);
        notify();
        showToast('Draft approved and posted to Care Team Queue.');
      }
    }));
  }

  openSheet({
    title: isCoveredClaim ? 'Confirm 2-Tap Neighbor Claim' : 'Review Staged Care Draft',
    subtitle: 'Human Care Lead review before anything posts to the congregation.',
    bodyNodes: [body],
    footerNodes: footer
  });
}

function getStagedV29CareRows() {
  const rows = [];
  const unfolded = readV29Json('splice_v292_unfolded_drafts', []);
  if (Array.isArray(unfolded)) {
    unfolded.slice(0, 2).forEach((d, idx) => rows.push({
      icon: '🌿',
      title: String(d.title || 'Unfolded Care Draft'),
      meta: `${d.when || 'This Week'} · Staged from One-Sentence Care`,
      pill: 'Review',
      pillClass: 'badge-amber',
      onClick: () => openStagedDraftReviewSheet({ storageKey: 'splice_v292_unfolded_drafts', idx, sourceLabel: 'One-Sentence Care', item: d })
    }));
  }
  const shared = readV29Json('splice_v290_shared_drafts', []);
  if (Array.isArray(shared)) {
    shared.slice(0, 1).forEach((s, idx) => rows.push({
      icon: '📲',
      title: String(s.title || 'Shared Phone Note'),
      meta: 'Staged via Share-Sheet · Privacy scrubbed',
      pill: 'Draft',
      pillClass: 'badge-harbor',
      onClick: () => openStagedDraftReviewSheet({ storageKey: 'splice_v290_shared_drafts', idx, sourceLabel: 'Phone Share-Sheet', item: s })
    }));
  }
  const claims = readV29Json('splice_v290_quick_claims', []);
  if (Array.isArray(claims)) {
    claims.slice(0, 1).forEach((c, idx) => rows.push({
      icon: '🤝',
      title: String(c.title || '2-Tap Claim Covered'),
      meta: `Covered by ${c.helperName || 'Neighbor'} via group-chat link`,
      pill: 'Covered',
      pillClass: 'badge-emerald',
      onClick: () => openStagedDraftReviewSheet({ storageKey: 'splice_v290_quick_claims', idx, sourceLabel: '2-Tap Group-Chat Claim', item: c, isCoveredClaim: true })
    }));
  }
  const interop = readV29Json('splice_v293_interop_drafts', []);
  if (Array.isArray(interop)) {
    interop.slice(0, 2).forEach((d, idx) => rows.push({
      icon: '🔌',
      title: String(d.title || 'Connected App Draft'),
      meta: `${d.sourceLabel || 'App Connection'} · Review before posting`,
      pill: 'Intake',
      pillClass: 'badge-harbor',
      onClick: () => openStagedDraftReviewSheet({ storageKey: 'splice_v293_interop_drafts', idx, sourceLabel: String(d.sourceLabel || 'App Connection'), item: d })
    }));
  }
  return rows;
}

import { shareGroupChatClaimLink } from '../core/zero-wall-v290.js';
import { resolvePostalToRegionAndPlaybooks } from '../services/zip-climate-resolver.js';
import { renderFiduciaryQboAplosAndResourceMultiplierDrawer, renderPublicAidMultiplierChecklistCard } from './w16-build-d-enterprise-freeze.js';
import { renderStatusPulseStrip, renderTwoLinePriorityList, renderGuiTileShelf, openMountedComponentSheet } from './w17-gui-cockpit.js';
import { renderCareStoryTimelineBlindSpotsAndBeyondWallsDrawer, renderWalkInBriefsOnly, renderShutInFlockOnly, openSecretaryPhoneIntakeSheet } from './w15-build-c-connection-safeguarding.js';
import { renderAskCareDeskAndLobbyCatchBar } from './w14-build-b-ai-tempo-global.js';
import { renderSevenRolePastoralAnalyticsCard } from './w13-build-a-analytics-pantry.js';
import { renderHandsFreeAudioBriefAndHuddleBar, renderWave4CareFundStewardshipCard } from './w12-wave4-stewardship-os.js';
import { renderShepherdInvolvementDialCard } from './w10-wave2-caregiving.js';
import { renderCareDeskInboxZeroCard } from './w1-signature-cards.js';
/**
 * Splice™ v20.2 — Layer 2 Care Team Desk (Step 2C-2)
 * Delivers:
 *  - L2 Soft-Cooldown (>2 asks / 30d) & 8-Hour Unclaimed Safety-Net Triage Queue
 *  - 10-Second Crisis Asset Matcher (Storm Gear, Motel Partners, Warm Rooms, ASL/Medical Interpreters, 211)
 *  - 4-Stage Care-to-Strength Relational Arc (Stabilize -> Steady Circle -> Shared Table -> Equipped to Bless)
 *  - First 90 Days Newcomer Sponsors on the 3-Step Visitor Welcome Track
 *  - Good News & Answered Prayers Proxy-Safety Review Queue
 *  - Zero innerHTML, zero inline styles, zero internal jargon
 */

import { el, clear, showToast, scheduleUndoableSend, iconEl } from '../core/dom.js';
import { renderLeaderExceptionAndHorizonCard, renderVendorDirectBenevolenceCard } from './w28-v285-leader-pack.js';
import { renderPinnedSectionStrip, renderTodayPillIfNeeded } from '../core/phase0-chrome.js';
import { apiLogVerbalTcpaOptOut, apiFetchGoodNews, apiModerateGoodNews } from '../core/api.js';
import { setTab, state, getTenant, getConfig, getTerm, getActiveStateCode, getResponseWindow, isPlaceholderPhone, isDelegatedToCareTeam, getAuthorizedHats, updateCareQueueStatus, updateValleyBridgeStatus, pushCareQueueItem, addAuditEntry, notify, markMemberHomegoing, isLargeSimpleViewActive, toggleLargeSimpleView , getChurchDNA, updateTenantConfig, setLanguage  } from '../core/state.js';
import {
  getVouchers, issueBusinessVoucher, getAidPartners, recordAidOutcome,
  getMemberAssetsSummary, getWarmTouchCues
} from '../core/bus.js';
import { evaluateNotificationGate, applyImmediateRevocation } from '../core/notify-gate.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import {
  openSheet, buildArmConfirmButton, openQuickCard, openUrgentConfirmSheet, closeShell
} from '../core/shells.js';
import {
  openHuddlePackSheet, openZeroNameSchoolBridge,
  openFieldBoardsSheet, openRestorationRoadmapSheet
} from './l3-reach-engine.js';
import { renderShepherdsWatch } from './l3-shepherds-watch.js';
import { renderFieldManualSection, makeHowLinkBtn } from './l3-field-manual.js';
import {
  renderBenevolenceVault, renderScreeningExpiryRadar, renderSafetyAndContinuity, getSundayStaffingGapSummary } from './l2-benevolence-ops.js';
import { renderShiftShuffler } from './l2-shift-shuffler.js';
import { renderAcuityCapacityBalancerCard } from './l3-situation-room.js';
import {
  renderVisitLoopsCard, openHouseholdCareStorySheet, renderDailyPrayerPromptCard
} from './l2-visit-loops.js';

const GUEST_BRIDGE_KEY = 'splice_v196_guest_parking_lot_bridge';
const INCIDENT_TICKETS_KEY = 'splice_v196_sealed_safety_flags';
const VERBAL_OPTOUT_LOG_KEY = 'splice_v198_verbal_tcpa_optouts';
const CARE_ARC_MAP_KEY = 'splice_v202_care_strength_arc';
const SPONSOR_BENCH_KEY = 'splice_v202_newcomer_sponsors';

const US_STATE_CODES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
  'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
  'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'
];

export const CARE_ARC_STAGES = [
  {
    id: 'stabilize',
    shortLabel: '1. Stabilize',
    badgeCls: 'badge badge-rose',
    hint: 'Immediate meals, rides, crisis relief, or hospital support'
  },
  {
    id: 'steady_circle',
    shortLabel: '2. Steady Circle',
    badgeCls: 'badge badge-amber',
    hint: 'Paired with a Care Helper or 30/60/90-day check-in rhythm'
  },
  {
    id: 'shared_table',
    shortLabel: '3. Shared Table',
    badgeCls: 'badge badge-harbor',
    hint: 'Welcomed into an unhurried Shared Table or Small Group'
  },
  {
    id: 'equipped',
    shortLabel: '4. Equipped to Bless',
    badgeCls: 'badge badge-emerald',
    hint: 'Steady again — invited gently (never pressured) to share their own gifts'
  }
];

const DEFAULT_SPONSOR_HOUSEHOLDS = [
  'Marcus & Hannah T. (Sunday 9:30 · Elementary Kids)',
  'David & Claire P. (Sunday 9:30 · Northside Supper Host)',
  'Thomas & Ruth W. (Sunday 11:00 · Empty-Nesters & Coffee Hosts)',
  'Rachel M. (Sunday 11:00 · Young Adults & New-in-Town Bridge)'
];

let weatherPhoneMode = false;

function hasPastorAuthority() {
  return Boolean(state.opsEnabled || getAuthorizedHats().includes('l3'));
}

function renderDelegationGate(container, laneKey, laneLabel) {
  if (isDelegatedToCareTeam(laneKey)) return true;

  if (hasPastorAuthority()) {
    container.appendChild(el('div', { class: 'notice-bar card-spaced' }, [
      el('strong', { text: `Pastor-Direct Area (${laneLabel}): ` }),
      el('span', {
        text: 'Currently managed directly by Pastor so you can work here without switching roles. Share with lay Care Leads anytime in Church Setup → Pastor Delegation.'
      })
    ]));
    return true;
  }

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: `${laneLabel} — Managed Directly by Pastor` }),
      el('span', { class: 'badge badge-harbor', text: 'Pastor-Only Default' })
    ]),
    el('p', {
      class: 'muted',
      text: 'This workspace is currently handled directly by your Pastor and opens automatically whenever your Pastor delegates it in Church Setup.'
    })
  ]));
  return false;
}

// ===== 1. FCC NOV 25, 2026 RULE: 1-TAP VERBAL / EMAIL TEXT OPT-OUT LOGGER =====
function openVerbalTcpaOptOutSheet() {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const memberIn = el('input', {
    class: 'input',
    placeholder: 'Member first name or last 4 phone digits (never enter full raw phone)'
  });
  const channelSel = el('select', { class: 'select', 'aria-label': 'How opt-out was communicated' }, [
    el('option', { value: 'In-Person / Lobby Request', text: 'In-Person / Lobby Conversation' }),
    el('option', { value: 'Phone Call / Voicemail', text: 'Phone Call or Voicemail' }),
    el('option', { value: 'Email Reply', text: 'Email Reply' })
  ]);
  const scopeSel = el('select', { class: 'select', 'aria-label': 'Opt-out scope' }, [
    el('option', { value: 'all', text: 'Stop ALL Non-Emergency Church Texts (Global)' }),
    el('option', { value: 'events_tables', text: 'Events, Calendar & Shared Tables Only' }),
    el('option', { value: 'serving_shifts', text: 'Serving Needs & Short-Notice Backup Only' }),
    el('option', { value: 'weather_urgent', text: 'Weather & Urgent Care Texts Only' })
  ]);

  const existing = idbGet(VERBAL_OPTOUT_LOG_KEY, []);

  openSheet({
    title: 'Log Verbal or Email Text Opt-Out (Immediate)',
    subtitle: 'Honors federal text-messaging opt-out rules whenever someone asks to pause messages in person, by phone, or by email',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Immediate Suppression: Logging here mutes texts right away and records a 10-year anonymized suppression proof without storing raw phone numbers.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Member Reference (First Name or Last 4 Digits)' }), memberIn]),
        el('div', { class: 'field' }, [el('label', { text: 'How They Shared the Request' }), channelSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Category to Mute' }), scopeSel]),
        existing.length
          ? el('div', { class: 'brief-box' }, [
              el('strong', { text: `Recent Logged Opt-Outs (${existing.length})` }),
              el('div', { class: 'data-list block-gap-sm' }, existing.slice(0, 3).map(row =>
                el('div', { class: 'data-row' }, [
                  el('span', { text: `${row.ref} · ${row.scope} (${row.channel})` }),
                  el('span', { class: 'badge badge-emerald', text: row.loggedAt })
                ])
              ))
            ])
          : null
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Log Opt-Out Immediately ✓',
        onClick: () => {
          const ref = memberIn.value.trim();
          if (!ref) { showToast('Please enter a member first name or last 4 digits first.'); return; }
          const next = [
            {
              id: `tcpa_${Date.now()}`,
              ref: ref.slice(0, 48),
              channel: channelSel.value,
              scope: scopeSel.value,
              loggedAt: new Date().toISOString().slice(0, 10)
            },
            ...existing
          ].slice(0, 100);
          idbSet(VERBAL_OPTOUT_LOG_KEY, next);
          if (ref.toLowerCase().includes('me') || ref.toLowerCase().includes('local')) {
            applyImmediateRevocation(scopeSel.value);
          }
          addAuditEntry(careTeamTerm, `Logged ${channelSel.value} SMS opt-out (${scopeSel.value}) — 10-yr suppression active`);
          if (!getConfig().practiceMode) {
            apiLogVerbalTcpaOptOut({ tenantId: getTenant().id, contactOrRef: ref, channel: channelSel.value, scope: scopeSel.value }).catch(() => {});
          }
          closeShell(true);
          showToast(`Opt-out recorded immediately (${scopeSel.value}).`);
          notify();
        }
      })
    ]
  });
}

// ===== 2. 10-SECOND CRISIS ASSET MATCHER (ZERO HOME PINS · 1-TAP PRIVATE PING) =====
export function openTenSecCrisisAssetMatchSheet(prefillNeed = '') {
  const assets = getMemberAssetsSummary();
  const partners = getAidPartners(getChurchDNA());
  const openPartners = partners.filter(p => p.status === 'Open');
  const careLeadTerm = getTerm('careLead', 'Care Lead');

  const activeCfg = getConfig();
  const lc = resolvePostalToRegionAndPlaybooks(activeCfg.zipCode || activeCfg.churchZip || '', activeCfg.stateCodeOverride || '').localCopy;
  const scenarios = [
    {
      id: 'winter_power',
      title: lc.crisisTitle,
      readyCount: `${assets.crisisGear || 4} ${lc.crisisGearLabel} · ${assets.shortTermHospitalityRooms || 2} ${lc.crisisRoomLabel}`,
      guardrail: 'Outage warm rooms are strictly for known, vetted neighbors (≤72 hours). Route domestic safety or strangers to Commercial Motel Voucher.',
      pingLabel: lc.crisisPingLabel
    },
    {
      id: 'urgent_lodging',
      title: 'Emergency Overnight Lodging (Safe Commercial Motel)',
      readyCount: `${assets.motelOwners || 1} Commercial Motel Partner(s) Ready for Direct Voucher`,
      guardrail: 'Never place acute crisis or domestic-safety survivors in private homes. Issue a direct-to-motel voucher with Dual-Leader approval.',
      pingLabel: 'Open Motel Voucher Flow',
      openVoucher: true
    },
    {
      id: 'interpreter_bridge',
      title: 'ASL, Hospital or Non-English Family Support',
      readyCount: `${assets.aslSigners || 2} ASL (${assets.certifiedAslInterpreters || 1} Certified) · ${assets.formalMedicalInterpreters || 1} Certified Medical Interpreter`,
      guardrail: 'Use certified interpreters (or hospital language line) for clinical/legal talks; never ask a minor child to interpret.',
      pingLabel: 'Request Language / ASL Bridge'
    },
    {
      id: 'sunday_sensory',
      title: 'Special-Needs Respite or In-Sightline Sunday Buddy',
      readyCount: `${assets.sundayBuddies || 1} Screened Sunday Buddy · Open-Sightline Rooms Ready`,
      guardrail: 'Requires active church background verification and open/windowed sightline rule.',
      pingLabel: 'Ping Screened Buddy Bench'
    },
    {
      id: 'local_211',
      title: 'Open Local Pantry, Transit & 211 Relief Partners',
      readyCount: `${openPartners.length} Verified Local Partner(s) Marked OPEN Today`,
      guardrail: openPartners.length
        ? `Currently Open: ${openPartners.map(p => p.name).join(' · ')}`
        : 'All tracked local shelves marked Thin/Full — use Direct Grocery Voucher.',
      pingLabel: 'Log 211 Partner Referral'
    }
  ];

  const filterIn = el('input', {
    class: 'input',
    value: prefillNeed,
    placeholder: 'Type a crisis keyword — snow, heat, motel, ASL, hospital, food…'
  });
  const listHost = el('div', { class: 'data-list block-gap-sm' });

  const drawMatches = () => {
    clear(listHost);
    const q = filterIn.value.trim().toLowerCase();
    const visible = q
      ? scenarios.filter(s => `${s.title} ${s.readyCount} ${s.guardrail}`.toLowerCase().includes(q))
      : scenarios;

    for (const sc of visible) {
      listHost.appendChild(el('div', { class: 'brief-box' }, [
        el('div', { class: 'stack-row' }, [
          el('strong', { text: sc.title }),
          el('span', { class: 'badge badge-emerald', text: sc.readyCount })
        ]),
        el('p', { class: 'muted block-gap-sm', text: sc.guardrail }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: `${sc.pingLabel} →`,
            onClick: () => {
              closeShell(true);
              if (sc.openVoucher) {
                openIssueVoucherSheet();
                return;
              }
              pushCareQueueItem({
                label: `10-Sec Asset Match Ping: ${sc.title}`,
                tier: `${careLeadTerm} Private Availability Check`,
                category: 'care'
              });
              showToast(`Private availability check queued for: ${sc.title} (respects member caps & quiet hours).`);
            }
          })
        ])
      ]));
    }
  };

  filterIn.addEventListener('input', drawMatches);
  drawMatches();

  openSheet({
    title: '10-Second Crisis Asset Matcher',
    subtitle: 'Matches live church standby gear, interpreters, motel partners & open 211 shelves without exposing private addresses',
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        filterIn,
        listHost
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 3. DIRECT-TO-VENDOR VOUCHER SHEET (2026 IRS $2,000 THRESHOLD) =====
function openIssueVoucherSheet() {
  const assets = getMemberAssetsSummary();
  const defaultState = getActiveStateCode();
  const _vPack = resolveRegionalSeedPack(getChurchDNA(), getConfig(), getTenant());
  const vendorIn = el("input", { class: "input", placeholder: "e.g., " + _vPack.groceryVendor + ", Local Motel Partner, or " + _vPack.autoVendor });
  const typeSel = el('select', { class: 'select', 'aria-label': 'Voucher business category' }, [
    el('option', { value: 'grocery_goods', text: 'Grocery / Pharmacy Goods (Direct-to-Store)' }),
    el('option', { value: 'fuel_goods', text: 'Fuel / Seasonal Essential Goods (Direct-to-Store)' }),
    el('option', { value: 'motel_lodging', text: `Commercial Motel / Lodging Voucher (${assets.motelOwners} Partner Ready)` }),
    el('option', { value: 'youth_activity', text: 'Youth Camp / Sports & Activity Fee (Direct to League/Camp)' }),
    el('option', { value: 'auto_service', text: 'Local Auto Repair Shop Voucher (Service — 2026 $2,000 W-9 Tracked)' }),
    el('option', { value: 'landlord_rent', text: 'Direct-to-Landlord Rent Bridge (Rent — 2026 $2,000 W-9 Tracked)' })
  ]);
  const methodSel = el('select', { class: 'select', 'aria-label': 'Voucher payment method' }, [
    el('option', { value: 'check_ach', text: 'Church Check / ACH (1099-NEC/MISC Tracked)' }),
    el('option', { value: 'card_1099k', text: 'Church Credit Card / Processor (1099-K — Exclude from NEC)' })
  ]);
  const payeeStateSel = el('select', { class: 'select', 'aria-label': 'Vendor state' },
    US_STATE_CODES.map(code => el('option', { value: code, text: code, selected: code === defaultState }))
  );

  const propMgrCb = el('input', { type: 'checkbox' });
  const propMgrRow = el('label', { class: 'check-tile', hidden: true }, [
    propMgrCb,
    el('span', { text: 'Paid to Property Manager / Real Estate Agent (Exempt from church 1099-MISC Box 1)' })
  ]);

  const youthNeedCb = el('input', { type: 'checkbox' });
  const youthNeedRow = el('label', { class: 'check-tile', hidden: true }, [
    youthNeedCb,
    el('span', { text: 'Need-Based & Zero Donor Earmarking Confirmed: Objective financial need verified, paid directly to camp/league, and not earmarked by a donor for a specific named child (IRS Pub. 3833).' })
  ]);

  typeSel.addEventListener('change', () => {
    propMgrRow.hidden = typeSel.value !== 'landlord_rent';
    if (typeSel.value !== 'landlord_rent') propMgrCb.checked = false;
    youthNeedRow.hidden = typeSel.value !== 'youth_activity';
    if (typeSel.value !== 'youth_activity') youthNeedCb.checked = false;
  });

  const amountIn = el('input', { class: 'input', type: 'number', min: '10', step: '5', placeholder: 'Amount in USD (e.g., 150)' });
  const houseIn = el('input', { class: 'input', placeholder: 'Area / Private Household Label (e.g., SW Area Family)' });
  const app1In = el("input", { class: "input", placeholder: "Approver 1 (e.g., " + _vPack.backupLeader + ")" });
  const app2In = el("input", { class: "input", placeholder: "Approver 2 (e.g., " + _vPack.primaryLeader + ")" });
  const empCb = el('input', { type: 'checkbox' });
  const officerCb = el('input', { type: 'checkbox' });
  const dualCb = el('input', { type: 'checkbox' });
  const w9Cb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Issue Direct-to-Store / Direct-to-Business Voucher',
    subtitle: 'IRS-Compliant Direct-to-Vendor · 2026 $2,000 Federal 1099 Threshold Tracked',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: 'Direct-to-Vendor' }),
          makeHowLinkBtn('fm_vouchers', 'IRS Voucher Rules')
        ]),
        el('div', { class: 'notice-bar notice-emerald', text: 'Stewardship Guard: Redeemable only at the named business, camp, or league. Never issue untraceable cash/Visa cards or staff/officer vouchers.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Participating Business / Camp / League Name' }), vendorIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Category' }), typeSel]),
        propMgrRow,
        youthNeedRow,
        el('div', { class: 'stack-row' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Payment Method' }), methodSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Payee State' }), payeeStateSel])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Dollar Amount ($)' }), amountIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Neighborhood / Private Household Reference' }), houseIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Approver 1 & Approver 2 (Two-Deep Control)' }), el('div', { class: 'stack-row' }, [app1In, app2In])]),
        el('label', { class: 'check-tile' }, [empCb, el('span', { text: 'Recipient is a church employee or paid staff member (IRC § 102(c) W-2 Block)' })]),
        el('label', { class: 'check-tile' }, [officerCb, el('span', { text: 'Recipient is an officer, elder, or board member (IRC § 4958 Block)' })]),
        el('label', { class: 'check-tile' }, [dualCb, el('span', { text: 'Dual-Leader Approval & Conflict-of-Interest Recusal Verified' })]),
        el('label', { class: 'check-tile' }, [w9Cb, el('span', { text: 'Form W-9 on file (Heads-Up at $1,500 YTD; 2026 federal 1099-NEC/MISC threshold is $2,000; $600 attorney/state check)' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Issue Direct Voucher ✓',
        onClick: () => {
          if (typeSel.value === 'youth_activity' && !youthNeedCb.checked) {
            showToast('Confirm need-based determination & zero donor earmarking for youth activity/camp fees.');
            return;
          }
          const res = issueBusinessVoucher({
            vendorName: vendorIn.value,
            vendorType: typeSel.value === 'youth_activity' ? 'grocery_goods' : typeSel.value,
            paymentMethod: methodSel.value,
            payeeState: payeeStateSel.value,
            paidToPropertyManager: propMgrCb.checked,
            amountDollars: amountIn.value,
            householdLabel: houseIn.value,
            approver1: app1In.value,
            approver2: app2In.value,
            isEmployeeOrStaff: empCb.checked,
            isOfficerOrBoard: officerCb.checked,
            dualApproved: dualCb.checked,
            w9OnFile: w9Cb.checked
          });
          if (!res.ok) {
            showToast(res.message);
            return;
          }
          closeShell(true);
          showToast(res.softWarn ? `${res.record.code} issued — ${res.softWarn}` : `Direct Voucher ${res.record.code} issued cleanly.`);
          notify();
        }
      })
    ]
  });
}

// ===== 4. 3-STEP VISITOR WELCOME TRACK + FIRST 90 DAYS NEWCOMER SPONSORS =====
function openRememberMeCueSheet(guest, allGuests) {
  const cueIn = el('input', {
    class: 'input',
    maxlength: '100',
    value: guest.rememberCue || '',
    placeholder: 'e.g., Just moved from Iowa · Loves dark roast · Two kids in soccer (max 100 chars)'
  });

  openSheet({
    title: `Warm Remember-Me Cue — ${guest.firstName}`,
    subtitle: 'One thoughtful detail so hosts greet them warmly on Visit 2 (auto-clears after 60 days)',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Hospitality Guardrail: Save one everyday detail (coffee order, kids’ sports, hometown) — never private confessions, health notes, or financial info.' }),
        el('div', { class: 'field' }, [el('label', { text: '1-Line Hospitality Cue (Auto-Deletes in 60 Days)' }), cueIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Warm Cue ✓',
        onClick: () => {
          guest.rememberCue = cueIn.value.trim().slice(0, 100);
          guest.rememberCueExpires = new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10);
          idbSet(GUEST_BRIDGE_KEY, allGuests);
          closeShell(true);
          showToast(guest.rememberCue ? `Saved Visit-2 cue for ${guest.firstName}.` : 'Cleared cue.');
          notify();
        }
      })
    ]
  });
}

function openAssignNewcomerSponsorSheet(guest, allGuests) {
  const sponsors = idbGet(SPONSOR_BENCH_KEY, DEFAULT_SPONSOR_HOUSEHOLDS);
  const sponsorSel = el('select', { class: 'select', 'aria-label': 'Choose a First-90-Days Sponsor Household' },
    sponsors.map(sp => el('option', { value: sp, text: sp, selected: guest.sponsorHousehold === sp }))
  );
  const customIn = el('input', {
    class: 'input',
    maxlength: '70',
    placeholder: 'Or add another welcoming household (e.g., Miller Family · Sunday 9:30)'
  });

  openSheet({
    title: `Pair First-90-Days Sponsor — ${guest.firstName}`,
    subtitle: 'Pairs a newcomer with one everyday friend household (sit together Sunday + 1 coffee or Shared Table)',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Why Newcomer Sponsors Work: Staff greetings feel polite, while an ordinary peer household saving a seat on Sunday and hosting one easy supper turns a visitor into family. Protected by our 30-Day No-Ask Promise.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Select Sponsor Household (Hospitality & Welcome Hosts)' }), sponsorSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Or Enter Another Sponsor Household' }), customIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Pair 90-Day Sponsor ✓',
        onClick: () => {
          const customVal = customIn.value.trim();
          const chosen = customVal || sponsorSel.value;
          if (customVal && !sponsors.includes(customVal)) {
            idbSet(SPONSOR_BENCH_KEY, [customVal, ...sponsors].slice(0, 20));
          }
          guest.sponsorHousehold = chosen;
          idbSet(GUEST_BRIDGE_KEY, allGuests);
          closeShell(true);
          showToast(`Paired ${guest.firstName} with 90-Day Sponsor: ${chosen.split(' (')[0]}.`);
          notify();
        }
      })
    ]
  });
}

function openQuietHoursGuestOptions(guest, allGuests, nextStep) {
  openSheet({
    title: `Quiet Hours Active — ${guest.firstName}`,
    subtitle: 'Routine church texts pause automatically between 8:00 PM and 9:00 AM local time.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Queue this warm hello for 9:00 AM tomorrow morning, or log an in-person lobby conversation you already had.' })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-harbor',
        text: 'Log In-Person Hello ✓',
        onClick: () => {
          guest.step = nextStep;
          guest.queuedForMorning = false;
          guest.status = nextStep === 2 ? 'Step 2: Invite to Shared Table' : 'Step 3: Day 30+ Group Invite Ready';
          idbSet(GUEST_BRIDGE_KEY, allGuests);
          closeShell(true);
          showToast(`Logged in-person welcome for ${guest.firstName} (Step ${nextStep}).`);
          notify();
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Queue for 9:00 AM Tomorrow ✓',
        onClick: () => {
          guest.queuedForMorning = true;
          guest.status = 'Queued for 9:00 AM Send ✓';
          idbSet(GUEST_BRIDGE_KEY, allGuests);
          closeShell(true);
          showToast(`Queued warm hello for ${guest.firstName} at 9:00 AM.`);
          notify();
        }
      })
    ]
  });
}

function renderGuestParkingLotBridge(container) {
  const tenant = getTenant();
  const groupTerm = getTerm('smallGroup', 'Small Group');
  const guests = idbGet(GUEST_BRIDGE_KEY, [
    { id: 'gb_1', firstName: 'Jordan', service: 'Sunday 9:30 AM', gift: 'I’m New — Just Saying Hello', step: 1, daysSinceFirst: 1, status: 'Step 1: Ready for Personal Hello', rememberCue: '', sponsorHousehold: '' },
    { id: 'gb_2', firstName: 'Elena', service: 'Sunday 11:00 AM', gift: 'Coming Back After Time Away', step: 2, daysSinceFirst: 12, status: 'Step 2: Invite to Shared Table', rememberCue: 'Moved from Duluth · Loves dark roast', sponsorHousehold: 'David & Claire P. (Sunday 9:30 · Northside Supper Host)' },
    { id: 'gb_3', firstName: 'Sam', service: 'Sunday 9:30 AM', gift: 'Pray for Me This Week', step: 3, daysSinceFirst: 34, status: 'Step 3: Day 30+ Group Invite Ready', rememberCue: '', sponsorHousehold: 'Thomas & Ruth W. (Sunday 11:00 · Empty-Nesters & Coffee Hosts)' }
  ]);

  const todayIso = new Date().toISOString().slice(0, 10);
  for (const g of guests) {
    if (g.rememberCueExpires && g.rememberCueExpires < todayIso) {
      g.rememberCue = '';
      g.rememberCueExpires = '';
    }
  }

  container.appendChild(el('div', { id: 'l2-guest-bridge', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'First 90 Days Newcomer Sponsors & 3-Step Welcome Track' }),
        el('p', { class: 'muted', text: 'Pairs newcomers with a warm peer household for their first 90 days while holding all volunteer asks until Day 30.' })
      ]),
      el('span', { class: 'badge badge-emerald', text: '30-Day No-Ask Promise' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, guests.map(g => {
      const days = Number(g.daysSinceFirst ?? 1);
      const step = Number(g.step || 1);
      const canInviteFavor = days >= 30;
      const shortSponsor = g.sponsorHousehold ? g.sponsorHousehold.split(' (')[0] : '';

      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${g.firstName} · ${g.service} (${g.gift})` }),
          el('div', { class: 'row-meta-pills' }, [
            el('span', { class: step >= 3 ? 'badge badge-emerald' : 'badge badge-amber', text: g.status }),
            el('span', { class: 'badge', text: `Day ${days}` }),
            shortSponsor
              ? el('span', { class: 'badge badge-emerald', text: `90-Day Sponsor: ${shortSponsor}` })
              : el('span', { class: 'badge badge-harbor', text: 'Needs 90-Day Sponsor' }),
            !canInviteFavor ? el('span', { class: 'badge badge-harbor', text: 'No Volunteer Asks Until Day 30' }) : null
          ].filter(Boolean)),
          g.rememberCue
            ? el('p', { class: 'muted block-gap-sm', text: `Hospitality Cue: ${g.rememberCue}` })
            : null,
          el('p', {
            class: 'muted block-gap-sm',
            text: step === 1
              ? `Step 1 (Personal Hello): "Hi ${g.firstName}, so glad you were with us at ${tenant.name} today—no asks, just glad you came."`
              : (step === 2
                  ? `Step 2 (Day 10 Table): Sponsor household invites ${g.firstName} to a Shared Table or Sunday After-Church Hang.`
                  : `Step 3 (Day 30+): Personal 1-on-1 invitation to a ${groupTerm} or +1 Buddy spot.`)
          })
        ].filter(Boolean)),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: shortSponsor ? 'btn btn-neutral btn-sm' : 'btn btn-harbor btn-sm',
            text: shortSponsor ? 'Change Sponsor' : '+ Pair Sponsor',
            onClick: () => openAssignNewcomerSponsorSheet(g, guests)
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: g.rememberCue ? 'Edit Cue' : '+ Cue',
            onClick: () => openRememberMeCueSheet(g, guests)
          }),
          step < 3
            ? el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: step === 1 ? 'Send Personal Hello ✓' : 'Send Table Invite ✓',
                onClick: () => {
                  const gate = evaluateNotificationGate({ category: 'care', topicKey: `guest_${g.id}` });
                  if (!gate.allow && (gate.reason === 'statutory_quiet_hours' || gate.reason === 'personal_quiet_window')) {
                    openQuietHoursGuestOptions(g, guests, step + 1);
                    return;
                  }
                  if (!gate.allow) {
                    showToast('Held cleanly by quiet-hours notification gate.');
                    return;
                  }
                  const prevStep = g.step;
                  const prevStatus = g.status;
                  g.step = step + 1;
                  g.queuedForMorning = false;
                  g.status = g.step === 2 ? 'Step 2: Invite to Shared Table' : 'Step 3: Day 30+ Group Invite Ready';
                  idbSet(GUEST_BRIDGE_KEY, guests);
                  notify();

                  scheduleUndoableSend({
                    label: `Sending welcome note to ${g.firstName} in 6s…`,
                    delayMs: 6000,
                    onCommit: () => {
                      showToast(`Sent welcome note to ${g.firstName} ✓`);
                    },
                    onUndo: () => {
                      g.step = prevStep;
                      g.status = prevStatus;
                      idbSet(GUEST_BRIDGE_KEY, guests);
                      notify();
                    }
                  });
                }
              })
            : el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                disabled: !canInviteFavor,
                text: canInviteFavor ? `Invite to ${groupTerm} ✓` : 'Locked Until Day 30',
                onClick: () => {
                  g.status = 'Connected in Community ✓';
                  idbSet(GUEST_BRIDGE_KEY, guests);
                  showToast(`${groupTerm} invitation logged for ${g.firstName}.`);
                  notify();
                }
              })
        ])
      ]);
    }))
  ]));
}
// ===== 5. 4-STAGE CARE-TO-STRENGTH RELATIONAL ARC SHEET =====
function getCareArcStageMeta(item) {
  const savedMap = idbGet(CARE_ARC_MAP_KEY, {});
  const stageId = savedMap[item.id] || item.careStage || 'stabilize';
  return CARE_ARC_STAGES.find(s => s.id === stageId) || CARE_ARC_STAGES[0];
}

function openCareArcAdvanceSheet(item) {
  const savedMap = idbGet(CARE_ARC_MAP_KEY, {});
  let currentStageId = savedMap[item.id] || item.careStage || 'stabilize';
  const stageHost = el('div', { class: 'data-list' });

  const drawStages = () => {
    clear(stageHost);
    for (const stg of CARE_ARC_STAGES) {
      const active = stg.id === currentStageId;
      stageHost.appendChild(el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: stg.shortLabel }),
            active ? el('span', { class: stg.badgeCls, text: 'Current Stage ✓' }) : null
          ].filter(Boolean)),
          el('p', { class: 'muted', text: stg.hint })
        ]),
        el('button', {
          type: 'button',
          class: active ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: active ? 'Selected ✓' : 'Set Stage',
          onClick: () => {
            currentStageId = stg.id;
            drawStages();
          }
        })
      ]));
    }
  };
  drawStages();

  openSheet({
    title: '4-Stage Care-to-Strength Relational Arc',
    subtitle: `${item.label} · Moves care from emergency stabilization into lasting belonging`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Dignity Rule: Never rush a hurting household into volunteering. Stage 4 ("Ready to Pitch In Again") is offered gently only after their own season feels steady.'
        }),
        stageHost
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Care Arc Stage ✓',
        onClick: () => {
          savedMap[item.id] = currentStageId;
          idbSet(CARE_ARC_MAP_KEY, savedMap);
          item.careStage = currentStageId;
          closeShell(true);
          const meta = CARE_ARC_STAGES.find(s => s.id === currentStageId) || CARE_ARC_STAGES[0];
          showToast(`Updated Care-to-Strength Arc: ${meta.shortLabel}`);
          notify();
        }
      })
    ]
  });
}

// ===== 6. GOOD NEWS & ANSWERED PRAYERS PROXY-SAFETY REVIEW QUEUE =====
let lastHeldSyncTs = 0;
function renderGoodNewsReviewQueue(container) {
  if (!getConfig().practiceMode && Date.now() - lastHeldSyncTs > 30000) {
    lastHeldSyncTs = Date.now();
    apiFetchGoodNews(getTenant().id, { includeHeld: true }).then(res => {
      if (!res.ok || !Array.isArray(res.data?.items)) return;
      const feedArr = Array.isArray(state.goodNewsFeed) ? state.goodNewsFeed : [];
      const known = new Set(feedArr.map(x => x.id));
      let added = false;
      for (const r of res.data.items) {
        if (r?.id && !known.has(r.id)) {
          feedArr.unshift(r);
          added = true;
        }
      }
      if (added) notify();
    }).catch(() => {});
  }
  const feed = Array.isArray(state.goodNewsFeed) ? state.goodNewsFeed : [];
  const held = feed.filter(g => g && g.status === 'review_hold');
  if (!held.length) return;

  const careLeadTerm = getTerm('careLead', 'Care Lead');

  container.appendChild(el('div', { id: 'l2-goodnews-review', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Good News & Answered Prayers — Quick Privacy Check' }),
        el('p', {
          class: 'muted',
          text: 'Flagged automatically because third-party or medical/recovery words appeared. Confirm household permission before posting to the church wall.'
        })
      ]),
      el('span', { class: 'badge badge-amber', text: `${held.length} Awaiting Glance` })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, held.map(item =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: `${item.kind} · ${item.author}` }),
            el('span', { class: 'badge badge-harbor', text: item.createdAt || 'Today' })
          ]),
          el('p', { class: 'muted block-gap-sm', text: item.text })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Approve to Wall ✓',
            onClick: () => {
              item.status = 'approved';
              if (!getConfig().practiceMode && String(item.id || '').startsWith('gn_')) { apiModerateGoodNews(item.id, 'approved').catch(() => {}); }
              addAuditEntry(careLeadTerm, `Approved Good News post (${item.kind}) after privacy check`);
              showToast('Approved and published to Good News & Answered Prayers.');
              notify();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Keep Private / Dismiss',
            onClick: () => {
              item.status = 'archived_private';
              if (!getConfig().practiceMode && String(item.id || '').startsWith('gn_')) { apiModerateGoodNews(item.id, 'archived_private').catch(() => {}); }
              showToast('Kept off public wall to protect household privacy.');
              notify();
            }
          })
        ])
      ])
    ))
  ]));
}

// ===== 7. NEEDS ATTENTION NOW WORKSPACE (TRIAGE + 10-SEC MATCH + ACTIVE QUEUE) =====
function openHomegoingCascadeSheet() {
  const houseIn = el('input', { class: 'input', maxlength: '80', placeholder: 'Household name (e.g., Miller Household)' });
  const spouseIn = el('input', { class: 'input', maxlength: '80', placeholder: 'Surviving spouse or primary family contact (optional)' });
  const checklistCb = el('input', { type: 'checkbox', role: 'switch', class: 'splice-switch', checked: true });

  openSheet({
    title: 'Mark Homegoing / Bereavement Care',
    subtitle: 'Protects a grieving household from automated check-in pings, serving reminders, and couple invites for 60 days.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Household' }), houseIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Surviving Spouse / Primary Contact' }), spouseIn]),
        el('label', { class: 'check-tile' }, [
          checklistCb,
          el('span', { text: 'Stage funeral-day house-sitter, meal care & Folks Without Nearby Family check in Open Requests' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel Action', onClick: () => closeShell(true) }),
      buildArmConfirmButton({
        armLabel: "Apply " + (getConfig().watchSettings?.bereavementShieldDays || 60) + "-Day Bereavement Shield",
        confirmLabel: 'Confirm Homegoing Care',
        cancelLabel: 'Keep As Is',
        btnClass: 'btn btn-amber btn-sm',
        onConfirm: () => {
          const name = houseIn.value.trim();
          if (!name) {
            showToast('Enter a household name first.');
            return;
          }
          const rec = markMemberHomegoing({
            householdName: name,
            survivingSpouseName: spouseIn.value.trim(),
            stageFuneralChecklist: checklistCb.checked
          });
          closeShell(true);
          showToast(`Homegoing shield active for ${rec.householdName} through ${rec.shieldUntil}.`);
        }
      })
    ]
  });
}

function renderActiveQueue(container, sectionMode = 'all') {
  if (!renderDelegationGate(container, 'careQueue', 'Active Care Queue')) return;

  const tenant = getTenant();
  const cfg = getConfig();
  const careLeadTerm = getTerm('careLead', 'Care Lead');
  const escThresholdMins = Math.max(1, Number(cfg.unclaimedEscalationHours) || 8) * 60;

  const openItems = state.careQueue.filter(q => q.status !== 'closed');
  const triageAndEscalated = openItems.filter(
    q => q.status === 'triage_hold' || Number(q.waitingMins || 0) >= escThresholdMins
  );

  const helpTarget = getResponseWindow('help');
  const crisisTarget = getResponseWindow('crisis');
  const deskLabel = isPlaceholderPhone(tenant.carePhone) ? 'Set Care Phone in Church Setup' : tenant.carePhone;
  const warmCues = Object.values(getWarmTouchCues());
  const sealedFlags = idbGet(INCIDENT_TICKETS_KEY, []);

  renderLeaderExceptionAndHorizonCard(container, openItems, { onRefresh: () => renderLayer2(container.parentElement || container, "queue") });

  // Phase 1 (v26.5): Lasting Fix Check & Atomic Bereavement Care Shortcut
  const recurringCategories = new Map();
  for (const item of openItems) {
    const cat = String(item.category || 'general');
    recurringCategories.set(cat, (recurringCategories.get(cat) || 0) + 1);
  }
  const hasRecurringNeed = [...recurringCategories.values()].some(c => c >= 2);

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Smart Help Order & Lasting Fix Check' }),
        el('p', {
          class: 'muted measure-prose',
          text: hasRecurringNeed
            ? 'Recurring short-term asks detected in the queue — consider pairing immediate relief with weatherization, auto repair, or a Hospital Bill Forgiveness Check.'
            : 'Pair immediate care with lasting upstream fixes, hospital 501(r) bill forgiveness screening, and gentle bereavement protection.'
        })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Mark Homegoing Care',
        onClick: openHomegoingCascadeSheet
      })
    ])
  ]));

  // Weekend, Late-Night & 10-Sec Crisis Asset Matcher Card
  const weekendCard = el('div', { class: 'card card-rose card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: '🌙 Weekend, Late-Night & 10-Second Asset Match' }),
      el('div', { class: 'stack-row' }, [
        makeHowLinkBtn('fm_abuse_crisis', 'Crisis Response Guide'),
        el('button', {
          type: 'button',
          class: weatherPhoneMode ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
          text: weatherPhoneMode ? 'Weather Phone-Visit: ON ✓' : 'Weather Phone-Visit Mode',
          onClick: () => {
            weatherPhoneMode = !weatherPhoneMode;
            showToast(weatherPhoneMode
              ? 'Weather Phone-Visit Mode ON — shifting non-urgent visits to warm phone check-ins.'
              : 'Standard in-person visit mode restored.');
            notify();
          }
        })
      ])
    ]),
    el('p', { class: 'muted', text: 'Built for 11 PM crisis calls, severe weather outages, and immediate standby resource matching.' }),
    el('div', { class: 'weekend-grid block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'weekend-btn',
        onClick: () => openTenSecCrisisAssetMatchSheet()
      }, [
        el('strong', { text: '⚡ 10-Sec Crisis Asset Match' }),
        el('span', { class: 'muted', text: resolvePostalToRegionAndPlaybooks(getConfig().zipCode || getConfig().churchZip || '', getConfig().stateCodeOverride || '').localCopy.crisisCardHint })
      ]),
      el('button', {
        type: 'button',
        class: 'weekend-btn',
        onClick: () => openQuickCard({
          title: '11 PM Emergency & Lifeline Dial Card',
          subtitle: `${tenant.name} · On-Call Backup (${deskLabel})`,
          wakeLock: true,
          items: [
            { label: '911 — Immediate Life / Medical / Violence', detail: 'Always first. Suspect abuse? Report directly to 911 or county protection immediately.' },
            { label: '988 — 24/7 Suicide & Mental Health Lifeline', detail: 'Press 1 for Veterans · ASL & Spanish "Ayuda" available · Text HOME to 741741.' },
            { label: '1-800-799-7233 — 24/7 Domestic Safety Hotline', detail: 'Zero couples counseling. Keep Safe Contact set to Do NOT Call/Text.' }
          ]
        })
      }, [
        el('strong', { text: '🚨 11 PM Lifelines & Red Lines' }),
        el('span', { class: 'muted', text: '911 · 988 · DV Hotline · Mandatory Reporting' })
      ]),
      el('button', {
        type: 'button',
        class: 'weekend-btn',
        onClick: () => openUrgentConfirmSheet({
          title: 'Ping On-Call Pastor Backup Now?',
          summary: 'Alerts the On-Call Pastor right away for confidential, hospital, or sudden-loss support.',
          warning: 'For life-threatening emergencies, call 911 first. This alert sends immediately with zero delay timer.',
          confirmLabel: 'Ping On-Call Pastor Now',
          onConfirm: () => {
            pushCareQueueItem({ label: 'Late-Night On-Call Pastor Alert Sent', tier: 'Ordained Pastor On-Call', category: 'crisis' });
            showToast('On-Call Pastor backup pinged immediately.');
          }
        })
      }, [
        el('strong', { text: '🛡️ Ping On-Call Pastor Backup' }),
        el('span', { class: 'muted', text: 'Instant 1-tap confirmation · Zero delay timer' })
      ]),
      el('button', {
        type: 'button',
        class: 'weekend-btn',
        onClick: openIssueVoucherSheet
      }, [
        el('strong', { text: '🏨 Issue Emergency Motel / Grocery Voucher' }),
        el('span', { class: 'muted', text: 'Direct-to-vendor commercial lodging & essentials' })
      ])
    ])
  ]);

  // Pending Review (>2/30d Soft Cooldown + 8h Unclaimed Safety Net) Banner
  const triageCard = triageAndEscalated.length
    ? el('div', { id: 'l2-triage-safety-net', class: 'card card-rose card-spaced' }, [
        el('div', { class: 'card-head' }, [
          el('div', {}, [
            el('h2', { text: `${careLeadTerm} Review & ${cfg.unclaimedEscalationHours || 8}-Hour Unclaimed Backup Check` }),
            el('p', {
              class: 'muted',
              text: 'Holds 3rd+ monthly asks for a personal check-in (so neighbors walk alongside deeper strain) and catches any request unclaimed after 8 hours.'
            })
          ]),
          el('span', { class: 'badge badge-rose', text: `${triageAndEscalated.length} Needs Review` })
        ]),
        el('div', { class: 'data-list block-gap-sm' }, triageAndEscalated.map(item => {
          const isCooldown = item.triageReason === 'repeat_30d_checkin';
          const isOvershare = item.triageReason === 'overshare_protected';
          const reasonBadge = isCooldown
            ? '3rd+ Ask in 30d — Personal Check-In'
            : (isOvershare ? 'Privacy Shield Hold' : `${cfg.unclaimedEscalationHours || 8}h+ Unclaimed Backup`);

          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: item.label }),
              el('div', { class: 'row-meta-pills' }, [
                el('span', { class: 'badge badge-rose', text: reasonBadge }),
                el('span', { class: 'badge', text: item.tier || `${careLeadTerm} Review` })
              ])
            ]),
            el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Release to Open Board',
                onClick: () => {
                  item.triageReason = '';
                  item.waitingMins = 0;
                  updateCareQueueStatus(item.id, 'open');
                  showToast('Approved and released to open neighbor board.');
                }
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: `Cover Directly (${careLeadTerm}) ✓`,
                onClick: () => {
                  updateCareQueueStatus(item.id, 'claimed');
                  showToast(`Assigned directly to ${careLeadTerm} — zero public board exposure.`);
                }
              })
            ])
          ]);
        }))
      ])
    : null;

  const rows = el('div', { class: 'data-list' },
    openItems.length
      ? openItems.map(item => {
          const arcMeta = getCareArcStageMeta(item);
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: item.label }),
              el('div', { class: 'row-meta-pills' }, [
                el('span', { class: 'badge', text: item.tier }),
                el('span', { class: arcMeta.badgeCls, text: `Arc: ${arcMeta.shortLabel}` }),
                el('span', { class: 'badge badge-harbor', text: `Backup: ${item.backupOwner || `${careLeadTerm} On-Call`}` }),
                item.status === 'triage_hold' ? el('span', { class: 'badge badge-rose', text: 'Pending Review' }) : null,
                item.isProxy && !item.proxyConsented ? el('span', { class: 'badge badge-amber', text: 'Quiet Check-In Only' }) : null
              ].filter(Boolean))
            ]),
            el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Arc Stage',
                onClick: () => openCareArcAdvanceSheet(item)
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Care Story',
                onClick: () => openHouseholdCareStorySheet(item.label)
              }),
              item.status === 'claimed'
                ? el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Assigned (Release)',
                    onClick: () => { updateCareQueueStatus(item.id, 'open'); showToast('Returned to open Care Queue.'); }
                  })
                : el('button', {
                    type: 'button',
                    class: 'btn btn-amber btn-sm',
                    text: 'Assign to Me',
                    onClick: () => { updateCareQueueStatus(item.id, 'claimed'); showToast('Assigned to you — Backup Lead stands by if unclosed after 24h.'); }
                  }),
              el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                text: 'Mark Covered ✓',
                onClick: () => {
                  updateCareQueueStatus(item.id, 'closed');
                  showToast('Marked covered — 7-day address auto-purge & 90-day note cleanup active.', {
                    onUndo: () => updateCareQueueStatus(item.id, 'open')
                  });
                }
              })
            ])
          ]);
        })
      : [el('p', { class: 'muted', text: 'Every current household request has been covered — thank you!' })]
  );

  const valleyRows = el('div', { class: 'data-list' },
    (state.valleyBridgeQueue || []).length
      ? state.valleyBridgeQueue.map(vb => {
          const badgeMap = {
            triage: { cls: 'badge badge-amber', txt: '1. Needs 2-Min Review' },
            preview_sent: { cls: 'badge badge-harbor', txt: '2. Nameless Preview Sent' },
            matched: { cls: 'badge badge-emerald', txt: '3. 1-Coffee Match Active ✓' },
            handed_back: { cls: 'badge badge-rose', txt: 'Warm Hand-Back (Pastor)' }
          };
          const meta = badgeMap[vb.status] || badgeMap.triage;
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: vb.valleyLabel }),
              el('p', { class: 'muted', text: `${vb.createdAt} · Safe Window: ${vb.safeWindow} · Zero personal story stored` })
            ]),
            el('div', { class: 'stack-row' }, [
              el('span', { class: meta.cls, text: meta.txt }),
              vb.status === 'triage'
                ? el('button', {
                    type: 'button',
                    class: 'btn btn-harbor btn-sm',
                    text: 'Send Nameless Preview',
                    onClick: () => { updateValleyBridgeStatus(vb.id, 'preview_sent'); showToast('Nameless preview sent to steady peer companion.'); }
                  })
                : null,
              vb.status === 'preview_sent'
                ? el('button', {
                    type: 'button',
                    class: 'btn btn-emerald btn-sm',
                    text: 'Confirm 1-Coffee Intro',
                    onClick: () => { updateValleyBridgeStatus(vb.id, 'matched'); showToast('Consented 1-coffee intro active (with 1-tap Warm Hand-Back).'); }
                  })
                : null
            ].filter(Boolean))
          ]);
        })
      : [el('p', { class: 'muted', text: 'No Peer Care requests awaiting review right now.' })]
  );

  const impactRows = el('div', { class: 'data-list' },
    (state.impactLog || []).slice(0, 4).map(imp => el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: `${imp.date} — ${imp.title}` }),
        el('p', { class: 'muted', text: imp.summary })
      ]),
      el('span', { class: imp.concern ? 'badge badge-rose' : 'badge badge-emerald', text: imp.concern ? 'Follow-Up Flag' : 'Closed Cleanly ✓' })
    ]))
  );

  container.appendChild(el('div', {
    class: 'notice-bar card-spaced',
    text: 'Pastoral Note Hygiene & Two-Deep Ownership: Every open item pairs a Primary Owner with a Named Backup (8h unclaimed safety net + 24h stalled check). Private Pastor Talk, Sensitive Life Seasons raw notes, and Level 3–4 safety flags remain permanently walled off on L3.'
  }));
  if (sectionMode === 'newcomers') {
    renderGuestParkingLotBridge(container);
    renderGoodNewsReviewQueue(container);
    return;
  }
  if (sectionMode === 'all') {
    container.appendChild(weekendCard);
  } else if (sectionMode === 'queue') {
    container.appendChild(el('details', { class: 'schematic-collapse block-gap-sm' }, [
      el('summary', { class: 'schematic-summary', text: 'Weekend, Late-Night & 10-Second Asset Match' }),
      weekendCard
    ]));
  }
  if (sectionMode !== 'followups' && triageCard) container.appendChild(triageCard);
  if (sectionMode === 'all') renderGoodNewsReviewQueue(container);

  if (sectionMode !== 'followups') {
  container.appendChild(el('div', { id: 'l2-queue', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Needs Attention Now (Primary + Backup + Care-to-Strength Arc)' }),
        el('p', { class: 'muted', text: `Response goals (non-emergency): Crisis (${crisisTarget}) · Practical Help (${helpTarget}).` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '⚡ 10-Sec Asset Match',
          onClick: () => openTenSecCrisisAssetMatchSheet()
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '📤 2-Tap Group-Chat Link',
          onClick: () => shareGroupChatClaimLink({ title: 'Practical Neighbor Favor', window_label: 'This Week', area: 'Nearby Neighborhood' })
        }),
        el('span', { class: 'badge badge-amber', text: `${openItems.length} Open` })
      ])
    ]),
    rows
  ]));
  }
  if (sectionMode === 'queue') return;

  if (sectionMode === 'all') renderGuestParkingLotBridge(container);

  if (warmCues.length) {
    container.appendChild(el('div', { class: 'card card-emerald card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Care Helper Continuity Cues (Logistical Only)' }),
        el('span', { class: 'badge badge-emerald', text: `${warmCues.length} Logged` })
      ]),
      el('div', { class: 'data-list' }, warmCues.slice(0, 4).map(c =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${c.householdName} (${c.loggedAt})` }),
            el('p', { class: 'muted', text: c.cue || 'Care touch completed.' })
          ])
        ])
      ))
    ]));
  }

  container.appendChild(el('div', { id: 'l2-valley', class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Walked-This-Road Peer Introductions' }),
        el('span', { class: 'badge badge-harbor', text: 'Ask-Me-First Intro' })
      ]),
      el('p', { class: 'muted', text: 'Verify non-clinical fit in 2 minutes, send a nameless preview to a steady peer companion, and keep 1-tap Warm Hand-Back open.' }),
      valleyRows
    ]),
    el('div', { id: 'l2-safety-flags', class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Post-Help Check-Outs & Sealed Safety Flags' }),
        sealedFlags.length ? el('span', { class: 'badge badge-rose', text: `${sealedFlags.length} Sealed` }) : null
      ].filter(Boolean)),
      el('p', { class: 'muted', text: 'Live loop closure from 20-second check-outs. Level 2–4 safety flags auto-enforce Private Safety Separation.' }),
      sealedFlags.length
        ? el('div', { class: 'notice-bar notice-rose block-gap-end', text: `${sealedFlags.length} sealed safety flag(s) routed for Pastoral / Care Lead review (${sealedFlags[0].status}).` })
        : null,
      impactRows
    ])
  ]));
}

// ===== 8. CARE FUND, VOUCHERS & LIVE 211 OUTCOMES =====
function openAddCommunityResourceSheet(onSaved) {
  const nameIn = el("input", { class: "input", maxlength: "80", placeholder: "Agency or Ministry Name (e.g., County Food Bank)" });
  const catSel = el("select", { class: "select", "aria-label": "Resource category" }, [
    el("option", { value: "Food", text: "Food Pantry / Hot Meals" }),
    el("option", { value: "Utilities / Energy", text: "Utilities / LIHEAP / Heating" }),
    el("option", { value: "Housing", text: "Emergency Rent / Shelter / 211" }),
    el("option", { value: "Seniors / Respite", text: "Area Agency on Aging / Mobility" }),
    el("option", { value: "Veterans", text: "County Veterans Service Office (VSO)" }),
    el("option", { value: "Family & Legal", text: "Family, Diaper Bank, or Legal Aid" })
  ]);
  const noteIn = el("input", { class: "input", maxlength: "140", placeholder: "Hours, phone, or intake tip (e.g., Walk-in Tue/Thu 9-1)" });
  const urlIn = el("input", { class: "input", type: "url", placeholder: "Optional https:// website link" });
  openSheet({
    title: "Add Local Community Resource",
    subtitle: "Syncs live to Care Desk and matching Member Crisis Playbooks so nobody gets sent to a closed door",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "field" }, [el("label", { text: "1. Local Resource / Partner Name" }), nameIn]),
        el("div", { class: "field" }, [el("label", { text: "2. Category" }), catSel]),
        el("div", { class: "field" }, [el("label", { text: "3. Hours, Phone & Intake Notes" }), noteIn]),
        el("div", { class: "field" }, [el("label", { text: "4. Website Link (Optional)" }), urlIn])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Cancel", onClick: () => closeShell(true) }),
      el("button", {
        type: "button", class: "btn btn-emerald btn-sm", text: "Save Local Resource \u2713",
        onClick: () => {
          const res = addCustomAidPartner({ name: nameIn.value, category: catSel.value, note: noteIn.value, url: urlIn.value });
          if (!res.ok) { showToast(res.message); return; }
          closeShell(true);
          showToast("Added " + res.record.name + " to Community Resources & Playbooks \u2713");
          if (typeof onSaved === "function") onSaved();
          notify();
        }
      })
    ]
  });
}

function renderCommunityResourcesSection(container) {
  const host = el("div", { id: "l2-community-resources-panel" });
  container.appendChild(host);
  const draw = () => {
    clear(host);
    const partners = getAidPartners(getChurchDNA());
    const pack = resolveRegionalSeedPack(getChurchDNA(), getConfig(), getTenant());
    const badgeCls = { Open: "badge badge-emerald", Thin: "badge badge-amber", Full: "badge badge-rose" };
    const statusText = { Open: "Capacity: Open", Thin: "Capacity: Limited", Full: "Capacity: Closed/Full" };
    host.append(
      el("div", { class: "card card-harbor card-spaced" }, [
        el("div", { class: "card-head" }, [
          el("div", {}, [
            el("h2", { text: "\u{1F3D8}\uFE0F Community Resources & Local 211 (" + pack.cityLabel + ", " + pack.stateCode + ")" }),
            el("p", { class: "muted", text: "Live agency capacity synced automatically to Member Crisis Playbooks and your Community Map." })
          ]),
          el("div", { class: "stack-row" }, [
            el("a", { class: "btn btn-neutral btn-sm", href: pack.state211Url, target: "_blank", rel: "noopener noreferrer", text: pack.stateCode + " 211 \u2197" }),
            el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "+ Add Local Resource", onClick: () => openAddCommunityResourceSheet(draw) })
          ])
        ]),
        el("div", { class: "data-list block-gap-sm" }, partners.map(p =>
          el("div", { class: "data-row community-res-row" }, [
            el("div", { class: "community-res-info" }, [
              el("div", { class: "stack-row" }, [
                el("strong", { text: p.name + " (" + p.category + ")" }),
                el("span", { class: badgeCls[p.status] || "badge", text: statusText[p.status] || ("Capacity: " + p.status) })
              ]),
              el("p", { class: "muted", text: p.note + " \u00B7 Last Referral Outcome: " + (p.lastOutcome || "Not logged") })
            ]),
            el("div", { class: "community-res-actions", role: "group", "aria-label": "Log referral outcome for " + p.name }, [
              el("span", { class: "community-res-act-lbl muted", text: "Log outcome:" }),
              ...["Connected \u2713", "Waitlisted", "Closed Door"].map(out =>
                el("button", {
                  type: "button",
                  class: p.lastOutcome === out ? "btn btn-amber btn-sm" : "btn btn-neutral btn-sm",
                  text: out,
                  onClick: () => {
                    recordAidOutcome(p.id, out);
                    showToast(p.name + " marked " + out + " \u2014 synced to Playbooks & Map \u2713");
                    draw();
                    notify();
                  }
                })
              )
            ])
          ])
        ))
      ])
    );
    renderPublicAidMultiplierChecklistCard(host);
  };
  draw();
}

function renderCareFundAndAid(container, sectionMode = "all") {
  const careFundTerm = getTerm("careFund", "Care Fund");
  if (!renderDelegationGate(container, "careFund", careFundTerm + " & Resources")) return;
  if (sectionMode === "resources") {
    renderCommunityResourcesSection(container);
    return;
  }
  const vouchers = getVouchers();
  const assets = getMemberAssetsSummary();
  container.appendChild(el("div", { class: "card card-amber card-spaced" }, [
    el("div", { class: "card-head" }, [
      el("div", {}, [
        el("h2", { text: "Direct-to-Store & Business Vouchers" }),
        el("p", { class: "muted", text: "Closed-loop vendor audit trail \u00B7 " + assets.motelOwners + " commercial motel partner(s) on file." })
      ]),
      el("div", { class: "stack-row" }, [
        makeHowLinkBtn("fm_vouchers", "Voucher Rules"),
        el("button", { type: "button", class: "btn btn-amber btn-sm", text: "+ Issue Direct Voucher", onClick: openIssueVoucherSheet })
      ])
    ]),
    el("div", { class: "data-list block-gap-sm" }, vouchers.slice(0, 6).map(v =>
      el("div", { class: "data-row" }, [
        el("div", {}, [
          el("strong", { text: v.code + " \u00B7 $" + (v.amountCents / 100).toFixed(2) + " \u2014 " + v.vendorName + " (" + (v.payeeState || getActiveStateCode()) + ")" }),
          el("p", { class: "muted", text: v.householdLabel + " \u00B7 Approved by " + v.approver1 + " & " + v.approver2 + " \u00B7 " + v.createdAt })
        ]),
        el("span", { class: "badge badge-emerald", text: v.status })
      ])
    ))
  ]));
  if (sectionMode === "all") renderWave4CareFundStewardshipCard(container);
  renderVendorDirectBenevolenceCard(container);
  renderBenevolenceVault(container);
  if (sectionMode === "all") renderCommunityResourcesSection(container);
}

// ===== 9. CARE WATCH & VISIT LOOPS =====
function renderDriftWorkspace(container, sectionMode = 'all') {
  if (!renderDelegationGate(container, 'driftWatch', 'Care Watch & Visits')) return;

  const warmCues = Object.values(getWarmTouchCues());
  renderVisitLoopsCard(container);
  renderDailyPrayerPromptCard(container);
  if (sectionMode === 'visits') return;

  const driftWrap = el('div', { id: 'l2-drift' });
  container.appendChild(driftWrap);
  renderShepherdsWatch(driftWrap);

  container.appendChild(el('div', { id: 'l2-cues', class: 'card card-harbor block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Ongoing Check-Ins & Care Helper Continuity Cues' }),
      el('span', { class: 'badge badge-harbor', text: `${warmCues.length} Active Cues` })
    ]),
    el('p', { class: 'muted', text: '1-line logistical cues handed forward by Care Helpers so no family has to repeat practical instructions.' }),
    warmCues.length
      ? el('div', { class: 'data-list block-gap-sm' }, warmCues.map(c =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: `${c.householdName} (${c.loggedAt})` }),
              el('p', { class: 'muted', text: c.cue || 'Care touch logged.' })
            ])
          ])
        ))
      : el('p', { class: 'muted block-gap-sm', text: 'No new Care Helper cues logged yet today.' })
  ]));
}

// ===== 10. SQUADS, WEEKEND COVERAGE & FIELD OPS =====
function renderFieldOpsWorkspace(container, sectionMode = 'all') {
  if (!renderDelegationGate(container, 'teamCoverage', 'Teams & Weekend Coverage')) return;

  const tenant = getTenant();
  if (sectionMode === 'all') {
    renderAcuityCapacityBalancerCard(container);
    renderShiftShuffler(container);
  }

  container.appendChild(el('div', { id: 'l2-huddle', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Field Guides, Verbal Opt-Outs & Outreach Staging' }),
      el('span', { class: 'badge badge-amber', text: 'Print or Launch' })
    ]),
    el('p', { class: 'muted', text: 'One-tap tools for 10-minute Sunday huddles, outreach staging boards, zero-name school supply bridges, household rebuild plans, and immediate verbal/email text opt-outs.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '10-Min Huddle & Welcome QR', onClick: () => openHuddlePackSheet(tenant) }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '6 Day-Of Staging Boards', onClick: openFieldBoardsSheet }),
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Zero-Name School Supply Bridge', onClick: () => openZeroNameSchoolBridge() }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '4-Stage Household Rebuild Plan', onClick: openRestorationRoadmapSheet }),
      el('button', { type: 'button', class: 'btn btn-rose-outline btn-sm', text: 'Log Verbal / Email Text Opt-Out', onClick: openVerbalTcpaOptOutSheet })
    ])
  ]));
  if (sectionMode === 'huddle') return;
  renderScreeningExpiryRadar(container);
  renderSafetyAndContinuity(container);
  const manualWrap = el('div', { id: 'l2-manual' });
  container.appendChild(manualWrap);
  renderFieldManualSection(manualWrap);
}

export function renderLayer2(container, tabId) {
  const queue = Array.isArray(state.careQueue) ? state.careQueue : [];
  const openQ = queue.filter(q => q.status === "open" || q.status === "triage_hold");
  const isDefaultQueueTab = !tabId || tabId === "active" || tabId === "queue";

  if (isDefaultQueueTab) {
    renderStatusPulseStrip(container, [
      { icon: "🔔", value: openQ.length, label: "Waiting Now", tone: openQ.length ? "amber" : "", onClick: () => setTab("active") },
      { icon: "🏮", value: "Watch", label: "Shepherd’s Watch", onClick: () => openMountedComponentSheet({ title: "🧭 Shepherd’s Watch — Gentle Rhythm Check-Ins", wideView: true, skipAutoTabs: true, renderFn: b => renderShepherdsWatch(b) }) },
      { icon: "📖", value: "Guides", label: "Hard Seasons", onClick: () => openMountedComponentSheet({ title: "📖 Walking Through Hard Seasons & Sermon Bridge", wideView: true, skipAutoTabs: true, hideDefaultDone: true, renderFn: b => renderCareDeskShepherdsShelfSheet(b) }) },
      { icon: "✨", value: "Unpack", label: "Quick Unpack", onClick: () => openMountedComponentSheet({ title: "✨ + Quick Unpack & Launch Ignition", wideView: true, skipAutoTabs: true, hideDefaultDone: true, renderFn: b => renderQuickUnpackAndIgnitionSheet(b) }) },
      { icon: "🧩", value: "Tools", label: "Your Tools", onClick: () => openMountedComponentSheet({ title: "🧩 Your Current Tools (Clean-Fit)", wideView: true, skipAutoTabs: true, hideDefaultDone: true, renderFn: b => renderYourCurrentToolsSheet(b) }) },
      { icon: "🤲", value: "Direct", label: "Care Fund", onClick: () => setTab("carefund") },
      { icon: "🛡️", value: "100%", label: "Screenings", onClick: () => setTab("fieldops") }
    ]);
    const urgentItem = openQ.find(q => q.category === "crisis" || q.status === "triage_hold");
    container.appendChild(el("div", { class: "care-desk-safety-strip block-gap-sm", id: "v307-safety-quick-strip" }, [
      el("button", { type: "button", class: "btn btn-rose btn-sm", id: "v307-one-tap-safety-btn", text: "\u{1FA7A} 1-Tap Safety & AED Card", onClick: () => openChurchSafetyCompanionCard() }),
      el("button", { type: "button", class: "btn btn-harbor btn-sm", id: "v307-community-resources-btn", text: "\u{1F3D8}\uFE0F Community Resources (211)", onClick: () => openMountedComponentSheet({ title: "Community Resources & Local 211", wideView: true, skipAutoTabs: true, renderFn: b => renderCareFundAndAid(b, "resources") }) }),
      urgentItem ? el("button", { type: "button", class: "btn btn-amber btn-sm", text: "\u{1F6A8} Urgent: " + String(urgentItem.label || "Review Needed").slice(0, 34) + " \u2192", onClick: () => openMountedComponentSheet({ title: "Open Care Requests", wideView: true, skipAutoTabs: true, renderFn: b => renderActiveQueue(b, "queue") }) }) : null
    ].filter(Boolean)));
    renderTodayPillIfNeeded(container, { spaceLabel: "Care Desk" });
    renderDay1StarterAndMemberEyesBar(container);
  }

  if (tabId === "carefund") {
    renderTwoLinePriorityList(container, {
      heading: "Pending Utility & Landlord Verifications",
      emptyTitle: "No Pending Utility or Rent Bills",
      emptyHint: "Open Verify Utility or Landlord below when a household faces a shutoff or lease bill.",
      rows: [
        { isDemoSeed: true, icon: "🧾", title: "Metro Electric Utility · CASE-4812", meta: `$584.00 verified · Awaiting 2nd ${getChurchDNA().polity?.careLead || 'Care Lead'} approval`, pill: "1 Key Left", pillClass: "badge-amber", onClick: () => openMountedComponentSheet({ title: "Verify Utility or Landlord Bill", skipAutoTabs: true, renderFn: b => renderWave4CareFundStewardshipCard(b) }) },
        { isDemoSeed: true, icon: "💡", title: "County Utility Grant Match · REF-2401", meta: "Warm agency handoff active · Backstop armed", pill: "5x Aid", pillClass: "badge-emerald", onClick: () => openMountedComponentSheet({ title: "5x Public Aid & Veteran Bridge", skipAutoTabs: true, renderFn: b => { renderFiduciaryQboAplosAndResourceMultiplierDrawer(b); const d = b.querySelector("details"); if (d) d.open = true; } }) }
      ]
    });
    /* R5-W3A-CAREFUND */
    renderGuiTileShelf(container, {
      shelfTitle: "Relief, Grants & Volunteer Safety",
      tiles: [
        { id: "l2-tile-vendor-verify", icon: "\u{1F9FE}", title: "Verify Utility or Rent", hint: "Pay a verified bill in 20 minutes", skipAutoTabs: true, info: "Send a single-use link to a landlord or utility clerk so bills verify directly with zero cash or Social Security numbers.", renderSheet: b => renderWave4CareFundStewardshipCard(b) },
        { id: "l2-community-resources", icon: "\u{1F3D8}\uFE0F", title: "Community Resources", hint: "Live local 211 aid status", wideView: true, skipAutoTabs: true, info: "Check and update live local food pantry, utility/LIHEAP, and 211 housing status synced directly to Member Playbooks.", renderSheet: b => renderCareFundAndAid(b, "resources") },
        { id: "l2-tile-5x-multiplier", icon: "\u{1F4A1}", title: "5x Public Aid Bridge", hint: "Unlock local public aid grants", skipAutoTabs: true, info: "Connect families with heating grants, 12-month utility discounts, senior equipment closets, and veteran benefits before Care Fund dollars run dry.", renderSheet: b => renderPublicAidMultiplierChecklistCard(b) },
        { id: "l2-screening", aliasIds: ["l2-safety-team"], icon: "\u{1F6E1}\uFE0F", title: "Screening Radar", hint: "Upcoming background renewal dates", skipAutoTabs: true, info: "Track volunteer background renewal dates across kids, respite, and driving teams.", renderSheet: b => renderScreeningExpiryRadar(b) },
        { id: "l2-vault", aliasIds: ["l2-vouchers", "l2-partners"], icon: "\u{1F39F}\uFE0F", title: "Vouchers & Treasurer", hint: "Grocery vouchers and accounting export", wideView: true, skipAutoTabs: true, info: "Issue restricted grocery or fuel vouchers, manage 30/60/90-day bridge plans, and export clean accounting ledgers.", renderSheet: b => renderCareFundAndAid(b, 'vouchers') },
        { id: "l2-tile-verified-pass", icon: "\u{1FAAA}", title: "Verified Volunteer Pass", hint: "Local screening attestation for joint events", wideView: true, skipAutoTabs: true, info: "Issue a church-signed screening attestation pass for a verified volunteer (stores zero SSN, birthdate, or CRA report data).", renderSheet: b => renderTrustAndSisterChurchSheet(b) }
      ]
    });

    const readinessDrawer = el("details", { class: "card v285-drawer block-gap-md", id: "l2-reports-readiness-drawer" }, [
      el("summary", { class: "v285-drawer-summary", text: "Monthly Reports & Crisis Readiness (3)" })
    ]);
    const readinessBody = el("div", { class: "block-gap-sm" });
    renderGuiTileShelf(readinessBody, {
      shelfTitle: "Monthly Reports & Crisis Readiness",
      tiles: [
        { id: "l2-tile-early-warning-bi", icon: "\u{1F4CA}", tone: "harbor", shape: "square", badge: "Monthly", badgeClass: "badge-harbor", title: "Monthly Care Recap & Capacity Check", hint: "Monthly summary for your board", wideView: true, skipAutoTabs: true, info: "Review anonymous Care Recap counts, copy your board summary, run a volunteer capacity check, or download an offline church binder.", renderSheet: b => renderCarePulseAndStressTestSheet(b) },
        { id: "l2-tile-macro-resilience", icon: "\u{1F6DF}", tone: "amber", shape: "shield", badge: "6 Plans", badgeClass: "badge-amber", title: "Storm & Extended Outage Hub", hint: "Stage extended outage readiness", wideView: true, skipAutoTabs: true, info: "Stage 5-to-21-day power outage or community crisis plans and log active disaster volunteer hours (FEMA PAPPG v5.0).", renderSheet: b => renderMacroResilienceAndWarmSlipSheet(b) },
        { id: "l2-tile-frontier-presence", icon: "\u26C8\uFE0F", title: "Emergency Porch & Offline Sync", hint: "Launch a storm porch in sixty seconds", skipAutoTabs: true, info: "Activate a 60-second Emergency Pop-Up Porch, check local hazard alerts, and sync offline care packets.", onOpen: () => openFrontierPresenceHubSheet() }
      ]
    });
    readinessDrawer.appendChild(readinessBody);
    container.appendChild(readinessDrawer);
    return;
  }

  if (tabId === "drift") {
    renderGuiTileShelf(container, {
      shelfTitle: "Shepherd’s Watch, Hospital Visits & Homebound Care",
      tiles: [
        { id: "l2-tile-polity-studio", icon: "🌍", tone: "harbor", shape: "circle", badge: "Global Studio", badgeClass: "badge-harbor", title: "Church Style, Crisis Guides & Lifelines", hint: "Customize polity presets and local crisis lines", wideView: true, skipAutoTabs: true, info: "Choose from five church governance presets, switch country or regional crisis lifelines, set cultural vigil or urban apartment drop styles, and localize any crisis playbook.", renderSheet: b => renderPolityAndPlaybookStudioSheet(b, CRISIS_PLAYBOOKS_32) },
        { id: "l2-tile-shepherds-shelf", icon: "📖", tone: "emerald", shape: "circle", badge: "Hard Seasons", badgeClass: "badge-emerald", title: "Walking Through Hard Seasons & Sermon Bridge", hint: "Curate crisis playbooks for your church", wideView: true, skipAutoTabs: true, info: "Review AI-drafted resources across all " + CRISIS_PLAYBOOKS_32.length + " crisis guides (nothing publishes without pastor approval) and publish Sunday-to-Monday steps.", renderSheet: b => renderCareDeskShepherdsShelfSheet(b) },
        { id: "l2-tile-honest-questions", icon: "❓", tone: "harbor", shape: "circle", badge: "Pastor FAQ", badgeClass: "badge-harbor", title: "Honest Questions & Church FAQ", hint: "Answer member questions in your own voice", wideView: true, skipAutoTabs: true, info: "Review anonymous or private Bible and Monday-faith questions from members and publish answers to your church Q&A shelf.", renderSheet: b => renderCareDeskHonestQuestionsSheet(b) },
        { id: "l2-tile-current-tools", icon: "🧩", tone: "harbor", shape: "square", badge: "Clean-Fit", badgeClass: "badge-harbor", title: "Your Current Tools", hint: "Choose what runs in Splice or links out", wideView: true, skipAutoTabs: true, info: "Run Announcements, Events, and Sunday Connect Cards inside Splice, mirror a public calendar link, or tuck them away so there is zero overlap.", renderSheet: b => renderYourCurrentToolsSheet(b) },
        { id: "l2-tile-quick-unpack", icon: "✨", tone: "emerald", shape: "circle", badge: "No Double-Typing", badgeClass: "badge-emerald", title: "Quick Unpack & Launch Ignition", hint: "Turn a pasted bulletin or photo into drafts", wideView: true, skipAutoTabs: true, info: "Paste a weekly bulletin, forwarded text, or snap a paper clipboard photo to stage announcements, events, and sermon steps for 1-tap approval.", renderSheet: b => renderQuickUnpackAndIgnitionSheet(b) },
        { id: "l2-tile-shepherds-shield", icon: "🛡️", tone: "amber", shape: "shield", badge: "ECFA 2027", badgeClass: "badge-amber", title: "Pastor & Leader Care Plan (ECFA 2027)", hint: "Co-create a board-approved leader care plan", wideView: true, skipAutoTabs: true, info: "Quarterly 5-question elder check-in, 30-day bottleneck delegation audit, and printable annual Leader Care Plan for board minutes.", renderSheet: b => renderShepherdsShieldSheet(b) },
        { id: "l2-drift", aliasIds: ["l2-drift-radar"], icon: "🏮", title: "Shepherd’s Watch", hint: "Warm check-ins when someone steps back", badge: "Rest-Safe", badgeClass: "badge-emerald", wideView: true, skipAutoTabs: true, info: "Notice quiet stepping back from tables or serving early — honors 2-of-5 Sundays, shift work, and Quiet Weeks with zero attendance scoring.", renderSheet: b => renderShepherdsWatch(b) },
        { id: "l2-visit-loops", aliasIds: ["l2-pray-today", "l2-loops"], icon: "💐", title: "Hospital Visit Pairs", hint: "2-person hospital and rehab visits", wideView: true, skipAutoTabs: true, info: "Coordinate paired hospital or rehab visit schedules and today’s household prayer focus.", renderSheet: b => renderDriftWorkspace(b, 'visits') },
        { id: "l2-cues", icon: "🏥", title: "Walk-In Care Stories", hint: "10-second family history before visiting", skipAutoTabs: true, info: "Leader-only household care story timelines so nobody has to repeat a painful update.", renderSheet: b => renderWalkInBriefsOnly(b) },
        { id: "l2-tile-concentric-rings", icon: "⭕", title: "Support Circles Around a Home", hint: "Map natural circles of local support", skipAutoTabs: true, info: "Build household care from the inside out across 4 concentric rings: inner circle, street neighbors, church care team, and local community bridges.", onOpen: () => openConcentricRingsSheet() },
        { id: "l2-tile-care-transitions", icon: "🕊️", title: "Hospital & Grief Transitions", hint: "Calm handoffs for hospital return or loss", skipAutoTabs: true, info: "Coordinate closed-loop CARE-PASS handoffs, 48-hour hospital return landing strips, Day-16 second-wind checks, T-6 rescue bench, and the Deceased-Member Dignity Guard.", onOpen: () => openCareTransitionsHubSheet() },
        { id: "l2-tile-shutin-cards", icon: "🕯️", title: "Homebound Card Sheet", hint: "Printable cards for homebound members", skipAutoTabs: true, info: "Coordinate monthly visits and 4-up handwritten cards for nursing-home and deployed members.", renderSheet: b => renderShutInFlockOnly(b) }
      ]
    });
    return;
  }

  if (tabId === "fieldops") {
    /* R5-W3A-FIELDOPS */
    renderGuiTileShelf(container, {
      shelfTitle: "1. Sunday & Weekly Team Coverage",
      tiles: [
        { id: "l2-shuffler", icon: "\u{1F5D3}\uFE0F", title: "Sunday & Team Coverage", hint: "Balance Sunday team coverage", wideView: true, skipAutoTabs: true, info: "Manage Sunday swaps, verified backups, and handoff notes while enforcing background checks and 2-adult rules automatically.", renderSheet: b => renderShiftShuffler(b) },
        { id: "l2-tile-audio-huddle", icon: "\u{1F3A7}", title: "10-Min Team Huddle", hint: "Hands-free brief and huddle timer", skipAutoTabs: true, info: "Listen to a 3-minute audio brief and run a focused 10-minute weekly Care Team huddle.", renderSheet: b => renderHandsFreeAudioBriefAndHuddleBar(b) },
        { id: "l2-huddle", icon: "\u{1F4CB}", title: "Sunday Lobby & TV Display", hint: "Run Sunday lobby tools", wideView: true, skipAutoTabs: true, info: "Launch 10-minute huddle QR packs, lobby TV display, day-of outreach boards, or immediate verbal text opt-outs.", renderSheet: b => renderFieldOpsWorkspace(b, 'huddle') },
        { id: "l2-safety-team", icon: "\u{1F9BA}", title: "Sunday Lobby Safety", hint: "Weekend safety lead and insurance records", skipAutoTabs: true, info: "Coordinate Sunday lobby safety presence and printable annual insurance readiness summaries.", renderSheet: b => renderSafetyAndContinuity(b) }
      ]
    });
    renderGuiTileShelf(container, {
      shelfTitle: "2. Guest, Partner & Print Bridges",
      tiles: [
        { id: "l2-tile-visit-threshold-nfc", icon: "\u{1F440}", tone: "emerald", shape: "circle", badge: "Welcome", badgeClass: "badge-emerald", title: "Guest & Event Links (QR / NFC)", hint: "Share Sunday welcome links", wideView: true, skipAutoTabs: true, info: "Share your zero-tracking visitor peek link for Sunday guests and VBS, and copy NFC sticker deep links.", renderSheet: b => renderVisitThresholdAndNfcSheet(b) },
        { id: "l2-tile-trust-network", icon: "\u{1F91D}", tone: "emerald", shape: "shield", badge: "Backup", badgeClass: "badge-emerald", title: "Partner Church Backup", hint: "Share 1 anonymous favor during a surge", wideView: true, skipAutoTabs: true, info: "Link with a nearby partner church to share 1 anonymous favor when your team is stretched thin — zero member lists shared.", renderSheet: b => renderTrustAndSisterChurchSheet(b) },
        { id: "l2-tile-paper-landline", icon: "\u{1F5A8}\uFE0F", title: "Print Kits & Landlines", hint: "Printable care cards for paper households", skipAutoTabs: true, info: "Print Avery 5160 labels, pocket cards, tabletop pew sheets, and coordinate landline households.", onOpen: () => openPaperAndLandlineKitSheet() },
        { id: "l2-manual", icon: "\u{1F4D8}", title: "Care Field Manual", hint: "10 plain-English 1-page guides", skipAutoTabs: true, info: "Printable 1-page Care Team guides for hospital visits, grief support, allergy safety, and healthy boundaries.", renderSheet: b => renderFieldManualSection(b) }
      ]
    });
    return;
  }

  // Default Tab: Daily Triage (Unwelded, Zero Mystery Tabs!)
  renderTwoLinePriorityList(container, {
    heading: "Needs Attention Today",
    emptyTitle: "Care Desk Is Clear Today",
    emptyHint: "New practical requests, front-desk phone calls, and backup alerts appear right here.",
    rows: [...getStagedV29CareRows(), ...(openQ.length
      ? openQ.slice(0, 3).map(item => ({
          icon: item.category === "crisis" ? "🚨" : "🤝",
          title: item.label || "Open Care Request",
          meta: `${item.tier || "Care Team"} · Tap to assign`,
          pill: item.status === "triage_hold" ? "Held" : "Open",
          pillClass: item.category === "crisis" ? "badge-rose" : "badge-amber",
          onClick: () => openMountedComponentSheet({ title: "Open Care Requests", wideView: true, skipAutoTabs: true, renderFn: b => renderActiveQueue(b, 'queue') })
        }))
      : [
          { isDemoSeed: true, icon: "🍲", title: "Week-2 Recovery Meal Check", meta: "East Area · 2 open dinner spots this week", pill: "Week 2", pillClass: "badge-amber", onClick: () => openMountedComponentSheet({ title: "Morning Care Shortlist", sundayFirstNote: (() => { const g = getSundayStaffingGapSummary(); return g.openSlots > 0 ? `Sunday First: ${g.openSlots} open core team slot${g.openSlots === 1 ? '' : 's'} (${g.shortTeams[0].ministry})` : 'Sunday First: All core Sunday teams covered'; })(), skipAutoTabs: true, renderFn: b => renderCareDeskInboxZeroCard(b) }) }
        ])]
  });

  renderGuiTileShelf(container, {
    shelfTitle: "Daily Care Team Tools",
    tiles: [
      { id: "l2-queue", icon: "📋", title: "Open Care Requests", hint: "Assign or cover today’s neighbor needs", wideView: true, skipAutoTabs: true, info: "Review open care requests, check 8-hour unclaimed backups, and match nearby helpers.", renderSheet: b => renderActiveQueue(b, 'queue') },
      { id: "l2-desk-community-resources", icon: "\u{1F3D8}\uFE0F", title: "Community Resources", hint: "Live local 211 aid status", wideView: true, skipAutoTabs: true, info: "Live local food shelves, utility grants, and housing partners synced across Care Desk and Member Playbooks.", renderSheet: b => renderCareFundAndAid(b, "resources") },
      { id: "l2-guest-bridge", aliasIds: ["l2-goodnews-review"], icon: "👋", title: "Newcomers & Good News", hint: "Welcome 90-day guests and praise notes", wideView: true, skipAutoTabs: true, info: "Pair first-90-day visitors with a table sponsor and approve Good News notes for privacy.", renderSheet: b => renderActiveQueue(b, 'newcomers') },
      { id: "l2-valley", aliasIds: ["l2-safety-flags"], icon: "🤝", title: "Peer Intros & Check-Outs", hint: "Warm peer intros and safety flags", wideView: true, skipAutoTabs: true, info: "Review walked-this-road peer introductions, helper continuity cues, and sealed safety flags.", renderSheet: b => renderActiveQueue(b, 'followups') },
      { id: "l2-tile-standalone-lookup", icon: "🏠", title: "Household Area Directory", hint: "Quick lookup for neighborhood areas", info: "Look up household areas and small groups directly from Care Team Desk.", onOpen: () => openStandaloneCareOsSheet() },
        { id: "l2-tile-phone-stories", icon: "☎️", title: "20-Sec Phone Intake", hint: "Log a front-desk caller in seconds", onOpen: () => openSecretaryPhoneIntakeSheet() },
      { id: "l2-tile-ask-catch", icon: "📸", title: "Lobby Note & Bulletin", hint: "Turn a quick note or photo into care", skipAutoTabs: true, info: "Capture a 10-second hallway note, snap a paper bulletin photo, or search Care Desk in plain words.", renderSheet: b => renderAskCareDeskAndLobbyCatchBar(b) },
      { id: "l2-tile-jump-drift", icon: "🏮", title: "Shepherd’s Watch", hint: "Warm check-ins when someone steps back", wideView: true, skipAutoTabs: true, info: "Spot quiet stepping back early while honoring shift work and rest weeks.", renderSheet: b => renderShepherdsWatch(b) },
      { id: "l2-tile-care-control", icon: "🎛️", title: "Care Routing Dial", hint: "Set which needs route to pastors", skipAutoTabs: true, info: "Choose how each care category routes between pastors and Care Team leads.", renderSheet: b => renderShepherdInvolvementDialCard(b, { isOrdainedPastor: false }) },
      { id: "l2-tile-role-health", icon: "📈", title: "7-Role Ministry Health", hint: "13-week care trends for leaders", skipAutoTabs: true, info: "View 13-week ministry health across 7 leader lenses and print a 1-page summary.", renderSheet: b => renderSevenRolePastoralAnalyticsCard(b) }
    ]
  });
}

const DAY1_CHECKLIST_KEY = 'splice_day1_checklist_v1';

function renderDay1StarterAndMemberEyesBar(container) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();
  const dna = getChurchDNA();
  const pack = resolveRegionalSeedPack(dna, cfg, tenant);
  const churchLabel = String(tenant?.name || cfg.churchNameOverride || cfg.churchName || dna.churchName || "Your Church").trim();
  const rawCity = String(cfg.cityOverride || cfg.city || dna.city || tenant?.city || "").replace(/,\s*[A-Z]{2}$/i, "").replace(/\(Sample\)/gi, "").trim();
  const rawState = String(cfg.stateCodeOverride || dna.stateCode || tenant?.stateCode || "").trim().toUpperCase();
  const rawZip = String(cfg.zipCode || cfg.churchZip || dna.zipCode || tenant?.zipCode || "").trim();
  const getOrigin = () => (typeof window !== "undefined" && window.location?.origin && /^https?:/i.test(window.location.origin)) ? window.location.origin : "https://www.splicetogether.com";

  // State 1 (Demo Mode Only): 45-Sec 3-Beat Live Scenario Strip + Board Deep Links (Upgrade #8)
  if (cfg.practiceMode) {
    const origin = getOrigin();
    const slugParam = encodeURIComponent(tenant?.id || "church");
    const runScenarioBeat = key => {
      const scenarios = {
        surgery: {
          id: "demo_scen_surgery",
          title: "Hospital Discharge Meal Tide (45-Sec Cause & Effect)",
          steps: [
            { label: "1. Member Taps Porch (20 Sec, Zero Stigma)", detail: "Family taps Meal & Care Train with nut-free cooler note ? street address withheld until claimed." },
            { label: "2. Nearby Helper Claims in Lane (Zero Staff Texts)", detail: "2 neighbors claim Tue & Thu dinner drops; address auto-purges 7 days post-drop." },
            { label: "3. Calm 1-Line Summary on Shepherd Desk", detail: "Pastor sees Covered on Monday Brief without fielding a single coordination text." }
          ],
          queueItem: { id: "demo_scen_surgery", label: "[Scenario] Post-Surgery 14-Day Meal Tide (North Area)", category: "meals", tier: pack.backupLeader + " Matched", status: "open" }
        },
        sabbath_utility: {
          id: "demo_scen_utility",
          title: "Friday 4 PM Utility Shutoff During Pastor Sabbath",
          steps: [
            { label: "1. Friday 4:10 PM Shutoff Notice", detail: "Single-parent household requests emergency electric shutoff bridge." },
            { label: "2. Pastoral Sabbath Shield Holds & Routes to Backup", detail: "Pastor Friday Sabbath stays 100% undisturbed ? auto-routes to " + pack.backupLeader + " & 2nd signer." },
            { label: "3. Direct-to-Utility Verify + 5x LIHEAP Grant", detail: "48-hr utility hold placed directly with clerk (zero cash) + " + pack.stateCode + " LIHEAP intake queued." }
          ],
          queueItem: { id: "demo_scen_utility", label: "[Scenario] Friday 4 PM Electric Shutoff (Routed Around Sabbath)", category: "help", tier: "Dual-Signer Direct Verify", status: "open" }
        },
        quiet_drift: {
          id: "demo_scen_drift",
          title: "3-Week Quiet Stepping Back (Zero Attendance Police)",
          steps: [
            { label: "1. Personal Rhythm Baseline Check", detail: "Honors 2-of-5 Sundays, shift work, and split custody ? notices 4+ weeks below their own normal rhythm." },
            { label: "2. Group Friend Sends No-Pressure Coffee Note", detail: "Best messenger sends a warm, unhurried check-in with no pressure to reply." },
            { label: "3. Caught in Weeks, Not 9 Months Later", detail: "If hurting, 1 tap routes a private pastoral coffee request; if traveling, space is honored." }
          ],
          queueItem: { id: "demo_scen_drift", label: "[Scenario] Warm Friend Check-In Queued (Rhythm Shift)", category: "care", tier: "Shepherd\u2019s Watch", status: "open" }
        }
      };
      const sc = scenarios[key] || scenarios.surgery;
      if (Array.isArray(state.careQueue) && !state.careQueue.some(q => q.id === sc.queueItem.id)) {
        state.careQueue.unshift(sc.queueItem);
      }
      openSheet({
        title: sc.title,
        subtitle: "Live walkthrough inside " + churchLabel + " \u00B7 Zero real messages sent",
        bodyNodes: [el("div", { class: "data-list" }, sc.steps.map(st => el("div", { class: "card" }, [el("strong", { text: st.label }), el("p", { class: "muted block-gap-xs", text: st.detail })])))],
        footerNodes: [
          el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Clear Scenario Item", onClick: () => { if (Array.isArray(state.careQueue)) { const idx = state.careQueue.findIndex(q => q.id === sc.queueItem.id); if (idx >= 0) state.careQueue.splice(idx, 1); } closeShell(true); setTab("active"); showToast("Scenario item cleared \u2713"); } }),
          el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "See It Live on Care Desk \u2192", onClick: () => { closeShell(true); setTab("active"); } })
        ]
      });
    };
    const copyBoardLink = async (lens, label) => {
      const url = origin + "/?church=" + slugParam + "&ops=1&board_lens=" + lens;
      try { await navigator.clipboard?.writeText(url); } catch {}
      showToast("Copied " + label + " deep link (" + url + ") \u2713");
    };
    container.appendChild(el("section", { class: "card card-amber card-spaced demo-scenario-bar", id: "v307-demo-scenario-bar" }, [
      el("div", { class: "wp-hero-top" }, [el("div", {}, [el("span", { class: "badge badge-amber", text: "45-Sec Live Scenarios" }), el("strong", { class: "block-gap-xs", text: " Watch How a Real Week Unfolds (Zero Pastor Burnout)" })])]),
      el("div", { class: "stack-row block-gap-xs" }, [
        el("button", { type: "button", class: "chip-btn chip-compact", text: "\u25B6 1. Surgery Meal Tide", onClick: () => runScenarioBeat("surgery") }),
        el("button", { type: "button", class: "chip-btn chip-compact", text: "\u25B6 2. Friday Shutoff (Sabbath Safe)", onClick: () => runScenarioBeat("sabbath_utility") }),
        el("button", { type: "button", class: "chip-btn chip-compact", text: "\u25B6 3. 3-Wk Quiet Drift", onClick: () => runScenarioBeat("quiet_drift") })
      ]),
      el("div", { class: "stack-row block-gap-xs" }, [
        el("span", { class: "muted demo-share-lbl", text: "Send to Board:" }),
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "For Treasurer \u2197", onClick: () => copyBoardLink("treasurer", "For Our Treasurer") }),
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "For Security Elder \u2197", onClick: () => copyBoardLink("security", "For Security & Legal") }),
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "For Pastor \u2197", onClick: () => copyBoardLink("pastor", "For Lead Pastor") })
      ])
    ]));
  }

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(DAY1_CHECKLIST_KEY) || "{}") || {}; } catch { saved = {}; }
  const persist = () => {
    if (saved.words && saved.test_ask && saved.sunday_qr) saved._collapsed = true;
    try { localStorage.setItem(DAY1_CHECKLIST_KEY, JSON.stringify(saved)); } catch {}
  };
  const markStepDone = (id, msg) => { saved[id] = true; persist(); if (msg) showToast(msg); setTab("active"); };
  const getChurchQuerySlug = () => {
    const rawSite = String(dna.websiteUrl || cfg.churchWebsiteUrl || "").replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    if (rawSite) return rawSite;
    if (tenant?.id && tenant.id !== "westbridge") return tenant.id;
    return "";
  };
  const buildInviteUrl = () => { const s = getChurchQuerySlug(); return s ? (getOrigin() + "/?church=" + encodeURIComponent(s)) : (getOrigin() + "/?for-churches=1"); };
  const buildEmbedUrl = () => { const s = getChurchQuerySlug(); return s ? (getOrigin() + "/?embed=1&church=" + encodeURIComponent(s)) : (getOrigin() + "/?embed=1"); };
  const hasSafeTestInQueue = Array.isArray(state.careQueue) && state.careQueue.some(q => q.id === "day1_safe_test" && q.status !== "closed");

  const openViewAndClearSafeTestSheet = () => {
    openSheet({
      title: "[Safe Test] Meal or Errand Check-In",
      subtitle: "Landed cleanly on Care Desk with zero real texts sent",
      bodyNodes: [
        el("div", { class: "data-list" }, [
          el("div", { class: "notice-bar notice-emerald", text: "Rehearsal Verified \u2713 In live use, nearby helpers claim practical favors in their lane while Primary + Backup Care Leads have an 8-hour unclaimed safety net." }),
          el("div", { class: "card" }, [
            el("strong", { text: "Rehearse Across 2 Phones (90 Seconds)" }),
            el("p", { class: "muted block-gap-xs", text: "Copy a 1-time dry-run link for a Care Lead sitting across the table so they can feel a practice request land and clear on their own phone." }),
            el("button", {
              type: "button", class: "btn btn-harbor btn-sm block-gap-xs", text: "\u{1F4F1} Copy 2-Phone Dry-Run Link",
              onClick: async () => {
                const slug = getChurchQuerySlug() || (tenant?.id || "preview");
                const url = getOrigin() + "/?church=" + encodeURIComponent(slug) + "&practice_dryrun=1&door=help";
                try { await navigator.clipboard?.writeText(url); } catch {}
                showToast("Copied 2-Phone Dry-Run link \u2014 text it to 1 Care Lead \u2713");
              }
            })
          ])
        ])
      ],
      footerNodes: [
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Open Full Queue", onClick: () => { closeShell(true); openMountedComponentSheet({ title: "Open Care Requests", wideView: true, skipAutoTabs: true, renderFn: b => renderActiveQueue(b, "queue") }); } }),
        el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Clear Safe Test \u2713", onClick: () => { if (Array.isArray(state.careQueue)) { const idx = state.careQueue.findIndex(q => q.id === "day1_safe_test"); if (idx >= 0) state.careQueue.splice(idx, 1); } closeShell(true); setTab("active"); showToast("Safe test request cleared \u2014 Care Desk is clean \u2713"); } })
      ]
    });
  };

  const steps = [
    {
      id: "words",
      title: "Confirm " + churchLabel + "\u2019s polity, leaders & location",
      doneSummary: "Words & Region Set (" + (rawState || pack.stateCode) + " \u00B7 " + getTerm("careLead", pack.backupLeader) + ")",
      hint: "30 sec \u00B7 1-tap denomination titles, primary/backup leader names & ZIP playbooks",
      actionLabel: "Review & Edit \u2192",
      run: () => {
        const curPastor = getTerm("pastor", dna.polity?.shepherd || "Pastor");
        const curLead = getTerm("careLead", dna.polity?.careLead || "Care Lead");
        const curGroup = getTerm("smallGroup", dna.polity?.smallGroup || "Small Group");
        const curFund = getTerm("careFund", dna.polity?.careFund || "Care Fund");
        const curLang = String(state.lang || "en");
        const pastorIn = el("input", { class: "input", maxlength: "32", value: curPastor, placeholder: "e.g., Lead Pastor, Pastor, Rector" });
        const leadIn = el("input", { class: "input", id: "l2-words-lead-in", maxlength: "32", value: curLead, placeholder: "e.g., Care Lead, Deacon, Elder" });
        const groupIn = el("input", { class: "input", id: "l2-words-group-in", maxlength: "32", value: curGroup, placeholder: "e.g., Small Group, Connect Group" });
        const fundIn = el("input", { class: "input", id: "l2-words-fund-in", maxlength: "32", value: curFund, placeholder: "e.g., Care Fund, Blessing Fund" });
        const primaryNameIn = el("input", { class: "input", maxlength: "48", value: cfg.primaryLeaderName || (pack.isBuiltInMnDemo ? "" : pack.primaryLeader), placeholder: "Primary Pastor / Leader Name" });
        const backupNameIn = el("input", { class: "input", maxlength: "64", value: cfg.backupLeaderName || (pack.isBuiltInMnDemo ? "" : pack.backupLeader), placeholder: "On-Call Care Lead / Backup Name" });
        const cityIn = el("input", { class: "input", id: "l2-words-city-in", maxlength: "48", value: rawCity, placeholder: "City (e.g., Montoursville)" });
        const stateIn = el("input", { class: "input", id: "l2-words-state-in", maxlength: "2", value: rawState, placeholder: "ST" });
        const zipIn = el("input", { class: "input", id: "l2-words-zip-in", maxlength: "10", value: rawZip, placeholder: "ZIP / Postal" });
        const QUICK_POLITIES = [
          { label: "Pastor & Care Team", p: POLITY_PROFILES.non_denom },
          { label: "A/G & Pentecostal", p: POLITY_PROFILES.pentecostal },
          { label: "Pastor & Deacons", p: POLITY_PROFILES.baptist_congregational },
          { label: "Elders & Deacons", p: POLITY_PROFILES.reformed_presbyterian },
          { label: "Clergy & Parish Care", p: POLITY_PROFILES.anglican_episcopal }
        ];
        const polityBar = el("div", { class: "stack-row block-gap-xs" }, QUICK_POLITIES.map(qp =>
          el("button", { type: "button", class: "chip-btn chip-compact", text: qp.label, onClick: () => { if (!qp.p) return; pastorIn.value = qp.p.shepherd; leadIn.value = qp.p.careLead; groupIn.value = qp.p.group; fundIn.value = qp.p.careFund; showToast("Loaded " + qp.label + " titles \u2014 tap Save below"); } })
        ));
        const LOCALES = [["en", "English"], ["es", "Espa\u00F1ol (Spanish)"], ["so", "Soomaali (Somali)"], ["hmn", "Hmoob (Hmong)"], ["vi", "Ti\u1EBFng Vi\u1EC7t (Vietnamese)"], ["ar", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 (Arabic)"], ["ru", "\u0420\u0443\u0441\u0441\u043A\u0438\u0439 (Russian)"], ["zh", "\u4E2D\u6587 (Chinese)"]];
        const langSel = el("select", { class: "select", id: "l2-words-lang-sel", "aria-label": "Primary church language" }, LOCALES.map(([code, lbl]) => el("option", { value: code, text: lbl, selected: code === curLang ? "" : undefined })));
        openMountedComponentSheet({
          title: "Confirm " + churchLabel + "\u2019s Polity, Leaders & Region",
          orientation: "Pick a 1-tap church style or customize any title below \u2014 updates Porch, Playbooks, Vouchers, and Continuity cards live.",
          skipAutoTabs: true, hideDefaultDone: true,
          renderFn: body => {
            body.append(
              el("div", { class: "data-list", id: "l2-words-editor-form" }, [
                el("div", { class: "field" }, [el("label", { text: "1-Tap Church Polity Preset" }), polityBar]),
                el("div", { class: "cols-2 card-grid" }, [el("div", { class: "field" }, [el("label", { text: "Shepherd / Pastor Title" }), pastorIn]), el("div", { class: "field" }, [el("label", { text: "Care Leader Title" }), leadIn])]),
                el("div", { class: "cols-2 card-grid" }, [el("div", { class: "field" }, [el("label", { text: "Group Title" }), groupIn]), el("div", { class: "field" }, [el("label", { text: "Care Fund Title" }), fundIn])]),
                el("div", { class: "cols-2 card-grid" }, [el("div", { class: "field" }, [el("label", { text: "Primary Pastor / Leader Name" }), primaryNameIn]), el("div", { class: "field" }, [el("label", { text: "On-Call / Sabbath Backup Name" }), backupNameIn])]),
                el("div", { class: "field" }, [el("label", { text: "Location & Climate (City, State & 5-Digit ZIP)" }), el("div", { class: "stack-row" }, [cityIn, stateIn, zipIn])]),
                el("div", { class: "field" }, [el("label", { text: "Primary Language" }), langSel])
              ]),
              el("div", { class: "stack-row block-gap-md" }, [
                el("button", {
                  type: "button", id: "l2-words-save-btn", class: "btn btn-emerald btn-sm", text: "Save & Confirm \u2713",
                  onClick: () => {
                    const nextCity = cityIn.value.trim();
                    const nextState = stateIn.value.trim().toUpperCase().slice(0, 2);
                    const nextZip = zipIn.value.trim();
                    updateTenantConfig({
                      terminologyOverrides: { ...(getConfig().terminologyOverrides || {}), pastor: pastorIn.value.trim() || "Pastor", careLead: leadIn.value.trim() || "Care Lead", smallGroup: groupIn.value.trim() || "Small Group", careFund: fundIn.value.trim() || "Care Fund" },
                      ...(primaryNameIn.value.trim() ? { primaryLeaderName: primaryNameIn.value.trim() } : {}),
                      ...(backupNameIn.value.trim() ? { backupLeaderName: backupNameIn.value.trim(), sabbaticalBackupLead: backupNameIn.value.trim() } : {}),
                      ...(nextCity ? { cityOverride: nextCity } : {}),
                      ...(nextState ? { stateCodeOverride: nextState } : {}),
                      ...(nextZip ? { zipCode: nextZip, churchZip: nextZip } : {})
                    });
                    if ((langSel.value || "en") !== state.lang) setLanguage(langSel.value || "en");
                    document.querySelector("[data-close-shell], .sheet-close, .modal-close")?.click();
                    markStepDone("words", churchLabel + " polity, leaders & region saved \u2713");
                  }
                })
              ])
            );
          }
        });
      }
    },
    {
      id: "test_ask",
      title: "Rehearse 1 safe care request (solo or 2-phone dry run)",
      doneSummary: hasSafeTestInQueue ? "Safe Test Active on Desk (Tap to View or Clear)" : "Safe Rehearsal Completed \u2713",
      hint: "60 sec \u00B7 Zero real texts \u2014 feel a request land and clear on Care Desk",
      actionLabel: hasSafeTestInQueue ? "View & Clear on Desk \u2192" : "Run Safe Test \u2192",
      secondaryLabel: "\u{1F4F1} 2-Phone Dry Run",
      run: () => {
        if (!Array.isArray(state.careQueue)) state.careQueue = [];
        if (!state.careQueue.some(q => q.id === "day1_safe_test")) {
          state.careQueue.unshift({ id: "day1_safe_test", label: "[Safe Test] Meal or Errand Check-In", category: "meals", tier: (dna.polity?.careLead || "Care Team") + " Rehearsal", status: "open" });
        }
        saved.test_ask = true;
        persist();
        setTab("active");
        openViewAndClearSafeTestSheet();
      },
      runSecondary: async () => {
        const slug = getChurchQuerySlug() || (tenant?.id || "preview");
        const url = getOrigin() + "/?church=" + encodeURIComponent(slug) + "&practice_dryrun=1&door=help";
        try { await navigator.clipboard?.writeText(url); } catch {}
        markStepDone("test_ask", "Copied 2-Phone Dry-Run link \u2014 share with 1 Care Lead across the table \u2713");
      }
    },
    /* R5-W3A-LAUNCHPAD */
    {
      id: "sunday_qr",
      title: "Share Sunday link, Chair-Back QR, or Church App Tab",
      doneSummary: "Sunday Invite / Church App Tab Ready \u2713",
      hint: "1 min \u00B7 Works standalone via QR or inside Subsplash / Church Center / Tithe.ly",
      actionLabel: "Copy Link",
      secondaryLabel: "Copy Church App Link",
      tertiaryLabel: "Print QR \u2192",
      run: async () => { const url = buildInviteUrl(); try { await navigator.clipboard?.writeText(url); } catch {} markStepDone("sunday_qr", "Sunday invite link copied \u2713"); },
      runSecondary: async () => { const url = buildEmbedUrl(); try { await navigator.clipboard?.writeText(url); } catch {} markStepDone("sunday_qr", "Copied Church App Tab link \u2713"); },
      runTertiary: () => { saved.sunday_qr = true; persist(); openPaperAndLandlineKitSheet(); showToast("Opened printable Chair-Back QR & Pew Sheet kit \u2713"); }
    }
  ];

  const doneCount = steps.filter(st => saved[st.id]).length;
  const allDone = doneCount === steps.length;
  const box = el("details", { class: "card card-spaced launchpad-3state-card" + (allDone ? " is-graduated" : ""), id: "l2-day1-starter-bar", open: saved._expanded === true && !allDone ? "" : undefined });
  box.addEventListener("toggle", () => { saved._expanded = box.open; persist(); });
  const summary = el("summary", { class: "wp-hero-top launchpad-3state-summary" }, [
    el("div", { class: "stack-row" }, [
      el("span", { class: "badge badge-emerald", text: allDone ? "Ready for Sunday \u2713" : ("Setup (" + doneCount + "/3)") }),
      el("strong", { text: allDone ? (churchLabel + " Launchpad Complete") : "3-Step Church Setup" })
    ]),
    el("span", { class: "muted", text: allDone ? "Reopen \u25BE" : "Open \u25BE" })
  ]);
  const list = el("div", { class: "data-list block-gap-sm" });
  steps.forEach((step, idx) => {
    const isDone = Boolean(saved[step.id]);
    const toggleBtn = el("button", {
      type: "button", class: "lp-check-circle" + (isDone ? " is-done" : ""),
      "aria-label": (isDone ? "Mark incomplete: " : "Mark complete: ") + step.title,
      text: isDone ? "\u2713" : String(idx + 1),
      onClick: () => { saved[step.id] = !isDone; persist(); showToast(saved[step.id] ? ("Completed: " + step.title + " \u2713") : "Step reopened"); setTab("active"); }
    });
    if (isDone) {
      list.appendChild(el("div", { class: "data-row lp-row-collapsed" }, [
        el("div", { class: "lp-step-lead" }, [toggleBtn, el("span", { class: "lp-done-text", text: step.doneSummary || step.title })]),
        el("button", { type: "button", class: step.id === "test_ask" && hasSafeTestInQueue ? "btn btn-amber btn-sm" : "btn btn-neutral btn-sm", text: step.id === "test_ask" && hasSafeTestInQueue ? "View & Clear \u2192" : "Edit", onClick: step.run })
      ]));
      return;
    }
    const rowBtns = [el("button", { type: "button", class: "btn btn-emerald btn-sm r5-action-primary", text: step.actionLabel, onClick: step.run })];
    if (step.secondaryLabel && step.runSecondary) rowBtns.push(el("button", { type: "button", class: "btn btn-neutral btn-sm r5-action-secondary", text: step.secondaryLabel, onClick: step.runSecondary }));
    if (step.tertiaryLabel && step.runTertiary) rowBtns.push(el("button", { type: "button", class: "btn btn-neutral btn-sm r5-action-secondary", text: step.tertiaryLabel, onClick: step.runTertiary }));
    list.appendChild(el("div", { class: "data-row lp-row-active" }, [
      el("div", { class: "lp-step-lead" }, [toggleBtn, el("div", {}, [el("strong", { text: step.title }), el("p", { class: "muted", text: step.hint })])]),
      el("div", { class: "stack-row" }, rowBtns)
    ]));
  });
  const actions = el("div", { class: "r5-lp-utilities" }, [
    el("button", { type: "button", class: "btn btn-neutral btn-sm r5-action-utility", text: "\u{1F441}\uFE0F Preview as First-Time Member", onClick: () => { document.documentElement.dataset.largeSimple = "true"; document.documentElement.dataset.memberEyesPreview = "true"; setSpace("porch"); showToast("First-Time Member Preview ON \u2014 tap Desk anytime to return \u2713"); } }),
    el("button", { type: "button", class: "btn btn-neutral btn-sm r5-action-utility", text: "Collapse Setup", onClick: () => { saved._expanded = false; persist(); box.open = false; } })
  ]);
  box.append(summary, list, actions);
  container.appendChild(box);
}


/* R5-W3-STORM-LISTENER */
if (typeof document !== "undefined" && !window.__spliceR5StormHubBound) {
  window.__spliceR5StormHubBound = true;
  document.addEventListener("splice:open-storm-outage-hub", () => {
    openMountedComponentSheet({
      title: "Storm & Extended Outage Hub",
      wideView: true,
      skipAutoTabs: true,
      renderFn: b => renderMacroResilienceAndWarmSlipSheet(b)
    });
  });
}
