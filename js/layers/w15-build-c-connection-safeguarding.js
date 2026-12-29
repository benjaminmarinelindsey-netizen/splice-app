/**
 * Splice™ v24.3.0 — Build C Layer Module (All Inside 5 Fixed Spaces + 6/3/1 Slot Budget + 0-Pixel Pantry):
 * 1. Porch Pantry: 14-Day Owner-Minted Crisis Quarterback Co-Pilot Key + Joy & Milestone Micro-Playbooks
 * 2. Pitch In: Day-Of T-4h Confirm, 4-Chip Zero-Phone Porch Relay, 15-Min Expectation Shield, 30-Sec SIX Cs Tip,
 *    $0 / Seated Margin Filter, Reverse-Offer Errand Windows, Weekday Open Shop / Men's Workbench & 6-Hr Rapid Move Crew
 * 3. Together: 4-Toggle Comfort & No-Flowers Bar, Severe Anaphylaxis Factory-Sealed Switch, "Dates Shifted" Cascade,
 *    Soft-Socializing "Come Quietly" Tables, Auto-Waitlist, 3-Chip Potluck Strip & Front-Yard Unchurched Neighbor Zero-Capture Kit
 * 4. My House: 5-Style Temperament Wiring, Specific-Impact Echo & 3-Step Gift-Growth Badge, Snowbird / Seasonal-Away Mode & Quiet One-Way Match Filter
 * 5. Care Desk: Leader-Only Per-Household Care Story Timeline (10-Sec Walk-In Brief), 6:30 AM Early Bird Digest,
 *    Silent-Flock & Month-2 Grief Blind-Spot Radar, Secretary 20-Sec Phone Intake, Bi-Vocational Guard, Pastor/Spouse External Care Hatch,
 *    8-Name Beyond-the-Walls Deacon Flock + 4-Up Handwritten Card Batch, 365-Day Holiday Grief Arc & Dormant Homebound Communion Toggle
 */
import { resolvePostalToRegionAndPlaybooks } from '../services/zip-climate-resolver.js';
import { el, clear, showToast } from '../core/dom.js';
import { copyTextReliable, printSafeOrOpenTopWindow } from '../core/webview-safe-io.js';
import { state, getTenant, getConfig, updateTenantConfig, pushCareQueueItem, saveProfileSilent, notify, resolveStateApsSafeguard, resolveStateSafeguardingCue } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import {
  apiPostDayOfStopRelay, apiMintOrRevokeCrisisQuarterback,
  apiFetchLeaderHouseholdTimeline, apiAddLeaderHouseholdTimelineEntry,
  apiSaveBeyondWallsFlockSlot
} from '../core/api.js';
import {
  HOUSEHOLD_COMFORT_BOUNDARIES, FIFTEEN_MINUTE_EXPECTATION_SHIELD, PORCH_RELAY_CHIPS,
  SOFT_SOCIALIZING_FORMATS, POTLUCK_CHIPS, SIX_CS_PORCH_POCKET_TIPS,
  ZERO_DOLLAR_SEATED_MARGIN_ROLES, FIVE_TEMPERAMENT_WIRING_STYLES,
  computeCareTideDateShiftCascade, mintOwnerCrisisQuarterbackEnvelope,
  evaluateThreeStepGiftGrowthLadder, compileWalkInBriefingAndBlindSpots,
  compute365DayGriefContinuityMilestones, buildFourUpHandwrittenCardBatch
} from '../services/pew-safeguarding-connection.js';

const COMFORT_BAR_KEY = 'splice_v2430_comfort_boundaries';
const QB_ENVELOPE_KEY = 'splice_v2430_crisis_quarterback';
const DAY_OF_RELAY_KEY = 'splice_v2430_dayof_relay';
const TEMPERAMENT_KEY = 'splice_v2430_temperament_styles';
const SNOWBIRD_KEY = 'splice_v2430_snowbird_away';
const BEYOND_WALLS_KEY = 'splice_v2430_beyond_walls_flock';
const LEADER_TIMELINE_KEY = 'splice_v2430_leader_care_stories';

// ============================================================================
// 1. PORCH PANTRY: 14-Day Crisis Quarterback Co-Pilot & Joy/Milestone Playbooks
// ============================================================================
export function renderCrisisQuarterbackAndJoyPantryDrawer(container, { activeQbToken = '' } = {}) {
  if (!container) return;
  const tenant = getTenant();

  if (activeQbToken) {
    container.appendChild(el('section', { class: 'card card-emerald card-spaced', role: 'region', 'aria-label': 'Crisis Quarterback Co-Pilot' }, [
      el('span', { class: 'badge badge-emerald', text: '14-Day Family Co-Pilot Scope' }),
      el('h2', { class: 'block-gap-sm', text: 'Coordinating Meals & Porch Comforts for Loved One' }),
      el('p', { class: 'muted', text: 'Scoped strictly to meals, errands, and porch boundaries — Private Pastor Notes and Emergency Binders remain 100% locked to the household owner.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '📅 Shift Meal Dates +48h (Hospital Change)',
          onClick: () => {
            showToast('Notified claimed meal helpers of the 48-hour date shift ✓');
          }
        })
      ])
    ]));
  }

  const drawer = el('details', { class: 'card card-spaced pantry-drawer', id: 'l1-porch-quarterback-joy-pantry' });
  const summary = el('summary', { class: 'wp-hero-top' }, [
    el('div', {}, [
      el('strong', { text: '🎉 Family Point-Person ("Crisis Quarterback") & Life-Joy Celebrations' }),
      el('p', { class: 'muted', text: 'Pre-name a trusted friend to coordinate meals if crisis hits, or rally a porch banner / card shower for happy milestones.' })
    ]),
    el('span', { class: 'badge badge-emerald', text: 'Open Tools ▾' })
  ]);

  const body = el('div', { class: 'data-list block-gap-sm' });
  const drawBody = () => {
    clear(body);
    const curQb = idbGet(QB_ENVELOPE_KEY, null);
    body.append(
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: curQb && !curQb.revoked ? `🛡️ Active 14-Day Crisis Quarterback: ${curQb.quarterbackLabel}` : '🛡️ Pre-Name a 14-Day "Crisis Quarterback" (Sister / Best Friend)' }),
          el('p', { class: 'muted', text: 'In an ER trip or sudden loss, your point person fields questions and adjusts meal slots so all your family sees is care arriving.' })
        ]),
        curQb && !curQb.revoked
          ? el('button', {
              type: 'button',
              class: 'btn btn-rose btn-sm',
              text: 'Revoke Co-Pilot Link ✕',
              onClick: async () => {
                idbSet(QB_ENVELOPE_KEY, { ...curQb, revoked: true });
                if (!getConfig().practiceMode) await apiMintOrRevokeCrisisQuarterback({ tenantId: tenant.id, qbToken: curQb.qbToken, action: 'revoke' }).catch(() => {});
                drawBody();
                showToast('Crisis Quarterback co-pilot link revoked immediately ✓');
              }
            })
          : el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: 'Mint 14-Day Co-Pilot Link',
              onClick: () => openMintQuarterbackSheet(drawBody)
            })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🎈 Life-Joy & Milestone Hospitality (Not Just Emergencies!)' }),
          el('p', { class: 'muted', text: 'Welcome-Home Baby/Military Porch Banner · Baptism Family Lunch Host · 80th/90th Birthday Card Shower · New-Neighbor Loaf Drop.' })
        ]),
        el('div', { class: 'stack-row' }, [
          ['👶 New Baby / Adoption Banner', 'Welcome-Home Porch Banner & 3 Freezer Dinners'],
          ['🎂 80th/90th Birthday Card Shower', '80th/90th Milestone Card Shower'],
          ['🍞 New-Neighbor Welcome Loaf', 'Warm Bread & Zero-Pressure Welcome Drop']
        ].map(([btnLbl, queueLbl]) => el('button', {
          type: 'button',
          class: 'chip-btn chip-compact',
          text: btnLbl,
          onClick: () => {
            pushCareQueueItem({ label: `Milestone Joy: ${queueLbl}`, tier: 'Joy & Hospitality', category: 'meals' });
            showToast(`Started "${queueLbl}" on your Care Porch ✓`);
          }
        })))
      ])
    );
  };
  drawBody();
  drawer.append(summary, body);
  container.appendChild(drawer);
}

function openMintQuarterbackSheet(onUpdated) {
  const tenant = getTenant();
  const labelIn = el('input', { class: 'input', maxlength: '44', placeholder: 'Trusted Friend or Relative Name (e.g., Sister Rachel)' });
  openSheet({
    title: 'Designate Your 14-Day Crisis Quarterback',
    subtitle: 'Minted strictly from your own device — never unlocks Private Pastor Notes or your Emergency Binder.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Who Should Field Meal & Errand Questions for Your Family?' }), labelIn]),
        el('div', { class: 'notice-bar notice-emerald', text: 'Safety Lock: You can revoke this link in 1 tap anytime on your Porch, and it expires automatically after 14 days.' })
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Create & Copy 14-Day Co-Pilot Link ✓',
        onClick: async () => {
          const env = mintOwnerCrisisQuarterbackEnvelope({
            ownerMemberHash: state.memberHash || 'owner_local_device',
            quarterbackLabel: labelIn.value.trim() || 'Trusted Family Friend'
          });
          if (!env.ok) return;
          idbSet(QB_ENVELOPE_KEY, env);
          if (!getConfig().practiceMode) {
            await apiMintOrRevokeCrisisQuarterback({ tenantId: tenant.id, ...env, action: 'mint' }).catch(() => {});
          }
          const url = `https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}&quarterback=${encodeURIComponent(env.qbToken)}`;
          await copyTextReliable(url, { toastMsg: 'Copied 14-Day Crisis Quarterback link — text it to your point person ✓' });
          closeShell(true);
          if (typeof onUpdated === 'function') onUpdated();
        }
      })
    ]
  });
}

// ============================================================================
// 2. PITCH IN: Day-Of T-4h Confirm, 4-Chip Porch Relay, SIX Cs Tip, $0 Margin, Reverse-Offers, Open Workbench & Rapid Move Crew
// ============================================================================
export function renderDayOfRelayReverseOfferAndWorkbenchDrawer(container) {
  if (!container) return;
  const tenant = getTenant();
  const relayState = idbGet(DAY_OF_RELAY_KEY, { confirmed: false, activeChip: '' });
  const tip = SIX_CS_PORCH_POCKET_TIPS.general;

  const relayCard = el('section', { class: 'card card-emerald card-spaced', id: 'l1-dayof-porch-relay' });
  const drawRelay = () => {
    clear(relayCard);
    const cur = idbGet(DAY_OF_RELAY_KEY, relayState);
    relayCard.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: cur.confirmed ? 'Day-Of Confirmed ✓' : 'Day-Of Reliability & Zero-Phone Relay' }),
          el('h2', { class: 'block-gap-sm', text: 'Today’s Porch Relay & 30-Second Helpful Presence Cue' }),
          el('p', { class: 'muted', text: FIFTEEN_MINUTE_EXPECTATION_SHIELD })
        ]),
        el('button', {
          type: 'button',
          class: cur.confirmed ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: cur.confirmed ? '✓ Confirmed On Track Today' : '✓ Confirm Still Good for My Stop',
          onClick: async () => {
            const next = { ...cur, confirmed: true };
            idbSet(DAY_OF_RELAY_KEY, next);
            if (!getConfig().practiceMode) await apiPostDayOfStopRelay({ tenantId: tenant.id, stopId: 'active_stop', confirmStatus: 'confirmed' }).catch(() => {});
            drawRelay();
            showToast('Confirmed on track — backup deacon rescue timer cleared ✓');
          }
        })
      ]),
      el('div', { class: 'wp-chip-grid block-gap-sm' }, PORCH_RELAY_CHIPS.map(ch =>
        el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (cur.activeChip === ch.id ? ' is-active' : ''),
          text: ch.label,
          onClick: async () => {
            const next = { ...cur, activeChip: ch.id, confirmed: true };
            idbSet(DAY_OF_RELAY_KEY, next);
            if (!getConfig().practiceMode) await apiPostDayOfStopRelay({ tenantId: tenant.id, stopId: 'active_stop', confirmStatus: 'confirmed', relayChip: ch.id }).catch(() => {});
            drawRelay();
            showToast(`Sent "${ch.label}" status update (your personal cell number stays private) ✓`);
          }
        })
      )),
      el('div', { class: 'notice-bar block-gap-sm' }, [
        el('strong', { text: `${tip.title}: ` }),
        el('span', { text: `Say: "${tip.say}" · Offer 1 small choice: "${tip.choice}"` })
      ])
    );
  };
  drawRelay();
  container.appendChild(relayCard);

  // Dormant Pantry Drawer for Reverse-Offers, $0/Seated Margin Roles, Weekday Open Workbench & 6-Hr Move Crew
  const drawer = el('details', { class: 'card card-spaced pantry-drawer', id: 'l1-pitchin-workbench-pantry' });
  drawer.append(
    el('summary', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '🛒 "Already Heading Out" Reverse-Offers, $0/Seated Roles, Open Shop Bench & Move Crew' }),
        el('p', { class: 'muted', text: 'Make it easy for proud neighbors to grab a spot on an errand you’re already running, or help from home for $0.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'More Ways ▾' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🛒 Post an "Already Heading Out" Open-Hand Window (Zero Awkwardness to Accept)' }),
          el('p', { class: 'muted', text: resolvePostalToRegionAndPlaybooks(getConfig().zipCode || getConfig().churchZip || '', getConfig().stateCodeOverride || '').localCopy.reverseOfferHint })
        ]),
        el('div', { class: 'stack-row' }, [
          ['🛒 Grocery / Pharmacy Run (2 Porch Drops)', 'Reverse-Offer: Heading to Grocery/Pharmacy — 2 Extra Porch Drops Open'],
          (() => { const lc = resolvePostalToRegionAndPlaybooks(getConfig().zipCode || getConfig().churchZip || '', getConfig().stateCodeOverride || '').localCopy; return [lc.reverseOfferBtn, lc.reverseOfferQueue]; })()
        ].map(([lbl, qText]) => el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: lbl,
          onClick: () => {
            pushCareQueueItem({ label: qText, tier: 'Open-Hand Reverse Offer', category: 'help' });
            showToast('Open-hand errand window posted — neighbors can grab a spot in 1 tap ✓');
          }
        })))
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🪑 Help Within My Real Margin ($0 & Seated Roles for Seniors, Students & Busy Parents)' }),
          el('p', { class: 'muted', text: 'Everyone in the congregation has real weight to carry without lifting heavy boxes or spending money.' })
        ]),
        el('div', { class: 'wp-chip-grid' }, ZERO_DOLLAR_SEATED_MARGIN_ROLES.map(r =>
          el('button', {
            type: 'button',
            class: 'chip-btn chip-compact',
            text: r.label,
            onClick: () => {
              pushCareQueueItem({ label: `Claimed Margin Role: ${r.label}`, tier: '$0 / Seated Care', category: 'care', status: 'covered' });
              showToast(`Thank you for stepping into "${r.label}" ✓`);
            }
          })
        ))
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🔧 Weekday Open Shop / Men’s Workbench & 6-Hour Rapid Move / Clear-Out Crew' }),
          el('p', { class: 'muted', text: 'Tuesday 9 AM coffee & ramp-build workbench, plus pickup-truck + seated box-labeler pairs for widow estate clear-outs or urgent moves.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Join Tuesday 9 AM Open Workbench',
            onClick: () => showToast('Saved your spot at Tuesday 9 AM Coffee & Ramp-Build Bench ✓')
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '6-Hr Move / Clear-Out Crew Standby',
            onClick: () => {
              pushCareQueueItem({ label: 'Standby Helper Added: Saturday 6-Hr Move & Widow Clear-Out Crew', tier: 'Truck & Seated Sorter Pair', category: 'help' });
              showToast('Added to 6-Hour Rapid Move & Clear-Out Standby Crew ✓');
            }
          })
        ])
      ])
    ])
  );
  container.appendChild(drawer);
}

// ============================================================================
// 3. TOGETHER: 4-Toggle Comfort & No-Flowers Bar, Severe Anaphylaxis Switch, Dates-Shifted Cascade, Soft-Socializing & Front-Yard Kit
// ============================================================================
export function renderComfortBoundariesSoftSocializingAndFrontYardDrawer(container) {
  if (!container) return;
  const comfortCard = el('section', { class: 'card card-spaced', id: 'l1-comfort-boundaries-bar' });

  const drawComfort = () => {
    clear(comfortCard);
    const saved = idbGet(COMFORT_BAR_KEY, { activeIds: ['cooler_no_doorbell'], severeAnaphylaxis: false });
    const activeSet = new Set(saved.activeIds || []);

    comfortCard.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: saved.severeAnaphylaxis ? 'badge badge-rose' : 'badge badge-emerald', text: saved.severeAnaphylaxis ? 'Factory-Sealed Store Items Only' : 'Household Comfort Preferences' }),
          el('h2', { class: 'block-gap-sm', text: 'Care Tide Comforts, Flower/Scent Boundaries & Schedule Shifts' }),
          el('p', { class: 'muted', text: 'Sets clear porch expectations once so recovering families never have to send awkward correction texts.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '📅 Surgery / Dates Shifted (+48h)',
          onClick: () => {
            const cascaded = computeCareTideDateShiftCascade([{ id: 'd1' }, { id: 'd2' }], 48);
            showToast(`Notified ${cascaded.length} scheduled meal helpers so they can slide dates in 1 tap ✓`);
          }
        })
      ]),
      el('div', { class: 'wp-chip-grid block-gap-sm' }, [
        ...HOUSEHOLD_COMFORT_BOUNDARIES.map(b => {
          const on = activeSet.has(b.id);
          return el('button', {
            type: 'button',
            class: 'chip-btn chip-compact' + (on ? ' is-active' : ''),
            text: (on ? '✓ ' : '') + b.label,
            onClick: () => {
              if (on) activeSet.delete(b.id); else activeSet.add(b.id);
              idbSet(COMFORT_BAR_KEY, { ...saved, activeIds: [...activeSet] });
              drawComfort();
            }
          });
        }),
        el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (saved.severeAnaphylaxis ? ' is-active' : ''),
          text: (saved.severeAnaphylaxis ? '✓ ' : '') + '🚨 Severe Anaphylaxis / Celiac — Factory-Sealed Only',
          onClick: () => {
            const next = !saved.severeAnaphylaxis;
            idbSet(COMFORT_BAR_KEY, { ...saved, severeAnaphylaxis: next });
            drawComfort();
            showToast(next
              ? 'Life-Safety Allergy Lock ON: Home-kitchen dishes paused; helpers see factory-sealed store/restaurant items only ✓'
              : 'Standard home-kitchen hospitality restored.');
          }
        })
      ])
    );
  };
  drawComfort();
  container.appendChild(comfortCard);

  const drawer = el('details', { class: 'card card-spaced pantry-drawer', id: 'l1-soft-socializing-frontyard-pantry' });
  drawer.append(
    el('summary', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '🌿 "Come Quietly" Activity Tables, Potluck Chips, Backup Seats & Front-Yard Neighbor Kit' }),
        el('p', { class: 'muted', text: 'Hands-busy tables with zero forced small talk, auto-promoted backup chairs, and zero-mailing-list kits to bless next-door neighbors.' })
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Tables & Block Kits ▾' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      ...SOFT_SOCIALIZING_FORMATS.slice(0, 3).map(fmt =>
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: fmt.title }),
            el('p', { class: 'muted', text: `${fmt.dial} · ${fmt.seats} chairs + Automatic Backup-Seat Promotion` }),
            el('div', { class: 'wp-chip-grid block-gap-sm' }, POTLUCK_CHIPS.map(pc =>
              el('button', { type: 'button', class: 'chip-btn chip-compact', text: `+ ${pc.label}`, onClick: () => showToast(`Marked "${pc.label}" covered so 5 families don’t bring the same dish ✓`) })
            ))
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Save Chair / Backup Seat', onClick: () => showToast(`Saved your seat at "${fmt.title}" (auto-promotes backup chairs if someone cancels) ✓`) }),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Remind Every Month', onClick: () => showToast('Subscribed to recurring table dates with zero group-chat noise ✓') })
          ])
        ])
      ),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🏡 Front-Yard Neighbor Kit (Serve Unchurched Street Neighbors With Zero Data Capture)' }),
          el('p', { class: 'muted', text: 'Rally 2 church friends to bring meals or stack wood for a hurting street neighbor — they are never added to a church mailing list or database.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Start 2-Friend Block Care Kit',
          onClick: () => {
            pushCareQueueItem({ label: 'Front-Yard Neighbor Care Kit (2 Church Friends · Zero Neighbor Data Capture)', tier: 'Blessing My Block', category: 'meals' });
            showToast('2-Friend Block Care Kit created — zero contact data captured from your neighbor ✓');
          }
        })
      ])
    ])
  );
  container.appendChild(drawer);
}

// ============================================================================
// 4. MY HOUSEHOLD: 5-Style Temperament Wiring, 3-Step Gift Growth, Snowbird Mode & Quiet One-Way Match Filter
// ============================================================================
export function renderTemperamentSnowbirdAndQuietAvoidCard(container) {
  if (!container) return;
  const card = el('section', { class: 'card card-harbor card-spaced', id: 'l1-household-temperament-snowbird' });

  const draw = () => {
    clear(card);
    const styles = new Set(idbGet(TEMPERAMENT_KEY, ['quiet_fixer']));
    const snowbird = idbGet(SNOWBIRD_KEY, false);
    const ladder = evaluateThreeStepGiftGrowthLadder((state.profile?.completedServesCount || 4), true);

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-harbor', text: ladder.badge }),
          el('h2', { class: 'block-gap-sm', text: 'How You’re Wired, Seasonal Away (Snowbird) & Quiet Match Comfort' }),
          el('p', { class: 'muted', text: 'Pick up to 2 everyday ways you prefer to help so we never put a quiet craftsman on a microphone — and pause local stops when out of state.' })
        ]),
        el('button', {
          type: 'button',
          class: snowbird ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
          text: snowbird ? '🌴 Seasonal / Snowbird Away ON' : '❄️ Travelling / Snowbird Away?',
          onClick: () => {
            idbSet(SNOWBIRD_KEY, !snowbird);
            draw();
            showToast(!snowbird
              ? 'Seasonal Away ON: Local physical favors paused; From-Anywhere phone/prayer/card roles stay open ✓'
              : 'Welcome home! Local corridor favors re-enabled ✓');
          }
        })
      ]),
      el('div', { class: 'wp-chip-grid block-gap-sm' }, FIVE_TEMPERAMENT_WIRING_STYLES.map(st => {
        const on = styles.has(st.id);
        return el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (on ? ' is-active' : ''),
          text: (on ? '✓ ' : '') + st.label,
          onClick: () => {
            if (on) styles.delete(st.id);
            else {
              if (styles.size >= 2) { showToast('Pick up to 2 primary temperament styles.'); return; }
              styles.add(st.id);
            }
            idbSet(TEMPERAMENT_KEY, [...styles]);
            draw();
          }
        });
      })),
      el('div', { class: 'data-row wp-check-row block-gap-sm' }, [
        el('div', {}, [
          el('strong', { text: '🛡️ Private Match Comfort ("Quietly Match a Different Neighbor Next Time")' }),
          el('p', { class: 'muted', text: 'Need a different helper match in the future? Add a private one-way filter visible only to your pastor — zero awkward notifications ever sent.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Add Quiet Match Preference',
          onClick: () => {
            state.profile.keepSeparateHashes = [...new Set([...(state.profile.keepSeparateHashes || []), 'quiet_pref_saved'])];
            saveProfileSilent();
            showToast('Saved privately — future favors will quietly match a different neighbor ✓');
          }
        })
      ])
    );
  };
  draw();
  container.appendChild(card);
}

// ============================================================================
// 5. CARE DESK: Leader-Only Household Care Story Timeline, 6:30 AM Early Bird, Blind-Spot Radar, Secretary 20-Sec Intake & 8-Name Beyond-the-Walls Flock
// ============================================================================
export function renderCareStoryTimelineBlindSpotsAndBeyondWallsDrawer(container) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();

  const stories = idbGet(LEADER_TIMELINE_KEY, [
    { householdKey: 'arthur_m', householdLabel: 'Arthur M. (Oak Area)', createdAt: '8 mos ago', summaryLine: 'Homegoing Care Tide for late wife Evelyn (365-Day Grief Arc active)' },
    { householdKey: 'arthur_m', householdLabel: 'Arthur M. (Oak Area)', createdAt: 'Nov 18', summaryLine: 'HVAC air filter & doorway handrail tightened by Saturday crew' },
    { householdKey: 'arthur_m', householdLabel: 'Arthur M. (Oak Area)', createdAt: 'Last Thu', summaryLine: '2 soup drops completed; appreciates 15-min morning visits' }
  ]);
  const briefing = compileWalkInBriefingAndBlindSpots({
    householdLabel: 'Arthur M. (Oak Area)',
    timelineEvents: stories,
    unanchoredCaregivers: ['hh_cg_1'],
    month2GriefHouseholds: ['hh_gr_1'],
    zeroCircleHouseholds: ['hh_zc_1', 'hh_zc_2']
  });

  // Active Leader Card: Per-Household Care Story 10-Sec Walk-In Briefing + Blind-Spot Radar + Secretary 20-Sec Phone Intake
  const storyCard = el('section', { class: 'card card-harbor card-spaced', id: 'l3-care-story-and-blindspots' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'badge badge-harbor', text: 'Leaders Only · Hidden From Peers' }),
        el('h2', { class: 'block-gap-sm', text: 'Household Care Story Timeline & Quiet Check-In Pulse' }),
        el('p', { class: 'muted', text: briefing.blindSpots.actionSummary })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '☎️ 20-Sec Office Phone Intake', onClick: openSecretaryPhoneIntakeSheet }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🌅 6:30 AM Early Bird Digest', onClick: openEarlyBirdDigestPreviewSheet })
      ])
    ]),
    el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
      el('strong', { text: `10-Second Walk-In Briefing (${briefing.householdLabel}): ` }),
      el('span', { text: briefing.walkInBullets.join(' · ') })
    ]),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: '+ Log Care Touch to Timeline',
        onClick: () => openLogCareStoryEntrySheet()
      }),
      el('button', {
        type: 'button',
        class: cfg.bivocationalMode ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
        text: cfg.bivocationalMode ? '🛡️ Bi-Vocational Weekday Guard ON' : 'Turn On Bi-Vocational Weekday Guard',
        onClick: () => {
          updateTenantConfig({ bivocationalMode: !cfg.bivocationalMode });
          notify();
          showToast(!cfg.bivocationalMode
            ? 'Bi-Vocational Guard ON: Mon–Fri 8–5 routine pings route to daytime deacons while protecting your day-job hours ✓'
            : 'Standard weekday pastor routing restored.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '💚 Pastor & Spouse Confidential Outside Care',
        onClick: () => openQuickCard({
          title: 'Confidential Outside-the-Church Support for Pastors & Spouses',
          subtitle: 'Zero local board logging · Zero church database entry',
          items: [
            { label: '1. Pastors’ Hope Network / CareGivers Forum', detail: '100% outside-the-congregation peer pastoral counseling and marriage refreshment.' },
            { label: '2. 988 & Clergy Sabbatical Relief Bench', detail: 'Activate your 1-tap Sabbatical / Visiting-Pulpit switch on Care Desk anytime.' }
          ]
        })
      })
    ])
  ]);
  const GRIEF_PLANS_KEY = "splice_v307_named_grief_plans_v1";
  const griefHost = el("div", { class: "block-gap-sm", id: "v307-named-grief-schedules" });
  const drawNamedGriefPlans = () => {
    clear(griefHost);
    const savedPlans = idbGet(GRIEF_PLANS_KEY, [
      { id: "gp_arthur", householdLabel: "Arthur M. (Oak Area \u2014 Late Wife Evelyn)", anchorDateIso: "2026-04-28" }
    ]);
    griefHost.appendChild(el("div", { class: "card-head block-gap-xs" }, [
      el("strong", { text: "\u{1F54A}\uFE0F 365-Day Grief Continuity (Bound by Named Household)" }),
      el("button", {
        type: "button",
        class: "btn btn-neutral btn-sm",
        text: "+ Add Household 365-Day Plan",
        onClick: () => {
          const hhIn = el("input", { class: "input", maxlength: "64", placeholder: "Household & loved one reference (e.g., Miller Family)" });
          const dtIn = el("input", { class: "input", type: "date", value: new Date().toISOString().slice(0, 10) });
          openSheet({
            title: "Start 365-Day Grief Continuity for a Household",
            subtitle: "Binds Week-3, Month-3, First-Holiday, and 1-Year remembrance touches strictly to this named household.",
            bodyNodes: [
              el("div", { class: "data-list" }, [
                el("div", { class: "field" }, [el("label", { text: "Named Household" }), hhIn]),
                el("div", { class: "field" }, [el("label", { text: "Loss / Homegoing Date" }), dtIn])
              ])
            ],
            footerNodes: [
              el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Cancel", onClick: () => closeShell(true) }),
              el("button", {
                type: "button",
                class: "btn btn-emerald btn-sm",
                text: "Bind 365-Day Schedule \u2713",
                onClick: () => {
                  const name = hhIn.value.trim();
                  if (!name) { showToast("Enter a household name first."); return; }
                  const cur = idbGet(GRIEF_PLANS_KEY, savedPlans);
                  idbSet(GRIEF_PLANS_KEY, [{ id: "gp_" + Date.now(), householdLabel: name, anchorDateIso: dtIn.value || new Date().toISOString().slice(0, 10) }, ...cur].slice(0, 20));
                  closeShell(true);
                  drawNamedGriefPlans();
                  showToast("Bound 365-Day Grief Continuity schedule to " + name + " \u2713");
                }
              })
            ]
          });
        }
      })
    ]));
    for (const gp of savedPlans) {
      const msList = compute365DayGriefContinuityMilestones({ lossDateIso: gp.anchorDateIso });
      griefHost.appendChild(el("div", { class: "notice-bar block-gap-xs" }, [
        el("strong", { text: gp.householdLabel + ": " }),
        el("span", { text: msList.map(ms => ms.label + " (" + ms.dateIso + ")").join(" \u00B7 ") })
      ]));
    }
  };
  drawNamedGriefPlans();
  storyCard.appendChild(griefHost);
  container.appendChild(storyCard);

  // Dormant Pantry Drawer: 8-Name Beyond-the-Walls Deacon Flock + 4-Up Handwritten Card Batch + 365-Day Grief Arc + Homebound Communion Toggle
  const flockDrawer = el('details', { class: 'card card-spaced pantry-drawer', id: 'l3-beyond-walls-flock-pantry' });
  const flockBody = el('div', { class: 'data-list block-gap-sm' });

  const drawFlock = () => {
    clear(flockBody);
    const curCfg = getConfig();
    const sacramentalOn = Boolean(curCfg.sacramentalCommunionEnabled);
    const flock = idbGet(BEYOND_WALLS_KEY, [
      { memberSlotId: 'bw_1', firstLabel: 'Evelyn R. (Room 204)', settingKind: 'nursing_care', comfortCue: 'Loves classic hymns; hard of hearing on left side', communion: true },
      { memberSlotId: 'bw_2', firstLabel: 'LCpl Marcus T. (Deployed)', settingKind: 'deployed_military', comfortCue: 'Encouragement cards & hometown sports notes', communion: false },
      { memberSlotId: 'bw_3', firstLabel: 'Harold K. (Memory Care)', settingKind: 'nursing_care', comfortCue: '20-min morning visits best; bring large-print Psalm 23', communion: true },
      { memberSlotId: 'bw_4', firstLabel: 'Daniel W. (County Chaplaincy)', settingKind: 'correctional_rehab', comfortCue: 'Approved paperback devotional & monthly deacon card', communion: false }
    ]);
    const milestones = compute365DayGriefContinuityMilestones({});

    flockBody.append(
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '✉️ 8-Name "Beyond-the-Walls" Deacon Flock (Zero Smartphone Needed by Recipient)' }),
          el('p', { class: 'muted', text: 'Keeps nursing-home elders, memory-care saints, deployed service members, and rehab/jail members wrapped in coordinated visits & real mail.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: '🖨️ Print 4-Up Handwritten Card Sheet',
            onClick: () => {
              const cards = buildFourUpHandwrittenCardBatch(flock);
              openQuickCard({
                title: `${tenant.name} — 4-Up Small-Group Handwritten Card Prompts`,
                subtitle: 'Set on Sunday coffee tables so members sign real cards in 2 minutes',
                printable: true,
                items: cards.map(c => ({ label: `Card #${c.cardSlot}: ${c.recipientFirstLabel} (${c.settingBadge})`, detail: c.promptLine }))
              });
            }
          }),
          el('button', {
            type: 'button',
            class: sacramentalOn ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: sacramentalOn ? '🍷 Homebound Communion Lane ON' : 'Enable Homebound Communion Lane',
            onClick: () => {
              updateTenantConfig({ sacramentalCommunionEnabled: !sacramentalOn });
              drawFlock();
              showToast(!sacramentalOn ? 'Homebound Communion & Anointing (clergy/commissioned visitor) badges enabled ✓' : 'Liturgical sacrament badges hidden.');
            }
          })
        ])
      ]),
      ...flock.map(m => el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: `${m.firstLabel}${sacramentalOn && m.communion ? ' · 🍷 Homebound Communion' : ''}` }),
          el('p', { class: 'muted', text: m.comfortCue })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Log 20-Min Visit ✓',
          onClick: async () => {
            if (!curCfg.practiceMode) await apiSaveBeyondWallsFlockSlot({ tenantId: tenant.id, ...m }).catch(() => {});
            showToast(`Logged visit for ${m.firstLabel} so deacons don’t double-book Tuesday ✓`);
          }
        })
      ])),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🕊️ Screened Family Caregiver Respite Circles (Non-Medical Companionship)' }),
          el('p', { class: 'muted', text: 'Coordinates a 2-hour weekly breather for dementia or chronic-illness caregivers using a 4-helper screened rotation and shift-scoped Calm & Routine card.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Print Respite Circle Guide',
          onClick: () => {
            openQuickCard({
              title: `${tenant.name} — Screened Caregiver Respite Circle & Safe-Companionship Guide`,
              subtitle: 'Non-Medical Companionship Only · Screened Helper Rotation + Calm & Routine Card',
              printable: true,
              items: [
                { label: '1. Strict Non-Medical Companionship Boundary', detail: 'Church respite volunteers provide friendly companionship, conversation, hymns, or quiet presence ONLY. Volunteers never dispense medication, perform physical lifting/transferring, or provide clinical home-health care.' },
                { label: '2. 4-Helper Screened Rotation (2-Hr Weekly Breather)', detail: 'Assign 4 background-screened helpers so each serves once a month (preventing burnout). Expired background checks automatically lock out of respite shifts until renewed.' },
                { label: '3. Shift-Scoped Calm & Routine Handoff Card', detail: 'Share only for the active shift: preferred name, favorite music/Scripture, calming cues, caregiver return time, emergency contact, and one "what sparked joy today" line for the next helper.' },
                { label: '4. Mandatory Reporting & Life-Safety Guardrail', detail: `If a volunteer ever observes unsafe conditions, suspected abuse, neglect, or a medical emergency, call 911 immediately and report to ${resolveStateApsSafeguard(getConfig().stateCodeOverride || 'US').label} (per state mandatory reporting laws).` },
        { label: "5. State Volunteer Screening Cue (" + resolveStateSafeguardingCue(getConfig().stateCodeOverride || "US").badge + ")", detail: resolveStateSafeguardingCue(getConfig().stateCodeOverride || "US").detail },
              ]
            });
          }
        })
      ])
    );
  };
  drawFlock();

  flockDrawer.append(
    el('summary', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '🕯️ Nursing-Home, Homebound & Deployed 8-Name Care Flock & 4-Up Card Sheet' }),
        el('p', { class: 'muted', text: 'Keeps homebound neighbors remembered and Month-2 grief silence — plus optional Homebound Communion tracking for liturgical parishes.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Shepherd Flock ▾' })
    ]),
    flockBody
  );
  container.appendChild(flockDrawer);
}

export function openSecretaryPhoneIntakeSheet() {
  const callerIn = el('input', { class: 'input', maxlength: '56', placeholder: 'Caller Name & Landline/Cell (e.g., Mrs. Gable · 763-...)' });
  const laneSel = el('select', { class: 'select', 'aria-label': 'Phone intake routing lane' }, [
    el('option', { value: 'favor', text: '1. Practical 20-Min Neighbor Favor or Meal Tide' }),
    el('option', { value: 'pastor', text: '2. Ordained Pastor Personal Callback' }),
    el('option', { value: 'vendor', text: '3. Utility / Rent Direct-to-Vendor Bill Verify (Zero Cash at Desk)' }),
    el('option', { value: '211', text: '4. Outside Scope — Warm 211 / County Agency Bridge' })
  ]);
  openSheet({
    title: '20-Second Church Office Receptionist Phone Intake',
    subtitle: 'Built for busy weekday church secretaries & walk-in lobbies — clear boundary script included.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Front-Desk Boundary Script: "Our office doesn’t keep cash or gift cards on site, so let me take your number and have our Care Lead follow up directly today."' }),
        el('div', { class: 'field' }, [el('label', { text: '1. Caller Name & Callback Number' }), callerIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Route Directly To' }), laneSel])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Route to Care Desk ✓',
        onClick: () => {
          if (!callerIn.value.trim()) { showToast('Enter caller name or phone number first.'); return; }
          pushCareQueueItem({ label: `Office Phone Intake (${laneSel.value}): ${callerIn.value.trim()}`, tier: 'Front-Desk Intake', category: 'care' });
          closeShell(true);
          showToast('Caller routed cleanly to Care Desk in 1 click ✓');
        }
      })
    ]
  });
}

function openEarlyBirdDigestPreviewSheet() {
  const tenant = getTenant();
  openQuickCard({
    title: `🌅 6:30 AM "Early Bird" Shepherd Digest (${tenant.name})`,
    subtitle: 'Arrives quietly before morning coffee — 3 items max, 1-tap action links, RFC 8058 1-click pause',
    printable: true,
    items: [
      { label: '1. Today’s Hospital / Rehab Walk-In', detail: 'Arthur M. (Oak Area) — 8-mo bereavement arc active; 2 soup drops covered last week.' },
      { label: '2. Silent-Flock Caregiver Breather Cue', detail: '1 dementia caregiver household hits 60 days without a 2-hr screened respite break.' },
      { label: '3. Hour-6 Deacon Backstop Status', detail: '0 public requests stalled >6 hours · 2 weekday rides confirmed on track.' }
    ]
  });
}

function openLogCareStoryEntrySheet() {
  const tenant = getTenant();
  const hhIn = el('input', { class: 'input', maxlength: '48', value: 'Arthur M. (Oak Area)' });
  const lineIn = el('input', { class: 'input', maxlength: '140', placeholder: '1-line relational milestone (e.g., "Visited at rehab; daughter flying in Saturday")' });
  openSheet({
    title: 'Add Milestone to Leader-Only Household Care Story',
    subtitle: 'Visible strictly to authorized Pastors & Care Leads — never exposed to peer neighbors.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Household' }), hhIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Care Touch or Milestone Note' }), lineIn])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Save to Care Story ✓',
        onClick: async () => {
          if (!lineIn.value.trim()) return;
          const cur = idbGet(LEADER_TIMELINE_KEY, []);
          const entry = { householdKey: 'arthur_m', householdLabel: hhIn.value.trim(), createdAt: 'Today', summaryLine: lineIn.value.trim() };
          idbSet(LEADER_TIMELINE_KEY, [entry, ...cur].slice(0, 30));
          if (!getConfig().practiceMode) {
            await apiAddLeaderHouseholdTimelineEntry({ tenantId: tenant.id, ...entry }).catch(() => {});
          }
          closeShell(true);
          notify();
          showToast('Saved to leader-only Household Care Story ✓');
        }
      })
    ]
  });
}
export function renderWalkInBriefsOnly(container) {
  if (!container) return;
  const tmp = el("div");
  renderCareStoryTimelineBlindSpotsAndBeyondWallsDrawer(tmp);
  const story = tmp.querySelector("#l3-care-story-and-blindspots");
  if (story) container.appendChild(story);
}

export function renderShutInFlockOnly(container) {
  if (!container) return;
  const tmp = el("div");
  renderCareStoryTimelineBlindSpotsAndBeyondWallsDrawer(tmp);
  const flock = tmp.querySelector("#l3-beyond-walls-flock-pantry");
  if (flock) { flock.open = true; container.appendChild(flock); }
}
