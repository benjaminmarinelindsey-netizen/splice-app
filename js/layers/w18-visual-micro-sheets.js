/**
 * Splice™ v25.0-A — "GUI All the Way Down" Visual Micro-Sheet Engine,
 * Restored 7-Deck My Household Data Studio (Business/Hiring/Leader + Civic Observers + Interpreter Tiers + Corridors),
 * 4-Tab Visual Together Workspace & Floating [↑ Top · ☰ Switch · 🚨 988] Quick-Nav Pill.
 * Zero innerHTML · Zero inline styles · 40-word visual stage ceiling.
 */
import { el, clear, showToast } from '../core/dom.js';
import {
  state, UNIFIED_SPACES, getTenant, getConfig, saveProfileSilent,
  pushCareQueueItem, setSpace, setLayer, setTab, notify
} from '../core/state.js';
import { syncMemberAssets } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import {
  DISABILITY_ACCESS_TAGS, DUAL_CHURCH_ROSTER_KEY, switchActiveSeasonalChurch
} from '../services/portable-passport-reset.js';

export const V25_SEVEN_DECKS_KEY = 'splice_v2500_seven_household_decks';

export const SEVEN_HOUSEHOLD_VISUAL_DECKS = Object.freeze([
  {
    id: 'business_hiring_leadership',
    icon: '🏢',
    title: 'Business & Hiring',
    hint: 'Owner, hiring, shadow & crew lead',
    privacyBadge: '🔒 Pastor & Care Lead Only · Zero Fundraising',
    shieldNote: 'Visible strictly to Pastors & Care Leads for warm peer introductions — never published in a directory and never used for fundraising.',
    chips: [
      { id: 'biz_owner', icon: '🏢', label: 'Business, Shop or Franchise Owner' },
      { id: 'hiring_mgr', icon: '🤝', label: 'Hiring Manager / Second-Chance Interviews' },
      { id: 'career_shadow', icon: '💼', label: 'Resume Prep & 2–4 Hr Career Shadow Host' },
      { id: 'crew_qb', icon: '🧭', label: 'Crew / Project Quarterback (Lead Move or Tide)' },
      { id: 'comm_fleet_space', icon: '🚐', label: 'Commercial Van, Box Truck or Meeting Room' },
      { id: 'lodging_relief', icon: '🏨', label: 'Lodging / Motel or Discounted Trade Relief' }
    ]
  },
  {
    id: 'trades_pro_advice',
    icon: '🛠️',
    title: 'Trades & Pro Advice',
    hint: 'Fix-it, auto, nurse, tax & tech',
    privacyBadge: '🛡️ Double-Blind · No Sales Pitches',
    shieldNote: '20-minute neighbor orientation and hands-on practical help — permitted utility/panel/gas work stays with licensed contractors.',
    chips: [
      { id: 'carpentry_grab', icon: '🔨', label: 'Carpentry, Steps & Grab-Bars' },
      { id: 'auto_diag', icon: '🚗', label: 'Auto Check, Battery & Diagnostics' },
      { id: 'rn_clinic_prep', icon: '🩺', label: 'RN / EMT / Hospital Discharge Prep' },
      { id: 'budget_tax', icon: '📊', label: 'Budget, Mortgage & Tax Forms Guide' },
      { id: 'senior_tech', icon: '💻', label: 'Wi-Fi, Printer & Scam-Shield Tech Help' },
      { id: 'tutor_iep', icon: '📚', label: 'Reading/Math Tutoring & IEP Parent Guide' },
      { id: 'legal_lease_20m', icon: '⚖️', label: '30-Min Legal, Notary or Lease Orientation' },
      { id: 'batch_cooking', icon: '🍲', label: 'Batch Soups, Freezer Meals & Baking' }
    ]
  },
  {
    id: 'vehicles_storm_gear',
    icon: '🧰',
    title: 'Vehicles & Storm Gear',
    hint: 'Truck, van, ramp, generator & vac',
    privacyBadge: '🔒 Stays in Your Garage Until Asked',
    shieldNote: 'Your gear stays home — a Care Lead checks privately with you before matching any standby loan.',
    chips: [
      { id: 'veh_pickup', icon: '🚚', label: 'Pickup Truck Hauling' },
      { id: 'veh_suv_van', icon: '🚐', label: 'Minivan / 3-Row SUV (Fits Wheelchair)' },
      { id: 'veh_trailer', icon: '🛷', label: 'Utility or Enclosed Trailer' },
      { id: 'gear_ramp', icon: '♿', label: 'Portable Wheelchair Ramp or Walker' },
      { id: 'gear_snow', icon: '❄️', label: 'Snowblower (Winter Pair)' },
      { id: 'gear_gen', icon: '⚡', label: 'Portable Generator (Outage Standby)' },
      { id: 'gear_sump', icon: '💧', label: 'Sump Pump / Wet-Dry Shop Vac' }
    ]
  },
  {
    id: 'languages_civic_bridges',
    icon: '🌍',
    title: 'Languages & Civic Ties',
    hint: 'Interpreters, cultural & local ties',
    privacyBadge: '🌍 Welcoming Every Neighbor',
    shieldNote: 'Distinguishes friendly bilingual hospitality from certified medical, legal, and ASL interpreting.',
    chips: [
      { id: 'lang_es_everyday', icon: '🗣️', label: 'Spanish Welcome / Everyday Bilingual' },
      { id: 'lang_asl_welcome', icon: '🤟', label: 'ASL / Deaf & Hard-of-Hearing Welcome' },
      { id: 'lang_hmn_so_vi', icon: '🌏', label: 'Hmong, Somali, Vietnamese, Arabic, Russian or Chinese' },
      { id: 'cert_med_legal_asl', icon: '🪪', label: 'Certified Medical, Legal or RID/NIC ASL Interpreter' },
      { id: 'bridge_mil_vso', icon: '🎖️', label: 'Military, Veteran & First-Responder Bridge' },
      { id: 'obs_school_bus', icon: '🚌', label: 'School Staff, Para-Educator or Bus Driver' },
      { id: 'obs_health_pharm', icon: '💊', label: 'Pharmacist, PT, Dental or Home-Health Aide' },
      { id: 'obs_civic_frontline', icon: '🏡', label: 'Realtor, Postal/Utility, Barber, Librarian or Property Mgr' }
    ]
  },
  {
    id: 'roads_walked_peers',
    icon: '🕯️',
    title: 'Roads Walked',
    hint: 'Grief, cancer, caregiving & recovery',
    privacyBadge: '🔒 Pastor Eyes Only · Opt-In Peer Intro',
    shieldNote: 'Never visible to peers — your pastor always asks your permission privately before making a 1-on-1 introduction.',
    chips: [
      { id: 'road_grief', icon: '🕯️', label: 'Loss of Spouse, Child or Close Loved One' },
      { id: 'road_cancer', icon: '🏥', label: 'Cancer, Major Surgery or Chronic Illness' },
      { id: 'road_dementia', icon: '🧓', label: 'Aging-Parent or Dementia Caregiving' },
      { id: 'road_layoff', icon: '💼', label: 'Sudden Layoff or Career Rebuild' },
      { id: 'road_military', icon: '🎖️', label: 'Deployment or Military-to-Civilian Transition' },
      { id: 'road_sobriety', icon: '🌱', label: 'Sobriety, Recovery or Family Addiction' },
      { id: 'road_solo_blended', icon: '👨‍👧', label: 'Solo Parenting, Foster/Adoption or Blended Family' }
    ]
  },
  {
    id: 'hosting_commute_routes',
    icon: '🍲',
    title: 'Hosting & Routes',
    hint: 'Shared table, freezer & commute',
    privacyBadge: '☕ Low-Pressure Hospitality',
    shieldNote: 'Matches 15-minute errands along routes you already drive so helping never adds an extra trip.',
    chips: [
      { id: 'host_table_4_6', icon: '🪑', label: 'Host a Casual 4–6 Person Shared Table' },
      { id: 'cook_allergy_gentle', icon: '🥣', label: 'Allergy-Safe / Low-Salt / Gentle Cook' },
      { id: 'extra_freezer', icon: '❄️', label: 'Spare Freezer Space for Recovery Meals' },
      { id: 'warm_room_72h', icon: '🔥', label: '72-Hr Storm Outage Warm Room (Known Neighbors)' },
      { id: 'route_central_local', icon: '📍', label: 'Drive Central / Local Town Corridor Daily' },
      { id: 'route_east_west_hwy', icon: '🛣️', label: 'Commute East / West Highway Corridor' },
      { id: 'route_wfh_daytime', icon: '🏠', label: 'Work From Home (Flexible 15-Min Daytime Drop)' }
    ]
  },
  {
    id: 'doorstep_diet_access',
    icon: '🏡',
    title: 'Doorstep & Access',
    hint: '24"+ drop, diet, blind/mobility & pass',
    privacyBadge: '🛡️ Shared Only When Matched',
    shieldNote: 'Prevents floor drops for wheelchair users, protects severe allergies, and preps Sunday sighted-guide or large-print welcome.',
    chips: [
      { id: 'drop_chair_24in', icon: '🪑', label: 'Place Drops 24"+ Off Ground (Chair/Bench — Never Floor)' },
      { id: 'drop_cooler_quiet', icon: '🧊', label: 'Porch Cooler — Text Only, Do Not Ring Bell' },
      { id: 'drop_storm_door', icon: '↔️', label: 'Keep Outward Storm Door Clear + Service Dog Inside' },
      { id: 'diet_anaphylaxis', icon: '🥜', label: 'Strict Nut / Gluten / Medical Diet Household' },
      { id: 'acc_blind_print', icon: '🦯', label: '18pt+ Large-Print / Digital Bulletin or Sighted Guide' },
      { id: 'acc_wheelchair_loop', icon: '♿', label: 'Zero-Step Wheelchair Seating or T-Coil Hearing Loop' }
    ]
  }
]);

export function readSevenDecksState() {
  const saved = idbGet(V25_SEVEN_DECKS_KEY, null);
  if (saved && typeof saved === 'object') return saved;
  const seed = {};
  if (state.profile?.businessOwner) seed.business_hiring_leadership = ['biz_owner'];
  if (Array.isArray(state.profile?.disabilityAccessTags) && state.profile.disabilityAccessTags.length) {
    seed.doorstep_diet_access = ['acc_blind_print'];
  }
  return seed;
}

export function toggleDeckChipSelection(deckId, chipId) {
  const cur = { ...readSevenDecksState() };
  const set = new Set(Array.isArray(cur[deckId]) ? cur[deckId] : []);
  if (set.has(chipId)) set.delete(chipId);
  else set.add(chipId);
  cur[deckId] = [...set];
  idbSet(V25_SEVEN_DECKS_KEY, cur);

  // Sync bi-directionally to canonical profile & leader asset summary
  const bizSet = new Set(cur.business_hiring_leadership || []);
  state.profile.businessOwner = bizSet.has('biz_owner') || bizSet.has('hiring_mgr');
  state.profile.fairChanceHiring = bizSet.has('hiring_mgr');
  state.profile.motelOwner = bizSet.has('lodging_relief');

  const accSet = new Set(cur.doorstep_diet_access || []);
  const nextDis = new Set(state.profile.disabilityAccessTags || []);
  if (accSet.has('acc_blind_print')) nextDis.add('blind_large_print_digital');
  if (accSet.has('acc_wheelchair_loop')) nextDis.add('wheelchair_zero_step');
  state.profile.disabilityAccessTags = [...nextDis];

  saveProfileSilent();
  try {
    syncMemberAssets({
      motelOwners: bizSet.has('lodging_relief') ? 2 : 1,
      businessLeaders: bizSet.size
    });
  } catch {}
  return cur;
}

// ============================================================================
// 1. Segmented Visual Micro-Sheet Opener & Legacy Multi-Card Auto-Segmenter
// ============================================================================
export function openSegmentedVisualMicroSheet({
  title,
  tabs = [],
  shieldText = '',
  primaryAction = null
}) {
  if (!Array.isArray(tabs) || !tabs.length) return;
  let activeKey = tabs[0].key;
  const root = el('div', { class: 'vms-root' });

  const paint = () => {
    clear(root);
    if (tabs.length > 1) {
      const segBar = el('div', { class: 'vms-seg-bar', role: 'tablist' },
        tabs.slice(0, 4).map(tb => el('button', {
          type: 'button',
          role: 'tab',
          class: 'vms-seg-btn' + (tb.key === activeKey ? ' is-active' : ''),
          'aria-selected': String(tb.key === activeKey),
          onClick: () => { activeKey = tb.key; paint(); }
        }, [
          el('span', { class: 'vms-seg-icon', 'aria-hidden': 'true', text: tb.icon || '•' }),
          el('span', { class: 'vms-seg-lbl', text: tb.label })
        ]))
      );
      root.appendChild(segBar);
    }

    const activeTab = tabs.find(x => x.key === activeKey) || tabs[0];
    const stage = el('div', { class: 'vms-stage' });
    if (typeof activeTab.render === 'function') {
      activeTab.render(stage, paint);
    }
    root.appendChild(stage);

    if (shieldText) {
      root.appendChild(el('details', { class: 'vms-shield-pill' }, [
        el('summary', { text: '🛡️ Privacy & Boundary Shield ▾' }),
        el('p', { class: 'muted', text: shieldText })
      ]));
    }
  };

  paint();
  const footer = [
    primaryAction
      ? el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: primaryAction.label,
          onClick: primaryAction.onClick
        })
      : el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
  ];
  openSheet({
    title,
    subtitle: '',
    detent: 'auto',
    bodyNodes: [root],
    footerNodes: footer
  });
}

/**
 * Automatically converts any legacy multi-card renderer mounted inside a Bottom Sheet
 * into a 1-card-at-a-time Segmented Visual Micro-Sheet and tucks verbose paragraphs
 * behind a clean ⓘ pill so sub-windows NEVER stack walls of text on small screens!
 */
export function compactifySheetMountToVisualTabs(mountBox) {
  if (!mountBox || !mountBox.children) return;
  const contentBox = mountBox.querySelector?.('.data-list') || mountBox;
  const topBlocks = Array.from(contentBox.children || []).filter(n => n && n.nodeType === 1 && !n.hidden);

  // Open collapsed <details> drawers so their controls become clean first-class tabs
  for (const blk of topBlocks) {
    if (blk.tagName === 'DETAILS') blk.open = true;
  }

  // Compress long .muted prose paragraphs inside sheets into concise 1-line clamps / expandable pills
  const allParas = contentBox.querySelectorAll ? Array.from(contentBox.querySelectorAll('p.muted, .notice-bar')) : [];
  for (const p of allParas) {
    const txt = String(p.textContent || '').trim();
    if (txt.split(/\s+/).length > 22) {
      p.classList?.add?.('vms-clamped-prose');
    }
  }

  if (topBlocks.length <= 1) return;

  let activeIdx = 0;
  const tabDefs = topBlocks.slice(0, 5).map((node, idx) => {
    const headingNode = node.querySelector?.('h2, h3, summary strong, strong');
    const rawHeading = String(headingNode?.textContent || `Tool ${idx + 1}`).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}▾]/gu, '').trim();
    const shortWords = rawHeading.split(/\s+/).slice(0, 2).join(' ') || `View ${idx + 1}`;
    const icons = ['⚡', '🛠️', '📋', '🛡️', '📊'];
    return { idx, icon: icons[idx % icons.length], label: shortWords, node };
  });

  const segHost = el('div', { class: 'vms-seg-bar block-gap-end', role: 'tablist' });
  const stageHost = el('div', { class: 'vms-stage' });

  const syncTabs = () => {
    clear(segHost);
    for (const td of tabDefs) {
      segHost.appendChild(el('button', {
        type: 'button',
        role: 'tab',
        class: 'vms-seg-btn' + (td.idx === activeIdx ? ' is-active' : ''),
        'aria-selected': String(td.idx === activeIdx),
        onClick: () => { activeIdx = td.idx; syncTabs(); }
      }, [
        el('span', { class: 'vms-seg-icon', 'aria-hidden': 'true', text: td.icon }),
        el('span', { class: 'vms-seg-lbl', text: td.label })
      ]));
    }
    topBlocks.forEach((n, i) => {
      n.hidden = i < tabDefs.length ? (i !== activeIdx) : false;
    });
  };

  syncTabs();
  clear(contentBox);
  stageHost.append(...topBlocks);
  contentBox.append(segHost, stageHost);
}

// ============================================================================
// 2. 7-Deck Visual Strengths, Business/Hiring & Bridges Studio (My Household)
// ============================================================================
export function openSingleHouseholdDeckMicroSheet(deckId, onSaved = null) {
  const deck = SEVEN_HOUSEHOLD_VISUAL_DECKS.find(d => d.id === deckId) || SEVEN_HOUSEHOLD_VISUAL_DECKS[0];
  openSegmentedVisualMicroSheet({
    title: `${deck.icon} ${deck.title}`,
    shieldText: deck.shieldNote,
    tabs: [
      {
        key: 'pick',
        icon: deck.icon,
        label: deck.title,
        render: (stage, repaint) => {
          const stateMap = readSevenDecksState();
          const picked = new Set(stateMap[deck.id] || []);
          stage.appendChild(el('div', { class: 'vms-badge-line' }, [
            el('span', { class: 'badge badge-emerald', text: deck.privacyBadge }),
            el('span', { class: 'badge', text: `${picked.size} Active` })
          ]));
          const chipGrid = el('div', { class: 'vms-visual-chip-grid' },
            deck.chips.map(ch => {
              const on = picked.has(ch.id);
              return el('button', {
                type: 'button',
                class: 'vms-tap-chip' + (on ? ' is-selected' : ''),
                'aria-pressed': String(on),
                onClick: () => {
                  toggleDeckChipSelection(deck.id, ch.id);
                  repaint();
                  if (typeof onSaved === 'function') onSaved();
                }
              }, [
                el('span', { class: 'vms-tap-chip-icon', 'aria-hidden': 'true', text: ch.icon }),
                el('span', { class: 'vms-tap-chip-lbl', text: ch.label }),
                el('span', { class: 'vms-tap-chip-check', 'aria-hidden': 'true', text: on ? '✓' : '+' })
              ]);
            })
          );
          stage.appendChild(chipGrid);
        }
      }
    ],
    primaryAction: {
      label: 'Save & Close ✓',
      onClick: () => {
        closeShell(true);
        notify();
        showToast(`${deck.title} saved ✓`);
      }
    }
  });
}

export function renderSevenDeckHouseholdVisualStudio(container) {
  if (!container) return;
  const wrap = el('section', { class: 'gui-tile-section', id: 'l1-seven-deck-visual-studio' });

  const draw = () => {
    clear(wrap);
    const saved = readSevenDecksState();
    const totalPicked = Object.values(saved).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);

    wrap.appendChild(el('div', { class: 'gui-shelf-head' }, [
      el('h2', { class: 'gui-shelf-title', text: '7-Deck Household Gifts, Business & Doorstep Studio' }),
      el('span', { class: 'badge badge-emerald', text: `${totalPicked} Selected` })
    ]));

    const grid = el('div', { class: 'gui-tile-grid' });
    for (const d of SEVEN_HOUSEHOLD_VISUAL_DECKS) {
      const cnt = (saved[d.id] || []).length;
      grid.appendChild(el('div', { class: 'gui-tile-cell' }, [
        el('button', {
          type: 'button',
          class: 'gui-tile-btn',
          onClick: () => openSingleHouseholdDeckMicroSheet(d.id, draw)
        }, [
          el('div', { class: 'gui-tile-top' }, [
            el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: d.icon }),
            el('span', { class: cnt ? 'badge badge-emerald' : 'badge', text: cnt ? `${cnt} Active ✓` : `0/${d.chips.length}` })
          ]),
          el('strong', { class: 'gui-tile-title', text: d.title }),
          el('span', { class: 'gui-tile-hint', text: d.hint })
        ])
      ]));
    }
    wrap.appendChild(grid);
  };

  draw();
  container.appendChild(wrap);
}

// ============================================================================
// 3. 4-Tab Visual Together Workspace (1. Tables · 2. Care Tides · 3. This Sunday · 4. Circles & Mentoring)
// ============================================================================
export function renderVisualTogetherFourTabs(container, {
  activeSub = 'tables',
  onSelectSub,
  tables = [],
  onClaimTableSeat,
  onOpenHostTable,
  onOpenBlindTable,
  renderCareTidesFn,
  churchEvents = [],
  onAddEventIcs,
  onOpenWalkInDoor,
  onOpenQuietSensory,
  onOpenSundayRide,
  onOpenMentoring,
  onOpenCommonGround,
  onOpenParentBridge,
  onOpenBlockKit,
  onOpenRespite,
  onOpenGoodNews
}) {
  const norm = (activeSub === 'weekend' || activeSub === 'tables')
    ? 'tables'
    : ((activeSub === 'groups' || activeSub === 'carepages' || activeSub === 'tides')
        ? 'tides'
        : (activeSub === 'sunday' ? 'sunday' : 'circles'));

  const tabBar = el('nav', { class: 'sub-bar sticky-sub-bar', 'aria-label': 'Together views' }, [
    { key: 'tables', icon: '☕', label: 'Tables' },
    { key: 'tides', icon: '🍲', label: 'Care Tides' },
    { key: 'sunday', icon: '⛪', label: 'This Sunday' },
    { key: 'circles', icon: '🤝', label: 'Circles & Mentoring' }
  ].map(tb => el('button', {
    type: 'button',
    class: 'sub-pill' + (norm === tb.key ? ' active is-active' : ''),
    'aria-current': norm === tb.key ? 'page' : null,
    text: `${tb.icon} ${tb.label}`,
    onClick: () => onSelectSub(tb.key)
  })));
  container.appendChild(tabBar);

  if (norm === 'tables') {
    let filterKey = 'all';
    const stage = el('div', { id: 'l1-gather-weekend' });
    const paintTables = () => {
      clear(stage);
      const pillRow = el('div', { class: 'wp-chip-grid block-gap-end' }, [
        ['all', '✨ All Tables'],
        ['quiet', '🌿 Quiet / Side-by-Side'],
        ['kids', '👶 Kids Welcome'],
        ['coffee', '☕ Coffee & Walk']
      ].map(([k, lbl]) => el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (filterKey === k ? ' is-active' : ''),
        'aria-pressed': String(filterKey === k),
        text: lbl,
        onClick: () => { filterKey = k; paintTables(); }
      })));
      stage.appendChild(pillRow);

      const filtered = tables.filter(t => {
        const blob = `${t.title || ''} ${t.vibe || ''} ${t.note || ''}`.toLowerCase();
        if (filterKey === 'quiet') return /walk|workbench|quiet|project|garden/i.test(blob);
        if (filterKey === 'kids') return Boolean(t.kidsWelcome) || /kid|family|park/i.test(blob);
        if (filterKey === 'coffee') return /coffee|sunday|hang|morning/i.test(blob);
        return true;
      });

      const grid = el('div', { class: 'gui-tile-grid block-gap-end' });
      for (const tb of filtered.slice(0, 6)) {
        const left = Math.max(0, Number(tb.seatsTotal || 6) - Number(tb.seatsTaken || 2));
        grid.appendChild(el('div', { class: 'vms-table-card' }, [
          el('div', { class: 'gui-tile-top' }, [
            el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: tb.kidsWelcome ? '🍲' : '☕' }),
            el('span', { class: left > 0 ? 'badge badge-emerald' : 'badge', text: left > 0 ? `🪑 ${left} Open` : 'Full' })
          ]),
          el('strong', { class: 'gui-tile-title', text: tb.title || 'Shared Table' }),
          el('span', { class: 'gui-tile-hint', text: `${tb.when || 'This Week'} · ${tb.area || 'Local Area'}` }),
          el('button', {
            type: 'button',
            class: left > 0 ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
            disabled: left === 0,
            text: left > 0 ? 'Save Chair ✓' : 'Table Full',
            onClick: () => { if (typeof onClaimTableSeat === 'function') onClaimTableSeat(tb); }
          })
        ]));
      }
      stage.appendChild(grid);

      const quickLaunch = el('div', { class: 'gui-tile-grid' }, [
        { icon: '➕', title: 'Host a Table', hint: 'Coffee, walk or supper for 4–6', fn: onOpenHostTable },
        { icon: '🎲', title: 'Surprise Table 4–6', hint: 'Meet new church neighbors', fn: onOpenBlindTable }
      ].map(q => el('div', { class: 'gui-tile-cell' }, [
        el('button', { type: 'button', class: 'gui-tile-btn', onClick: q.fn }, [
          el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: q.icon }),
          el('strong', { class: 'gui-tile-title', text: q.title }),
          el('span', { class: 'gui-tile-hint', text: q.hint })
        ])
      ])));
      stage.appendChild(quickLaunch);
    };
    paintTables();
    container.appendChild(stage);
    return;
  }

  if (norm === 'tides') {
    const tideWrap = el('div', { id: 'l1-gather-groups' });
    if (typeof renderCareTidesFn === 'function') renderCareTidesFn(tideWrap);
    container.appendChild(tideWrap);
    return;
  }

  if (norm === 'sunday') {
    const sunWrap = el('div', { id: 'l1-gather-sunday' });
    const sundayTiles = el('div', { class: 'gui-tile-grid block-gap-end' }, [
      { icon: '🪑', title: 'Meet at Door', hint: 'Friendly greeter & saved seat', fn: onOpenWalkInDoor },
      { icon: '🚗', title: 'Sunday Ride', hint: 'Curb-to-pew carpool match', fn: onOpenSundayRide },
      { icon: '🎧', title: 'Quiet / Sensory', hint: 'Low-light seat & calm entry', fn: onOpenQuietSensory }
    ].map(item => el('div', { class: 'gui-tile-cell' }, [
      el('button', { type: 'button', class: 'gui-tile-btn', onClick: item.fn }, [
        el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: item.icon }),
        el('strong', { class: 'gui-tile-title', text: item.title }),
        el('span', { class: 'gui-tile-hint', text: item.hint })
      ])
    ])));
    sunWrap.appendChild(sundayTiles);

    if (churchEvents.length) {
      const calGroup = el('div', { class: 'gui-inset-group' }, [
        el('h2', { class: 'gui-shelf-title', text: 'Upcoming Church Schedule' }),
        el('div', { class: 'gui-row-list' }, churchEvents.slice(0, 5).map(ev =>
          el('button', {
            type: 'button',
            class: 'gui-two-line-row',
            onClick: () => { if (typeof onAddEventIcs === 'function') onAddEventIcs(ev); }
          }, [
            el('span', { class: 'gui-row-icon', 'aria-hidden': 'true', text: '📅' }),
            el('span', { class: 'gui-row-main' }, [
              el('strong', { class: 'gui-row-title', text: ev.title }),
              el('span', { class: 'gui-row-meta', text: ev.whenLabel || 'This Week' })
            ]),
            el('span', { class: 'badge badge-harbor', text: '+ Phone' })
          ])
        ))
      ]);
      sunWrap.appendChild(calGroup);
    }
    container.appendChild(sunWrap);
    return;
  }

  // Tab 4: Circles & Mentoring (2x3 Visual Tile Grid)
  const cirWrap = el('div', { id: 'l1-gather-bridges' });
  const circleGrid = el('div', { class: 'gui-tile-grid' }, [
    { icon: '🧭', title: '1-on-1 Mentoring', hint: '90-day coffee walking partner', fn: onOpenMentoring },
    { icon: '👋', title: 'Common Ground', hint: '2 shared life-stage interests', fn: onOpenCommonGround },
    { icon: '👶', title: 'Parent Bridge', hint: 'Kids in same Sunday class', fn: onOpenParentBridge },
    { icon: '🏡', title: 'Block Neighbor Kit', hint: 'Meet your closest 5 homes', fn: onOpenBlockKit },
    { icon: '🛟', title: '2-Hr Caregiver Break', hint: 'Screened pair respite relief', fn: onOpenRespite },
    { icon: '🙌', title: 'Good News Wall', hint: 'Answered prayer & thanks', fn: onOpenGoodNews }
  ].map(c => el('div', { class: 'gui-tile-cell' }, [
    el('button', { type: 'button', class: 'gui-tile-btn', onClick: c.fn }, [
      el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: c.icon }),
      el('strong', { class: 'gui-tile-title', text: c.title }),
      el('span', { class: 'gui-tile-hint', text: c.hint })
    ])
  ])));
  cirWrap.appendChild(circleGrid);
  container.appendChild(cirWrap);
}

// ============================================================================
// 4. Floating Thumb-Zone [↑ Top · ☰ Switch · 🚨 988] Quick-Nav Pill
// ============================================================================
export function mountFloatingQuickNavPill({ onOpenCrisisDoor, onSelectSubView } = {}) {
  if (typeof document === 'undefined' || document.getElementById('floatingQuickNavPill')) return;

  const pill = el('div', {
    id: 'floatingQuickNavPill',
    class: 'floating-quick-nav',
    hidden: true
  }, [
    el('button', {
      type: 'button',
      class: 'fqn-btn',
      'aria-label': 'Scroll back to top',
      text: '↑ Top',
      onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' })
    }),
    el('button', {
      type: 'button',
      class: 'fqn-btn',
      'aria-label': 'Switch screen or tab',
      text: '☰ Switch',
      onClick: () => openQuickSpaceAndTabSwitcherSheet({ onSelectSubView })
    }),
    el('button', {
      type: 'button',
      class: 'fqn-btn fqn-btn-urgent',
      'aria-label': 'Urgent Crisis and 988 Lifelines',
      text: '🚨 988',
      onClick: () => {
        if (typeof onOpenCrisisDoor === 'function') onOpenCrisisDoor();
      }
    })
  ]);

  document.body.appendChild(pill);

  const syncVisibility = () => {
    const shellOpen = document.body.classList?.contains?.('shell-open');
    const kbOpen = document.documentElement.classList?.contains?.('keyboard-open');
    pill.hidden = Boolean(shellOpen || kbOpen || (window.scrollY || 0) < 150);
  };
  window.addEventListener('scroll', syncVisibility, { passive: true });
  document.addEventListener('splice:shell-closed', syncVisibility);
}

function openQuickSpaceAndTabSwitcherSheet({ onSelectSubView } = {}) {
  const spaces = UNIFIED_SPACES;
  openSegmentedVisualMicroSheet({
    title: 'Jump to Any Space',
    tabs: [
      {
        key: 'spaces',
        icon: '🧭',
        label: 'All Spaces',
        render: stage => {
          const grid = el('div', { class: 'gui-tile-grid' }, spaces.map(sp =>
            el('div', { class: 'gui-tile-cell' }, [
              el('button', {
                type: 'button',
                class: 'gui-tile-btn',
                onClick: () => {
                  closeShell(true);
                  setSpace(sp.id);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }
              }, [
                el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: sp.icon }),
                el('strong', { class: 'gui-tile-title', text: sp.label }),
                el('span', { class: 'gui-tile-hint', text: sp.shortPurpose || '' })
              ])
            ])
          ));
          stage.appendChild(grid);
        }
      }
    ]
  });
}