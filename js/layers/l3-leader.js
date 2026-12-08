import { el, clear, showToast, compressPorchPhoto } from '../core/dom.js';
import {
  AREA_LABELS, RESPONSE_OPTIONS, ACCENT_PRESETS, state, getTenant, getConfig,
  getAreaLabel, getResponseWindow, isPlaceholderPhone,
  updateTenantConfig, resetTenantConfig, setTab, setLayer, setAccentPreset,
  updateTeamKey, addTeamKey, pushCareQueueItem, addAuditEntry
} from '../core/state.js';
import { loadNeedLadders } from '../core/data.js';
import { SUPPORTED_LANGUAGES } from '../core/i18n.js';
import { apiSaveConfig } from '../core/api.js';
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
  care_helper: 'Care Helper (Ongoing Check-Ins & Field Kit)',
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
  { key: 'careQueue', label: 'Active Care Queue & Visitor Welcome Track', desc: 'Allows delegated Care Team leads to triage meal/ride requests and 1-hour guest welcomes.' },
  { key: 'careFund', label: 'Care Fund Vouchers & Local 211 Stewardship', desc: 'Allows two delegated Care Team leads to issue direct-to-vendor vouchers (with dual-approver lock).' },
  { key: 'driftWatch', label: 'Care Watch & Shared Visit Loops', desc: 'Allows Care Leads to coordinate hospital/homebound loops and log Shepherd’s Watch check-ins.' },
  { key: 'teamCoverage', label: 'Weekend & Team Coverage + Safety Screening', desc: 'Allows ministry leads to coordinate cleared Sunday substitutes and track renewal dates.' },
  { key: 'prayerWall', label: 'Prayer Wall Review & 24-Hour Prayer Watch', desc: 'Allows Care Team moderators to approve prayer posts before publishing.' },
  { key: 'outreach', label: 'Outreach Templates & Community Spaces', desc: 'Allows Care Leads to stage Respite Nights, Fix-It Saturdays, and Grocery Shares.' }
];

const QUIET_HEROES_POOL = [
  { id: 'qh_1', name: 'Mark D.', contribution: 'Covered 3 early-morning driveway snow clearings & a hospital ride', role: 'Care Helper' },
  { id: 'qh_2', name: 'Sarah M.', contribution: 'Coordinated Week 2–3 meals & allergy labels for Peterson recovery', role: 'Care Team' },
  { id: 'qh_3', name: 'Hannah K.', contribution: 'Served 4 Sunday nursery shifts & checked in on an aging-parent caregiver', role: 'Nursery & Respite' },
  { id: 'qh_4', name: 'David R.', contribution: 'Quietly checked AED batteries & greeted solo visitors at the front door', role: 'Welcome & Safety' }
];

// ===== PUBLIC PRIVACY & STEWARDSHIP COVENANT (PRINTABLE) =====
function openPublicCovenantSheet(tenant) {
  openQuickCard({
    title: `${tenant.name} — Privacy & Care Fund Stewardship Covenant`,
    subtitle: 'Printable 1-Page Member Trust Summary (Church Policy & Goals)',
    printable: true,
    items: [
      { label: '1. Two-Deep Care Fund Approval', detail: 'Every Care Fund voucher or vendor payment requires two independent leaders and pays businesses, utilities, landlords, camps, or leagues directly — never untraceable cash and never staff/officers.' },
      { label: '2. Zero Giving or Donor Profiling', detail: 'Splice never connects to giving records, tithe history, or wealth scores. Care is offered strictly on real household need.' },
      { label: '3. 7-Day Street-Address Auto-Delete', detail: 'Street addresses shared for porch meals or errands are visible only to the matched helper and automatically delete 7 days after completion.' },
      { label: '4. Pastors-Only Private Conversations', detail: 'Private Pastor Talk routes strictly to Ordained Pastors and is walled off from general Care Team queues, volunteer lists, and Break-Glass emergency grants.' },
      { label: '5. Your Data Stays Yours', detail: 'Zero data sales, zero ads, zero GPS tracking. Download your info or leave cleanly anytime in My Care → Alerts & Boundaries.' }
    ]
  });
}

// ===== LEADER HANDOFF & BLESSING CHECKLIST (PRINTABLE) =====
function openLeaderHandoffChecklistSheet(tenant) {
  openQuickCard({
    title: `${tenant.name} — Graceful Leader Handoff & Blessing Checklist`,
    subtitle: 'Honors departing pastors, staff & deacons cleanly while protecting continuity',
    printable: true,
    items: [
      { label: '1. Warm Continuity Transfer', detail: 'Walk through active Care Stories, Shared Visit Loops, and local landmark liaisons with the incoming primary + backup lead.' },
      { label: '2. Clean Access & Session Revocation', detail: 'Step down the departing leader’s key in Keys & Trust (revokes active sessions cleanly and triggers a 30-day group care check-in).' },
      { label: '3. Rotate On-Call & Benevolence Approvers', detail: 'Confirm at least 2 active Ordained Pastors and 2 active Care Team approvers remain on file (zero single-point-of-failure).' },
      { label: '4. Public Blessing & Rest', detail: 'Thank the departing leader publicly for their faithful service and encourage a genuine season of rest.' }
    ]
  });
}

// ===== INTERACTIVE QUIET HEROES WEEKLY THANK-YOU DRAWER =====
function openQuietHeroesThankYouSheet(tenant) {
  const sentMap = idbGet(QUIET_HEROES_SENT_KEY, {});
  let selectedHero = QUIET_HEROES_POOL[0];
  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '180',
    value: `Hi ${selectedHero.name.split(' ')[0]}, thank you for quietly serving behind the scenes at ${tenant.name} this week (${selectedHero.contribution.toLowerCase()}). Our church is healthier because of your faithfulness!`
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
          noteIn.value = `Hi ${hero.name.split(' ')[0]}, thank you for quietly serving behind the scenes at ${tenant.name} this week (${hero.contribution.toLowerCase()}). Our church is healthier because of your faithfulness!`;
          drawHeroChips();
        }
      }));
    }
  };
  drawHeroChips();

  openSheet({
    title: 'Quiet Heroes Weekly Thank-You Note',
    subtitle: 'Private 1-on-1 encouragement — never a public leaderboard or badge score',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Zero-Clout Rule: Thanking faithful helpers privately strengthens weary hands without turning service into public status.'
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
        text: 'Copy for Handwritten Card / Text',
        onClick: () => {
          navigator.clipboard?.writeText(noteIn.value.trim()).catch(() => {});
          showToast('Copied note — ready to paste into a text or write on a thank-you card.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Send & Log Thank-You ✓',
        onClick: () => {
          sentMap[selectedHero.id] = new Date().toISOString().slice(0, 10);
          idbSet(QUIET_HEROES_SENT_KEY, sentMap);
          addAuditEntry('Senior Pastor', `Sent private Quiet Hero thank-you encouragement to ${selectedHero.name}`);
          closeShell(true);
          showToast(`Sent private thank-you encouragement to ${selectedHero.name} ✓`);
          setTab('overview');
        }
      })
    ]
  });
}

// ===== 60-SECOND WALK-UP STORM HELPER QR CHECK-IN (SITE CAPTAIN VERIFIED) =====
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
        el('div', { class: 'notice-bar notice-amber', text: 'Safety Boundary: Uncertified walk-up helpers are strictly assigned to supervised group ground/debris/supply staging under a screened Site Captain — never chainsaws, roofs, ladders, driving, kids rooms, or solo senior visits. This check-in supplements (never replaces) church safety supervision and insurance.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Helper Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Day-Of Mobile Number' }), phoneIn]),
        el('label', { class: 'check-tile' }, [adultCb, el('span', { text: 'I am 18+ (or a parent/guardian accompanying my teen on ground supply prep).' })]),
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
          showToast('Walk-up helper logged as Pending On-Site Check for Site Captain.');
        }
      })
    ]
  });
}

// ===== PASTOR DELEGATION PANEL (SHARED BY PASTOR HOME & CHURCH SETUP) =====
function renderPastorDelegationPanel(cfg, onUpdated) {
  const delegations = cfg.pastorDelegations || {};
  return el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Pastor Delegation Controls (Care Team Permissions)' }),
        el('p', { class: 'muted', text: 'Every Care Team (L2) lane defaults to Pastor-Only until you toggle it on here. Private Pastor Talk and Deck 7 Hard Roads remain strictly Pastors-Only.' })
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
          text: active ? 'Delegated to Care Team ✓' : 'Pastor-Only',
          onClick: () => {
            updateTenantConfig({
              pastorDelegations: {
                ...delegations,
                [lane.key]: !active
              }
            });
            addAuditEntry('Senior Pastor', `${!active ? 'Delegated' : 'Returned to Pastor-Only'}: ${lane.label}`);
            showToast(!active
              ? `Delegated "${lane.label}" to Care Team ✓`
              : `"${lane.label}" set back to Pastor-Only.`);
            if (onUpdated) onUpdated();
          }
        })
      ]);
    }))
  ]);
}

// ===== STRIP 1 — TODAY'S PULSE, BI-VOCATIONAL 15-MIN CHECK-IN, ON-CALL ROTATION & DELEGATION =====
function renderTodaysPulseAndDelegation(container, tenant, cfg) {
  const openCount = state.careQueue.filter(q => q.status !== 'closed').length;
  const activeKeys = (state.teamKeys || []).filter(k => k.status === 'Active');
  const activePastors = activeKeys.filter(k => k.roleKey === 'ordained_pastor').length;
  const activeCareLeads = activeKeys.filter(k => k.roleKey === 'care_team').length;
  const spofAlerts = [];
  if (activePastors < 2) spofAlerts.push(`Ordained Pastors (${activePastors} active — add Backup)`);
  if (activeCareLeads < 2) spofAlerts.push(`Care Team Leads (${activeCareLeads} active — add Backup)`);

  // Bi-Vocational "15-Minute Weekly Check-In" Focused Card (#27)
  if (cfg.bivocationalMode || cfg.biVocationalMode) {
    container.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: '⏱️ Bi-Vocational Pastor · 15-Minute Weekly Check-In' }),
          el('p', { class: 'muted', text: 'Your 3 highest-leverage shepherd touches this week while routine weekday triage stays routed to your Care Lead.' })
        ]),
        el('span', { class: 'badge badge-amber', text: '15-Min Focus' })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [
          el('span', { text: `1. Active Care Queue: ${openCount} open household item(s) — verify each has an owner.` }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Review Queue', onClick: () => setLayer('l2', 'active') })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: '2. Shepherd’s Watch: Review top 1–2 households showing a sustained rhythm shift.' }),
          el('a', { href: '#l3-watch', class: 'btn btn-neutral btn-sm', text: 'Jump to Watch' })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: '3. Encourage 1 Quiet Hero: Send a 60-second thank-you note to a behind-the-scenes helper.' }),
          el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Send Note →', onClick: () => openQuietHeroesThankYouSheet(tenant) })
        ])
      ])
    ]));
  }

  const onCall = idbGet(ON_CALL_KEY, {
    primaryPastor: 'Pastor Eli',
    backupLeader: 'Deacon Sarah M.',
    windowLabel: 'This Week (Mon 8 AM – Mon 8 AM)'
  });

  const delegations = idbGet(DELEGATION_KEY, [
    { id: 'del_1', task: 'Confirm Week 2 meal & grocery slots for Peterson recovery', owner: 'Deacon Sarah M.', dueLabel: 'Due Tomorrow 5 PM', status: 'Pending Ack' },
    { id: 'del_2', task: 'Stage 2 standby snowblowers for NW Area forecast', owner: 'Marcus T. (Area Scout)', dueLabel: 'Due Thu 6 PM', status: 'Accepted ✓' }
  ]);

  const handoffDuties = idbGet(HANDOFF_DUTIES_KEY, [
    { id: 'hd_1', label: 'Routine Sunday lobby & newcomer follow-up scheduling', handedOff: true },
    { id: 'hd_2', label: 'Tool Shed & seasonal snow/lawn coordination', handedOff: false },
    { id: 'hd_3', label: 'Non-urgent practical care queue triage (first 24 hrs)', handedOff: false }
  ]);

  const pulseCard = el('div', { id: 'l3-pulse', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Strip 1 · Today’s Pulse & On-Call Pastor Rotation' }),
        el('p', { class: 'muted', text: `Active On-Call: ${onCall.primaryPastor} (Backup: ${onCall.backupLeader}) · ${onCall.windowLabel}` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: cfg.practiceMode ? 'badge badge-amber' : 'badge badge-emerald', text: cfg.practiceMode ? 'Practice Mode' : 'Live' }),
        (cfg.bivocationalMode || cfg.biVocationalMode) ? el('span', { class: 'badge badge-harbor', text: 'Bi-Vocational Mode' }) : null,
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Rotate On-Call',
          onClick: () => {
            const nextPrimary = onCall.primaryPastor === 'Pastor Eli' ? 'Pastor Jeremiah' : 'Pastor Eli';
            idbSet(ON_CALL_KEY, { ...onCall, primaryPastor: nextPrimary });
            showToast(`On-Call Pastor rotated to ${nextPrimary} — crisis routing updated.`);
            setTab('overview');
          }
        })
      ].filter(Boolean))
    ]),
    spofAlerts.length
      ? el('div', {
          class: 'notice-bar notice-amber block-gap-sm',
          text: `Two-Deep Redundancy Check (Single-Point-of-Failure Alert): ${spofAlerts.join(' · ')}. Add a named backup in Keys & Trust.`
        })
      : el('div', { class: 'notice-bar notice-emerald block-gap-sm', text: 'Two-Deep Backup Redundancy Healthy: Every critical pastoral & care role has 2+ active holders.' }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [el('span', { text: 'Open Care Requests' }), el('strong', { text: `${openCount} Active` })]),
      el('div', { class: 'data-row' }, [el('span', { text: 'Peer Care Bridge Queue' }), el('strong', { text: `${(state.valleyBridgeQueue || []).length} Awaiting Review` })]),
      el('div', { class: 'data-row' }, [el('span', { text: 'Active Trusted Keys & Area Label' }), el('strong', { text: `${activeKeys.length} Leaders · ${getAreaLabel()}` })])
    ])
  ]);

  const taskIn = el('input', { class: 'input', placeholder: 'Delegate follow-through item (e.g., Call hospital family Friday morning)' });
  const ownerIn = el('input', { class: 'input', placeholder: 'Owner (e.g., Deacon Mark)' });

  const delCard = el('div', { id: 'l3-delegation', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Delegation & Sustainable Pastor Load' }),
        el('p', { class: 'muted', text: 'Every delegated task requires explicit acknowledgment or auto-escalates before its deadline.' })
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
            dueLabel: 'Due in 24 Hours (Auto-Escalates)',
            status: 'Pending Ack'
          });
          idbSet(DELEGATION_KEY, delegations.slice(0, 20));
          showToast('Delegation assigned with automatic 24-hr escalation guard.');
          setTab('overview');
        }
      })
    ]),
    el('strong', { class: 'block-gap-md', text: '3–5 Duties I Am Handing Off (Elder-Supported Load Guard)' }),
    el('div', { class: 'check-grid block-gap-sm' }, handoffDuties.map(hd => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(hd.handedOff) });
      cb.addEventListener('change', () => {
        hd.handedOff = cb.checked;
        idbSet(HANDOFF_DUTIES_KEY, handoffDuties);
        showToast(cb.checked ? `Marked handed off: ${hd.label}` : 'Moved back to review.');
      });
      return el('label', { class: 'check-tile' }, [cb, el('span', { text: hd.label })]);
    }))
  ]);

  container.appendChild(el('div', { class: 'card-grid cols-2' }, [pulseCard, delCard]));
}

// ===== STRIP 3: BOARD & GROWTH DRAWER =====
function renderBoardAndGrowthDrawer(container, tenant) {
  container.appendChild(el('div', { id: 'l3-board', class: 'card card-harbor block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Strip 3 · Board, Mentoring & Fruit of Care' }),
        el('p', { class: 'muted', text: 'Elder Board brief, Life & Faith Mentoring approvals, 2-Question Check-In aggregate, and year-end Fruit of Care.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Executive Summary' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: '2-Question Church Check-In (Anonymous Aggregate)' }),
          el('p', { class: 'muted', text: 'Top reported barrier this quarter: Work shift / Sunday schedule conflict (38%) — zero individual identities exposed.' })
        ]),
        el('span', { class: 'badge badge-emerald', text: 'Aggregate Safe' })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Fruit of Care & Year-of-Care Snapshot' }),
          el('p', { class: 'muted', text: '42 households supported · 118 porch meals & favors · 6 Local Landmarks active · 100% Direct-to-Vendor audit compliance.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Print Fruit of Care Brief',
          onClick: () => openQuickCard({
            title: `${tenant.name} — Fruit of Care & Year-of-Care Snapshot`,
            subtitle: 'Printable Elder Board & Annual Congregation Report (Zero Private Personal Details)',
            printable: true,
            items: [
              { label: 'Practical Care & Hospitality', detail: '42 households walked alongside through surgery, newborns, grief, and winter storms; 118 practical favors covered.' },
              { label: 'Relational & Spiritual Growth', detail: '19 Shared Tables hosted · 14 Life-Stage & Small Groups active · 8 Life & Faith Mentoring pairs approved.' },
              { label: 'Local Landmark Impact', detail: '6 neighborhood landmarks adopted (student-privacy-safe school supply bridge + senior wellness checks).' }
            ]
          })
        })
      ])
    ])
  ]));
}

// ===== F-040: 20-SECOND AUTOFILL-HARDENED LOBBY KIOSK =====
function openLobbyKioskSheet() {
  const tenant = getTenant();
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
  const needSel = el('select', { class: 'select', 'aria-label': 'How can we help?' }, [
    el('option', { value: 'First-Time Guest Welcome', text: 'Say Hello — First-Time Guest (30-Day No-Ask Shield)' }),
    el('option', { value: 'Coming Back After Time Away', text: 'Coming Back After Time Away (Unhurried, No Callouts)' }),
    el('option', { value: 'Request Prayer', text: 'Request Prayer Today' }),
    el('option', { value: 'Ask for Practical Help', text: 'Ask for Practical Help (Care Team Check-In)' }),
    el('option', { value: 'Walk In With Me', text: 'Connect Me With a Friendly Neighbor' })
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
    if (timerId) { window.clearInterval(timerId); timerId = null; }
    document.removeEventListener('splice:shell-closed', stopTimer);
  };
  document.addEventListener('splice:shell-closed', stopTimer);

  timerId = window.setInterval(() => {
    if (!timerLabel.isConnected) { stopTimer(); return; }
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
        el('div', { class: 'notice-bar', text: `Privacy Shield: Browser autofill is disabled and entries wipe automatically after 20 seconds of inactivity. Follow-up window: ${guestWindow}.` }),
        timerLabel,
        el('div', { class: 'field' }, [el('label', { text: 'First Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Best Phone or Email' }), contactIn]),
        el('div', { class: 'field' }, [el('label', { text: 'How Can We Welcome You?' }), needSel])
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
            showToast('Please enter a first name and phone/email.');
            return;
          }
          pushCareQueueItem({
            label: `Lobby Kiosk (${needSel.value}): ${nameIn.value.trim()}`,
            tier: 'Guest Welcome / Care Team',
            category: 'guest'
          });
          clearFields(true);
          showToast(`Welcome received! Screen wiped cleanly for the next visitor (${guestWindow}).`);
        }
      })
    ]
  });
}

// ===== 3-OPTION PRINTABLE PACK & CHAIR-BACK QR + 1-WORD SMS KEYWORDS =====
function openPrintablePackOption(optionKey) {
  const tenant = getTenant();
  const cfg = getConfig();
  const phoneTxt = isPlaceholderPhone(tenant.carePhone) ? '(Update Care Desk Phone in Church Setup)' : tenant.carePhone;

  if (optionKey === 'pew') {
    openQuickCard({
      title: `Chair-Back QR & 1-Word SMS Card — ${tenant.name}`,
      subtitle: 'Option 1 · Print 4-up on cardstock for seatbacks or lobby tables',
      printable: true,
      items: [
        { label: 'Scan or Visit (No App Install Needed)', detail: 'https://www.splicetogether.com/?mode=pew — Save a seat, request prayer, or say hello.' },
        { label: `Or Text 1 Word to ${phoneTxt}`, detail: 'Text SEAT (Save a Sunday Seat) · PRAY (Prayer Team) · HELP (Practical Need) · PASTOR (Private Callback) · SAFE (Confidential Help). Reply STOP anytime.' },
        { label: '30-Day No-Ask Shield', detail: `One real person follows up (${getResponseWindow('guest')}) with zero volunteer asks for 30 days.` }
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
        { label: '1. Ask for Practical Help', detail: `Meals, moving, rides, snow/yard, or utility bridges (${getResponseWindow('help')}). Street addresses auto-delete in 7 days.` },
        { label: '2. Request Prayer', detail: 'Share privately with pastors, activate the 24-Hr Prayer Watch, or post to the church wall.' },
        { label: '3. Private Pastor Talk', detail: `Confidential live conversation with an Ordained Pastor (${getResponseWindow('pastor')}).` },
        { label: '4. Crisis & Care', detail: `Calm Mode step-by-step guides + 911 / 988 lifelines (${getResponseWindow('crisis')}).` },
        { label: 'Install as Phone App', detail: 'Open https://www.splicetogether.com on your phone → tap Me → Install Splice App.' }
      ]
    });
    return;
  }

  openQuickCard({
    title: `Large-Print Non-Smartphone Care Card — ${tenant.name}`,
    subtitle: 'Option 3 · Fridge-ready card for seniors & low-tech households',
    printable: true,
    items: [
      { label: 'Emergency Lifelines (24/7)', detail: 'Emergency: 911 · Suicide & Crisis Lifeline: Call or Text 988 (ASL & Spanish "Ayuda") · Domestic Safety: 1-800-799-7233.' },
      { label: `${tenant.name} Care Desk Phone`, detail: `${phoneTxt} — Call anytime for meals, rides, snow clearing, a friendly visit, or prayer.` },
      { label: 'Senior Scam-Shield & AI Voice-Clone Check', detail: 'Before buying gift cards, wiring money, or responding to a panicked voice call, ask your family safe word, hang up, and call our Care Desk.' },
      { label: 'Local 211 & Eldercare Locator', detail: 'Dial 211 (County Food/Utility Help) · National Eldercare Locator: 1-800-677-1116.' },
      { label: 'Care Commitment', detail: cfg.welcomeLine }
    ]
  });
}

// ===== WORKSPACE 1: L3 PASTOR HOME =====
function renderOverview(container, tenant, cfg) {
  const phoneMissing = isPlaceholderPhone(tenant.carePhone);

  if (phoneMissing) {
    container.appendChild(el('div', { class: 'notice-bar notice-amber card-spaced' }, [
      el('strong', { text: 'Pre-Launch Check Needed: ' }),
      el('span', { text: `Your Care Desk phone is still a placeholder (${tenant.carePhone}). Update it in Church Setup so offline crisis cards show your real church number.` })
    ]));
  }

  // Strip 1: Today's Pulse + Two-Deep SPOF Radar + On-Call Rotation + Delegation
  renderTodaysPulseAndDelegation(container, tenant, cfg);

  // Strip 2: Compact Shared Visit Loops Summary + Staff Rest Shield + Mission Partners + Quiet Heroes
  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Shared Visit Loops, Staff Rest Shield & Mission Partners' }),
        el('p', { class: 'muted', text: '2 Visit Loops active · Today’s 1 Prayer Household ready · Protecting both pastors and non-pastoral staff days off.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Open Full Visit Loops →',
        onClick: () => setLayer('l2', 'drift')
      })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Staff & Ministry Team Rest Shield (Includes Non-Pastoral Staff)' }),
          el('p', { class: 'muted', text: 'Office admin, kids/youth leads & facilities staff protected for 1 full disconnected day off per week.' })
        ]),
        el('span', { class: 'badge badge-emerald', text: 'Active ✓' })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Mission Partners & Furlough Care' }),
          el('p', { class: 'muted', text: 'Prayer, encouragement notes & stateside furlough hospitality only (zero foreign financial disbursements).' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Send Encouragement Note',
          onClick: () => showToast('Encouragement & prayer card queued for Mission Partner family.')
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
        el('h2', { text: 'Quiet Heroes Weekly Thank-You (Behind-the-Scenes Encouragement)' }),
        el('p', { class: 'muted', text: 'Highlights faithful low-profile helpers (snow shoveling, porch drops, nursery, hospital rides) so pastors can send a 1-on-1 thank-you note.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Open Thank-You Drawer →',
        onClick: () => openQuietHeroesThankYouSheet(tenant)
      })
    ])
  ]));

  // Strip 3: Board, Mentoring, Weekly Pastor Care Summary & Fruit of Care
  renderCommandBriefAndPresets(container);
  renderShepherdRadar(container, tenant, cfg);
  renderBoardAndGrowthDrawer(container, tenant);
}

// ===== WORKSPACE 3: OUTREACH & COMMS =====
function renderOutreachEquip(container, tenant) {
  const cfg = getConfig();
  const p3 = getChurchProfile3Axis();
  const isPortable = p3.campusModel === 'portable';

  const welcomeIn = el('input', { class: 'input', value: cfg.welcomeLine || '' });
  const crisisHopeIn = el('input', {
    class: 'input',
    value: cfg.crisisHopeMessage || 'God’s love holds the center when life feels out of control — take one calm step at a time.'
  });
  const redemptionIn = el('input', {
    class: 'input',
    value: cfg.redemptionMessage || 'God is our Refuge, Defender, and Redeemer (Psalm 46:1) — you are safe to bring the truth into the light.'
  });
  const officeHoursIn = el('input', {
    class: 'input',
    value: cfg.pastoralOfficeHours || 'Tue/Thu 1–4 PM (15-Min Check-In · 30-Min Coffee · 60-Min Heavy Talk · Protected Emergency Hold)'
  });

  container.appendChild(el('div', { id: 'l3-playbooks', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Pastor Voice, Hope Copy & Category-Based Office Hours' }),
        el('p', { class: 'muted', text: 'Tailor Scripture hope messages across Member doors and publish warm, category-based coffee/call windows.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Save Voice & Hours ✓',
        onClick: () => {
          updateTenantConfig({
            welcomeLine: welcomeIn.value.trim() || cfg.welcomeLine,
            crisisHopeMessage: crisisHopeIn.value.trim(),
            redemptionMessage: redemptionIn.value.trim(),
            pastoralOfficeHours: officeHoursIn.value.trim()
          });
          showToast('Pastoral voice, hope messages & office hours updated.');
        }
      })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'field' }, [el('label', { text: '1. Member Home Welcome Scripture / Line' }), welcomeIn]),
      el('div', { class: 'field' }, [el('label', { text: '2. Crisis & Care Calm Hope Message' }), crisisHopeIn]),
      el('div', { class: 'field' }, [el('label', { text: '3. Private Pastor Talk Refuge & Redemption Message' }), redemptionIn]),
      el('div', { class: 'field' }, [el('label', { text: '4. Category-Based Pastoral Coffee & Call Windows' }), officeHoursIn])
    ])
  ]));

  container.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-amber' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Chair-Back QR, 1-Word SMS & Print Pack' }),
        el('span', { class: 'badge badge-amber', text: 'Zero-App Inclusion' })
      ]),
      el('p', { class: 'muted', text: 'Seatback QR stickers + 1-word SMS keywords (SEAT, PRAY, HELP, PASTOR, SAFE) keep every visitor and senior included.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '1. Chair-Back QR & SMS Card', onClick: () => openPrintablePackOption('pew') }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '2. Bulletin 4-Door Insert', onClick: () => openPrintablePackOption('bulletin') }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '3. Senior Fridge Card', onClick: () => openPrintablePackOption('senior') })
      ])
    ]),
    el('div', { id: 'l3-walkup-qr', class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: isPortable ? 'Welcome Tent Kiosk & Storm Walk-Up QR' : '20-Sec Lobby Kiosk & Storm Walk-Up QR' }),
        el('span', { class: 'badge badge-emerald', text: 'Shared-Tablet Safe' })
      ]),
      el('p', { class: 'muted', text: 'Autofill-hardened lobby kiosk (wipes in 20s) plus 60-second Walk-Up Storm Helper staging under a named Site Captain.' }),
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

// ===== OPERATIONAL BACKUP EXPORT & CHURCH OFFBOARDING CHECKLIST =====
function exportChurchOperationalBackup(tenant, cfg) {
  const payload = {
    exportedAt: new Date().toISOString(),
    church: tenant.name,
    tenantId: tenant.id,
    note: 'Operational configuration, non-PII audit trail & aggregate care snapshot (excludes clergy-walled Private Pastor Talk & Deck 7 raw notes).',
    config: cfg,
    teamKeys: (state.teamKeys || []).map(k => ({ id: k.id, name: k.name, roleKey: k.roleKey, status: k.status, updatedAt: k.updatedAt })),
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
  URL.revokeObjectURL(url);
  addAuditEntry('Senior Pastor', 'Exported Church Operational Backup JSON');
  showToast('Downloaded Church Operational Backup JSON.');
}

function openChurchOffboardingSheet(tenant) {
  openQuickCard({
    title: `${tenant.name} — Clean Church Offboarding & Data Exit Checklist`,
    subtitle: 'Your congregation owns its data — zero lock-in, full statutory & member protection',
    printable: true,
    items: [
      { label: '1. Export Operational & Accounting Records', detail: 'Download your Operational Backup JSON (here) and your 2026 IRS Benevolence CSV (Care Fund → Export One-Way Accounting CSV) for your 7-year CPA archive.' },
      { label: '2. Notify Members to Save Personal Binders', detail: 'Give members 14 days notice to download their personal Care Card or print their on-device Emergency Fridge Binder.' },
      { label: '3. Revoke External App & Calendar Links', detail: 'Disconnect any read-only ChMS API key and remove chair-back QR cards from pews.' },
      { label: '4. Final Tenant Purge & Statutory Retention', detail: 'Upon Elder confirmation, Splice purges active church & member tables while preserving legally required 7-year IRS benevolence records, 10-year TCPA opt-out suppressions, and safety locks.' }
    ]
  });
}

// ===== KEYS & TRUST, BREAK-GLASS 24H (CLERGY WALL EXCLUDED), SANCTUARY LOCK & CLEAN OFFBOARDING =====
function renderKeysAndTrust(tenant, cfg) {
  const nameIn = el('input', { class: 'input', placeholder: 'Leader name (e.g., Deacon David)' });
  const roleSel = el('select', { class: 'select', 'aria-label': 'Trust role key' },
    Object.entries(ROLE_DESCRIPTIONS).map(([k, lbl]) => el('option', { value: k, text: lbl }))
  );
  const dualCb = el('input', { type: 'checkbox' });
  const sanctuaryLocked = Boolean(idbGet(SANCTUARY_LOCK_KEY, false));
  const bgLog = idbGet(BREAK_GLASS_KEY, []);

  const teamRows = el('div', { class: 'data-list' }, (state.teamKeys || []).map(member => {
    const isActive = member.status === 'Active';
    const verifiedBadge = formatChurchVerifiedBadge(
      { backgroundChecked: isActive && Boolean(member.dualApproved || member.roleKey === 'ordained_pastor'), verifiedAt: member.updatedAt, expiresAt: '2028-12-31' },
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
                title: `Step Down & Cleanly Offboard ${member.name}?`,
                warning: `Immediately revokes ${member.name}’s leadership key, wipes active sessions, queues a 30-day "Leader Stepped Down — Check On Group" soft landing inside Shepherd's Watch, and logs the change.`,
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
          text: 'Export Backup JSON',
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
          text: 'Break-Glass 24h Access',
          onClick: () => openSafetyGate({
            title: 'Activate 24-Hour Break-Glass Emergency Care Access?',
            warning: 'Grants temporary single-household emergency care coordination for 24 hours only (auto-expires at 24h, blocks bulk exports, notifies Elders in the Audit Log, and NEVER unlocks Private Pastor Talk or Deck 7 Hard Roads).',
            confirmLabel: 'Log & Activate 24h Break-Glass',
            onConfirm: () => {
              const clergyWallProtected = !isBreakGlassAllowed('private_pastor_talk');
              const expires = new Date(Date.now() + 24 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
              const nextLog = [{ at: new Date().toISOString().slice(0, 10), expires, clergyWallProtected }, ...bgLog].slice(0, 10);
              idbSet(BREAK_GLASS_KEY, nextLog);
              addAuditEntry('Senior Pastor', `Break-Glass 24h activated (expires ${expires}; Private Pastor Talk & Deck 7 remain walled off)`);
              showToast(`Break-Glass 24h active (expires ${expires}; Clergy Wall remains strictly protected).`);
              setTab('setup');
            }
          })
        })
      ])
    ]),
    el('p', { class: 'muted', text: 'Grant or step down Care Helper, Care Team, and Pastor & Elders keys cleanly. Stepping down a leader revokes active sessions and creates a 30-day check-in for their group.' }),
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
          })
        ])
      ])
    ]),
    el('strong', { class: 'block-gap-md', text: 'Leadership & Access Audit Log' }),
    auditRows
  ]);
}

// ===== WORKSPACE 4: CHURCH SETUP & GOVERNANCE =====
function renderSetup(container, tenant, cfg) {
  renderLaunchStudio(container, tenant, cfg);

  const phoneIn = el('input', {
    class: 'input',
    type: 'tel',
    placeholder: 'e.g., (763) 497-1234',
    value: cfg.carePhoneOverride || ''
  });

  const churchNameIn = el('input', {
    class: 'input',
    placeholder: 'e.g., Grace Fellowship or Trinity Assembly of God',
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
    maxlength: '5',
    placeholder: '5-Digit ZIP (e.g., 55376)',
    value: cfg.churchZip || '55376'
  });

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

  // Client-Side Church Front Porch Photo Upload (<60 KB WebP/JPEG, face-free guidance)
  const porchFileIn = el('input', {
    type: 'file',
    accept: 'image/jpeg,image/png,image/webp',
    'aria-label': 'Upload church front porch photo'
  });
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
    showToast(`Front Porch photo saved (${Math.round(res.bytes / 1024)} KB) — ready for your welcome banner.`);
  });

  const responseSelectors = Object.entries(RESPONSE_OPTIONS).map(([lane, opts]) => {
    const laneNames = {
      crisis: 'Crisis & Care Check-In Goal',
      pastor: 'Private Pastor Talk Callback Goal',
      help: 'Practical Help Acknowledgment Goal',
      guest: 'First-Time Guest Welcome Goal'
    };
    const sel = el('select', { class: 'select', 'aria-label': laneNames[lane] }, opts.map(o =>
      el('option', { value: o.value, text: o.label, selected: cfg.responseWindows?.[lane] === o.value })
    ));
    sel.addEventListener('change', () => {
      updateTenantConfig({ responseWindows: { [lane]: sel.value } });
      showToast('Response window updated across member doors and care alerts.');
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

  // Granular Pastor Capability Studio (Both whole-ladder toggle + 211 redirect AND option-level toggles)
  const capHost = el('div', { class: 'data-list' }, [el('p', { class: 'muted', text: 'Loading church care guides…' })]);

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
        placeholder: ladder.partnerFallback || 'Local partner or 211 redirect message when off…',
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
            el('p', { class: 'muted', text: isOff ? 'OFF — Members see Local Partner / 211 Redirect' : `ON — ${ladder.tier} (${Math.max(0, (ladder.options?.length || 0) - offSet.size)}/${ladder.options?.length || 0} options active)` })
          ]),
          el('button', {
            type: 'button',
            class: isOff ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
            text: isOff ? 'Off (211 Redirect)' : 'Enabled ✓',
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
            el('p', { class: 'muted', text: 'Mutes real alerts so staff and elders can rehearse safely.' })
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
            el('p', { class: 'muted', text: 'Enables the 15-Minute Weekly Check-In on Pastor Home and routes routine weekday pings to Care Lead first.' })
          ]),
          el('button', {
            type: 'button',
            class: isBiVo ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
            text: isBiVo ? 'Active ✓' : 'Off',
            onClick: () => {
              const next = !isBiVo;
              updateTenantConfig({ bivocationalMode: next, biVocationalMode: next });
              showToast(next ? 'Bi-Vocational Mode ON — 15-Minute Weekly Check-In active.' : 'Bi-Vocational Mode off.');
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
                const cleanZip = /^\d{5}$/.test(zipIn.value.trim()) ? zipIn.value.trim() : '55376';
                updateTenantConfig({
                  churchNameOverride: churchNameIn.value.trim(),
                  stateCodeOverride: st,
                  churchZip: cleanZip,
                  campusStateCodes: { ...(cfg.campusStateCodes || {}), [state.campusId || 'main']: st },
                  carePhoneOverride: phoneIn.value.trim()
                });
                showToast(`Saved ${st} compliance pack, ZIP ${cleanZip} Community Map feed & Care Desk phone.`);
              }
            })
          ])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Church Brand Accent Color (Warm Front Porch Palette)' }), accentSel]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Our Church’s Front Porch Photo (Optional · <60 KB · Skip Identifiable Faces)' }),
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
        el('div', { class: 'field' }, [el('label', { text: 'Area Terminology (Non-Denominational)' }), areaSel]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Church Driver Insurance Confirmed' }),
          el('button', {
            type: 'button',
            class: cfg.hnoaVerified ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.hnoaVerified ? 'Confirmed ✓' : 'Paused',
            onClick: () => updateTenantConfig({ hnoaVerified: !cfg.hnoaVerified })
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Allow Motorized Shed Gear (Snowblowers/Generators)' }),
          el('button', {
            type: 'button',
            class: cfg.motorizedGearAllowed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.motorizedGearAllowed ? 'Allowed ✓' : 'Off',
            onClick: () => updateTenantConfig({ motorizedGearAllowed: !cfg.motorizedGearAllowed })
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Prayer Wall Review Mode' }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: cfg.prayerModerationMode === 'queue' ? 'Care Team Review First' : 'Instant Post',
            onClick: () => updateTenantConfig({ prayerModerationMode: cfg.prayerModerationMode === 'queue' ? 'instant' : 'queue' })
          })
        ])
      ])
    ]),
    el('div', { class: 'card card-harbor' }, [
      el('h2', { text: 'Response Goals & Regional Languages' }),
      el('p', { class: 'muted', text: 'Caring response goals (non-promissory). Changes update member trust labels immediately.' }),
      el('div', { class: 'data-list' }, [
        ...responseSelectors,
        el('strong', { class: 'block-gap-sm', text: 'Regional Languages Shown in Member Menu' }),
        langGrid
      ]),
      el('div', { class: 'stack-row block-gap-md' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save Settings to Church Cloud',
          onClick: async () => {
            const res = await apiSaveConfig(tenant.id, getConfig());
            showToast(res.ok ? 'Church settings saved to cloud.' : 'Saved on this device (cloud save requires Pastor sign-in).');
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Reset Defaults',
          onClick: () => { resetTenantConfig(); showToast('Church settings reset to defaults.'); }
        })
      ])
    ])
  ]));

  container.appendChild(renderPastorDelegationPanel(cfg, () => setTab('setup')));
  renderChmsConnectors(container);
  container.appendChild(renderKeysAndTrust(tenant, cfg));

  container.appendChild(el('div', { class: 'card card-emerald block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Granular Pastor Capability Studio (Care Lane & Option Guardrails)' }),
      el('span', { class: 'badge badge-emerald', text: 'Keep Within Church Capacity' })
    ]),
    el('p', { class: 'muted', text: 'Turn off entire care lanes (with a Local Partner / 211 redirect) or pause individual options inside Practical Help so your church never offers what it cannot safely staff.' }),
    capHost
  ]));
}

export function renderLayer3(container, tabId) {
  const tenant = getTenant();
  const cfg = getConfig();
  if (tabId === 'overview' || tabId === 'snapshot') renderOverview(container, tenant, cfg);
  else if (tabId === 'mission') renderMissionFieldWorkspace(container);
  else if (tabId === 'outreach' || tabId === 'reach') renderOutreachEquip(container, tenant);
  else renderSetup(container, tenant, cfg);
}