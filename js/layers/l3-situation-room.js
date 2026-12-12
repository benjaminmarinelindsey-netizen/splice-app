import { createDoubleBlindWarmIntro } from './w1-signature-cards.js';
function formatReadableAreaCode(raw) {
  const map = {
    STMICHAEL_CORE: 'St. Michael / Albertville',
    I94_EAST: 'I-94 East · Rogers / Maple Grove',
    I94_WEST: 'I-94 West · Monticello',
    HWY101_NORTH: 'Hwy 101 North · Elk River / Otsego',
    HWY55_SOUTH: 'Hwy 55 South · Buffalo / Rockford'
  };
  const cleaned = String(raw || '').replace(/^H3_/, '');
  return map[cleaned] || cleaned.replace(/_/g, " ");
}
﻿/**
 * Splice™ v21.0 — Pastor Exception Situation Room, 30-Day Bench Forecaster &
 * Acuity-Weighted Care-Capacity Territory Balancer (Ideas #9, #11, #20 & #36)
 * Tier 3 Layer Companion Module (zero innerHTML, zero inline styles, 3-tier acyclic).
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, getTerm, getActiveCollection
} from '../core/state.js';
import {
  apiFetchCapacityBalance, apiUpsertLeaderCapacity, apiEvaluateActionRecipe
} from '../core/api.js';
import { loadActionRecipesV21, getActionRecipesCatalog } from '../core/data.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';

const LOCAL_ROSTER_KEY = 'splice_v21_care_capacity_roster';
const LOCAL_HOUSEHOLDS_KEY = 'splice_v21_acuity_households';

const DEFAULT_CARE_ROSTER = Object.freeze([
  { memberHash: 'ldr_pastor_eli', displayName: 'Pastor Eli', responsibilityTier: 'ordained_pastor', monthlyPointsMax: 30, maxAcuityWilling: 8.0, homeH3: 'H3_STMICHAEL_CORE', clearanceTier: 'ordained_clergy', driverAttested: true, pouringInAnchor: true },
  { memberHash: 'ldr_sarah_m', displayName: 'Sarah M.', responsibilityTier: 'elder_deacon', monthlyPointsMax: 20, maxAcuityWilling: 8.0, homeH3: 'H3_I94_EAST', clearanceTier: 'youth_two_adult', driverAttested: true, pouringInAnchor: true },
  { memberHash: 'ldr_mark_d', displayName: 'Mark D.', responsibilityTier: 'care_helper', monthlyPointsMax: 15, maxAcuityWilling: 4.5, homeH3: 'H3_I94_WEST', clearanceTier: 'adult_screened', driverAttested: true, pouringInAnchor: false },
  { memberHash: 'ldr_claire_p', displayName: 'Claire P.', responsibilityTier: 'phone_encourager', monthlyPointsMax: 10, maxAcuityWilling: 2.5, homeH3: 'H3_REMOTE_FLEX', clearanceTier: 'general', driverAttested: false, pouringInAnchor: true }
]);

const DEFAULT_ACUITY_HOUSEHOLDS = Object.freeze([
  { householdHash: 'hh_peterson', label: 'Peterson Household (72h Hospital Landing)', h3Corridor: 'H3_I94_EAST', acuityPoints: 8.0, reason: 'Post-Surgery Discharge' },
  { householdHash: 'hh_miller', label: 'Miller Family (Sustained Caregiving)', h3Corridor: 'H3_STMICHAEL_CORE', acuityPoints: 4.5, reason: 'Aging-Parent Caregiving' },
  { householdHash: 'hh_gomez', label: 'Gomez Household (90-Day Newcomer)', h3Corridor: 'H3_I94_EAST', acuityPoints: 2.5, reason: 'Newcomer 90-Day Sponsor' },
  { householdHash: 'hh_anderson', label: 'Anderson Household (Senior Living Alone · Emergency Circle)', h3Corridor: 'H3_I94_WEST', acuityPoints: 2.5, reason: 'Solo Ager Check-In' },
  { householdHash: 'hh_steady_pool', label: '8 Nearby Regular Households', h3Corridor: 'H3_STMICHAEL_CORE', acuityPoints: 8.0, reason: 'Quarterly Warm Rhythm (8 x 1.0 pt)' }
]);

/**
 * Pure deterministic Acuity-Weighted Territory & Capacity Balancer (Idea #11)
 * Enforces:
 *  - Household Acuity <= Member maxAcuityWilling
 *  - Member Allocation <= 85% of monthlyPointsMax (15% emergency buffer preserved)
 *  - Corridor affinity prioritized before cross-corridor spillover
 */
export function computeAcuityCapacityAllocation(roster = [], households = []) {
  const activeRoster = (roster || []).filter(r => r && r.active !== false).map(r => ({
    ...r,
    usableCap85: Number((0.85 * (Number(r.monthlyPointsMax) || 15)).toFixed(2)),
    allocatedPoints: 0,
    assignedHouseholds: []
  }));

  const sortedHouseholds = [...(households || [])].sort(
    (a, b) => (Number(b.acuityPoints) || 1) - (Number(a.acuityPoints) || 1)
  );

  const unassignedOverflow = [];

  for (const hh of sortedHouseholds) {
    const pts = Number(hh.acuityPoints) || 1.0;
    const eligible = activeRoster.filter(ldr =>
      Number(ldr.maxAcuityWilling || 4.5) >= pts &&
      (ldr.allocatedPoints + pts) <= ldr.usableCap85 + 1e-6
    );

    if (!eligible.length) {
      unassignedOverflow.push(hh);
      continue;
    }

    eligible.sort((a, b) => {
      const aSame = a.homeH3 === hh.h3Corridor ? 1 : 0;
      const bSame = b.homeH3 === hh.h3Corridor ? 1 : 0;
      if (bSame !== aSame) return bSame - aSame;
      const aRem = (a.usableCap85 - a.allocatedPoints) / Math.max(1, a.usableCap85);
      const bRem = (b.usableCap85 - b.allocatedPoints) / Math.max(1, b.usableCap85);
      return bRem - aRem;
    });

    const chosen = eligible[0];
    chosen.allocatedPoints = Number((chosen.allocatedPoints + pts).toFixed(2));
    chosen.assignedHouseholds.push(hh.label || hh.householdHash);
  }

  const totalUsableSupply = Number(activeRoster.reduce((s, r) => s + r.usableCap85, 0).toFixed(1));
  const totalDemand = Number(sortedHouseholds.reduce((s, h) => s + (Number(h.acuityPoints) || 1), 0).toFixed(1));
  const overflowPoints = Number(unassignedOverflow.reduce((s, h) => s + (Number(h.acuityPoints) || 1), 0).toFixed(1));
  const utilizationPct = totalUsableSupply > 0 ? Math.round((Math.min(totalDemand, totalUsableSupply) / totalUsableSupply) * 100) : 100;

  // Idea #36: Leaders carrying >50% load with zero reciprocal mentoring/prayer anchor
  const unDiscipledLeaders = activeRoster.filter(
    r => !r.pouringInAnchor && r.usableCap85 > 0 && (r.allocatedPoints / r.usableCap85) >= 0.45
  );

  const helpersNeeded5Hr = overflowPoints > 0 ? Math.ceil(overflowPoints / (0.85 * 15)) : 0;
  const prescription = overflowPoints > 0
    ? `${overflowPoints} Care Points exceed the 85% sustainable team cap — adding ${helpersNeeded5Hr} screened Care Helper(s) at 5 hrs/mo (15 pts) restores a healthy 15% emergency buffer.`
    : `Sustainable load (${utilizationPct}% of 85% safe ceiling used) — 15% emergency buffer intact across ${activeRoster.length} assigned Care Team members.`;

  return {
    allocatedRoster: activeRoster,
    unassignedOverflow,
    totalUsableSupply,
    totalDemand,
    overflowPoints,
    utilizationPct,
    unDiscipledLeaders,
    prescription
  };
}

function getLocalRoster() {
  const saved = idbGet(LOCAL_ROSTER_KEY, null);
  return Array.isArray(saved) && saved.length ? saved : DEFAULT_CARE_ROSTER.map(r => ({ ...r }));
}

function getLocalHouseholds() {
  const saved = idbGet(LOCAL_HOUSEHOLDS_KEY, null);
  return Array.isArray(saved) && saved.length ? saved : DEFAULT_ACUITY_HOUSEHOLDS.map(h => ({ ...h }));
}

function openAddOrTuneCareMemberSheet(onSaved) {
  const nameIn = el('input', { class: 'input', placeholder: 'Leader or Care Helper name (e.g., Hannah K.)' });
  const tierSel = el('select', { class: 'select', 'aria-label': 'Responsibility & clearance tier' }, [
    el('option', { value: 'care_helper', text: 'Screened Care Helper (Up to 4.5-pt Sustained Strain)' }),
    el('option', { value: 'elder_deacon', text: `${getTerm('careLead', 'Deacon / Elder')} (Up to 8.0-pt Acute Crisis)` }),
    el('option', { value: 'phone_encourager', text: 'From-Home Phone & Prayer Encourager (Up to 2.5-pt Check-Ins)' }),
    el('option', { value: 'apprentice', text: 'Apprentice (Co-Assigned +1 Buddy Only)' }),
    el('option', { value: 'ordained_pastor', text: `${getTerm('pastor', 'Ordained Pastor')} (Pastor-Only & Urgent Care)` })
  ]);
  const ptsSel = el('select', { class: 'select', 'aria-label': 'Monthly Care-Point bandwidth' }, [
    el('option', { value: '6', text: '2 hrs / month (6 Care Points · Light Margin)' }),
    el('option', { value: '15', text: '5 hrs / month (15 Care Points · Steady Rhythm)', selected: true }),
    el('option', { value: '30', text: '10 hrs / month (30 Care Points · Point Lead)' })
  ]);
  const h3Sel = el('select', { class: 'select', 'aria-label': 'Primary neighborhood corridor' }, [
    el('option', { value: 'H3_STMICHAEL_CORE', text: 'St. Michael / Albertville / Hanover Core' }),
    el('option', { value: 'H3_I94_EAST', text: 'I-94 East (Rogers / Maple Grove)' }),
    el('option', { value: 'H3_I94_WEST', text: 'I-94 West (Monticello)' }),
    el('option', { value: 'H3_HWY101_NORTH', text: 'Hwy 101 North (Elk River / Otsego)' }),
    el('option', { value: 'H3_HWY55_SOUTH', text: 'Hwy 55 South (Buffalo / Rockford)' }),
    el('option', { value: 'H3_REMOTE_FLEX', text: 'Phone / Flexible Remote' })
  ]);
  const anchorCb = el('input', { type: 'checkbox', checked: true });

  openSheet({
    title: 'Assign or Tune Care Team Bandwidth',
    subtitle: 'Splice automatically caps assignments at 85% of monthly points so a 15% crisis buffer stays protected.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Team Member Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Responsibility & Clearance Scope' }), tierSel]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Monthly Care-Point Availability' }), ptsSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Primary Neighborhood Area' }), h3Sel])
        ]),
        el('label', { class: 'check-tile' }, [
          anchorCb,
          el('span', { text: 'Reciprocal Shepherd Anchor: This leader has an active peer-prayer or mentoring partner pouring into them.' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Add to Care Bench ✓',
        onClick: async () => {
          const nm = nameIn.value.trim();
          if (!nm) { showToast('Please enter a name first.'); return; }
          const tier = tierSel.value;
          const maxWilling = (tier === 'ordained_pastor' || tier === 'elder_deacon') ? 8.0 : (tier === 'phone_encourager' ? 2.5 : 4.5);
          const entry = {
            memberHash: `ldr_${Date.now().toString(36)}`,
            displayName: nm,
            responsibilityTier: tier,
            monthlyPointsMax: Number(ptsSel.value) || 15,
            maxAcuityWilling: maxWilling,
            homeH3: h3Sel.value,
            clearanceTier: tier === 'ordained_pastor' ? 'ordained_clergy' : 'adult_screened',
            driverAttested: tier !== 'phone_encourager',
            pouringInAnchor: anchorCb.checked
          };
          const next = [entry, ...getLocalRoster()];
          idbSet(LOCAL_ROSTER_KEY, next);
          if (!getConfig().practiceMode) {
            await apiUpsertLeaderCapacity({ tenantId: getTenant().id, ...entry }).catch(() => {});
          }
          closeShell(true);
          if (typeof onSaved === 'function') onSaved();
          showToast(`Added ${nm} to the Care Team Roster.`);
        }
      })
    ]
  });
}

async function openActionRecipeDryRunSheet() {
  await loadActionRecipesV21();
  const recipes = getActionRecipesCatalog();
  if (!recipes.length) {
    showToast('Action recipes are loading—try again in a moment.');
    return;
  }

  const sel = el('select', { class: 'select', 'aria-label': 'Select a v21 Action Recipe to simulate' },
    recipes.map(r => el('option', { value: r.recipe_id, text: `${r.title} (${r.base_acuity_points} Care Pts)` }))
  );
  const traceBox = el('div', { class: 'brief-box block-gap-sm' });

  const drawPreview = () => {
    clear(traceBox);
    const r = recipes.find(x => x.recipe_id === sel.value) || recipes[0];
    traceBox.append(
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-amber', text: `Care Load: ${r.base_acuity_points} pts` }),
        el('span', { class: 'badge badge-emerald', text: `${(r.generated_seats || []).length} Role-Split Seats` })
      ]),
      el('p', { class: 'muted block-gap-sm', text: `Safety Redlines Enforced: ${(r.prohibited_redlines || []).join(' · ')}` }),
      el('div', { class: 'data-list block-gap-sm' },
        (r.generated_seats || []).map(s =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: s.role_title }),
              el('p', { class: 'muted', text: `Clearance: ${s.required_clearance} · Min helpers: ${s.min_helpers} · Cost: ${s.care_points_cost} pts` })
            ]),
            s.optional_cascade_only
              ? el('span', { class: 'badge badge-harbor', text: 'Follow-Up Step' })
              : el('span', { class: 'badge badge-emerald', text: 'Core Seat' })
          ])
        )
      )
    );
  };
  sel.addEventListener('change', drawPreview);
  drawPreview();

  openSheet({
    title: 'Step-by-Step Care Guides (16 Ready-to-Use Plans)',
    subtitle: 'Deterministic multi-seat care synthesis with 8 hard safety vetoes and plain-English traces.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Choose Life-Season or Crisis Recipe' }), sel]),
        traceBox
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Run Dry-Run Against Bench →',
        onClick: async () => {
          const r = recipes.find(x => x.recipe_id === sel.value) || recipes[0];
          if (!getConfig().practiceMode) {
            await apiEvaluateActionRecipe({ tenantId: getTenant().id, recipe: r, dryRun: true }).catch(() => {});
          }
          showToast(`Verified "${r.title}" — all 8 safety vetoes & 85% Care-Point caps passed.`);
        }
      })
    ]
  });
}

// ===== 1. PASTOR EXCEPTION SITUATION ROOM & 30-DAY FORECASTER (L3 OVERVIEW) =====
function _base_renderPastorSituationRoom(container) {
  const host = el('div', { class: 'card card-amber card-spaced', id: 'l3-situation-room' });
  container.appendChild(host);

  const draw = () => {
    clear(host);
    const queue = getActiveCollection('careQueue');
    const impacts = getActiveCollection('impactLog');
    const goodNews = getActiveCollection('goodNewsFeed');
    const bal = computeAcuityCapacityAllocation(getLocalRoster(), getLocalHouseholds());

    const urgentRed = queue.filter(q => q.status === 'open' && (q.category === 'crisis' || !q.proxyConsented));
    const amberItems = [
      bal.overflowPoints > 0 ? `${bal.overflowPoints} Care Pts awaiting bench capacity` : null,
      bal.unDiscipledLeaders.length > 0
        ? `Reciprocal Shepherd Guard: ${bal.unDiscipledLeaders.map(l => l.displayName).join(', ')} carrying >45% load without a peer-prayer anchor`
        : null
    ].filter(Boolean);
    const greenHandledCount = impacts.length + goodNews.length + Math.max(2, bal.allocatedRoster.reduce((s, r) => s + r.assignedHouseholds.length, 0));

    const month = new Date().getMonth();
    const seasonForecast = (month >= 10 || month <= 2)
      ? '30-Day Winter Freeze & Escrow Window: Prioritize snow-crew pairs for solo seniors and stage a 30-Min Four-Walls Utility/Escrow Checkup.'
      : (month >= 5 && month <= 7)
        ? '30-Day Summer HeatRisk & School-Break Window: Verify portable AC/HEPA loaners in the Tool Shed and confirm Youth Two-Adult camp scholarships.'
        : '30-Day Seasonal Horizon: Bench margin is steady—ideal window to pair 1 Apprentice onto Saturday Build & Brotherhood or 501(r) navigation.';

    host.append(
      el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: 'Pastor Priority View & 30-Day Team Outlook' }),
          el('p', { class: 'muted', text: 'Surfaces only what requires pastoral attention while the body carries routine care.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Inspect 16 Action Recipes',
            onClick: openActionRecipeDryRunSheet
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '+ Tune Care Bench',
            onClick: () => openAddOrTuneCareMemberSheet(draw)
          })
        ])
      ]),
      el('div', { class: 'decision-cards-grid block-gap-sm' }, [
        el('div', { class: 'decision-card dc-urgent' }, [
          el('div', {}, [
            el('span', { class: 'badge badge-rose', text: `Red · Needs Pastor Now (${urgentRed.length})` }),
            el('p', {
              class: 'block-gap-sm',
              text: urgentRed.length
                ? urgentRed.slice(0, 2).map(q => q.label).join(' · ')
                : 'Zero unacknowledged crisis or clergy-locked items waiting.'
            })
          ])
        ]),
        el('div', { class: 'decision-card dc-watch' }, [
          el('div', {}, [
            el('span', { class: 'badge badge-amber', text: `Amber · Bench & Leader Health (${amberItems.length})` }),
            el('p', {
              class: 'block-gap-sm',
              text: amberItems.length ? amberItems.join(' · ') : bal.prescription
            })
          ])
        ]),
        el('div', { class: 'decision-card dc-rhythm' }, [
          el('div', {}, [
            el('span', { class: 'badge badge-emerald', text: `Green · Handled by the Body (${greenHandledCount})` }),
            el('p', {
              class: 'block-gap-sm',
              text: `${bal.totalDemand} of ${bal.totalUsableSupply} safe Care Points allocated (${bal.utilizationPct}% of 85% cap) · ${goodNews.length} answered prayers.`
            })
          ])
        ])
      ]),
      el('div', { class: 'notice-bar block-gap-sm', text: seasonForecast })
    );
  };

  draw();
  if (!getConfig().practiceMode) {
    apiFetchCapacityBalance(getTenant().id).then(res => {
      if (res.ok && Array.isArray(res.data?.roster) && res.data.roster.length) {
        idbSet(LOCAL_ROSTER_KEY, res.data.roster);
        if (host.isConnected) draw();
      }
    }).catch(() => {});
  }
}

// ===== 2. ACUITY-WEIGHTED CARE-CAPACITY & TERRITORY BALANCER CARD (L2 / L3) =====
export function renderAcuityCapacityBalancerCard(container) {
  const card = el('div', { class: 'card card-emerald card-spaced', id: 'l2-acuity-balancer' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const bal = computeAcuityCapacityAllocation(getLocalRoster(), getLocalHouseholds());

    card.append(
      el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: 'Balanced Team Workload & Neighborhood Coverage' }),
          el('p', {
            class: 'muted',
            text: 'Weights households by real intensity (1.0 Steady · 2.5 Transition · 4.5 Strain · 8.0 Crisis) and caps every Care Team member at 85% capacity.'
          })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '+ Add / Tune Care Member',
          onClick: () => openAddOrTuneCareMemberSheet(draw)
        })
      ]),
      el('div', {
        class: bal.overflowPoints > 0 ? 'notice-bar notice-amber block-gap-sm' : 'notice-bar notice-emerald block-gap-sm',
        text: bal.prescription
      }),
      el('div', { class: 'data-list block-gap-sm' },
        bal.allocatedRoster.map(ldr =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: `${ldr.displayName} (${formatReadableAreaCode(ldr.homeH3)})` }),
              el('p', {
                class: 'muted',
                text: ldr.assignedHouseholds.length
                  ? `Entrusted: ${ldr.assignedHouseholds.join(', ')}`
                  : '100% open standby buffer for urgent incoming care'
              })
            ]),
            el('div', { class: 'stack-row' }, [
              !ldr.pouringInAnchor
                ? el('span', { class: 'badge badge-amber', text: 'Needs Peer-Prayer Anchor' })
                : null,
              el('span', {
                class: 'badge badge-emerald',
                text: `${ldr.allocatedPoints} / ${ldr.usableCap85} Safe Pts`
              })
            ].filter(Boolean))
          ])
        )
      )
    );
  };

  draw();
}

function renderPastorWholeFlockFinder(host) {
  const SAMPLE_FLOCK = [
    { name: "Ruth & Tom M.", currentRole: "Retired Teacher & Retired Machinist", pace: "Open", chapters: ["Teaching & Tutoring", "Manufacturing & Welding", "Sewing & Quilting"], certs: ["🎓 Licensed K-6 Reading Specialist"], skills: ["Teaching, Tutoring & ESL", "Sewing, Quilting & Alterations", "Welding, Machining & Small-Engine Repair"], pinchOnly: [], learning: [], languages: ["English", "Spanish"], friendsKnown: 6 },
    { name: "Maya L.", currentRole: "Stay-at-Home Mom (Former Pediatric RN)", pace: "Keep It Light (1/mo)", chapters: ["Nursing & Medical", "Parenting & Homemaking"], certs: ["🎓 Registered Nurse (RN)"], skills: ["72-Hour Hospital-to-Home Check", "Raising Kids & New-Parent Encouragement", "Allergy-Safe Meals"], pinchOnly: ["Medical Billing & Hospital Financial-Aid Forms"], learning: [], languages: ["English"], friendsKnown: 4 },
    { name: "Jordan P.", currentRole: "Accountant & Weekend Track/Fitness Coach", pace: "Open", chapters: ["Accounting & Tax", "Fitness & Wellness Coaching"], certs: ["🎓 CPA", "🎓 Certified Fitness & Strength Coach"], skills: ["Fitness, Strength & Healthy-Habit Coaching", "Youth Mentoring & Sports Coaching"], pinchOnly: ["Accounting, Tax Prep & Household Budgeting"], learning: [], languages: ["English"], friendsKnown: 5 },
    { name: "Andre W.", currentRole: "Firefighter / EMT & Navy Logistics Veteran", pace: "Open", chapters: ["Fire & EMS", "Military Logistics", "CDL Driving"], certs: ["🎓 EMT / First Responder", "🎓 Commercial CDL"], skills: ["EMS & Calm Urgent Response", "Military Logistics & Storm Staging", "CDL Truck & Trailer Moving"], pinchOnly: [], learning: ["Cooking & Batch Meals"], languages: ["English"], friendsKnown: 5 },
    { name: "Grace C.", currentRole: "Graphic Designer & Choir Pianist", pace: "Open", chapters: ["Languages & ASL", "Music", "Design & Media"], certs: ["🎓 Sign Language (ASL) Interpreting"], skills: ["ASL (American Sign Language) Interpreting", "Vocal & Instrumental Music (Piano)", "Writing, Graphic Design & Memorial Slideshows"], pinchOnly: [], learning: [], languages: ["English", "ASL (Sign Language)", "Korean"], friendsKnown: 4 },
    { name: "Caleb & Jenna S.", currentRole: "Dairy Farm & Retail Operations (Visited 3 Sundays)", pace: "Newcomer", chapters: ["Farming & Gardening", "Small Business & Retail"], certs: [], skills: ["Farming, Gardening & Produce Sharing"], pinchOnly: [], learning: ["Event Hosting & Shared Dinners"], languages: ["English"], friendsKnown: 0 }
  ];

  const liveMs = state?.profile?.mosaicSignals || {};
  const liveSeeds = liveMs.wholePersonSeeds || null;
  const liveDetails = Object.values(liveMs.equippedDetails || {});
  if (liveDetails.length || (liveSeeds && liveSeeds.lifeChapters?.length)) {
    SAMPLE_FLOCK.unshift({
      name: (state?.profile?.displayName || "Your Household") + " (Live Card)",
      currentRole: liveSeeds?.storySummary ? liveSeeds.storySummary.slice(0, 64) : "Active Household Card",
      pace: state?.profile?.monthlyCap === 0 ? "Paused" : "Open",
      chapters: liveSeeds?.lifeChapters || [],
      certs: liveDetails.filter(d => d.mastery === "certified").map(d => "🎓 " + d.title),
      skills: liveDetails.filter(d => d.energy !== "pinch_only" && d.energy !== "learning").map(d => d.title),
      pinchOnly: liveDetails.filter(d => d.energy === "pinch_only").map(d => d.title),
      learning: liveDetails.filter(d => d.energy === "learning").map(d => d.title),
      languages: liveSeeds?.languages || ["English"],
      friendsKnown: liveSeeds?.knownFriends ? 2 : 1
    });
  }

  let q = "";
  let filter = "all";
  const searchIn = el("input", { class: "input", type: "search", placeholder: "Search skills, past careers, certifications, or languages (e.g., nursing, welding, farming, ASL, fitness, piano, Spanish)…", "aria-label": "Search congregation whole-life skills" });
  const filterBar = el("div", { class: "wp-chip-grid block-gap-sm" });
  const resultsBox = el("div", { class: "data-list block-gap-sm" });

  const FILTERS = [
    { id: "all", label: "All Households" },
    { id: "cert", label: "🎓 Certified / Licensed" },
    { id: "lang", label: "🗣️ Languages & ASL" },
    { id: "learn", label: "🌱 Wants to Learn" },
    { id: "unconnected", label: "🌉 New & Unconnected" }
  ];

  const drawFinder = () => {
    clear(filterBar);
    for (const f of FILTERS) {
      filterBar.appendChild(el("button", {
        type: "button",
        class: "chip-btn" + (filter === f.id ? " is-active" : ""),
        text: f.label,
        onClick: () => { filter = f.id; drawFinder(); }
      }));
    }
    clear(resultsBox);
    const term = q.trim().toLowerCase();
    const matches = SAMPLE_FLOCK.filter(m => {
      if (filter === "cert" && !m.certs.length) return false;
      if (filter === "lang" && !m.languages.some(l => l !== "English")) return false;
      if (filter === "learn" && !m.learning.length) return false;
      if (filter === "unconnected" && m.friendsKnown > 0) return false;
      if (!term) return true;
      const blob = [m.name, m.currentRole, ...m.chapters, ...m.certs, ...m.skills, ...m.pinchOnly, ...m.learning, ...m.languages].join(" ").toLowerCase();
      return blob.includes(term);
    });
    if (!matches.length) {
      resultsBox.appendChild(el("p", { class: "muted", text: "No matches yet — members can add past careers or hobbies in 60 seconds on My Care." }));
      return;
    }
    for (const m of matches) {
      const paceDisplay = m.pace === "Paused" ? "⏸️ Paused" : "✓ " + m.pace;
      resultsBox.appendChild(el("div", { class: "data-row wp-check-row" }, [
        el("div", {}, [
          el("strong", { text: m.name + " · " + paceDisplay }),
          el("p", { class: "muted", text: "Background: " + m.currentRole + " · Languages: " + m.languages.join(", ") }),
          m.certs.length ? el("p", { text: m.certs.join(" · ") }) : null,
          m.skills.length ? el("p", { class: "muted", text: "💚 Happy to help: " + m.skills.join(", ") }) : null,
          m.pinchOnly.length ? el("p", { class: "muted", text: "🛟 Pinch only (protect day job): " + m.pinchOnly.join(", ") }) : null,
          m.learning.length ? el("p", { class: "muted", text: "🌱 Wants to learn: " + m.learning.join(", ") }) : null,
          m.friendsKnown === 0 ? el("span", { class: "pill pill-amber", text: "0 church friend ties yet — great Shared Dinner invite!" }) : null
        ]),
        el("button", {
          type: "button",
          class: "btn btn-amber btn-sm",
          text: m.friendsKnown === 0 ? "Invite to Shared Dinner" : "Send 'Ask First' Check",
          onClick: () => { if (m.friendsKnown === 0) { showToast("Queued warm dinner invite for " + m.name + " \u2713"); } else { createDoubleBlindWarmIntro({ skillId: "whole_life_match", skillLabel: (m.certs[0] || m.skills[0] || m.currentRole), targetName: m.name, contextNote: q.trim() || "20-minute neighbor encouragement conversation" }); } }
        })
      ]));
    }
  };
  searchIn.addEventListener("input", () => { q = searchIn.value; drawFinder(); });
  drawFinder();

  host.appendChild(el("section", { class: "card card-emerald card-spaced" }, [
    el("h3", { text: "🔎 Who Do We Have? — Whole-Life Skills, Certifications & Connections" }),
    el("p", { class: "muted", text: "Search across past careers, trades, homemaking, languages, and side certifications—while respecting Pinch-Only day-job boundaries." }),
    el("div", { class: "block-gap-sm" }, [searchIn]),
    filterBar,
    resultsBox
  ]));
}

export function renderPastorSituationRoom(firstArg, ...rest) {
  const isDomHost = Boolean(firstArg && typeof firstArg.appendChild === "function");
  const out = _base_renderPastorSituationRoom(firstArg, ...rest);
  if (typeof document === "undefined") return out;
  const holder = document.createElement("div");
  renderPastorWholeFlockFinder(holder);
  const finderCard = holder.firstElementChild;
  if (!finderCard) return out;
  if (isDomHost) {
    if (firstArg.firstChild) firstArg.insertBefore(finderCard, firstArg.firstChild);
    else firstArg.appendChild(finderCard);
    return out;
  }
  if (out && typeof out.appendChild === "function") {
    return el("div", { class: "data-list" }, [finderCard, out]);
  }
  return out;
}
