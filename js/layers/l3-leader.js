import { getBespokeDemoSeeds, resolveRegionalSeedPack } from '../core/church-dna.js';
import { renderLeadershipContinuityCard } from './l2-benevolence-ops.js';
import { openWalletCarePassSheet } from '../core/wallet-pass-v303.js';
import { openCryptoTrustVaultSheet } from '../core/crypto-trust-v303.js';
import { openFrontierPresenceHubSheet } from '../core/frontier-presence-v303.js';
import { openConcentricRingsSheet } from '../core/concentric-rings-v302.js';
import { openPaperAndLandlineKitSheet } from '../core/paper-landline-v302.js';
import { openCareTransitionsHubSheet } from '../core/care-transitions-v302.js';
import { readV29Json, removeV29Key } from '../core/v29-storage.js';
import { openNeighboringCareCircleSheet, openFirst90DaysRhythmSheet, openUnseenNeighborsPulseSheet } from '../core/network-care-v295.js';
import { openSermonToStreetPublisherSheet, openCivicImpactReceiptSheet, openStandaloneCareOsSheet } from '../core/force-multipliers-v294.js';
import { openInteropHubSheet } from '../core/interop-hub-v293.js';
import { renderPasskeyAndPushCard } from '../core/edge-local-v291.js';
import { renderNfcTagStudioCard } from '../core/zero-wall-v290.js';
import { renderLeaderSpotlightPublisher } from '../core/porch-spotlight-v289.js';
import { COUNTRY_SAFETY_REGISTRY, CLIMATE_PROFILES, SETTLEMENT_PROFILES, POLITY_PROFILES } from '../core/church-dna.js';
import { openSpliceLaunchpadSheet, renderLaunchpadPinnedStrip, getLaunchpadState } from './w19-launchpad-personas.js';
import { renderWaveAndMentorPanel } from './l3-wave-mentor.js';
import { renderReconPanel } from './l3-recon-leads.js';
import { renderStatusPulseStrip, renderTwoLinePriorityList, renderGuiTileShelf, openMountedComponentSheet, openResetAndBlankTemplateSheet } from './w17-gui-cockpit.js';
import { renderEnterpriseTrustBillingFederationAndLiveSealDrawer, renderElderBoardTrustAndBillingOnly, renderFosterAndClinicBridgeOnly } from './w16-build-d-enterprise-freeze.js';
import { renderCareStoryTimelineBlindSpotsAndBeyondWallsDrawer, renderWalkInBriefsOnly, renderShutInFlockOnly } from './w15-build-c-connection-safeguarding.js';
import { renderAskCareDeskAndLobbyCatchBar, renderCongregationTempoAndGlobalPackCard } from './w14-build-b-ai-tempo-global.js';
import { createSafePhotoInput } from '../core/webview-safe-io.js';
import { resolvePostalToRegionAndPlaybooks } from '../services/zip-climate-resolver.js';
import { renderSevenRolePastoralAnalyticsCard, renderGovernanceArchiveAndSeedLaunchCard } from './w13-build-a-analytics-pantry.js';
import { renderHandsFreeAudioBriefAndHuddleBar, renderBuildingVaultKioskAndSundayCommsCard, renderSundaySlideAndPewCardsOnly } from './w12-wave4-stewardship-os.js';
import { renderShepherdInvolvementDialCard, openOrdainedPastorSanctuaryInboxSheet } from './w10-wave2-caregiving.js';
import { renderPastorMorningCoffeeBrief } from './w1-signature-cards.js';
/**
 * Splice™ v20.3 — Layer 3 Pastor & Elders Hub, Monday 3-2-1 Care Brief,
 * Church App Coexistence URL Generator, Custom Terminology & Governance (Step 3A-1)
 * Zero innerHTML · Zero inline styles · Clergy-Privilege Wall permanently protected.
 */

import { el, clear, showToast, compressPorchPhoto, nativeShareOrCopy, iconEl, createAnchoredRow } from '../core/dom.js';
import { renderSabbaticalBatonCard } from './w28-v285-leader-pack.js';
import { renderPinnedSectionStrip, renderTodayPillIfNeeded } from '../core/phase0-chrome.js';
import { notify, AREA_LABELS, RESPONSE_OPTIONS, ACCENT_PRESETS, state, getTenant, getConfig, getTerm, getAreaLabel, getResponseWindow, getActiveCollection, isPlaceholderPhone, updateTenantConfig, resetTenantConfig, setTab, setLayer, setAccentPreset, updateTeamKey, addTeamKey, pushCareQueueItem, addAuditEntry, VOCAB_PRESETS , isLargeSimpleViewActive, toggleLargeSimpleView, getChurchDNA } from '../core/state.js';
import { loadNeedLadders, loadReachPlaybooks } from '../core/data.js';
import { SUPPORTED_LANGUAGES } from '../core/i18n.js';
import { apiSaveConfig, apiPublishSanctuaryCaptions } from '../core/api.js';
import {
  getChurchProfile3Axis, triggerConnectorDeparted, emitBus
} from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openSafetyGate, openQuickCard, closeShell } from '../core/shells.js';
import { isBreakGlassAllowed, formatChurchVerifiedBadge } from '../services/safety.js';
import {
  renderShepherdRadar, renderMissionFieldWorkspace, renderOutreachEquipWorkspace
} from './l3-reach-engine.js';
import { renderShepherdsWatch } from './l3-shepherds-watch.js';
import {
  renderChmsConnectors, renderRegionalMeshAndSurge, renderCommandBriefAndPresets,
  renderCrossCulturalBlindSpotCard, renderExtendedDisruptionCard
} from './l3-ecosystem.js';
import { renderLaunchStudio } from './l3-launch-studio.js';
import { renderWelcomePackageSetupCard } from './l1-welcome-kit.js';
import { renderPastorSituationRoom, renderPastorWholeFlockFinder, renderAcuityCapacityBalancerCard } from './l3-situation-room.js';

const ON_CALL_KEY = 'splice_v196_on_call_rotation';
const DELEGATION_KEY = 'splice_v196_delegation_board';
const HANDOFF_DUTIES_KEY = 'splice_v197_pastor_handoff_duties';
const WALKUP_CREW_KEY = 'splice_v197_walkup_storm_helpers';
const BREAK_GLASS_KEY = 'splice_v196_break_glass_log';
const SANCTUARY_LOCK_KEY = 'splice_v196_sanctuary_lock';
const QUIET_HEROES_SENT_KEY = 'splice_v198_quiet_heroes_sent';

const ROLE_DESCRIPTIONS = {
  ordained_pastor: 'Ordained Pastor (Pastor & Elders + Pastors-Only Private Lock)',
  care_team: 'Care Team / Deacon (Care Queue & Care Fund)',
  care_helper: 'Care Helper (Ongoing Check-Ins & Visit Tools)',
  ops_admin: 'Church Setup / Admin (Settings Only — Zero Private Lock)'
};

const ACCENT_LABELS = {
  evergreen: 'Deep Evergreen & Terracotta (Default)',
  navy: 'Quiet Slate Navy & Gold',
  amber: 'Cedar Amber & Forest',
  terracotta: 'Warm Terracotta & Pine',
  sage: 'Olive Sage & Clay'
};

const DELEGATION_LANES = [
  { key: 'careQueue', label: 'Active Care Queue & First-90-Days Welcome Track', desc: 'Allows delegated Care Leads to coordinate meal/ride requests and newcomer welcome touches.' },
  { key: 'careFund', label: 'Care Fund Vouchers & Local 211 Stewardship', desc: 'Allows two delegated Care Leads to issue direct-to-vendor vouchers (with dual-approver lock).' },
  { key: 'driftWatch', label: 'Care Watch & Shared Visit Loops', desc: 'Allows Care Leads to coordinate hospital/homebound loops and log Shepherd’s Watch check-ins.' },
  { key: 'teamCoverage', label: '12-Home Care Teams, Team Coverage & Safety Screening', desc: 'Allows ministry leads to balance 12-home care teams, fill cleared Sunday spots, and track renewal dates.' },
  { key: 'prayerWall', label: 'Prayer & Good News Wall Review', desc: 'Allows Care Team moderators to review prayer and third-party good-news notes before publishing.' },
  { key: 'outreach', label: 'Outreach Playbooks & Community Landmarks', desc: 'Allows Care Leads to stage Respite Nights, Neighbor Help Days, and School Supply Bridges.' }
];

const QUIET_HEROES_POOL = [
  { id: 'qh_1', name: 'Mark D.', contribution: 'Covered 3 early-morning senior porch drops & a hospital ride', role: 'Care Helper' },
  { id: 'qh_2', name: 'Sarah M.', contribution: 'Coordinated Week 2–3 meals & allergy labels for Peterson recovery', role: 'Care Lead' },
  { id: 'qh_3', name: 'Hannah K.', contribution: 'Served 4 Sunday nursery shifts & checked in on an aging-parent caregiver', role: 'Nursery & Respite' },
  { id: 'qh_4', name: 'David R.', contribution: 'Checked AED batteries Saturday & welcomed solo visitors at the front door', role: 'Welcome & Safety' }
];

// ===== 1. PUBLIC PRIVACY & STEWARDSHIP COVENANT (PRINTABLE) =====
function openPublicCovenantSheet(tenant) {
  const careFundTerm = getTerm('careFund', 'Care Fund');
  openQuickCard({
    title: `${tenant.name} — Privacy & ${careFundTerm} Stewardship Covenant`,
    subtitle: 'Printable 1-Page Member Trust Summary (Church Policy & Commitments)',
    printable: true,
    items: [
      { label: `1. Two-Deep ${careFundTerm} Approval`, detail: `Every ${careFundTerm} voucher or vendor payment requires two independent leaders and pays businesses, utilities, landlords, camps, or leagues directly — never untraceable cash and never staff/officers.` },
      { label: '2. Zero Giving or Donor Profiling', detail: 'Splice never connects to giving records, tithe history, or wealth scores. Care is offered strictly on real household need.' },
      { label: '3. Anonymous-Until-Claimed & 7-Day Address Auto-Delete', detail: 'Practical requests stay anonymous by default until a neighbor commits, and street addresses erase automatically 7 days after completion.' },
      { label: '4. Pastors-Only Private Conversations', detail: 'Private Pastor Talk routes solely to Ordained Pastors and is permanently excluded from lay Care Team queues, administrative exports, and Break-Glass emergency grants.' },
      { label: '5. Coexistence & Data Ownership', detail: 'Works alongside your existing church app or directory without moving giving or check-in. Download or delete your personal info anytime in My House → Privacy, Backup & Exit.' }
    ]
  });
}

// ===== 2. LEADER HANDOFF & BLESSING CHECKLIST (PRINTABLE) =====
function openLeaderHandoffChecklistSheet(tenant) {
  openQuickCard({
    title: `${tenant.name} — Day-1 Shepherd Handoff & Pastoral Succession Vault`,
    subtitle: 'Transfers institutional care memory cleanly · Verification Stamp: 0 Private Pastor Notes Included',
    printable: true,
    items: [
      { label: '0. Clergy Confidentiality Stamp (0 Private Pastor Notes Included)', detail: 'End-to-end encrypted Private Pastor Notes remain permanently sealed and excluded from this succession handoff. Only institutional care continuity transfers.' },
      { label: '1. Institutional Care Memory Transfer', detail: 'Review active Homebound & Care-Center Visit Loops, upcoming 365-Day Grief & Surgery Anniversaries, Screened Caregiver Respite Circles, and open Deacon Benevolence bridges with the incoming shepherd.' },
      { label: '2. Clean Access & Session Revocation', detail: 'Step down the departing leader’s key in Team Keys & Locks (immediately revokes active sessions and scheduled alerts).' },
      { label: '3. Rotate On-Call & 2-Signer Voucher Approvers', detail: 'Confirm at least 2 active Ordained Pastors and 2 active Care Team approvers remain active so crisis escalation and utility bridges never stall.' },
      { label: '4. Public Blessing & Unhurried Rest Season', detail: 'Honor the departing pastor or deacon publicly and bless a clean transition with zero lingering admin pings.' }
    ]
  });
}

// ===== 3. QUIET HEROES WEEKLY THANK-YOU DRAWER =====
function openQuietHeroesThankYouSheet(tenant, preselectedHeroId = '') {
  const sentMap = idbGet(QUIET_HEROES_SENT_KEY, {});
  let selectedHero = QUIET_HEROES_POOL.find(h => h.id === preselectedHeroId) || QUIET_HEROES_POOL[0];
  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '180',
    value: `Hi ${selectedHero.name.split(' ')[0]}, thank you for serving faithfully behind the scenes at ${tenant.name} this week (${selectedHero.contribution.toLowerCase()}). Our church family is stronger because of your steadiness!`
  });

  const heroRowHost = el('div', { class: 'chip-row' });
  const drawHeroChips = () => {
    clear(heroRowHost);
    for (const hero of QUIET_HEROES_POOL) {
      const active = selectedHero.id === hero.id;
      const alreadySent = Boolean(sentMap[hero.id]);
      heroRowHost.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn',
        'aria-pressed': String(active),
        text: `${hero.name}${alreadySent ? ' (Thanked ✓)' : ''}`,
        onClick: () => {
          selectedHero = hero;
          noteIn.value = `Hi ${hero.name.split(' ')[0]}, thank you for serving faithfully behind the scenes at ${tenant.name} this week (${hero.contribution.toLowerCase()}). Our church family is stronger because of your steadiness!`;
          drawHeroChips();
        }
      }));
    }
  };
  drawHeroChips();

  openSheet({
    title: 'Steady Helpers Weekly Thank-You Note',
    subtitle: 'Personal 1-on-1 encouragement — never a public leaderboard or point tally',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Personal Gratitude Only: Thanking faithful helpers privately encourages steady hands without turning service into public competition.'
        }),
        el('div', { class: 'field' }, [
          el('label', { text: '1. Choose a Behind-the-Scenes Helper This Week' }),
          heroRowHost
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: '2. Personalize Your Note' }),
          noteIn
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Copy for Text or Card',
        onClick: () => {
          navigator.clipboard?.writeText(noteIn.value.trim()).catch(() => {});
          showToast('Copied thank-you note.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Log Thank-You Sent ✓',
        onClick: () => {
          sentMap[selectedHero.id] = new Date().toISOString().slice(0, 10);
          idbSet(QUIET_HEROES_SENT_KEY, sentMap);
          addAuditEntry('Senior Pastor', `Sent private Quiet Hero thank-you encouragement to ${selectedHero.name}`);
          closeShell(true);
          showToast(`Logged personal thank-you for ${selectedHero.name} ✓`);
          setTab('overview');
        }
      })
    ]
  });
}

// ===== 4. MONDAY 3-2-1 PASTOR CARE BRIEF (2-MINUTE PHONE READ) =====
function buildMonday321Items(tenant) {
  const openCare = (state.careQueue || []).filter(q => q.status !== 'closed');
  const threeHouseholds = [
    openCare[0] ? `${openCare[0].label} (${openCare[0].tier})` : 'Peterson Family — Post-surgery recovery Week 2 check-in',
    openCare[1] ? `${openCare[1].label} (${openCare[1].tier})` : 'Evelyn R. & Daughter — Senior living & caregiver breather check-in',
    openCare[2] ? `${openCare[2].label} (${openCare[2].tier})` : 'Jordan (First-Time Sunday Guest) — Confirm 90-Day Sponsor coffee invite'
  ];

  const sentMap = idbGet(QUIET_HEROES_SENT_KEY, {});
  const _qh1Text = getBespokeDemoSeeds(getChurchDNA()).quietHeroContribution.replace(/^Mark D\.\s*\((.*)\)$/i, 'Covered $1');
  const _qhPool = QUIET_HEROES_POOL.map(h => h.id === 'qh_1' ? { ...h, contribution: _qh1Text } : h);
  const unthanked = _qhPool.filter(h => !sentMap[h.id]);
  const twoHelpers = (unthanked.length >= 2 ? unthanked : _qhPool).slice(0, 2);

  const goodNews = getActiveCollection('goodNewsFeed').filter(g => g && g.status !== 'review_hold');
  const sundayApproved = goodNews.find(g => g.visibility === 'sunday_ok') || goodNews[0] || {
    kind: 'Answered Prayer',
    author: 'Marcus & Hannah',
    text: 'Pediatric surgery went smoothly and our family felt carried by three evenings of porch soup drops!'
  };

  return {
    threeHouseholds,
    twoHelpers,
    onePraise: sundayApproved,
    plainSummary: [
      `${tenant.name} — Monday 3-2-1 Shepherd Brief`,
      `3 Households to Call/Pray For: (1) ${threeHouseholds[0]} · (2) ${threeHouseholds[1]} · (3) ${threeHouseholds[2]}`,
      `2 Helpers to Thank: (1) ${twoHelpers[0].name} (${twoHelpers[0].contribution}) · (2) ${twoHelpers[1].name} (${twoHelpers[1].contribution})`,
      `1 Answered Prayer to Celebrate: "${sundayApproved.text}" — ${sundayApproved.author}`
    ].join('\n')
  };
}

function renderMonday321BriefCard(container, tenant) {
  const brief = buildMonday321Items(tenant);

  container.appendChild(el('div', { id: 'l3-monday-321', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Monday 3-2-1 Shepherd Care Brief (2-Minute Read)' }),
        el('p', {
          class: 'muted',
          text: '3 households to call or pray for · 2 faithful helpers to thank · 1 answered prayer ready to celebrate Sunday.'
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Copy / Share Brief',
          onClick: () => nativeShareOrCopy({
            title: `${tenant.name} — Monday 3-2-1 Brief`,
            text: brief.plainSummary
          })
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Print Pocket Brief',
          onClick: () => openQuickCard({
            title: `${tenant.name} — Monday 3-2-1 Shepherd Care Brief`,
            subtitle: '2-Minute Weekly Pastoral Pocket Card (Zero Confidential Disclosures)',
            printable: true,
            items: [
              { label: '3 Households to Call or Pray For', detail: brief.threeHouseholds.map((h, i) => `${i + 1}. ${h}`).join(' · ') },
              { label: '2 Behind-the-Scenes Helpers to Thank', detail: brief.twoHelpers.map(h => `${h.name}: ${h.contribution}`).join(' · ') },
              { label: `1 Good News / Answered Prayer (${brief.onePraise.kind})`, detail: `“${brief.onePraise.text}” — ${brief.onePraise.author}` }
            ]
          })
        })
      ])
    ]),
    el('div', { class: 'card-grid cols-2 block-gap-sm' }, [
      el('div', { class: 'brief-box' }, [
        el('strong', { text: '3 Households to Call or Lift in Prayer' }),
        el('div', { class: 'data-list block-gap-sm' }, brief.threeHouseholds.map((item, idx) =>
          el('div', { class: 'data-row' }, [
            el('span', { text: `${idx + 1}. ${item}` })
          ])
        ))
      ]),
      el('div', { class: 'brief-box' }, [
        el('strong', { text: '2 Behind-the-Scenes Helpers to Thank + 1 Answered Prayer' }),
        el('div', { class: 'data-list block-gap-sm' }, [
          ...brief.twoHelpers.map(h =>
            el('div', { class: 'data-row' }, [
              el('span', { text: `${h.name} — ${h.contribution}` }),
              el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                text: 'Thank →',
                onClick: () => openQuietHeroesThankYouSheet(tenant, h.id)
              })
            ])
          ),
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: `Sunday-Ready Praise (${brief.onePraise.author})` }),
              el('p', { class: 'muted', text: `“${brief.onePraise.text}”` })
            ])
          ])
        ])
      ])
    ])
  ]));
}

// ===== 5. 60-SECOND WALK-UP STORM HELPER QR CHECK-IN =====
function openWalkUpStormQrSheet() {
  const crew = idbGet(WALKUP_CREW_KEY, [
    { id: 'wu_1', name: 'Alex P.', phone: '555-0192', lane: 'Ground / Debris & Supply Staging', adultConfirmed: true, verifiedOnSite: true }
  ]);

  const nameIn = el('input', { class: 'input', placeholder: 'Walk-up helper first name & last initial' });
  const phoneIn = el('input', { class: 'input', placeholder: 'Mobile number (for day-of site captain coordination only)' });
  const adultCb = el('input', { type: 'checkbox' });
  const groundRuleCb = el('input', { type: 'checkbox' });

  const renderCrewList = () => el('div', { class: 'data-list block-gap-sm' }, crew.map(c =>
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: `${c.name} (${c.lane})` }),
        el('p', { class: 'muted', text: `18+ Confirmed · ${c.verifiedOnSite ? 'Verified On-Site by Site Captain ✓' : 'Pending On-Site Captain Check'}` })
      ]),
      c.verifiedOnSite
        ? el('span', { class: 'badge badge-emerald', text: 'Verified ✓' })
        : el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Verify On-Site ✓',
            onClick: () => {
              c.verifiedOnSite = true;
              idbSet(WALKUP_CREW_KEY, crew);
              closeShell(true);
              openWalkUpStormQrSheet();
              showToast(`${c.name} verified on-site under Site Captain supervision.`);
            }
          })
    ])
  ));

  openSheet({
    title: '60-Second Walk-Up Storm Helper Check-In',
    subtitle: 'Safe staging for spontaneous disaster volunteers · Supervised ground & supply crews only',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-amber',
          text: 'Safety Boundary: Unscreened walk-up helpers serve strictly on supervised group ground, debris, or supply-staging crews under a screened Site Captain — never chainsaws, roofs, high ladders, driving, kids rooms, or solo senior visits.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Helper Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Day-Of Mobile Number' }), phoneIn]),
        el('label', { class: 'check-tile' }, [adultCb, el('span', { text: 'I am 18 or older (or a parent/guardian accompanying my teen on ground supply prep).' })]),
        el('label', { class: 'check-tile' }, [groundRuleCb, el('span', { text: 'I understand lifting/debris/weather risks and agree to stay within supervised ground/staging tasks only.' })]),
        el('strong', { class: 'block-gap-sm', text: `Today’s Staging Roster (${crew.length})` }),
        renderCrewList()
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Log Walk-Up Helper (Pending Captain Check) ✓',
        onClick: () => {
          if (!nameIn.value.trim() || !adultCb.checked || !groundRuleCb.checked) {
            showToast('Enter name and confirm both 18+ and supervised ground-crew safety checks.');
            return;
          }
          crew.unshift({
            id: `wu_${Date.now()}`,
            name: nameIn.value.trim(),
            phone: phoneIn.value.trim(),
            lane: 'Ground / Debris & Supply Staging',
            adultConfirmed: true,
            verifiedOnSite: false
          });
          idbSet(WALKUP_CREW_KEY, crew.slice(0, 40));
          closeShell(true);
          openWalkUpStormQrSheet();
          showToast('Walk-up helper logged for Site Captain verification.');
        }
      })
    ]
  });
}

// ===== 6. PASTOR DELEGATION PANEL =====
function renderPastorDelegationPanel(cfg, onUpdated) {
  const delegations = cfg.pastorDelegations || {};
  const careTeamTerm = getTerm('careTeam', 'Care Team');

  return el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: `Pastor Delegation Controls (${careTeamTerm} Permissions)` }),
        el('p', {
          class: 'muted',
          text: `Every ${careTeamTerm} (L2) lane defaults to Pastor-Only until you share it here. Private Pastor Talk and Sensitive Life Seasons remain permanently Pastors-Only.`
        })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Pastor Controlled' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, DELEGATION_LANES.map(lane => {
      const active = Boolean(delegations[lane.key]);
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: lane.label }),
          el('p', { class: 'muted', text: lane.desc })
        ]),
        el('button', {
          type: 'button',
          class: active ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: active ? `Delegated to ${careTeamTerm} ✓` : 'Pastor-Only',
          onClick: () => {
            updateTenantConfig({
              pastorDelegations: {
                ...delegations,
                [lane.key]: !active
              }
            });
            addAuditEntry('Senior Pastor', `${!active ? 'Delegated' : 'Returned to Pastor-Only'}: ${lane.label}`);
            showToast(!active
              ? `Delegated "${lane.label}" to ${careTeamTerm} ✓`
              : `"${lane.label}" returned to Pastor-Only.`);
            if (onUpdated) onUpdated();
          }
        })
      ]);
    }))
  ]);
}

// ===== 7. STRIP 1 — TODAY'S PULSE, BI-VOCATIONAL 15-MIN CHECK-IN, ON-CALL ROTATION & DELEGATION =====
function renderTodaysPulseAndDelegation(container, tenant, cfg) {
  const careLeadTerm = getTerm('careLead', 'Care Lead');
  const openCount = state.careQueue.filter(q => q.status !== 'closed').length;
  const activeKeys = (state.teamKeys || []).filter(k => k.status === 'Active');
  const activePastors = activeKeys.filter(k => k.roleKey === 'ordained_pastor').length;
  const activeCareLeads = activeKeys.filter(k => k.roleKey === 'care_team').length;
  const spofAlerts = [];
  if (activePastors < 2) spofAlerts.push(`Ordained Pastors (${activePastors} active — add Backup)`);
  if (activeCareLeads < 2) spofAlerts.push(`${careLeadTerm}s (${activeCareLeads} active — add Backup)`);

  // Monday 3-2-1 Care Brief folded neatly below the 3-Minute Morning Coffee Shortlist
  const mondayFoldBody = el('div', { class: 'block-gap-sm' });
  renderMonday321BriefCard(mondayFoldBody, tenant);
  container.appendChild(el('details', { class: 'card card-spaced' }, [
    el('summary', { class: 'low-overwhelm-summary', text: 'Weekly 3-2-1 Shepherd Planning Checklist & Board Digest \u25BE' }),
    mondayFoldBody
  ]));

  if (cfg.bivocationalMode || cfg.biVocationalMode) {
    container.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: '⏱️ Bi-Vocational Pastor · 15-Minute Weekly Focus' }),
          el('p', {
            class: 'muted',
            text: `Your 3 most meaningful shepherd touches this week while everyday weekday requests go first to your ${careLeadTerm}.`
          })
        ]),
        el('span', { class: 'badge badge-amber', text: '15-Min Focus' })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [
          el('span', { text: `1. Active Care Queue: ${openCount} open household item(s) — confirm each has an owner.` }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Open Care Desk', onClick: () => setLayer('l2', 'active') })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: '2. Shepherd’s Watch: Review top 1–2 households showing a sustained rhythm shift.' }),
          el('a', { href: '#l3-watch', class: 'btn btn-neutral btn-sm', text: 'Jump to Watch' })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: '3. Encourage 1 Behind-the-Scenes Helper: Send a 60-second thank-you note to a behind-the-scenes helper.' }),
          el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Send Note →', onClick: () => openQuietHeroesThankYouSheet(tenant) })
        ])
      ])
    ]));
  }

  renderLeadershipContinuityCard(container);
  const _l3Pack = resolveRegionalSeedPack(getChurchDNA(), cfg, tenant);
  const _rawOnCall = idbGet(ON_CALL_KEY, {
    primaryPastor: _l3Pack.primaryLeader,
    backupLeader: _l3Pack.backupLeader,
    windowLabel: "This Week (Mon 8 AM \u2013 Mon 8 AM)"
  });
  const onCall = {
    ..._rawOnCall,
    primaryPastor: (_rawOnCall.primaryPastor === "Pastor Eli" && !_l3Pack.isBuiltInMnDemo) ? _l3Pack.primaryLeader : _rawOnCall.primaryPastor,
    backupLeader: (_rawOnCall.backupLeader === "Sarah M." && !_l3Pack.isBuiltInMnDemo) ? _l3Pack.backupLeader : _rawOnCall.backupLeader
  };

  const delegations = idbGet(DELEGATION_KEY, [
    { id: 'del_1', task: 'Confirm Week 2 meal & grocery spots for Peterson recovery', owner: 'Sarah M.', dueLabel: 'Due Tomorrow 5 PM', status: 'Pending Ack' },
    { id: 'del_2', task: `Stage 2 ${resolvePostalToRegionAndPlaybooks(getConfig().zipCode || getConfig().churchZip || '', getConfig().stateCodeOverride || '').localCopy.crisisGearLabel.toLowerCase()} for NW Area weather forecast`, owner: 'Marcus T. (Neighborhood Care Lead)', dueLabel: 'Due Thu 6 PM', status: 'Accepted ✓' }
  ]).map(d => ({
    ...d,
    owner: String(d.owner || '').replace(new RegExp('Area' + ' Scouts?', 'g'), 'Neighborhood Care Lead')
  }));

  const handoffDuties = idbGet(HANDOFF_DUTIES_KEY, [
    { id: 'hd_1', label: 'Routine Sunday lobby & newcomer follow-up scheduling', handedOff: true },
    { id: 'hd_2', label: 'Tool Shed & seasonal weather/yard coordination', handedOff: false },
    { id: 'hd_3', label: 'Everyday practical care requests (first 24 hrs)', handedOff: false }
  ]);

  const pulseCard = el('div', { id: 'l3-pulse', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Today’s Shepherd Pulse & On-Call Pastor Rotation' }),
        el('p', { class: 'muted', text: `Active On-Call: ${onCall.primaryPastor} (Backup: ${onCall.backupLeader}) · ${onCall.windowLabel}` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: cfg.practiceMode ? 'badge badge-amber' : 'badge badge-emerald', text: cfg.practiceMode ? 'Practice Mode' : 'Live' }),
        cfg.quietLaunchMode ? el('span', { class: 'badge badge-harbor', text: '14-Day Quiet Launch' }) : null,
        (cfg.bivocationalMode || cfg.biVocationalMode) ? el('span', { class: 'badge badge-harbor', text: 'Bi-Vocational' }) : null,
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Rotate On-Call',
          onClick: () => {
            const altLeader = _l3Pack.isBuiltInMnDemo ? 'Pastor Jeremiah' : _l3Pack.backupLeader;
            const nextPrimary = onCall.primaryPastor === _l3Pack.primaryLeader ? altLeader : _l3Pack.primaryLeader;
            idbSet(ON_CALL_KEY, { ...onCall, primaryPastor: nextPrimary });
            showToast(`On-Call Pastor rotated to ${nextPrimary}.`);
            setTab('overview');
          }
        })
      ].filter(Boolean))
    ]),
    spofAlerts.length
      ? el('div', {
          class: 'notice-bar notice-amber block-gap-sm',
          text: `Two-Deep Backup Check: ${spofAlerts.join(' · ')}. Add a named backup in Keys & Trust.`
        })
      : el('div', { class: 'notice-bar notice-emerald block-gap-sm', text: 'Two-Deep Redundancy Healthy: Every critical pastoral & care role has 2+ active holders.' }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [el('span', { text: 'Open Care Requests' }), el('strong', { text: `${openCount} Active` })]),
      el('div', { class: 'data-row' }, [el('span', { text: 'Walked-This-Road Peer Introductions' }), el('strong', { text: `${(state.valleyBridgeQueue || []).length} Awaiting Review` })]),
      el('div', { class: 'data-row' }, [el('span', { text: 'Active Trusted Keys & Area Term' }), el('strong', { text: `${activeKeys.length} Leaders · ${getAreaLabel()}` })])
    ])
  ]);

  const taskIn = el('input', { class: 'input', placeholder: 'Delegate follow-through item (e.g., Call hospital family Friday morning)' });
  const ownerIn = el('input', { class: 'input', placeholder: `Owner (e.g., ${careLeadTerm} Mark)` });

  const delCard = el('div', { id: 'l3-delegation', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Delegation & Sustainable Pastor Load' }),
        el('p', { class: 'muted', text: 'Delegated items confirm explicit acceptance or surface back before their deadline.' })
      ]),
      el('span', { class: 'badge badge-amber', text: `${delegations.length} Tracked` })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, delegations.map(d =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: d.task }),
          el('p', { class: 'muted', text: `Owner: ${d.owner} · ${d.dueLabel}` })
        ]),
        el('div', { class: 'stack-row' }, [
          el('span', { class: d.status.includes('Accepted') ? 'badge badge-emerald' : 'badge badge-amber', text: d.status }),
          !d.status.includes('Accepted')
            ? el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                text: 'Acknowledge ✓',
                onClick: () => {
                  d.status = 'Accepted ✓';
                  idbSet(DELEGATION_KEY, delegations);
                  showToast('Delegation acknowledged ✓');
                  setTab('overview');
                }
              })
            : null
        ].filter(Boolean))
      ])
    )),
    el('div', { class: 'stack-row block-gap-sm' }, [
      taskIn,
      ownerIn,
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: '+ Assign',
        onClick: () => {
          if (!taskIn.value.trim() || !ownerIn.value.trim()) {
            showToast('Enter both the follow-through item and owner.');
            return;
          }
          delegations.unshift({
            id: `del_${Date.now()}`,
            task: taskIn.value.trim(),
            owner: ownerIn.value.trim(),
            dueLabel: 'Due in 24 Hours',
            status: 'Pending Ack'
          });
          idbSet(DELEGATION_KEY, delegations.slice(0, 20));
          showToast('Delegation assigned with 24-hour check-in.');
          setTab('overview');
        }
      })
    ]),
    el('strong', { class: 'block-gap-md', text: 'Duties Shared With Elders & Care Leads' }),
    el('div', { class: 'check-grid block-gap-sm' }, handoffDuties.map(hd => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(hd.handedOff) });
      cb.addEventListener('change', () => {
        hd.handedOff = cb.checked;
        idbSet(HANDOFF_DUTIES_KEY, handoffDuties);
        showToast(cb.checked ? `Shared with team: ${hd.label}` : 'Returned to pastor review.');
      });
      return el('label', { class: 'check-tile' }, [cb, el('span', { text: hd.label })]);
    }))
  ]);

  container.appendChild(el('div', { class: 'card-grid cols-2' }, [pulseCard, delCard]));
}

// ===== 8. BOARD, MENTORING & MONTHLY STEWARDSHIP SNAPSHOT =====
function renderBoardAndGrowthDrawer(container, tenant) {
  container.appendChild(el('div', { id: 'l3-board', class: 'card card-harbor block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Elder Board Summary, Mentoring & Fruit of Care' }),
        el('p', { class: 'muted', text: '1-page Board summary, Life & Faith Mentoring pairings, 2-Question Check-In aggregate, and monthly Fruit of Care.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Privacy-Shielded Totals' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: '2-Question Church Check-In (Anonymous Summary)' }),
          el('p', { class: 'muted', text: 'Top reported schedule barrier this quarter: Work shift / Sunday schedule conflict (38%) — zero individual identities stored.' })
        ]),
        el('span', { class: 'badge badge-emerald', text: 'Aggregate Only' })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Monthly & Year-End Fruit of Care Snapshot' }),
          el('p', { class: 'muted', text: '42 households walked alongside · 118 porch meals & favors · 6 Local Landmarks encouraged · 100% Direct-to-Vendor stewardship compliance.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Print Board Snapshot',
          onClick: () => openQuickCard({
            title: `${tenant.name} — Fruit of Care & Elder Board Snapshot`,
            subtitle: 'Printable 1-Page Elder Board & Congregation Summary (Zero Private Household Details)',
            printable: true,
            items: [
              { label: 'Neighbors & Families Cared For', detail: '42 households supported through surgery, newborns, bereavement, and winter storms; 118 practical favors covered.' },
              { label: 'Tables, Groups & Mentoring', detail: '19 Shared Tables hosted · 14 Small Groups & Circles active · 8 Pastor-approved Mentoring pairs walking together.' },
              { label: 'Community Landmarks & School Bridges', detail: '6 local schools, senior homes, and pantries served (100% student-privacy-safe Zero-Name School Supply Bridge).' },
              { label: 'Financial Stewardship Integrity', detail: '100% Direct-to-Vendor vouchers & <=$50 itemized Accountable Plan receipts with Two-Deep leader approval.' }
            ]
          })
        })
      ])
    ])
  ]));
}
// ===== 9. F-040: 20-SECOND AUTOFILL-HARDENED LOBBY KIOSK =====
function openLobbyKioskSheet() {
  const tenant = getTenant();
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const guestWindow = getResponseWindow('guest');
  const randSuffix = Math.random().toString(36).slice(2, 8);
  let secondsLeft = 20;
  let timerId = null;

  const timerLabel = el('span', { class: 'kiosk-timer', text: 'Auto-clears in 20s for next visitor' });
  const nameIn = el('input', {
    class: 'input',
    name: `kiosk_n_${randSuffix}`,
    autocomplete: 'off',
    placeholder: 'First name only'
  });
  const contactIn = el('input', {
    class: 'input',
    name: `kiosk_c_${randSuffix}`,
    autocomplete: 'off',
    placeholder: 'Mobile number or email (never saved to browser)'
  });
  const needSel = el('select', { class: 'select', 'aria-label': 'How can we welcome you?' }, [
    el('option', { value: 'First-Time Guest Welcome', text: 'I’m New — Just Saying Hello (30-Day No-Ask Promise)' }),
    el('option', { value: 'Coming Back After Time Away', text: 'Coming Back After Time Away (Warm, Pressure-Free Welcome)' }),
    el('option', { value: 'Request Prayer', text: 'Pray for Me This Week' }),
    el('option', { value: 'Ask for Practical Help', text: `Ask for Practical Help (${careTeamTerm} Check-In)` }),
    el('option', { value: 'Walk In With Me', text: 'Pair Me With a Friendly Neighbor Host' })
  ]);

  const clearFields = (silent = false) => {
    nameIn.value = '';
    contactIn.value = '';
    needSel.selectedIndex = 0;
    secondsLeft = 20;
    timerLabel.textContent = 'Auto-clears in 20s for next visitor';
    if (!silent) showToast('Lobby Kiosk cleared cleanly for the next guest.');
  };

  const resetTimer = () => {
    secondsLeft = 20;
    timerLabel.textContent = `Auto-clears in ${secondsLeft}s for next visitor`;
  };

  nameIn.addEventListener('input', resetTimer);
  contactIn.addEventListener('input', resetTimer);
  needSel.addEventListener('change', resetTimer);

  const stopTimer = () => {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
    document.removeEventListener('splice:shell-closed', stopTimer);
  };
  document.addEventListener('splice:shell-closed', stopTimer, { once: true });

  timerId = window.setInterval(() => {
    if (!timerLabel.isConnected) {
      stopTimer();
      return;
    }
    if (!nameIn.value && !contactIn.value) return;
    secondsLeft -= 1;
    if (secondsLeft <= 0) {
      clearFields(false);
    } else {
      timerLabel.textContent = `Auto-clears in ${secondsLeft}s for next visitor`;
    }
  }, 1000);

  openSheet({
    title: `${tenant.name} — Lobby Welcome Kiosk`,
    subtitle: 'Shared-tablet hardened · Zero browser autofill · Zero saved visitor details on device',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: `Privacy Shield: Browser autofill is disabled and entries clear automatically after 20 seconds of inactivity. Personal follow-up window: ${guestWindow}.`
        }),
        timerLabel,
        el('div', { class: 'field' }, [el('label', { text: 'First Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Best Mobile Number or Email' }), contactIn]),
        el('div', { class: 'field' }, [el('label', { text: 'How Can We Welcome You Today?' }), needSel])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Clear Now', onClick: () => clearFields(false) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Submit & Clear for Next Guest ✓',
        onClick: () => {
          if (!nameIn.value.trim() || !contactIn.value.trim()) {
            showToast('Please enter a first name and mobile/email.');
            return;
          }
          pushCareQueueItem({
            label: `Lobby Kiosk (${needSel.value}): ${nameIn.value.trim()}`,
            tier: `Guest Welcome / ${careTeamTerm}`,
            category: 'guest'
          });
          clearFields(true);
          showToast(`Welcome received! Screen cleared for the next visitor (${guestWindow}).`);
        }
      })
    ]
  });
}

// ===== 10. 3-OPTION PRINTABLE PACK & CHAIR-BACK QR + 1-WORD SMS KEYWORDS =====
function openPrintablePackOption(optionKey) {
  const tenant = getTenant();
  const cfg = getConfig();
  const phoneTxt = isPlaceholderPhone(tenant.carePhone) ? '(Update Care Desk Phone in Church Setup)' : tenant.carePhone;

  if (optionKey === 'pew') {
    openQuickCard({
      title: `Chair-Back QR & 1-Word SMS Card — ${tenant.name}`,
      subtitle: 'Option 1 · Print 4-up on cardstock for seatbacks or welcome tables',
      printable: true,
      items: [
        { label: 'Scan or Visit (No App Download Required)', detail: 'https://www.splicetogether.com/?mode=pew — Save a seat, share prayer, or say hello in 15 seconds.' },
        { label: `Or Text 1 Word to ${phoneTxt}`, detail: 'Text SEAT (Save a Sunday Seat) · PRAY (Prayer Team) · HELP (Practical Hand) · PASTOR (Private Callback) · SAFE (Confidential Help). Reply STOP anytime.' },
        { label: '30-Day No-Ask Promise', detail: `One real person follows up (${getResponseWindow('guest')}) with zero volunteer asks for 30 days.` }
      ]
    });
    return;
  }

  if (optionKey === 'bulletin') {
    openQuickCard({
      title: `Sunday Bulletin Insert — ${tenant.name}`,
      subtitle: 'Option 2 · Half-page insert introducing the 4 Care Doors',
      printable: true,
      items: [
        { label: '1. Ask for Practical Help', detail: `Meals, groceries, rides, yard or storm help, or utility bridges (${getResponseWindow('help')}). Anonymous until claimed; street addresses erase in 7 days.` },
        { label: '2. Prayer & Good News', detail: 'Share a prayer request privately or on the church wall—or celebrate an answered prayer.' },
        { label: '3. Private Pastor Talk', detail: `Confidential conversation with an Ordained Pastor (${getResponseWindow('pastor')}).` },
        { label: '4. Urgent Crisis & Care Guides', detail: `Calm step-by-step checklists + 911 / 988 lifelines (${getResponseWindow('crisis')}).` },
        { label: 'Works Alongside Our Existing Church Tools', detail: 'Open https://www.splicetogether.com on any phone or right inside our church app’s Care tab.' }
      ]
    });
    return;
  }

  if (optionKey === 'pulpit') {
    openQuickCard({
      title: `90-Second Sunday #1 Pulpit Intro Script — ${tenant.name}`,
      subtitle: 'Option 4 · Warm stage announcement + First 14 Days care-team rhythm',
      printable: true,
      items: [
        { label: '0:00–0:30 · The Heart (Why We Built a Front Porch)', detail: `"Church family, we never want anyone at ${tenant.name} to walk through a surgery, a new baby, a tough week, or a storm alone—and we also don’t want the same faithful 20% carrying every meal and ride by themselves."` },
        { label: '0:30–1:00 · How It Works (No App Download Needed)', detail: '"Starting today, we have a simple digital front porch called Splice. No password wall, no noisy social feed, and no app download required. Scan the seatback QR code or open our church app’s Care tab to ask for practical help, share a prayer, or lend a 20-minute hand to a neighbor."' },
        { label: '1:00–1:30 · Reassurance for Guests & Flip-Phone Households', detail: `"If you’re visiting today, our 30-day no-ask promise means zero volunteer pressure—just a warm hello. And if you prefer texting or a landline, you can text one word (PRAY, HELP, or PASTOR) or call our Care Desk at ${phoneTxt}."` },
        { label: 'First 14 Days Care-Team Rhythm', detail: 'Day 1: Seed 3–5 Care Leads & Elders · Day 4: Post 2 real everyday needs so the Porch feels lived-in · Day 7: Share this 90-second intro from the stage · Day 14: Celebrate the first completed meal or ride so the habit sticks.' }
      ]
    });
    return;
  }

  openQuickCard({
    title: `Large-Print Non-Smartphone Care Card — ${tenant.name}`,
    subtitle: 'Option 3 · Fridge-ready card for seniors & flip-phone/landline households',
    printable: true,
    items: [
      { label: 'Emergency Lifelines (24/7)', detail: 'Emergency: 911 · Suicide & Crisis Lifeline: Call or Text 988 (ASL & Spanish "Ayuda") · Domestic Safety: 1-800-799-7233.' },
      { label: `${tenant.name} Care Desk Phone`, detail: `${phoneTxt} — Call anytime for meals, rides, yard or storm help, a friendly visit, or prayer.` },
      { label: 'Senior Scam-Shield & AI Voice-Clone Check', detail: 'Before buying gift cards, wiring money, or responding to an urgent family call, ask for your family safe word, hang up, and call their saved number directly.' },
      { label: 'Local 211 & Eldercare Locator', detail: 'Dial 211 (County Food & Utility Help) · National Eldercare Locator: 1-800-677-1116.' },
      { label: 'Care Commitment', detail: cfg.welcomeLine }
    ]
  });
}

// ===== 11. WORKSPACE 1: L3 PASTOR HOME =====
function renderOverview(container, tenant, cfg) {
  renderAskCareDeskAndLobbyCatchBar(container);
  renderPastorSituationRoom(container);
  renderCareStoryTimelineBlindSpotsAndBeyondWallsDrawer(container);
  renderSevenRolePastoralAnalyticsCard(container);
  const phoneMissing = isPlaceholderPhone(tenant.carePhone);

  if (phoneMissing) {
    container.appendChild(el('div', { class: 'notice-bar notice-amber card-spaced' }, [
      el('strong', { text: 'Pre-Launch Check Needed: ' }),
      el('span', {
        text: `Your Care Desk phone is still a placeholder (${tenant.carePhone}). Add your real church phone in Church Setup so printed fridge cards and offline crisis fallbacks dial your desk.`
      })
    ]));
  }

  renderSabbaticalBatonCard(container);

  // Strip 1: Monday 3-2-1 Care Brief + Today's Shepherd Pulse + Delegation
  renderTodaysPulseAndDelegation(container, tenant, cfg);

  // Strip 2: Shared Visit Loops Summary + Staff Rest Shield + Mission Partners
  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Shared Visit Loops, Staff Rest Shield & Mission Partners' }),
        el('p', {
          class: 'muted',
          text: '2 paired visit loops active · Today’s 1 Prayer Household ready · Protecting weekly rest for both pastors and ministry staff.'
        })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Open Visit Loops →',
        onClick: () => setLayer('l2', 'drift')
      })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Staff & Ministry Team Rest Shield (Includes Non-Pastoral Staff)' }),
          el('p', { class: 'muted', text: 'Office admin, kids/youth leads, and facilities staff are protected for 1 full unplugged rest day every week.' })
        ]),
        el('span', { class: 'badge badge-emerald', text: 'Active ✓' })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Mission Partners & Stateside Furlough Hospitality' }),
          el('p', { class: 'muted', text: 'Prayer, encouragement notes, and furlough housing/vehicle care only (zero foreign financial transfers).' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Send Encouragement Note',
          onClick: () => showToast('Encouragement & prayer note queued for Mission Partner family.')
        })
      ])
    ])
  ]));

  const watchWrap = el('div', { id: 'l3-watch' });
  container.appendChild(watchWrap);
  renderShepherdsWatch(watchWrap);

  container.appendChild(el('div', { class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Quiet Heroes Weekly Thank-You (Personal Encouragement)' }),
        el('p', {
          class: 'muted',
          text: 'Surfaces steady behind-the-scenes helpers (outdoor help, meal drops, nursery, hospital rides) so you can send a 1-on-1 thank-you.'
        })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Open Thank-You Drawer →',
        onClick: () => openQuietHeroesThankYouSheet(tenant)
      })
    ])
  ]));

  // Strip 3: Weekly Pastor Care Summary, Shepherd Radar & Board Snapshot
  renderCommandBriefAndPresets(container);
  renderShepherdRadar(container, tenant, cfg);
  renderBoardAndGrowthDrawer(container, tenant);
}

// ===== 12. WORKSPACE 3: OUTREACH, PASTOR VOICE, MARGIN NOTES & PRINT PACKS =====
function renderOutreachEquip(container, tenant) {
  const cfg = getConfig();
  const p3 = getChurchProfile3Axis();
  const isPortable = p3.campusModel === 'portable';

  const welcomeIn = el('input', { class: 'input', value: cfg.welcomeLine || '' });
  const crisisHopeIn = el('input', {
    class: 'input',
    value: cfg.crisisHopeMessage || 'God’s love holds the center when life feels overwhelming — take one calm step at a time.'
  });
  const redemptionIn = el('input', {
    class: 'input',
    value: cfg.redemptionMessage || 'God is our Refuge, Defender, and Redeemer (Psalm 46:1) — you are welcome to speak honestly in confidence and grace.'
  });
  const officeHoursIn = el('input', {
    class: 'input',
    value: cfg.pastoralOfficeHours || 'Tue/Thu 1–4 PM (15-Min Check-In · 30-Min Coffee · 60-Min Pastoral Conversation)'
  });

  const mondayStepIn = el('input', {
    class: 'input',
    value: cfg.mondayStepPrompt || 'Reach out to one neighbor or coworker you have not spoken with lately and ask how their week is going.'
  });
  const sundayPreviewIn = el('input', {
    class: 'input',
    value: cfg.sundayPreview || 'This Sunday: Worship & Scripture teaching (~65 min) · Unhurried welcome · Quiet sensory room open if needed.'
  });

  const marginNotes = { ...(cfg.pastorMarginNotes || {}) };
  const marginDefs = [
    { id: 'lw1', label: 'Grief & Heavy Days (Psalm 23 & 34:18)' },
    { id: 'lw2', label: 'Financial Strain & Uncertainty (Matthew 6:25–34)' },
    { id: 'lw3', label: 'Steady Everyday Service (Galatians 6:2)' },
    { id: 'lw4', label: 'Honest Questions & Starting Fresh (Mark 9:24)' }
  ];
  const marginInputs = marginDefs.map(md => {
    const inp = el('input', {
      class: 'input',
      maxlength: '220',
      value: marginNotes[md.id] || '',
      placeholder: 'Optional pastor reflection note shown on Member Faith & Readiness…'
    });
    inp.addEventListener('input', () => { marginNotes[md.id] = inp.value; });
    return el('div', { class: 'field' }, [el('label', { text: md.label }), inp]);
  });

  container.appendChild(el('div', { id: 'l3-playbooks', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Pastor Voice, Weekday Walk & Office Hours' }),
        el('p', {
          class: 'muted',
          text: 'Customize your congregation’s Scripture hope lines, Sunday preview, weekday step, and Pastor’s Weekly Notes.'
        })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Save Pastor Voice ✓',
        onClick: () => {
          updateTenantConfig({
            welcomeLine: welcomeIn.value.trim() || cfg.welcomeLine,
            crisisHopeMessage: crisisHopeIn.value.trim(),
            redemptionMessage: redemptionIn.value.trim(),
            pastoralOfficeHours: officeHoursIn.value.trim(),
            mondayStepPrompt: mondayStepIn.value.trim(),
            sundayPreview: sundayPreviewIn.value.trim(),
            pastorMarginNotes: marginNotes
          });
          showToast('Saved Pastor Voice, This Week’s Walk & Weekly Notes.');
        }
      })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'field' }, [el('label', { text: '1. Porch Welcome Scripture / Line' }), welcomeIn]),
      el('div', { class: 'field' }, [el('label', { text: '2. Urgent Crisis & Care Calm Hope Message' }), crisisHopeIn]),
      el('div', { class: 'field' }, [el('label', { text: '3. Private Pastor Talk Refuge & Grace Message' }), redemptionIn]),
      el('div', { class: 'field' }, [el('label', { text: '4. Pastoral Coffee & Call Windows' }), officeHoursIn])
    ]),
    el('details', { class: 'schematic-collapse block-gap-sm' }, [
      el('summary', { class: 'schematic-summary', text: 'Customize Sunday Preview, Everyday Weekday Step & Pastor’s Weekly Notes ▾' }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'field' }, [el('label', { text: 'What to Expect This Sunday (Weekend Card)' }), sundayPreviewIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Everyday Step This Week (Porch Walk Card)' }), mondayStepIn]),
        ...marginInputs
      ])
    ])
  ]));

  container.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-amber' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Chair-Back QR, 1-Word SMS & Print Pack' }),
        el('span', { class: 'badge badge-amber', text: 'Zero-App Inclusion' })
      ]),
      el('p', { class: 'muted', text: 'Seatback QR cards + 1-word SMS keywords (SEAT, PRAY, HELP, PASTOR, SAFE) include every guest and flip-phone household.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '1. Chair-Back QR & SMS Card', onClick: () => openPrintablePackOption('pew') }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '2. Bulletin 4-Door Insert', onClick: () => openPrintablePackOption('bulletin') }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '3. Senior Fridge Card', onClick: () => openPrintablePackOption('senior') }),
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '4. 90-Sec Pulpit Script', onClick: () => openPrintablePackOption('pulpit') })
      ])
    ]),
    el('div', { id: 'l3-walkup-qr', class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: isPortable ? 'Welcome Tent Kiosk & Storm Walk-Up QR' : '20-Sec Lobby Kiosk & Storm Walk-Up QR' }),
        el('span', { class: 'badge badge-emerald', text: 'Shared-Tablet Safe' })
      ]),
      el('p', { class: 'muted', text: 'Autofill-hardened lobby kiosk (auto-clears in 20s) plus 60-second Walk-Up Storm Helper staging under a screened Site Captain.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Launch Lobby Kiosk', onClick: openLobbyKioskSheet }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '⛈️ Walk-Up Storm Helper QR', onClick: openWalkUpStormQrSheet })
      ])
    ])
  ]));

  renderCrossCulturalBlindSpotCard(container);
  renderExtendedDisruptionCard(container);
  renderRegionalMeshAndSurge(container);
  renderOutreachEquipWorkspace(container, tenant);
}

// ===== 13. OPERATIONAL BACKUP EXPORT & CHURCH OFFBOARDING CHECKLIST =====
function exportChurchOperationalBackup(tenant, cfg) {
  const payload = {
    exportedAt: new Date().toISOString(),
    church: tenant.name,
    tenantId: tenant.id,
    note: 'Operational configuration, non-PII audit trail & aggregate care snapshot (excludes clergy-walled Private Pastor Talk & Sensitive Life Seasons raw notes).',
    config: cfg,
    teamKeys: (state.teamKeys || []).map(k => ({
      id: k.id,
      name: k.name,
      roleKey: k.roleKey,
      status: k.status,
      updatedAt: k.updatedAt
    })),
    auditLog: state.auditLog || []
  };
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${tenant.slug || 'church'}-splice-operational-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  addAuditEntry('Senior Pastor', 'Exported Church Operational Backup JSON');
  showToast('Saved a backup copy of your church care settings.');
}

function openChurchOffboardingSheet(tenant) {
  const careFundTerm = getTerm('careFund', 'Care Fund');
  openQuickCard({
    title: `${tenant.name} — Clean Church Offboarding & Data Exit Checklist`,
    subtitle: 'Your congregation owns its records — zero lock-in, full statutory & member protection',
    printable: true,
    items: [
      { label: '1. Export Operational & Accounting Records', detail: `Download your Operational Backup JSON (here) and your 2026 IRS Benevolence CSV (${careFundTerm} → Export One-Way Accounting CSV) for your 7-year CPA archive.` },
      { label: '2. Invite Members to Save Personal Binders', detail: 'Give members 14 days notice to download their personal Care Card or print their on-device Peace-of-Mind Binder.' },
      { label: '3. Remove App-Tab & Calendar Links', detail: 'Remove the ?embed=1 Care tab link from your church app, disconnect any read-only calendar feed, and retire chair-back QR cards.' },
      { label: '4. Final Tenant Purge & Statutory Retention', detail: 'Upon Elder confirmation, active church tables purge cleanly while retaining legally required 7-year IRS disbursement logs, 10-year text-messaging consent opt-out suppressions, and safety separation records.' }
    ]
  });
}

// ===== 14. KEYS & TRUST, BREAK-GLASS 24H (CLERGY WALL EXCLUDED) & SANCTUARY LOCK =====
function renderKeysAndTrust(tenant, cfg) {
  const nameIn = el('input', { class: 'input', placeholder: 'Leader name (e.g., David R.)' });
  const roleSel = el('select', { class: 'select', 'aria-label': 'Trust role key' },
    Object.entries(ROLE_DESCRIPTIONS).map(([k, lbl]) => el('option', { value: k, text: lbl }))
  );
  const dualCb = el('input', { type: 'checkbox' });
  const sanctuaryLocked = Boolean(idbGet(SANCTUARY_LOCK_KEY, false));
  const bgLog = idbGet(BREAK_GLASS_KEY, []);

  const teamRows = el('div', { class: 'data-list' }, (state.teamKeys || []).map(member => {
    const isActive = member.status === 'Active';
    const verifiedBadge = formatChurchVerifiedBadge(
      {
        backgroundChecked: isActive && Boolean(member.dualApproved || member.roleKey === 'ordained_pastor'),
        verifiedAt: member.updatedAt,
        expiresAt: '2028-12-31'
      },
      tenant.name
    );

    return el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('div', { class: 'stack-row' }, [
          el('strong', { text: member.name }),
          isActive && verifiedBadge.active
            ? el('span', { class: 'badge badge-emerald', text: verifiedBadge.label })
            : null
        ].filter(Boolean)),
        el('p', { class: 'muted', text: `${ROLE_DESCRIPTIONS[member.roleKey] || member.roleKey} · Updated ${member.updatedAt}` })
      ]),
      el('div', { class: 'stack-row' }, [
        member.roleKey === 'ordained_pastor' && member.dualApproved
          ? el('span', { class: 'badge badge-harbor', text: 'Dual-Approved Lock ✓' })
          : null,
        isActive
          ? el('button', {
              type: 'button',
              class: 'btn btn-rose-outline btn-sm',
              text: 'Step Down / Offboard',
              onClick: () => openSafetyGate({
                title: `Step Down & Offboard ${member.name}?`,
                warning: `Immediately revokes ${member.name}’s leadership key, ends active sessions, queues a 30-day "Leader Stepped Down — Check On Group" reminder inside Shepherd’s Watch, and logs the change.`,
                confirmLabel: 'Confirm Clean Offboarding',
                onConfirm: () => {
                  updateTeamKey(member.id, { status: 'Stepped Down', sessionRevoked: true });
                  triggerConnectorDeparted(member.name);
                  showToast(`${member.name} stepped down cleanly — session revoked & group check-in queued.`);
                }
              })
            })
          : el('span', { class: 'badge', text: 'Stepped Down (Member)' })
      ].filter(Boolean))
    ]);
  }));

  const auditRows = el('div', { class: 'data-list block-gap-sm' }, (state.auditLog || []).slice(0, 5).map(entry =>
    el('div', { class: 'data-row' }, [
      el('span', { text: `${entry.date} · ${entry.actor}: ${entry.action}` })
    ])
  ));

  return el('div', { id: 'l3-governance', class: 'card card-harbor woven-bg block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Keys & Trust, Break-Glass 24h & Sanctuary Lock' }),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Handoff & Blessing Checklist',
          onClick: () => openLeaderHandoffChecklistSheet(tenant)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Save Backup Copy',
          onClick: () => exportChurchOperationalBackup(tenant, cfg)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Church Offboarding',
          onClick: () => openChurchOffboardingSheet(tenant)
        }),
        el('button', {
          type: 'button',
          class: sanctuaryLocked ? 'btn btn-rose btn-sm' : 'btn btn-neutral btn-sm',
          text: sanctuaryLocked ? 'Sanctuary Lock: ON 🔒' : 'Sanctuary Lock',
          onClick: () => {
            const next = !sanctuaryLocked;
            idbSet(SANCTUARY_LOCK_KEY, next);
            emitBus('sanctuary_lock_toggled', { locked: next });
            showToast(next ? 'Sanctuary Lock ON — sensitive L3 panels masked across tabs.' : 'Sanctuary Lock cleared.');
            setTab('setup');
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Emergency 24-Hour Access',
          onClick: () => openSafetyGate({
            title: 'Turn On 24-Hour Emergency Care Access?',
            warning: 'Grants temporary single-household emergency care coordination for 24 hours only (auto-expires at 24h, blocks bulk exports, notifies Elders in the Audit Log, and NEVER unlocks Private Pastor Talk or Sensitive Life Seasons).',
            confirmLabel: 'Log & Activate 24h Break-Glass',
            onConfirm: () => {
              const clergyWallProtected = !isBreakGlassAllowed('private_pastor_talk');
              const expires = new Date(Date.now() + 24 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
              const nextLog = [{ at: new Date().toISOString().slice(0, 10), expires, clergyWallProtected }, ...bgLog].slice(0, 10);
              idbSet(BREAK_GLASS_KEY, nextLog);
              addAuditEntry('Senior Pastor', `Break-Glass 24h activated (expires ${expires}; Private Pastor Talk & Sensitive Life Seasons remain walled off)`);
              showToast(`Break-Glass 24h active (expires ${expires}; Clergy Wall strictly protected).`);
              setTab('setup');
            }
          })
        })
      ])
    ]),
    el('p', {
      class: 'muted',
      text: 'Grant or step down Care Helper, Care Team, and Pastor & Elders keys cleanly. Stepping down a leader revokes active sessions and schedules a 30-day check-in for their group.'
    }),
    teamRows,
    el('div', { class: 'card block-gap-md' }, [
      el('strong', { text: '+ Grant a Leadership or Care Key' }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Trusted Member Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Role Key Level' }), roleSel]),
        el('label', { class: 'check-tile' }, [dualCb, el('span', { text: 'Second Elder / Pastor Co-Signed (Required for Ordained Pastor Private Lock)' })]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Grant Trust Key ✓',
            onClick: () => {
              const nm = nameIn.value.trim();
              if (!nm) { showToast('Enter a trusted member’s name first.'); return; }
              if (roleSel.value === 'ordained_pastor' && !dualCb.checked) {
                showToast('Dual-leader confirmation is required before granting Pastors-Only Private Lock access.');
                return;
              }
              addTeamKey(nm, roleSel.value, dualCb.checked);
              showToast(`Trust key granted to ${nm} and recorded in the Audit Log.`);
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Copy 7-Day Self-Accept Invite Link',
            onClick: () => {
              const originUrl = window.location?.origin || 'https://www.splicetogether.com';
              const inviteLink = `${originUrl}/?invite_role=${encodeURIComponent(roleSel.value)}&exp=7d`;
              navigator.clipboard?.writeText(inviteLink).catch(() => {});
              showToast('Copied 7-day self-accept invite link (helper confirms own consent & weekly rest day).');
            }
          })
        ])
      ])
    ]),
    el('strong', { class: 'block-gap-md', text: 'Leadership & Access Audit Log' }),
    auditRows
  ]);
}


// ===== SOUND-DESK LIVE SANCTUARY CAPTION BROADCASTER =====
function openSanctuaryCaptionBroadcasterSheet(tenant = getTenant()) {
  const linesIn = el('textarea', {
    class: 'textarea',
    maxlength: '900',
    placeholder: 'Paste or type 1–4 live sermon lines (one sentence per line). Listeners receive them within 8 seconds in their chosen language…'
  });

  openSheet({
    title: `Sound-Desk Live Caption Broadcaster — ${tenant.name}`,
    subtitle: 'Streams live sermon text to Member Accessibility phones in all 8 languages (auto-clears 15 min after service)',
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Zero Extra Hardware: Paste the current sermon slide, Scripture reading, or typed summary lines below and tap Broadcast Now. Workers AI caches translations automatically for non-English listeners.'
        }),
        el('div', { class: 'field' }, [
          el('label', { text: 'Live Caption Lines (Up to 6 Rolling Lines)' }),
          linesIn
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close Broadcaster', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Broadcast Live Lines →',
        onClick: async () => {
          const lines = linesIn.value.split(/\r?\n+/).map(s => s.trim()).filter(Boolean).slice(-6);
          if (!lines.length) {
            showToast('Type or paste at least one caption line first.');
            return;
          }
          updateTenantConfig({ mediaEdgeCaptionsEnabled: true });
          const res = await apiPublishSanctuaryCaptions({ tenantId: tenant.id, lang: 'en', lines });
          if (res.ok) {
            linesIn.value = '';
            showToast(`Broadcasted ${lines.length} live caption line(s) to sanctuary listeners ✓`);
          } else {
            showToast(res.friendlyMessage || 'Sign in with a Pastor or Media Lead key to broadcast live to the cloud.');
          }
        }
      })
    ]
  });
}

// ===== 15. CHURCH APP COEXISTENCE (?embed=1), 14-DAY QUIET LAUNCH & CUSTOM TERMINOLOGY =====
function renderCoexistenceAndTerminologyCard(tenant, cfg) {
  const baseDefaults = {
    careTeam: 'Care Team',
    careLead: 'Care Lead',
    smallGroup: 'Small Group',
    careFund: 'Care Fund'
  };
  const terms = { ...baseDefaults, ...(cfg.terminology || {}), ...(cfg.terminologyOverrides || {}) };
  const originUrl = window.location?.origin || 'https://www.splicetogether.com';
  const _embedSlug = (tenant?.id && tenant.id !== 'westbridge') ? ('&church=' + encodeURIComponent(tenant.id)) : '';
  const embedUrl = originUrl + '/?embed=1' + _embedSlug;

  /* v20.4.0-vocab-presets */
  const vocabPresetBar = el('div', { class: 'chip-row block-gap-sm', role: 'group', 'aria-label': 'Denominational vocabulary presets' },
    Object.entries(VOCAB_PRESETS).map(([presetKey, p]) =>
      el('button', {
        type: 'button',
        class: 'chip-btn',
        'aria-pressed': String((cfg.vocabPreset || 'care_team') === presetKey),
        text: p.label.split(' (')[0],
        title: p.label,
        onClick: () => {
          termCareTeamIn.value = p.careTeam;
          termCareLeadIn.value = p.careLead;
          termGroupIn.value = p.smallGroup;
          termFundIn.value = p.careFund;
          updateTenantConfig({
            vocabPreset: presetKey,
            terminology: { careTeam: p.careTeam, careLead: p.careLead, smallGroup: p.smallGroup, careFund: p.careFund },
            terminologyOverrides: { careTeam: p.careTeam, careLead: p.careLead, smallGroup: p.smallGroup, careFund: p.careFund }
          });
          showToast(`Applied "${p.label.split(' (')[0]}" church vocabulary ✓`);
        }
      })
    )
  );
  const termCareTeamIn = el('input', { class: 'input', maxlength: '32', value: terms.careTeam, placeholder: 'e.g., Care Team, Deacons, or Mercy Team' });
  const termCareLeadIn = el('input', { class: 'input', maxlength: '32', value: terms.careLead, placeholder: 'e.g., Care Lead, Deacon, or Shepherd' });
  const termGroupIn = el('input', { class: 'input', maxlength: '32', value: terms.smallGroup, placeholder: 'e.g., Small Group, Life Group, or Home Group' });
  const termFundIn = el('input', { class: 'input', maxlength: '32', value: terms.careFund, placeholder: 'e.g., Care Fund, Benevolence Fund, or Deacons Fund' });

  const squadHrsSel = el('select', { class: 'select', 'aria-label': 'Squad-first routing hours' }, [
    el('option', { value: '2', text: '2 Hours to Group / 12-Home Squad First', selected: Number(cfg.routeSquadFirstHours) === 2 }),
    el('option', { value: '4', text: '4 Hours to Group / 12-Home Squad First (Recommended)', selected: Number(cfg.routeSquadFirstHours || 4) === 4 }),
    el('option', { value: '6', text: '6 Hours to Group / 12-Home Squad First', selected: Number(cfg.routeSquadFirstHours) === 6 })
  ]);

  const escHrsSel = el('select', { class: 'select', 'aria-label': 'Unclaimed backup safety-net hours' }, [
    el('option', { value: '6', text: '6 Hours Unclaimed -> Alert Backup Lead', selected: Number(cfg.unclaimedEscalationHours) === 6 }),
    el('option', { value: '8', text: '8 Hours Unclaimed -> Alert Backup Lead (Recommended)', selected: Number(cfg.unclaimedEscalationHours || 8) === 8 }),
    el('option', { value: '12', text: '12 Hours Unclaimed -> Alert Backup Lead', selected: Number(cfg.unclaimedEscalationHours) === 12 })
  ]);

  const auracastIn = el('input', {
    class: 'input',
    maxlength: '120',
    value: Array.isArray(cfg.auracastChannels) ? cfg.auracastChannels.join(', ') : '',
    placeholder: 'Optional assistive audio channels (e.g., Sanctuary Hearing Loop · Spanish FM 89.3)'
  });

  return el('div', { id: 'l3-coexistence', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Church App Coexistence Tab, 14-Day Quiet Launch & Custom Vocabulary' }),
        el('p', {
          class: 'muted',
          text: 'Drop Splice into your existing Subsplash, Church Center, Pushpay, or Tithe.ly app as a "Care & Community" tab — zero database migration required.'
        })
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Zero Rip-and-Replace' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Embeddable Church App Tab URL (?embed=1)' }),
          el('p', {
            class: 'muted',
            text: `${embedUrl} — Hides extra install banners and menus cleanly when opened inside your main church app.`
          })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Copy App-Tab URL',
          onClick: () => {
            navigator.clipboard?.writeText(embedUrl).catch(() => {});
            showToast('Copied ?embed=1 Care Tab URL — paste into Subsplash, Church Center, or Tithe.ly.');
          }
        })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: '14-Day Quiet Launch Mode (Seed Bench Before Sunday Announcement)' }),
          el('p', {
            class: 'muted',
            text: 'Onboards Elders, Care Leads, and 12-Home Squad Captains for 2 weeks first so the very first member request meets a warm, ready bench.'
          })
        ]),
        el('button', {
          type: 'button',
          class: cfg.quietLaunchMode ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
          text: cfg.quietLaunchMode ? '14-Day Quiet Launch: ON ✓' : 'Turn On Quiet Launch',
          onClick: () => {
            const next = !cfg.quietLaunchMode;
            updateTenantConfig({ quietLaunchMode: next });
            showToast(next ? '14-Day Quiet Launch active — bench seeding mode enabled.' : 'Full congregation launch mode active.');
          }
        })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Sunday Live Sanctuary Captions Feed' }),
          el('p', {
            class: 'muted',
            text: 'Powers the 8-language Live Captions listener in Member Accessibility.'
          })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: '🎙️ Broadcaster',
            onClick: () => openSanctuaryCaptionBroadcasterSheet(tenant)
          }),
          el('button', {
            type: 'button',
            class: cfg.mediaEdgeCaptionsEnabled ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.mediaEdgeCaptionsEnabled ? 'Live Feed: ON ✓' : 'Standby Mode',
          onClick: () => {
            const next = !cfg.mediaEdgeCaptionsEnabled;
            updateTenantConfig({ mediaEdgeCaptionsEnabled: next });
            showToast(next ? 'Sunday Live Sanctuary Captions feed enabled.' : 'Switched to device-caption standby mode.');
          }
        })
        ])
      ]),
      el('div', { class: 'cols-2 card-grid block-gap-sm' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Squad-First Local Window' }), squadHrsSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Backup Alert for Unclaimed Requests' }), escHrsSel])
      ]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Assistive Audio / Hearing Loop Channels (Shown in Live Captions Sheet)' }),
        auracastIn
      ]),
      el('strong', { class: 'block-gap-sm', text: `Custom Church Vocabulary for ${tenant.name}` }),
      el('div', { class: 'cols-2 card-grid' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Care Team Name' }), termCareTeamIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Care Lead Title' }), termCareLeadIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Small Group Name' }), termGroupIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Care / Benevolence Fund Name' }), termFundIn])
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Save Coexistence & Vocabulary ✓',
          onClick: () => {
            const channels = auracastIn.value
              .split(',')
              .map(s => s.trim())
              .filter(Boolean);
            updateTenantConfig({
              routeSquadFirstHours: Number(squadHrsSel.value) || 4,
              unclaimedEscalationHours: Number(escHrsSel.value) || 8,
              auracastChannels: channels,
              terminology: {
                careTeam: termCareTeamIn.value.trim() || baseDefaults.careTeam,
                careLead: termCareLeadIn.value.trim() || baseDefaults.careLead,
                smallGroup: termGroupIn.value.trim() || baseDefaults.smallGroup,
                careFund: termFundIn.value.trim() || baseDefaults.careFund
              },
              terminologyOverrides: {
                careTeam: termCareTeamIn.value.trim() || baseDefaults.careTeam,
                careLead: termCareLeadIn.value.trim() || baseDefaults.careLead,
                smallGroup: termGroupIn.value.trim() || baseDefaults.smallGroup,
                careFund: termFundIn.value.trim() || baseDefaults.careFund
              }
            });
            addAuditEntry('Senior Pastor', 'Updated Church App Coexistence routing & custom church vocabulary');
            showToast('Saved coexistence routing windows, assistive audio & church vocabulary.');
          }
        })
      ])
    ])
  ]);
}


// ===== v28.7.0 15-SECOND PASTOR MIRROR CHECK (8-AXIS BESPOKE CHURCHDNA) =====
function renderPastorMirrorCheckCard(container, tenant, cfg) {
  const dna = getChurchDNA();
  const countrySel = el('select', { class: 'select', 'aria-label': 'Country & Lifelines' },
    Object.keys(COUNTRY_SAFETY_REGISTRY).filter(k => k !== 'DEFAULT').map(cc =>
      el('option', { value: cc, text: `${cc} · Emergency ${COUNTRY_SAFETY_REGISTRY[cc].emergency} · ${COUNTRY_SAFETY_REGISTRY[cc].rail.replace(/_/g, ' ')}` })
    )
  );
  countrySel.value = COUNTRY_SAFETY_REGISTRY[dna.countryCode] ? dna.countryCode : 'US';

  const climateSel = el('select', { class: 'select', 'aria-label': 'Climate & Local Hazards' },
    Object.values(CLIMATE_PROFILES).map(c => el('option', { value: c.id, text: `${c.label} (${c.standbyGear})` }))
  );
  climateSel.value = dna.climate.id;

  const settlementSel = el('select', { class: 'select', 'aria-label': 'Settlement & Delivery Style' },
    Object.values(SETTLEMENT_PROFILES).map(s => el('option', { value: s.id, text: `${s.id.replace(/_/g, ' ')} · Home: ${s.homeSpaceLabel} (${s.deliveryPrimitives[0]})` }))
  );
  settlementSel.value = dna.settlement.id;

  const politySel = el('select', { class: 'select', 'aria-label': 'Church Polity & Titles' },
    Object.entries(POLITY_PROFILES).map(([k, p]) => el('option', { value: k, text: `${k.replace(/_/g, ' ')} · ${p.shepherd} / ${p.careTeam}` }))
  );
  politySel.value = dna.polity.id || 'non_denom';

  const postureSel = el('select', { class: 'select', 'aria-label': 'Security & Religious Visibility Posture' }, [
    el('option', { value: 'open', text: 'Open Public Church (Standard)' }),
    el('option', { value: 'sensitive', text: 'Socially Sensitive (Low-Profile Sharing)' }),
    el('option', { value: 'stealth', text: 'Restricted-Access Stealth Mode (Zero Religious Keywords)' })
  ]);
  postureSel.value = dna.posture || 'open';

  const framingSel = el('select', { class: 'select', 'aria-label': 'Cultural Help-Asking Style' }, [
    el('option', { value: 'direct_self_serve', text: 'Direct Self-Serve ("Ask for Practical Help")' }),
    el('option', { value: 'honor_shame_indirect', text: 'Honor-Shame / Indirect Family Framing' })
  ]);
  framingSel.value = dna.culture.framing || 'direct_self_serve';

  const daySel = el('select', { class: 'select', 'aria-label': 'Primary Weekly Gathering Day' }, [
    el('option', { value: 'Sunday', text: 'Sunday' }),
    el('option', { value: 'Saturday', text: 'Saturday' }),
    el('option', { value: 'Friday', text: 'Friday' })
  ]);
  daySel.value = dna.culture.gatheringDay || 'Sunday';

  const statusLine = el('p', { class: 'muted block-gap-sm', text: `Active Profile: ${dna.climate.label} · ${dna.polity.homeSpaceLabel} · ${dna.polity.shepherd} · Emergency ${dna.civic.emergency} · Posture: ${dna.posture}` });

  const compileBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber',
    text: 'Confirm & Recompile ChurchDNA ✓',
    onClick: async () => {
      compileBtn.disabled = true;
      compileBtn.textContent = 'Compiling & Checking Firewall…';
      const patch = {
        countryCode: countrySel.value,
        climateId: climateSel.value,
        settlementId: settlementSel.value,
        polityId: politySel.value,
        securityPosture: postureSel.value,
        culturalFraming: framingSel.value,
        gatheringDay: daySel.value
      };
      try {
        const resp = await fetch('/api/church-dna/compile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tenantId: tenant.id,
            churchName: tenant.name,
            city: tenant.city,
            stateCode: tenant.stateCode,
            ...patch
          })
        });
        if (resp.ok) {
          const j = await resp.json().catch(() => null);
          if (j?.dna) patch.churchDnaCompiled = { polity: j.dna.polity, culture: j.dna.culture, settlement: j.dna.settlement };
        }
      } catch { /* deterministic offline compiler already handles every axis */ }
      updateTenantConfig(patch);
      compileBtn.disabled = false;
      compileBtn.textContent = 'Confirm & Recompile ChurchDNA ✓';
      showToast(`ChurchDNA tailored for ${tenant.name} (${patch.climateId.replace(/_/g, ' ')} · ${patch.posture}) ✓`);
      notify();
    }
  });

  container.appendChild(el('section', { class: 'card card-harbor card-spaced', id: 'l3-pastor-mirror-check' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '15-Second Mirror Check — Bespoke ChurchDNA (8 Global Axes)' }),
        el('p', { class: 'muted', text: `Splice automatically tailors vocabulary, delivery options, standby gear, outreach playbooks, and emergency lifelines for ${tenant.name} (${tenant.city || 'Global'}).`} )
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Contradiction Firewall ON' })
    ]),
    statusLine,
    el('details', { class: 'v285-drawer block-gap-sm' }, [
      el('summary', { class: 'v285-drawer-summary', text: 'Adjust Any of the 8 Global Axes & Recompile ▾' }),
      el('div', { class: 'grid-2 block-gap-sm' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Country & Verified Lifelines' }), countrySel]),
        el('div', { class: 'field' }, [el('label', { text: 'Climate & Standby Gear' }), climateSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Settlement & Delivery Physics' }), settlementSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Church Polity & Titles' }), politySel]),
        el('div', { class: 'field' }, [el('label', { text: 'Security / Stealth Posture' }), postureSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Cultural Help Framing' }), framingSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Weekly Gathering Day' }), daySel])
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [compileBtn])
    ])
  ]));
}

// ===== 16. WORKSPACE 4: CHURCH SETUP & GOVERNANCE =====
function renderSetup(container, tenant, cfg, sectionMode = 'all') {
  if (sectionMode === 'all' || sectionMode === 'profile') renderPastorMirrorCheckCard(container, tenant, cfg);
  if (sectionMode === 'all') {
    renderCongregationTempoAndGlobalPackCard(container);
    renderEnterpriseTrustBillingFederationAndLiveSealDrawer(container);
    renderGovernanceArchiveAndSeedLaunchCard(container);
    renderBuildingVaultKioskAndSundayCommsCard(container);
    renderLaunchStudio(container, tenant, cfg);
    renderWelcomePackageSetupCard(container);
  }
  if (sectionMode === 'all' || sectionMode === 'identity') {
    container.appendChild(renderCoexistenceAndTerminologyCard(tenant, cfg));
  }

  const phoneIn = el('input', {
    class: 'input',
    type: 'tel',
    placeholder: 'e.g., (555) 014-2800',
    value: cfg.carePhoneOverride || ''
  });

  const churchNameIn = el('input', {
    class: 'input',
    placeholder: 'e.g., Meadowbrook Fellowship or Trinity Lutheran',
    value: cfg.churchNameOverride || tenant.name || ''
  });

  const stateCodeIn = el('input', {
    class: 'input',
    maxlength: '2',
    placeholder: 'State (e.g., MN)',
    value: cfg.stateCodeOverride || 'MN'
  });

  const zipIn = el('input', {
    class: 'input',
    maxlength: '10',
    placeholder: 'ZIP or Postcode (e.g., 55101, 33602, K1A 0B1)',
    value: cfg.zipCode || cfg.churchZip || ''
  });
  const zipPlaybookPreview = el("div", { class: "notice-bar notice-emerald block-gap-sm" });
  const refreshZipPlaybookPreview = (emitToast = false) => {
    const resolved = resolvePostalToRegionAndPlaybooks(zipIn.value, cfg.manualStateLock ? stateCodeIn.value : "");
    if (!cfg.manualStateLock && resolved.stateCode) stateCodeIn.value = resolved.stateCode;
    zipPlaybookPreview.textContent = "Active Regional Playbooks (" + resolved.stateCode + " \u00B7 " + resolved.climateLabel + "): " + resolved.topHazards.join(" \u00B7 ");
    if (emitToast) {
      updateTenantConfig({ zipCode: resolved.postalCode, churchZip: resolved.postalCode, stateCodeOverride: stateCodeIn.value, climateProfileId: resolved.climateProfileId });
      showToast("Updated regional playbooks & seasonal standby gear for " + resolved.postalCode + " (" + resolved.stateCode + ") \u2713");
    }
  };
  zipIn.addEventListener("change", () => refreshZipPlaybookPreview(true));
  stateCodeIn.addEventListener("change", () => {
    updateTenantConfig({ stateCodeOverride: stateCodeIn.value.trim().toUpperCase(), manualStateLock: true });
    refreshZipPlaybookPreview(true);
  });
  refreshZipPlaybookPreview(false);

  const areaSel = el('select', { class: 'select', 'aria-label': 'Area terminology' }, AREA_LABELS.map(lbl =>
    el('option', { value: lbl, text: lbl, selected: getAreaLabel() === lbl })
  ));
  areaSel.addEventListener('change', () => {
    updateTenantConfig({ areaLabel: areaSel.value });
    showToast(`Area label updated to "${areaSel.value}" across Splice.`);
  });

  const accentSel = el('select', { class: 'select', 'aria-label': 'Church brand accent color' }, ACCENT_PRESETS.map(key =>
    el('option', { value: key, text: ACCENT_LABELS[key] || key, selected: (cfg.accentPreset || 'evergreen') === key })
  ));
  accentSel.addEventListener('change', () => {
    setAccentPreset(accentSel.value);
    showToast(`Church accent updated: ${ACCENT_LABELS[accentSel.value] || accentSel.value}`);
  });

  const porchFileIn = createSafePhotoInput({ accept: 'image/jpeg,image/png,image/webp', ariaLabel: 'Upload church front porch photo' });
  porchFileIn.addEventListener('change', async () => {
    const file = porchFileIn.files?.[0];
    if (!file) return;
    const res = await compressPorchPhoto(file, { maxWidth: 1200, maxBytes: 60 * 1024 });
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    updateTenantConfig({
      porchPhoto: {
        dataUrl: res.dataUrl,
        bytes: res.bytes,
        mime: res.mime,
        updatedAt: new Date().toISOString().slice(0, 10)
      }
    });
    showToast(`Front Porch photo saved (${Math.round(res.bytes / 1024)} KB) — EXIF stripped on device.`);
  });

  const responseSelectors = Object.entries(RESPONSE_OPTIONS).map(([lane, opts]) => {
    const laneNames = {
      crisis: 'Urgent Crisis & Care Check-In Goal',
      pastor: 'Private Pastor Talk Callback Goal',
      help: 'Practical Help Acknowledgment Goal',
      guest: 'First-Time Guest Welcome Goal'
    };
    const sel = el('select', { class: 'select', 'aria-label': laneNames[lane] }, opts.map(o =>
      el('option', { value: o.value, text: o.label, selected: cfg.responseWindows?.[lane] === o.value })
    ));
    sel.addEventListener('change', () => {
      updateTenantConfig({ responseWindows: { [lane]: sel.value } });
      showToast('Response window updated across member doors and care receipts.');
    });
    return el('div', { class: 'field' }, [el('label', { text: laneNames[lane] }), sel]);
  });

  const langGrid = el('div', { class: 'check-grid' }, SUPPORTED_LANGUAGES.map(l => {
    const enabled = (cfg.enabledLanguages || []).includes(l.code);
    const cb = el('input', { type: 'checkbox', checked: enabled, disabled: l.code === 'en' });
    cb.addEventListener('change', () => {
      const cur = new Set(cfg.enabledLanguages || ['en']);
      if (cb.checked) cur.add(l.code);
      else if (l.code !== 'en') cur.delete(l.code);
      updateTenantConfig({ enabledLanguages: [...cur] });
    });
    return el('label', { class: 'check-tile' }, [cb, el('span', { text: l.label })]);
  }));

  const capHost = el('div', { class: 'data-list' }, [el('p', { class: 'muted', text: 'Loading church care categories…' })]);

  loadNeedLadders().then(ladders => {
    if (!capHost.isConnected) return;
    clear(capHost);
    const disabled = new Set(cfg.playbookCapabilities?.disabledLadders || []);
    const disabledOpts = { ...(cfg.playbookCapabilities?.disabledOptionsByLadder || {}) };
    const redirects = { ...(cfg.playbookCapabilities?.partnerRedirects || {}) };

    for (const ladder of ladders) {
      const isOff = disabled.has(ladder.id);
      const offSet = new Set(disabledOpts[ladder.id] || []);
      const redirectIn = el('input', {
        class: 'input block-gap-sm',
        placeholder: ladder.partnerFallback || 'Local partner or 211 redirect message when paused…',
        value: redirects[ladder.id] || ''
      });
      redirectIn.addEventListener('change', () => {
        updateTenantConfig({
          playbookCapabilities: {
            disabledLadders: [...disabled],
            disabledOptionsByLadder: disabledOpts,
            partnerRedirects: { [ladder.id]: redirectIn.value.trim() }
          }
        });
        showToast(`Saved local partner redirect for ${ladder.label}.`);
      });

      const optionChips = !isOff && Array.isArray(ladder.options)
        ? el('div', { class: 'chip-row block-gap-sm' }, ladder.options.map((opt, oIdx) => {
            const optKey = typeof opt === 'string' ? opt : (opt.id || opt.label || `opt_${oIdx}`);
            const optLabel = typeof opt === 'string' ? opt : (opt.label || opt.title || optKey);
            const optEnabled = !offSet.has(optKey);
            return el('button', {
              type: 'button',
              class: 'chip-btn',
              'aria-pressed': String(optEnabled),
              text: optEnabled ? `${optLabel} ✓` : `${optLabel} (Paused)`,
              onClick: () => {
                if (offSet.has(optKey)) offSet.delete(optKey);
                else offSet.add(optKey);
                disabledOpts[ladder.id] = [...offSet];
                updateTenantConfig({
                  playbookCapabilities: {
                    disabledLadders: [...disabled],
                    disabledOptionsByLadder: disabledOpts,
                    partnerRedirects: redirects
                  }
                });
                showToast(`${optLabel}: ${!offSet.has(optKey) ? 'Enabled' : 'Paused in Practical Help'}.`);
              }
            });
          }))
        : null;

      capHost.appendChild(el('div', { class: 'card' }, [
        el('div', { class: 'card-head' }, [
          el('div', {}, [
            el('strong', { text: `${ladder.icon ? `${ladder.icon} ` : ''}${ladder.label}` }),
            el('p', {
              class: 'muted',
              text: isOff
                ? 'Paused — Members see Local Partner / 211 Redirect'
                : `Active — ${ladder.tier} (${Math.max(0, (ladder.options?.length || 0) - offSet.size)}/${ladder.options?.length || 0} options enabled)`
            })
          ]),
          el('button', {
            type: 'button',
            class: isOff ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
            text: isOff ? 'Paused (211 Redirect)' : 'Enabled ✓',
            onClick: () => {
              if (disabled.has(ladder.id)) disabled.delete(ladder.id);
              else disabled.add(ladder.id);
              updateTenantConfig({
                playbookCapabilities: {
                  disabledLadders: [...disabled],
                  disabledOptionsByLadder: disabledOpts,
                  partnerRedirects: redirects
                }
              });
              showToast(`${ladder.label} ${disabled.has(ladder.id) ? 'paused (redirecting to local partner/211)' : 'enabled'}.`);
            }
          })
        ]),
        isOff ? redirectIn : optionChips
      ].filter(Boolean)));
    }
  });

  const isBiVo = Boolean(cfg.bivocationalMode || cfg.biVocationalMode);

  if (sectionMode === 'all' || sectionMode === 'identity') {
  container.appendChild(el('div', { class: 'card-grid cols-2' }, [
    el('div', { class: 'card card-amber' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Practice Mode, Brand & Core Identity' }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Print Privacy Covenant',
          onClick: () => openPublicCovenantSheet(tenant)
        })
      ]),
      el('div', { class: 'data-list' }, [
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Practice Mode (Nothing Sends)' }),
            el('p', { class: 'muted', text: 'Holds real texts and alerts so pastors, elders, and Care Leads can rehearse safely.' })
          ]),
          el('button', {
            type: 'button',
            class: cfg.practiceMode ? 'btn btn-amber btn-sm' : 'btn btn-emerald btn-sm',
            text: cfg.practiceMode ? 'Practice ON' : 'Live Mode ✓',
            onClick: () => {
              updateTenantConfig({ practiceMode: !cfg.practiceMode });
              showToast(getConfig().practiceMode ? 'Practice Mode enabled — nothing sends.' : 'Live Mode active.');
            }
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Bi-Vocational Pastor Mode' }),
            el('p', { class: 'muted', text: 'Adds the 15-Minute Weekly Focus card on Pastor Home and sends everyday weekday requests to your Care Lead first.' })
          ]),
          el('button', {
            type: 'button',
            class: isBiVo ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
            text: isBiVo ? 'Active ✓' : 'Off',
            onClick: () => {
              const next = !isBiVo;
              updateTenantConfig({ bivocationalMode: next, biVocationalMode: next });
              showToast(next ? 'Bi-Vocational Mode ON — 15-Minute Weekly Focus active.' : 'Bi-Vocational Mode off.');
            }
          })
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Church Name, 2-Letter State & 5-Digit ZIP (Community Map Data)' }),
          el('div', { class: 'stack-row' }, [churchNameIn, stateCodeIn, zipIn])
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Real Church Care Desk Phone (Replaces 555 Placeholder)' }),
          el('div', { class: 'stack-row' }, [
            phoneIn,
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Save Identity & ZIP',
              onClick: () => {
                const st = stateCodeIn.value.trim().toUpperCase().slice(0, 2) || 'MN';
                const cleanZip = /^\d{5}$/.test(zipIn.value.trim()) ? zipIn.value.trim() : '55101';
                updateTenantConfig({
                  churchNameOverride: churchNameIn.value.trim(),
                  stateCodeOverride: st,
                  churchZip: cleanZip,
                  zipCode: cleanZip,
                  manualStateLock: true,
                  campusStateCodes: { ...(cfg.campusStateCodes || {}), [state.campusId || 'main']: st },
                  carePhoneOverride: phoneIn.value.trim()
                });
                if (/^\d{5}$/.test(cleanZip) && typeof fetch === 'function') {
                  fetch(`https://api.zippopotam.us/us/${cleanZip}`, { signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(2500) : undefined })
                    .then(r => (r.ok ? r.json() : null))
                    .then(j => {
                      const pl = Array.isArray(j?.places) ? j.places[0] : null;
                      const lat = Number(pl?.latitude);
                      const lng = Number(pl?.longitude);
                      if (Number.isFinite(lat) && Number.isFinite(lng)) {
                        updateTenantConfig({ churchLat: lat, churchLng: lng, ...(pl?.['place name'] ? { cityOverride: String(pl['place name']).slice(0, 45) } : {}) });
                      }
                    }).catch(() => {});
                }
                showToast(`Saved ${st} compliance pack, ZIP ${cleanZip} Community Map feed & Care Desk phone.`);
              }
            })
          ])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Church Brand Accent Color (Warm Front Porch Palette)' }), accentSel]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Our Church’s Front Porch Photo (Optional · <60 KB · Building/Exterior Only)' }),
          porchFileIn,
          cfg.porchPhoto?.dataUrl
            ? el('div', { class: 'stack-row block-gap-sm' }, [
                el('span', { class: 'badge badge-emerald', text: `Porch Photo Saved (${Math.round((cfg.porchPhoto.bytes || 0) / 1024)} KB)` }),
                el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: 'Remove Photo',
                  onClick: () => {
                    updateTenantConfig({ porchPhoto: null });
                    showToast('Front Porch photo removed.');
                  }
                })
              ])
            : null
        ].filter(Boolean)),
        el('div', { class: 'field' }, [el('label', { text: 'Area Terminology' }), areaSel]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Church Non-Owned Auto / Driver Insurance Confirmed' }),
          el('button', {
            type: 'button',
            class: cfg.hnoaVerified ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.hnoaVerified ? 'Confirmed ✓' : 'Paused',
            onClick: () => updateTenantConfig({ hnoaVerified: !cfg.hnoaVerified })
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Allow Motorized Shed Equipment (Generators / Power Tools)' }),
          el('button', {
            type: 'button',
            class: cfg.motorizedGearAllowed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.motorizedGearAllowed ? 'Allowed ✓' : 'Steward Only',
            onClick: () => updateTenantConfig({ motorizedGearAllowed: !cfg.motorizedGearAllowed })
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Prayer Wall Review Mode' }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: cfg.prayerModerationMode === 'queue' ? 'Care Team Review First' : 'Instant Post',
            onClick: () => updateTenantConfig({
              prayerModerationMode: cfg.prayerModerationMode === 'queue' ? 'instant' : 'queue'
            })
          })
        ])
      ])
    ]),
    el('div', { class: 'card card-harbor' }, [
      el('h2', { text: 'Response Goals & Regional Languages' }),
      el('p', { class: 'muted', text: 'Caring response target windows (goals, never rigid promises). Updates member predictability receipts immediately.' }),
      el('div', { class: 'data-list' }, [
        ...responseSelectors,
        el('strong', { class: 'block-gap-sm', text: 'Regional Languages Enabled for Members & Live Captions' }),
        langGrid
      ]),
      el('div', { class: 'stack-row block-gap-md' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save Settings to Church Cloud',
          onClick: async () => {
            const res = await apiSaveConfig(tenant.id, getConfig());
            showToast(res.ok ? 'Church settings saved to cloud.' : 'Saved on this device (cloud sync requires Pastor sign-in).');
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Reset Defaults',
          onClick: () => {
            resetTenantConfig();
            showToast('Church settings reset to defaults.');
          }
        })
      ])
    ])
  ]));
  }

  if (sectionMode === 'all') {
    container.appendChild(renderPastorDelegationPanel(cfg, () => setTab('setup')));
    renderChmsConnectors(container);
  }
  if (sectionMode === 'all' || sectionMode === 'keys') {
    container.appendChild(renderKeysAndTrust(tenant, cfg));
  }
  if (sectionMode === 'all' || sectionMode === 'capabilities') {
    container.appendChild(el('div', { id: 'l3-tile-capabilities-card', class: 'card card-emerald block-gap-md' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: '🎚️ Care Category & Practical Help Switches' }),
        el('span', { class: 'badge badge-emerald', text: 'Match Real Volunteer Capacity' })
      ]),
      el('p', {
        class: 'muted',
        text: 'Turn individual help categories on or off (with an automatic 211 / local partner redirect when paused) so your church only offers what volunteers have margin to carry.'
      }),
      capHost
    ]));
  }
}

let _l3RoleLens = 'all';

function filterTilesByRole(tiles) {
  if (_l3RoleLens === "all") return tiles;
  const hit = tiles.filter(t => !Array.isArray(t.roles) || t.roles.includes(_l3RoleLens));
  return hit.length ? hit : tiles;
}

function renderL3RoleFilterBar(container, rerender) {
  const roles = [
    ["all", "✨ All Tools"],
    ["pastor", "🩺 Pastor"],
    ["elder", "🏛️ Elder / Board"],
    ["office", "📣 Sunday & Office"],
    ["facilities", "🔧 Facilities"]
  ];
  container.appendChild(el("div", { class: "vms-subfacet-pills block-gap-end", role: "group", "aria-label": "Filter leader tools by role" },
    roles.map(([key, label]) => el("button", {
      type: "button",
      class: "vms-subfacet-pill" + (_l3RoleLens === key ? " is-on" : ""),
      "aria-pressed": String(_l3RoleLens === key),
      text: label,
      onClick: () => { _l3RoleLens = key; rerender(); }
    }))
  ));
}

export function renderLayer3(container, tabId) {
  const paintL3 = () => {
    clear(container);
    const tenant = getTenant();
    const isFramedDesk = (() => { try { return window.top !== window.self; } catch { return true; } })();
    const isPracticeSandbox = Boolean(tenant?.isDemo || state?.demoMode || getConfig()?.practiceMode);
    if (isFramedDesk && !isPracticeSandbox) {
      container.appendChild(el('section', { class: 'card card-amber block-gap-md', role: 'alert' }, [
        el('h2', { text: 'Open Leader Desk in Secure Full Window' }),
        el('p', { class: 'muted measure-prose', text: 'To protect pastoral and care records from embedded frame risks, live Leader Desk opens in its own full browser window.' }),
        el('a', {
          class: 'btn btn-amber',
          href: typeof location !== 'undefined' ? location.href : 'https://www.splicetogether.com/',
          target: '_blank',
          rel: 'noopener',
          text: 'Open Leader Desk in Secure Full Window'
        })
      ]));
      return;
    }
    const cfg = getConfig();
    const blank = Boolean(cfg.blankSlateMode);
    const openQ = (state.careQueue || []).filter(q => q.status === "open" || q.status === "triage_hold");
    renderPinnedSectionStrip(container, {
      ariaLabel: 'Leader Desk sections',
      activeKey: tabId || 'overview',
      lanes: [
        { key: 'overview', label: 'Open Requests', count: openQ.length },
        { key: 'mission', label: 'Map & Weather' },
        { key: 'board', label: 'Team & Board' }
      ],
      onSelect: k => setTab(k)
    });
    renderTodayPillIfNeeded(container, { spaceLabel: 'Leader Desk' });

    renderStatusPulseStrip(container, [
      { icon: "🔒", value: "Locked", label: "Pastor Notes", onClick: () => openOrdainedPastorSanctuaryInboxSheet() },
      { icon: "🏮", value: blank ? 0 : 3, label: "Shepherd’s Watch", tone: blank ? "" : "amber", onClick: () => openMountedComponentSheet({ title: "🧭 Shepherd’s Watch — Gentle Check-Ins", wideView: true, skipAutoTabs: true, renderFn: b => renderShepherdsWatch(b) }) },
      { icon: "📈", value: "93%", label: "Ministry Health", onClick: () => { if (state.tab !== "board") setTab("board"); setTimeout(() => { const t = document.querySelector('[data-tile-id="l3-seven-role-analytics"]') || [...document.querySelectorAll("#mainView button")].find(b => /7-Role Ministry Health/i.test(b.textContent || "")); if (t) t.click(); }, 60); } },
      { icon: "🚀", value: ({ crawl: "Step 1", walk: "Step 2", run: "Step 3" }[getLaunchpadState().activePhase] || "Step 1"), label: "Launchpad", onClick: () => openSpliceLaunchpadSheet({ renderLegacyPrintKit: b => renderLaunchStudio(b) }) },
      { icon: iconEl("glasses", { size: 17 }), value: isLargeSimpleViewActive() ? "Large ON" : "Standard", label: "Text & View", tone: isLargeSimpleViewActive() ? "emerald" : "", onClick: () => { const on = toggleLargeSimpleView(); showToast(on ? "Simple View active ✓" : "Standard view restored."); } }
    ]);

    renderL3RoleFilterBar(container, paintL3);
  const unseenGoal = readV29Json('splice_v295_unseen_goal', null);
  if (unseenGoal && (unseenGoal.mode === 'one_quiet_area' || unseenGoal.mode === 'one_homebound')) {
    const goalLabel = unseenGoal.mode === 'one_homebound'
      ? 'Reach out to one homebound elder this week'
      : 'Check in on one quiet neighborhood area this week';
    container.appendChild(el('section', { id: 'v30UnseenMondayReminder', class: 'linen-ledger block-gap-sm' }, [
      createAnchoredRow({
        family: 'visit',
        leadStem: 'Monday Listening Focus',
        title: goalLabel,
        detail: 'Opt-in reminder from Unseen Neighbors Pulse — tap to mark done for this week.',
        effort: 'Done ✓',
        status: 'active',
        dest: 'none',
        onClick: () => {
          removeV29Key('splice_v295_unseen_goal');
          paintL3();
          showToast('Marked this week’s listening focus complete.');
        }
      })
    ]));
  }

    // WORKSPACE 2: MAP & WEATHER (Full-Width Inline Map + Storm/Area Tiles)
    if (tabId === "mission") {
      const mapStageWrap = el("section", { id: "l3-map", class: "gis-inline-fullwidth-mount block-gap-md" });
      container.appendChild(mapStageWrap);
      renderMissionFieldWorkspace(mapStageWrap);

      renderGuiTileShelf(container, {
        shelfTitle: "Area Care Leads & Severe Weather Response",
        tiles: filterTilesByRole([
          { id: "l3-scouts", roles: ["pastor", "elder"], icon: "🧭", title: "Area Care Leads", hint: "Block leads watching each neighborhood", wideView: true, skipAutoTabs: true, info: "Coordinate trusted Neighborhood Care Leads across local corridors and log seasonal neighborhood notes.", renderSheet: b => { const h = el("div"); b.appendChild(h); renderReconPanel({ hostEl: h }); loadReachPlaybooks().then(rd => { if (!h.isConnected || !Array.isArray(rd?.corridors)) return; clear(h); renderReconPanel({ hostEl: h, corridors: rd.corridors }); }).catch(() => {}); } },
          { id: "l3-waves", roles: ["pastor", "elder", "facilities"], icon: "🌊", title: "3-Wave Storm Plan", hint: "Immediate and recovery storm crews", wideView: true, skipAutoTabs: true, info: "Stage Wave 1 immediate check-ins, Wave 2 clearing crews, and Wave 3 recovery companions.", renderSheet: b => { const h = el("div"); b.appendChild(h); renderWaveAndMentorPanel({ hostEl: h }); loadReachPlaybooks().then(rd => { if (!h.isConnected || !Array.isArray(rd?.corridors)) return; clear(h); renderWaveAndMentorPanel({ hostEl: h, corridors: rd.corridors }); }).catch(() => {}); } },
          { id: "l3-rollcall", roles: ["pastor", "office", "facilities"], icon: "⛈️", title: "Weather Roll Call", hint: "Check on seniors during outages", wideView: true, skipAutoTabs: true, info: "Run welfare check-ins, standby generator loans, and warm-room hosting during multi-day outages.", renderSheet: b => renderExtendedDisruptionCard(b) },
          { id: "l3-tile-sister-storm", roles: ["pastor", "elder", "facilities"], icon: "🤝", title: "Sister-Church Aid", hint: "Share storm gear with nearby churches", wideView: true, skipAutoTabs: true, info: "Coordinate equipment and crew aid across neighboring churches with zero shared member lists.", renderSheet: b => renderRegionalMeshAndSurge(b) }
        ])
      });
      return;
    }

    // WORKSPACE 3: SUNDAY & BRIDGES (2 Clean 4-Tile Shelves)
    if (tabId === "outreach" || tabId === "reach") {
      renderGuiTileShelf(container, {
        shelfTitle: "Sunday Morning & First-Time Visitors",
        tiles: filterTilesByRole([
          { id: "l3-tile-sunday-slide", roles: ["pastor", "office"], icon: "📺", title: "Sunday Slide & Pew Cards", hint: "Widescreen slide and bulletin note", skipAutoTabs: true, info: "Download a 1920×1080 celebration slide, copy a 3-line bulletin note, or link pew welcome cards.", renderSheet: b => renderSundaySlideAndPewCardsOnly(b) },
          { id: "l3-tile-bulletin-snap", roles: ["office", "pastor"], icon: "📸", title: "Bulletin Photo Snap", hint: "Turn a paper note into care", skipAutoTabs: true, info: "Snap a paper bulletin or tear-off stub into a staged Care Desk item in 10 seconds.", renderSheet: b => renderAskCareDeskAndLobbyCatchBar(b) },
          { id: "l3-tile-welcome-kit", roles: ["pastor", "office"], icon: "👋", title: "30-Day Guest Welcome", hint: "No-pressure welcome for new visitors", skipAutoTabs: true, info: "Customize your first-time visitor welcome promise, after-service coffee spot, and language options.", renderSheet: b => renderWelcomePackageSetupCard(b) },
          { id: "l3-tile-live-captions", roles: ["office", "pastor"], icon: "💬", title: "Live Sermon Captions", hint: "Stream captions in 8 languages", onOpen: () => openSanctuaryCaptionBroadcasterSheet() }
        ])
      });
      renderGuiTileShelf(container, {
        shelfTitle: "Pastor Voice, Local Schools & Seasonal Outreach",
        tiles: filterTilesByRole([
          { id: "l3-playbooks", aliasIds: ["l3-equip"], roles: ["pastor", "office"], icon: "✍️", title: "Pastor Voice & Shelf", hint: "Weekly encouragement in your words", wideView: true, skipAutoTabs: true, info: "Shape Scripture comfort guides, office hours, and Monday neighbor prompts in your pastoral voice.", renderSheet: b => renderOutreachEquip(b, tenant) },
          { id: "l3-hubs", aliasIds: ["l3-school-bridge", "l3-boards"], roles: ["pastor", "office", "elder"], icon: "🏫", title: "School & Foster Bridge", hint: "Help local schools without child names", skipAutoTabs: true, info: "Stage 72-hour foster welcome gear with zero child names and share community table links with school counselors.", renderSheet: b => renderFosterAndClinicBridgeOnly(b) },
          { id: "l3-calendar", aliasIds: ["l3-outreach-cal"], roles: ["pastor", "office", "elder"], icon: "🗓️", title: "12-Month Care Planner", hint: "Ready-to-run seasonal outreach plans", wideView: true, skipAutoTabs: true, info: "Plan seasonal neighborhood care, printable huddle packs, and shared pastoral care playbooks.", renderSheet: b => renderOutreachEquipWorkspace(b, tenant) },
          { id: "l3-mesh", roles: ["pastor", "elder"], icon: "🌍", title: "Language Readiness", hint: "Check local language welcome coverage", skipAutoTabs: true, info: "Review local neighborhood language bridges and regional sister-church hospitality readiness.", renderSheet: b => renderCrossCulturalBlindSpotCard(b) }
        ])
      });
      return;
    }

    // WORKSPACE 3: TEAM & BOARD (Focused Single-Sheet Tools for Margin & Elders)
    if (tabId === "board") {
      renderGuiTileShelf(container, {
        shelfTitle: "Pastor Margin, On-Call & Team Workload",
        tiles: filterTilesByRole([
          { id: "l3-tile-involvement-dial", roles: ["pastor", "elder"], icon: "🎛️", title: "Pastor Care Control", hint: "Choose which needs reach you directly", skipAutoTabs: true, info: "Set your 5-stop involvement level per care category, protect weekday bi-vocational hours, or activate sabbatical handoff.", renderSheet: b => renderShepherdInvolvementDialCard(b, { isOrdainedPastor: true }) },
          { id: "l3-pulse", aliasIds: ["l3-delegation", "l3-staff-rest"], roles: ["pastor", "elder"], icon: "🛡️", title: "On-Call & Staff Rest", hint: "Protect weekly sabbath and on-call shifts", wideView: true, skipAutoTabs: true, info: "Manage on-call pastor rotation, Care Team delegation permissions, and weekly unplugged rest days for staff.", renderSheet: b => renderTodaysPulseAndDelegation(b, tenant, cfg) },
          { id: "l3-tile-team-balance", roles: ["pastor", "elder"], icon: "⚖️", title: "Team Workload Balance", hint: "Compare requests against helper margin", wideView: true, skipAutoTabs: true, info: "Spot overloaded care lanes early and balance requests across neighborhood helpers.", renderSheet: b => renderAcuityCapacityBalancerCard(b) },
          { id: "l3-tile-concentric-rings", roles: ["pastor", "elder"], icon: "⭕", title: "Neighborhood Care Rings", hint: "Map natural circles of local support", skipAutoTabs: true, info: "Build household care from the inside out across 4 concentric rings so natural family and street circles carry everyday care sustainably.", onOpen: () => openConcentricRingsSheet() },
          { id: "l3-tile-care-circle-4a", roles: ["pastor", "elder"], icon: "🤝", title: "Neighboring Care Circle", hint: "Share overflow favors with trusted local churches", onOpen: () => openNeighboringCareCircleSheet() },
          { id: "l3-tile-care-radar", roles: ["pastor", "elder"], icon: "📡", title: "Care Rhythm Radar", hint: "Weekly care tempo and helper breathers", wideView: true, skipAutoTabs: true, info: "Review weekly neighborhood care tempo and spot stretched lanes before helpers tire.", renderSheet: b => renderShepherdRadar(b, tenant, cfg) }
        ])
      });
      renderGuiTileShelf(container, {
        shelfTitle: "Elder Board Reports, Security Trust Pack & Ownership",
        tiles: filterTilesByRole([
          { id: "l3-board", roles: ["pastor", "elder"], icon: "📋", title: "1-Page Elder Board Brief", hint: "Printable monthly fruit of care report", wideView: true, skipAutoTabs: true, info: "Print a privacy-shielded 1-page Elder Board summary showing households served and stewardship totals.", renderSheet: b => renderBoardAndGrowthDrawer(b, tenant) },
          { id: "l3-seven-role-analytics", roles: ["pastor", "elder"], icon: "📈", title: "7-Role Ministry Health", hint: "13-week health trends by ministry role", wideView: true, skipAutoTabs: true, info: "View 13-week ministry health across 7 leader lenses.", renderSheet: b => renderSevenRolePastoralAnalyticsCard(b) },
          { id: "l3-tile-trust-billing", roles: ["elder", "pastor", "office"], icon: "🏛️", title: "Elder Board Trust Pack", hint: "Plain-English security packet for elders", wideView: true, skipAutoTabs: true, info: "Open or share the public Elder Board & IT Review Packet, manage 501(c)(3) Annual Check/ACH billing, or seal your live porch.", renderSheet: b => renderElderBoardTrustAndBillingOnly(b) },
          { id: "l3-tile-civic-impact", roles: ["pastor", "elder"], icon: "🏘️", title: "Civic Impact Receipt", hint: "Printable quarterly neighborhood relief summary", onOpen: () => openCivicImpactReceiptSheet() },
          { id: "l3-tile-standalone-os", roles: ["pastor", "elder", "office"], icon: "🏠", title: "Standalone Directory", hint: "Households headcount pulse and small groups", onOpen: () => openStandaloneCareOsSheet() },
          { id: "l3-tile-full-archive", roles: ["elder", "pastor", "office"], icon: "📦", title: "Full Church Archive", hint: "Download 100% of church records", skipAutoTabs: true, info: "Export a complete church backup anytime with zero vendor lock-in.", renderSheet: b => renderGovernanceArchiveAndSeedLaunchCard(b) }
        ])
      });
      return;
    }

    // WORKSPACE 5: LAUNCHPAD & SETUP (2 Focused Shelves — Unwelded Setup!)
    if (tabId === "setup") {
      renderLaunchpadPinnedStrip(container, {
        onOpenLaunchpad: () => openSpliceLaunchpadSheet({ renderLegacyPrintKit: b => renderLaunchStudio(b) })
      });
      renderGuiTileShelf(container, {
        shelfTitle: "1. Start Here (First 5 Minutes)",
        tiles: filterTilesByRole([
          { id: "l3-launch-studio", roles: ["pastor", "elder", "office"], icon: "🚀", title: "Splice Launchpad", hint: "Roll out at your church’s pace", badge: getLaunchpadState().activePhase.toUpperCase(), badgeClass: "badge-emerald", info: "Tailor Splice to your people, pace, and custom endstate — plus printable QR cards and Sunday invitations.", onOpen: () => openSpliceLaunchpadSheet({ renderLegacyPrintKit: b => renderLaunchStudio(b) }) },
          { id: "l3-setup-identity", aliasIds: ["l3-coexist", "l3-terminology"], roles: ["pastor", "office"], icon: "📍", title: "Church Name & ZIP", hint: "Set church identity and local wording", wideView: true, skipAutoTabs: true, info: "Set church name, Care Desk phone, 5-digit ZIP regional playbooks, custom wording, and enabled languages.", renderSheet: b => renderSetup(b, tenant, cfg, "identity") },
          { id: "l3-tile-interop-hub", roles: ["pastor", "elder", "office"], icon: "🔌", title: "App Connections", hint: "Connect church tools or email intake", onOpen: () => openInteropHubSheet() },
          { id: "l3-multisite", aliasIds: ["l3-connectors"], roles: ["office", "pastor", "elder"], icon: "📱", title: "Add Church App Tab", hint: "Works inside your current church app", wideView: true, skipAutoTabs: true, info: "Embed Splice inside Planning Center, Subsplash, Tithe.ly, or Rock in 2 minutes and sync your church calendar one-way.", renderSheet: b => renderChmsConnectors(b) }
        ])
      });
      renderNfcTagStudioCard(container);
      renderGuiTileShelf(container, {
        shelfTitle: "2. Tune Your Church’s Care",
        tiles: filterTilesByRole([
          { id: "l3-tile-first-seeds", roles: ["pastor", "office"], icon: "🌱", title: "First 3 Seeds & Mode", hint: "Plant 1 table and 1 easy favor", skipAutoTabs: true, info: "Seed 1 table + 1 easy favor before Sunday or toggle Classic Mode (AI Off).", renderSheet: b => renderGovernanceArchiveAndSeedLaunchCard(b) },
          { id: "l3-tile-capabilities", roles: ["pastor", "elder"], icon: "🎚️", title: "Care Category Switches", hint: "Turn individual help options on or off", wideView: true, skipAutoTabs: true, info: "Pause or enable specific help categories so your church never promises more than volunteers can carry.", renderSheet: b => renderSetup(b, tenant, cfg, "capabilities") },
          { id: "l3-tile-tempo-country", roles: ["pastor", "elder", "facilities"], icon: "🌦️", title: "Season & Country Mode", hint: "Cold-season cooler rules and region", skipAutoTabs: true, info: "Switch on flu-season porch cooler drops, smoke indoor alerts, or regional country packs.", renderSheet: b => renderCongregationTempoAndGlobalPackCard(b) }
        ])
      });
      renderPasskeyAndPushCard(container);
      renderGuiTileShelf(container, {
        shelfTitle: "3. Keys, Facilities & Reset",
        tiles: filterTilesByRole([
          { id: "l3-tile-wallet-pass", roles: ["pastor", "elder", "office"], icon: "🪪", title: "Wallet Care Passes", hint: "Lock-screen care pass for phone wallets", skipAutoTabs: true, info: "Build zero-PII Apple Wallet pass.json and Google Wallet GenericObject care passes so members keep their Care Porch link on their lock screen.", onOpen: () => openWalletCarePassSheet() },
          { id: "l3-tile-crypto-trust", roles: ["pastor", "elder"], icon: "🔐", title: "Security & Trust Vault", hint: "Hardware locks for pastor privacy", skipAutoTabs: true, info: "Seal private pastor notes with post-quantum hybrid encryption, issue selective-disclosure volunteer screening passes, and verify hardware session locks.", onOpen: () => openCryptoTrustVaultSheet() },
          { id: "l3-governance", aliasIds: ["l3-keys"], roles: ["elder", "pastor"], icon: "🔑", title: "Team Keys & Locks", hint: "Manage leader keys and safety locks", wideView: true, skipAutoTabs: true, info: "Rotate Care Team access keys, review 24-hour emergency access rules, and verify privacy retention.", renderSheet: b => renderSetup(b, tenant, cfg, "keys") },
          { id: "l3-tile-frontier-presence", roles: ["pastor", "elder", "office"], icon: "⛈️", title: "Emergency Porch & Offline Sync", hint: "Launch a storm porch in sixty seconds", skipAutoTabs: true, info: "Activate a 60-second Emergency Pop-Up Porch, copy live edge OpenGraph cards, generate air-gapped offline sync frames, and test on-device browser translation.", onOpen: () => openFrontierPresenceHubSheet() },
          { id: "l3-tile-paper-landline", roles: ["pastor", "elder", "office"], icon: "🖨️", title: "Print Kits & Landlines", hint: "Printable care cards for paper households", skipAutoTabs: true, info: "Print Avery 5160 labels, Avery 5371 pocket cards, 6-card tabletop pew sheets, and coordinate TCPA-safe landline households with Reply DONE email verbs.", onOpen: () => openPaperAndLandlineKitSheet() },
          { id: "l3-tile-building-kiosk", roles: ["facilities", "office"], icon: "🔧", title: "Building QRs & Landlines", hint: "Shutoff QR tags and senior landlines", wideView: true, skipAutoTabs: true, info: "Print boiler and water shutoff QR labels for trustees, launch lobby tablet mode, or add non-smartphone senior landlines.", renderSheet: b => renderBuildingVaultKioskAndSundayCommsCard(b) },
          { id: "l3-tile-reset-blank", roles: ["pastor", "elder", "office"], icon: "🧹", title: "Reset / Blank Slate", hint: "Wipe practice clicks or start clean", badge: blank ? "Blank Active" : "Trial Safe", badgeClass: blank ? "badge-emerald" : "badge-amber", info: "Reset Practice Mode back to a fresh demo or clear all sample rows to launch live.", onOpen: () => openResetAndBlankTemplateSheet() }
        ])
      });
      return;
    }

    // WORKSPACE 1 (DEFAULT): PASTOR HOME — Personal Shepherding & Bedside Care
    renderTwoLinePriorityList(container, {
      heading: "Today’s 3-Touch Shepherd Shortlist",
      emptyTitle: "Quiet Morning on Your Shepherd Desk",
      emptyHint: "Hospital alerts, private pastor notes, and grief check-ins appear here first.",
      emptyActionLabel: "🚀 Open Splice Launchpad",
      onEmptyAction: () => openSpliceLaunchpadSheet({ renderLegacyPrintKit: b => renderLaunchStudio(b) }),
      rows: [
        ...(openQ.slice(0, 1).map(q => ({ icon: "🚨", title: q.label, meta: `${q.tier || "Pastoral"} · Tap to review`, pill: "New", pillClass: "badge-rose", onClick: () => openMountedComponentSheet({ title: "On-Call & Delegation", wideView: true, skipAutoTabs: true, renderFn: b => renderTodaysPulseAndDelegation(b, tenant, cfg) }) }))),
        { isDemoSeed: true, icon: "🏥", title: "Arthur M. (Oak Area) · Walk-In Brief", meta: "8-mo bereavement arc · 2 soup drops covered Thu", pill: "10-Sec Brief", onClick: () => openMountedComponentSheet({ title: "Hospital & Home Walk-In Briefs", skipAutoTabs: true, renderFn: b => renderWalkInBriefsOnly(b) }) },
        { isDemoSeed: true, icon: "🕯️", title: "Evelyn R. (Room 204) · Homebound Care", meta: "Nursing care · Appreciates hymns & 15m morning visit", pill: "Deacon Loop", pillClass: "badge-emerald", onClick: () => openMountedComponentSheet({ title: "Shut-In & Nursing Card Sheet", skipAutoTabs: true, renderFn: b => renderShutInFlockOnly(b) }) }
      ]
    });

    renderLeaderSpotlightPublisher(container, { onChanged: () => paintL3() });

    renderGuiTileShelf(container, {
      shelfTitle: "Personal Pastoral Care & Bedside Visits",
      tiles: filterTilesByRole([
        { id: "l3-tile-clergy-inbox", roles: ["pastor"], icon: "🔒", title: "Pastor Notes", hint: "Private locked notes for pastors", badge: "Pastor Only", badgeClass: "badge-emerald", info: "Read private confidential member notes unlocked strictly inside your browser with your Pastor Master Key.", onOpen: () => openOrdainedPastorSanctuaryInboxSheet() },
        { id: "l3-watch", roles: ["pastor", "elder"], icon: "🏮", title: "Shepherd’s Watch", hint: "Warm check-ins when someone steps back", badge: blank ? "0 Quiet" : "3 Quiet", badgeClass: "badge-amber", wideView: true, skipAutoTabs: true, info: "Notice households quietly stepping back from serving or tables — honors 2-of-5 Sundays, shift work, and rest weeks.", renderSheet: b => renderShepherdsWatch(b) },
        { id: "l3-care-story-and-blindspots", roles: ["pastor", "elder"], icon: "🏥", title: "Walk-In Care Briefs", hint: "10-second family history before visiting", skipAutoTabs: true, info: "Review recent meals, repairs, and grief milestones in 10 seconds before walking into a hospital room.", renderSheet: b => renderWalkInBriefsOnly(b) },
        { id: "l3-tile-care-transitions", roles: ["pastor", "elder"], icon: "🕊️", title: "Hospital & Grief Transitions", hint: "Calm handoffs for hospital return or loss", skipAutoTabs: true, info: "Open closed-loop CARE-PASS handoffs, 48-hour hospital return landing strips, Day-16 second-wind checks, T-6 rescue bench, and the Deceased-Member Dignity Guard.", onOpen: () => openCareTransitionsHubSheet() },
        { id: "l3-beyond-walls-flock-pantry", roles: ["pastor", "elder", "office"], icon: "🕯️", title: "Homebound & Nursing Cards", hint: "8-name visit loop and card sheet", skipAutoTabs: true, info: "Coordinate visits, 4-up handwritten cards, and optional Homebound Communion for nursing-home and deployed members.", renderSheet: b => renderShutInFlockOnly(b) }
      ])
    });

    renderGuiTileShelf(container, {
      shelfTitle: "Congregation Gifts, Morning Brief & Quick Catch",
      tiles: filterTilesByRole([
        { id: "l3-situation-room", roles: ["pastor", "elder"], icon: "🔎", title: "Who Do We Have?", hint: "Find member skills or lived experience", wideView: true, skipAutoTabs: true, info: "Search private member trades, languages, business leaders, and walked-this-road mentors for warm pastoral introductions.", renderSheet: b => renderPastorWholeFlockFinder(b) },
        { id: "l3-tile-audio-coffee", roles: ["pastor"], icon: "☕", title: "3-Min Morning Brief", hint: "Listen to today’s pastoral summary", skipAutoTabs: true, info: "Listen hands-free to your 3-minute morning care summary on your commute.", renderSheet: b => renderPastorMorningCoffeeBrief(b, { onThankQuietHero: () => openQuietHeroesThankYouSheet(tenant) }) },
        { id: "l3-tile-quiet-heroes", roles: ["pastor", "elder"], icon: "🙌", title: "Thank a Steady Helper", hint: "Send a 1-on-1 thank-you note", onOpen: () => openQuietHeroesThankYouSheet(tenant) },
        { id: "l3-tile-first-90-days", roles: ["pastor", "elder"], icon: "🌱", title: "First 90 Days Rhythm", hint: "Twelve calm listening wins for a new season", onOpen: () => openFirst90DaysRhythmSheet() },
        { id: "l3-tile-unseen-pulse", roles: ["pastor", "elder"], icon: "🧭", title: "Unseen Neighbors Pulse", hint: "Optional weekly check for quiet neighborhoods", onOpen: () => openUnseenNeighborsPulseSheet() },
        { id: "l3-tile-sermon-street", roles: ["pastor", "elder"], icon: "📖", title: "Sermon to Street", hint: "Turn Sunday themes into Monday steps", onOpen: () => openSermonToStreetPublisherSheet() },
        { id: "l3-tile-ask-lobby", roles: ["pastor", "office"], icon: "📝", title: "10-Sec Hallway Note", hint: "Save a Sunday lobby conversation", skipAutoTabs: true, info: "Turn a quick Sunday hallway conversation or front-desk phone call into a 30/60/90-day care follow-up.", renderSheet: b => renderAskCareDeskAndLobbyCatchBar(b) }
      ])
    });
  };
  paintL3();
}
