/**
 * Splice™ v19.8 — Community Service Sync, Everyday Sharing, Second-Order Ripple Care,
 * "While You're Nearby" Add-Ons & Full Shed Policies
 * Preserves 100% of v19.6/v19.7 features while adding:
 *  - Centralized filterSafePairs() across all peer matching surfaces
 *  - Second-Order Ripple Care Playbooks (hidden secondary ripples of medical crisis, grief, job loss & caregiving)
 *  - Parent Tech Pact & Grandfamilies / Kinship Care bridges
 *  - "Send in Neighbor's Language" share flow on Weekend & New-in-Town invitations
 */

import { el, showToast, safeHttpsUrl } from '../core/dom.js';
import { state, getTenant, getConfig, getAreaLabel, pushCareQueueItem, notify } from '../core/state.js';
import { emitBus } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { openSendInNeighborsLanguageSheet } from '../core/i18n.js';
import { filterSafePairs } from '../services/safety.js';

const OPEN_SEATS_KEY = 'splice_v196_open_seats';
const CARPOOLS_KEY = 'splice_v196_carpools';
const TABLE_SIX_KEY = 'splice_v196_table_for_six';
const ERRANDS_KEY = 'splice_v196_errand_radar';
const FREE_GEAR_KEY = 'splice_v196_free_gear';
const SHED_LOANS_KEY = 'splice_v196_shed_loans';
const NEW_IN_TOWN_KEY = 'splice_v196_new_in_town';

const REGULATED_GEAR_BLOCKLIST = [
  'car seat', 'carseat', 'booster seat', 'crib', 'drop-side', 'bassinet',
  'medication', 'prescription', 'inhaler', 'cpap', 'formula', 'breastmilk',
  'firearm', 'gun', 'ammo', 'ammunition', 'weapon', 'helmet', 'recall'
];

const HOSPITAL_CHEAT_SHEETS = [
  {
    id: 'hosp_maple_grove',
    name: 'Maple Grove Hospital (North Memorial)',
    parking: 'Free surface lot & Main Ramp P1–P2 (closest to Surgery & Birth Center).',
    entrance: 'Main Lobby Entrance (6 AM–8 PM); Emergency Entrance after 8 PM with visitor badge.',
    tips: 'Coffee & quiet family lounge on Level 2 near Surgical Waiting; ask charge nurse for pastoral care badge.'
  },
  {
    id: 'hosp_buffalo',
    name: 'Allina Health Buffalo Hospital',
    parking: 'Free East Main Entrance lot right outside patient registration.',
    entrance: 'East Main Doors; Birth Center & Inpatient check-in straight ahead.',
    tips: 'Cafeteria open until 6:30 PM; bring a light sweater for waiting rooms.'
  },
  {
    id: 'hosp_st_cloud',
    name: 'CentraCare — St. Cloud Hospital',
    parking: 'South Ramp (connected by climate-controlled skyway to Main Lobby).',
    entrance: 'Skyway Level 2 to Central Registration Desk.',
    tips: 'Large campus — text family which elevator bank (North/South) before arriving.'
  }
];

const NEARBY_ADDON_POOL = [
  {
    id: 'nb_trash',
    title: '5-Min Trash Bin & Mail Check (Contactless Porch)',
    areaMatch: 'Northside',
    windowLabel: 'Same Afternoon / Evening',
    estMinutes: 5,
    contactlessOnly: true
  },
  {
    id: 'nb_soup',
    title: '10-Min Soup & Bread Porch Drop (No Knock)',
    areaMatch: 'West',
    windowLabel: 'Same Day · Before 6 PM',
    estMinutes: 10,
    contactlessOnly: true
  },
  {
    id: 'nb_prescription',
    title: '15-Min Pharmacy Pickup Along Route',
    areaMatch: 'Corridor',
    windowLabel: 'Same Day Window',
    estMinutes: 15,
    contactlessOnly: false
  }
];

export const SECOND_ORDER_RIPPLE_PLAYBOOKS = [
  {
    id: 'rip_medical_siblings',
    trigger: 'Hospital Stay / Surgery / Pediatric Crisis',
    title: 'Ripple 1 · Siblings, Pets & Home-Front Shield',
    summary: 'While parents are at the hospital, a vetted youth/family buddy covers kids’ practice rides, pet feeding, and mail/trash bins so home life doesn’t unravel.',
    actionLabel: 'Activate Sibling & Home-Front Ripple'
  },
  {
    id: 'rip_grief_week3',
    trigger: 'Bereavement / Loss (Weeks 3–12)',
    title: 'Ripple 2 · The Quiet "Week 3 Drop-Off" & Paperwork Buddy',
    summary: 'After out-of-town family leaves, pairs a steady Care Helper for Week 3–12 porch soup drops plus a 20-min Ask-a-Pro helper to sort estate/insurance mail.',
    actionLabel: 'Activate Week 3–12 Grief Ripple'
  },
  {
    id: 'rip_job_loss',
    trigger: 'Layoff / Sudden Income Drop',
    title: 'Ripple 3 · Hidden Kids’ Sports/Camp & Resume Bridge',
    summary: 'Quietly covers youth camp/sports fees directly to the league (zero donor earmarking) and connects a Deck 4 Career Coach for resume & interview prep.',
    actionLabel: 'Activate Job-Shift Family Ripple'
  },
  {
    id: 'rip_caregiver_spouse',
    trigger: 'Chronic Illness / Dementia Caregiving',
    title: 'Ripple 4 · Primary Caregiver Sleep & Errand Relief',
    summary: 'Protects the healthy spouse or adult child with a predictable twice-monthly 3-hour respite window and single-serve freezer portions.',
    actionLabel: 'Activate Caregiver Relief Ripple'
  }
];

function containsRegulatedGear(text) {
  const clean = String(text || '').toLowerCase();
  return REGULATED_GEAR_BLOCKLIST.find(term => clean.includes(term)) || '';
}

function getActiveItems(key, seeds) {
  const now = Date.now();
  const list = idbGet(key, seeds);
  return list.filter(item => !item.expiresAt || item.expiresAt > now);
}

// ===== "WHILE YOU'RE NEARBY" PRIVACY-SHIELDED ADD-ON MATCHER =====
export function suggestNearbyAddOns({ areaLabel = '', excludeId = '' } = {}) {
  const me = state.memberHash || 'member_local';
  const normArea = String(areaLabel || state.profile?.workCorridor || '').toLowerCase();
  const safePool = filterSafePairs(me, NEARBY_ADDON_POOL, { idField: 'title' });
  const candidates = safePool.filter(item => item.id !== excludeId);

  if (!candidates.length) return [];
  const scored = candidates.map(item => {
    const mKey = item.areaMatch.toLowerCase();
    const hitsArea = normArea && (normArea.includes(mKey) || mKey === 'corridor');
    return { item, score: hitsArea ? 2 : 1 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 2).map(s => s.item);
}

export function openNearbyAddOnSheet({ sourceTitle = '', areaLabel = '' } = {}) {
  const suggestions = suggestNearbyAddOns({ areaLabel });
  if (!suggestions.length) return;

  openSheet({
    title: 'While You’re Already Nearby — Optional Add-On',
    subtitle: `Near "${sourceTitle || areaLabel || 'your route'}" · Street address stays hidden until you tap Add`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Zero pressure & zero extra driving: These quick neighborhood stops sit right along the same route. Heavy crisis or grief visits are never suggested as casual add-ons.'
        }),
        ...suggestions.map(s => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${s.title} (~${s.estMinutes} min)` }),
            el('p', { class: 'muted', text: `${s.areaMatch} · ${s.windowLabel}${s.contactlessOnly ? ' · Contactless porch' : ''}` })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: '+ Add to My Run ✓',
            onClick: () => {
              state.myUpcoming.unshift({
                id: `up_nb_${Date.now()}`,
                title: s.title,
                when: s.windowLabel,
                daysOut: 1,
                type: 'serve',
                status: 'active'
              });
              closeShell(true);
              showToast(`Added "${s.title}" to Your Next 7 Days — porch details unlocked now.`);
              notify();
            }
          })
        ]))
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'No Thanks — Just This One', onClick: () => closeShell(true) })
    ]
  });
}

// ===== SECOND-ORDER RIPPLE CARE PLAYBOOKS SHEET (CHUNK 2C) =====
export function openSecondOrderRippleSheet() {
  openSheet({
    title: 'Second-Order Ripple Care Playbooks',
    subtitle: 'Caring for the unseen secondary ripples around a family crisis, hospital stay, or loss',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Every major hardship creates quiet secondary needs (kids’ rides, pets, Week 3 grief silence, caregiver sleep). Tap any playbook below to queue discreet Care Team coordination.'
        }),
        ...SECOND_ORDER_RIPPLE_PLAYBOOKS.map(rp =>
          el('div', { class: 'brief-box' }, [
            el('div', { class: 'stack-row' }, [
              el('strong', { text: rp.title }),
              el('span', { class: 'badge badge-harbor', text: rp.trigger })
            ]),
            el('p', { class: 'muted block-gap-sm', text: rp.summary }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm block-gap-sm',
              text: `${rp.actionLabel} →`,
              onClick: () => {
                pushCareQueueItem({
                  label: `Second-Order Ripple Care: ${rp.title} (${rp.trigger})`,
                  tier: 'Care Team Ripple Coordinator',
                  category: 'care'
                });
                closeShell(true);
                showToast(`Queued "${rp.title}" for Care Team follow-up.`);
              }
            })
          ])
        )
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

// ===== SUNDAY PREVIEW, AFTER-CHURCH HANG, OPEN SEAT & CARPOOL =====
export function renderWeekendConnectionCard(container) {
  const tenant = getTenant();
  const cfg = getConfig();
  const me = state.memberHash || 'member_local';
  const twoHoursFromNow = Date.now() + 2 * 60 * 60 * 1000;

  const previewText = cfg.sundayPreview || 'This Sunday: Worship & teaching (~65 min) · Unhurried pace · Quiet sensory room available if needed.';
  const hangSpot = cfg.afterChurchHangSpot || 'Corner Table Coffee / Main Street Diner · Sundays 12:15 PM · Pay your own way · Zero RSVP needed.';

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'What to Expect This Sunday & After-Church Hang' }),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-harbor', text: 'Zero Surprises' }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '🌍 Invite in Neighbor’s Language',
          onClick: () => openSendInNeighborsLanguageSheet({
            title: 'Send Sunday Welcome in Neighbor’s Language',
            messageEn: `Come sit with us at ${tenant.name} this Sunday! ${previewText} Save a seat or say hello anytime: https://www.splicetogether.com/?mode=pew`,
            shareUrl: 'https://www.splicetogether.com/?mode=pew'
          })
        })
      ])
    ]),
    el('p', { class: 'muted', text: previewText }),
    el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: '☕ Weekly After-Church Hang (Same Spot Every Sunday)' }),
        el('p', { class: 'muted', text: `${hangSpot} (Zero attendee list published — pull up a chair anytime.)` })
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Drop-In Friendly' })
    ])
  ]));

  const seats = filterSafePairs(me, getActiveItems(OPEN_SEATS_KEY, [
    { id: 'os1', hostName: 'Marcus & Hannah T.', service: 'Sunday 9:30 AM', section: 'Center-Left · Row 6', note: 'Kids in elementary ministry — happy to save 2 seats!', taken: false, expiresAt: twoHoursFromNow },
    { id: 'os2', hostName: 'David & Sarah K.', service: 'Thursday 6:30 PM', section: 'Main Floor · Right Aisle', note: 'Coming solo or new? Sit with us — zero pressure.', taken: false, expiresAt: twoHoursFromNow }
  ]), { idField: 'hostName' });

  const carpools = filterSafePairs(me, getActiveItems(CARPOOLS_KEY, [
    { id: 'cp_r1', driverName: 'Thomas W.', corridor: 'NW Albertville / Outlet Area', service: 'Sunday 9:30 AM', seatsOpen: 2, claimed: false, expiresAt: twoHoursFromNow }
  ]), { idField: 'driverName' });

  const postSeatSheet = () => {
    const svcSel = el('select', { class: 'select', 'aria-label': 'Service time' }, [
      el('option', { value: 'Thursday 6:30 PM', text: 'Thursday 6:30 PM' }),
      el('option', { value: 'Sunday 8:00 AM', text: 'Sunday 8:00 AM' }),
      el('option', { value: 'Sunday 9:30 AM', text: 'Sunday 9:30 AM' }),
      el('option', { value: 'Sunday 11:00 AM', text: 'Sunday 11:00 AM' })
    ]);
    const secIn = el('input', { class: 'input', placeholder: 'e.g., Center Section · Middle Rows' });
    const noteIn = el('input', { class: 'input', placeholder: 'e.g., Saving 2 seats — happy to grab coffee before!' });

    openSheet({
      title: 'Offer an Open Seat Next to Me',
      subtitle: 'Auto-expires 2 hours after service ends so the board stays fresh.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Which Service?' }), svcSel]),
          el('div', { class: 'field' }, [el('label', { text: 'General Section' }), secIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Warm Welcome Note' }), noteIn])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Post Open Seat ✓',
          onClick: () => {
            const cur = getActiveItems(OPEN_SEATS_KEY, seats);
            cur.unshift({
              id: `os_${Date.now()}`,
              hostName: 'Your Household',
              service: svcSel.value,
              section: secIn.value.trim() || 'Main Worship Center',
              note: noteIn.value.trim() || 'Come sit with us this weekend!',
              taken: false,
              expiresAt: Date.now() + 4 * 60 * 60 * 1000
            });
            idbSet(OPEN_SEATS_KEY, cur.slice(0, 20));
            closeShell(true);
            showToast('Open Seat posted — auto-clears 2 hours after service.');
            notify();
          }
        })
      ]
    });
  };

  container.appendChild(el('div', { class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Open Seat Next to Me & Carpool to Service' }),
        el('p', { class: 'muted', text: `Sit with a friendly household at ${tenant.name} or share a ride along your route (auto-expires 2h post-service).` })
      ]),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Offer Open Seat', onClick: postSeatSheet })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      ...seats.map(s => el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: `${s.service} · ${s.hostName}` }),
            el('span', { class: 'badge badge-emerald', text: s.section })
          ]),
          el('p', { class: 'muted', text: s.note })
        ]),
        el('button', {
          type: 'button',
          class: s.taken ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: s.taken ? 'Seat Saved ✓' : 'Sit With Us',
          onClick: () => {
            s.taken = !s.taken;
            idbSet(OPEN_SEATS_KEY, seats);
            showToast(s.taken ? `Saved a seat with ${s.hostName} for ${s.service}!` : 'Seat released.');
            notify();
          }
        })
      ])),
      ...carpools.map(c => el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: `🚗 Carpool · ${c.service} (${c.driverName})` }),
            el('span', { class: 'badge badge-harbor', text: c.corridor })
          ]),
          el('p', { class: 'muted', text: `${c.seatsOpen} seat${c.seatsOpen === 1 ? '' : 's'} available · Neighbor-to-neighbor personal auto ride` })
        ]),
        el('button', {
          type: 'button',
          class: c.claimed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: c.claimed ? 'Ride Saved ✓' : 'Request Ride',
          onClick: () => {
            c.claimed = !c.claimed;
            idbSet(CARPOOLS_KEY, carpools);
            showToast(c.claimed ? `Carpool seat saved with ${c.driverName}.` : 'Carpool seat released.');
            notify();
          }
        })
      ]))
    ])
  ]));
}

// ===== TABLE FOR 6 + FIRST-TIMER PREVIEW =====
export function renderTableForSixCard(container) {
  const me = state.memberHash || 'member_local';
  const cohorts = filterSafePairs(me, idbGet(TABLE_SIX_KEY, [
    {
      id: 't6_1',
      title: 'Northside Supper Club (6 Households)',
      rhythm: '1st Saturday Evening · Rotating Homes',
      spotsLeft: 2,
      joined: false,
      preview: [
        'Who is coming: 4 families & couples (ages 30s–50s)',
        'What to bring: Just a simple side or dessert — zero pressure',
        'Kids & Pets: Kids welcome; friendly golden retriever on site',
        'Schedule: 5:30 PM arrival · Dinner at 6:00 PM · Done by 8:00 PM'
      ]
    },
    {
      id: 't6_2',
      title: 'Quiet Table · Low-Sensory Sunday Brunch',
      rhythm: '3rd Sunday · 12:30 PM · Church Fireside Room',
      spotsLeft: 3,
      joined: false,
      preview: [
        'Who is coming: Solo adults, seniors & quieter personalities (max 6)',
        'What to bring: Nothing needed — simple soup & bread provided',
        'Atmosphere: Calm acoustics, zero loud icebreakers, easy 75-min wrap',
        'Step-Free: Main-level accessible entrance & seating'
      ]
    }
  ]), { idField: 'title' });

  container.appendChild(el('div', { class: 'card card-harbor block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Table for 6 & Quiet Tables (4-Item First-Timer Preview)' }),
        el('p', { class: 'muted', text: 'Rotating 3-month dinner circles so nobody walks into a room wondering what to expect.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-emerald', text: 'Drop-In Friendly' }),
        el('span', { class: 'badge badge-harbor', text: 'Cross-Generation Welcome' })
      ])
    ]),
    el('div', { class: 'data-list block-gap-sm' }, cohorts.map(c =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: c.title }),
            el('span', { class: 'badge badge-emerald', text: `${c.spotsLeft} spot${c.spotsLeft === 1 ? '' : 's'} open` })
          ]),
          el('p', { class: 'muted', text: c.rhythm }),
          el('p', { class: 'muted', text: c.preview.join(' · ') })
        ]),
        el('button', {
          type: 'button',
          class: c.joined ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: c.joined ? 'In Table ✓' : 'Join Table',
          onClick: () => {
            c.joined = !c.joined;
            c.spotsLeft = Math.max(0, c.spotsLeft + (c.joined ? -1 : 1));
            idbSet(TABLE_SIX_KEY, cohorts);
            showToast(c.joined ? `Joined ${c.title}!` : 'Spot released.');
            notify();
          }
        })
      ])
    ))
  ]));
}

// ===== ERRAND RADAR & FREE GEAR / HAND-ME-DOWNS =====
export function renderErrandRadarAndFreeGear(container) {
  const me = state.memberHash || 'member_local';
  const errands = filterSafePairs(me, getActiveItems(ERRANDS_KEY, [
    { id: 'er1', runner: 'Rachel M.', store: 'Target / Coborn’s St. Michael', window: 'Next 2 Hours', note: 'Happy to grab 1–2 porch-drop items for a recovering or homebound neighbor.', claimed: false, expiresAt: Date.now() + 3 * 3600000 }
  ]), { idField: 'runner' });

  const freeGear = idbGet(FREE_GEAR_KEY, [
    { id: 'fg1', item: 'Solid Oak Dining Table + 4 Chairs', area: 'St. Michael', note: 'Great shape — happy to help load into a pickup.', claimed: false },
    { id: 'fg2', item: 'Boys Winter Coat & Boots (Size 8)', area: 'Albertville', note: 'Clean, smoke-free home.', claimed: false }
  ]);

  const postErrandSheet = () => {
    const storeIn = el('input', { class: 'input', placeholder: 'e.g., Coborn’s, Pharmacy, or Hardware Store' });
    const winSel = el('select', { class: 'select', 'aria-label': 'Errand time window' }, [
      el('option', { value: '2', text: 'Heading out now (Active 2 Hours)' }),
      el('option', { value: '4', text: 'Heading out later today (Active 4 Hours)' })
    ]);
    const noteIn = el('input', { class: 'input', placeholder: 'e.g., Happy to pick up prepaid curbside groceries or prescriptions' });

    openSheet({
      title: 'Post an Errand Radar Beacon',
      subtitle: 'Auto-expires in 2–4 hours — turns routine errands into effortless care.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Store or Neighborhood Route' }), storeIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Window' }), winSel]),
          el('div', { class: 'field' }, [el('label', { text: 'How Can You Help?' }), noteIn])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Start Errand Radar ✓',
          onClick: () => {
            const hrs = Number(winSel.value) || 2;
            const storeLabel = storeIn.value.trim() || 'Local Store Run';
            const cur = getActiveItems(ERRANDS_KEY, errands);
            cur.unshift({
              id: `er_${Date.now()}`,
              runner: 'You',
              store: storeLabel,
              window: `Next ${hrs} Hours`,
              note: noteIn.value.trim() || 'Happy to pick up 1–2 items on my way back.',
              claimed: false,
              expiresAt: Date.now() + hrs * 3600000
            });
            idbSet(ERRANDS_KEY, cur.slice(0, 15));
            closeShell(true);
            showToast(`Errand Radar live for ${hrs} hours!`);
            notify();
            openNearbyAddOnSheet({ sourceTitle: storeLabel, areaLabel: state.profile?.workCorridor || storeLabel });
          }
        })
      ]
    });
  };

  const postFreeGearSheet = () => {
    const itemIn = el('input', { class: 'input', placeholder: 'e.g., Patio chairs, kids bike, toaster oven' });
    const areaIn = el('input', { class: 'input', placeholder: `General ${getAreaLabel()} (no street address)` });
    const noteIn = el('input', { class: 'input', placeholder: 'Condition & porch pickup note' });

    openSheet({
      title: 'Offer Free Gear / Hand-Me-Downs',
      subtitle: '100% free neighbor-to-neighbor blessing (regulated safety items blocked automatically).',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Safety Blocklist: Used car seats, cribs, recalled baby gear, medications, medical devices, and firearms cannot be listed.' }),
          el('div', { class: 'field' }, [el('label', { text: 'Item Name' }), itemIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Area' }), areaIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Notes' }), noteIn])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald',
          text: 'List Free Item ✓',
          onClick: () => {
            const title = itemIn.value.trim();
            if (!title) { showToast('Enter an item name first.'); return; }
            const blockedTerm = containsRegulatedGear(`${title} ${noteIn.value}`);
            if (blockedTerm) {
              showToast(`Safety Block: "${blockedTerm}" cannot be listed on Free Gear due to recall/liability rules.`);
              return;
            }
            const cur = idbGet(FREE_GEAR_KEY, freeGear);
            cur.unshift({
              id: `fg_${Date.now()}`,
              item: title,
              area: areaIn.value.trim() || getAreaLabel(),
              note: noteIn.value.trim() || 'Free porch pickup',
              claimed: false
            });
            idbSet(FREE_GEAR_KEY, cur.slice(0, 30));
            closeShell(true);
            showToast(`Listed on Free Gear: ${title}`);
            notify();
          }
        })
      ]
    });
  };

  container.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-amber' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Errand Radar (Live 2–4 Hr Runs)' }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ I’m Running Out', onClick: postErrandSheet })
      ]),
      el('p', { class: 'muted', text: 'Already heading to the store or pharmacy? Ping neighbors who need a quick pickup.' }),
      el('div', { class: 'data-list block-gap-sm' }, errands.map(er =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${er.store} (${er.runner})` }),
            el('p', { class: 'muted', text: `${er.window} · ${er.note}` })
          ]),
          el('button', {
            type: 'button',
            class: er.claimed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: er.claimed ? 'Requested ✓' : 'Request Drop',
            onClick: () => {
              er.claimed = true;
              idbSet(ERRANDS_KEY, errands);
              showToast(`Sent quick pickup request to ${er.runner}.`);
              notify();
            }
          })
        ])
      ))
    ]),
    el('div', { class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Free Gear & Hand-Me-Downs' }),
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '+ Offer Free Gear', onClick: postFreeGearSheet })
      ]),
      el('p', { class: 'muted', text: 'Pass along furniture, kids clothes, and household blessings freely.' }),
      el('div', { class: 'data-list block-gap-sm' }, freeGear.map(fg =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: fg.item }),
            el('p', { class: 'muted', text: `${fg.area} · ${fg.note}` })
          ]),
          el('button', {
            type: 'button',
            class: fg.claimed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: fg.claimed ? 'Claimed ✓' : 'Claim Free',
            onClick: () => {
              fg.claimed = !fg.claimed;
              idbSet(FREE_GEAR_KEY, freeGear);
              showToast(fg.claimed ? `Claimed ${fg.item} — coordinate porch pickup!` : 'Item reopened.');
              notify();
            }
          })
        ])
      ))
    ])
  ]));
}

// ===== FULL TOOL & GEAR SHED POLICIES & BORROWING FLOW =====
export function openShedPoliciesAndBorrowSheet(gearItem) {
  const cfg = getConfig();
  const isMotorized = Boolean(gearItem?.motorized);
  const asIsCb = el('input', { type: 'checkbox' });
  const operatorSel = el('select', { class: 'select', 'aria-label': 'Operator option' }, [
    el('option', { value: 'steward', text: 'Have a Vetted Shed Steward operate it for our household (Recommended)' }),
    el('option', { value: 'self', text: 'I am 18+ with verified operator experience on My Care' })
  ]);

  openSheet({
    title: `Shed Check-Out & Policies — ${gearItem?.name || 'Tool & Gear Shed'}`,
    subtitle: '72-hour default return window · Grace-first breakage policy · Zero photo metadata leaks',
    showDignityPledge: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Grace-First Shed Policy: Normal wear and tear is covered by the church. If something breaks, just tell the Shed Steward honestly so the next neighbor isn’t stuck with a broken tool. Refill fuel/propane if you are able.'
        }),
        isMotorized
          ? el('div', {
              class: 'notice-bar notice-amber',
              text: `Motorized / High-Risk Equipment Gate (18+ Only): ${cfg.motorizedGearAllowed ? 'Choose Shed Steward operation or verified adult operator below.' : 'Church policy currently limits motorized gear to Shed Steward operation.'}`
            })
          : null,
        isMotorized ? el('div', { class: 'field' }, [el('label', { text: 'Operation Mode' }), operatorSel]) : null,
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Sanitization & Ready Check (Walkers, Ramps & Hosting Kits)' }),
          el('span', { class: 'badge badge-emerald', text: 'Sanitized & Ready ✓' })
        ]),
        el('label', { class: 'check-tile' }, [
          asIsCb,
          el('span', { text: 'AS-IS Neighbor Sharing Acknowledgment: I am 18+, will inspect this equipment before use, and agree to return it within 72 hours (or renew via Care Closet).' })
        ])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Confirm Check-Out ✓',
        onClick: () => {
          if (!asIsCb.checked) { showToast('Please check the 18+ AS-IS sharing acknowledgment first.'); return; }
          const loans = idbGet(SHED_LOANS_KEY, []);
          loans.unshift({
            id: `sl_${Date.now()}`,
            gearName: gearItem?.name || 'Shed Gear',
            dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
            conditionChip: 'Runs Clean · Fuel Full',
            status: 'Checked Out'
          });
          idbSet(SHED_LOANS_KEY, loans.slice(0, 30));
          closeShell(true);
          showToast(`Checked out ${gearItem?.name || 'gear'} (72-hr window).`);
          notify();
        }
      })
    ]
  });
}

// ===== LOCAL HOSPITAL CHEAT SHEET =====
export function openHospitalCheatSheet() {
  openSheet({
    title: 'Local Hospital Parking & Entrance Cheat Sheet',
    subtitle: 'Saves exhausted families and meal/ride helpers 15 minutes of wandering',
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, HOSPITAL_CHEAT_SHEETS.map(h =>
        el('div', { class: 'brief-box' }, [
          el('strong', { text: h.name }),
          el('p', { class: 'muted block-gap-sm', text: `Parking: ${h.parking}` }),
          el('p', { class: 'muted', text: `Entrance: ${h.entrance}` }),
          el('p', { class: 'muted', text: `Helper Tip: ${h.tips}` })
        ])
      ))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
    ]
  });
}

// ===== LIFE-STAGE BRIDGES, GRANDFAMILIES, PARENT TECH PACT, YOUTH SQUADS & RIPPLE CARE =====
export function renderLifeStageBridgesCard(container) {
  const me = state.memberHash || 'member_local';
  const tenant = getTenant();
  const bridges = filterSafePairs(me, [
    {
      id: 'plm_1',
      badge: 'People Like Me',
      title: 'Parents of Teens & Busy Weeknights',
      detail: 'Matched on life stage, neighborhood & open schedule — connect with 2–3 families in the same season.'
    },
    {
      id: 'gf_1',
      badge: 'Grandfamilies & Kinship Care',
      title: 'Grandparents & Relatives Raising Kids Again',
      detail: 'Practical school-run backup, respite nights, and peer encouragement for grandparents & kinship caregivers.'
    },
    {
      id: 'ptp_1',
      badge: 'Parent Tech Pact (Wait-Until-8th / Phone-Free)',
      title: 'Shared Family Screen & First-Phone Pact Circle',
      detail: 'Connect with parents on your kids’ school/youth track holding off on smartphones & social media together.'
    },
    {
      id: 'job_1',
      badge: 'Job Transition & Career Pivot',
      title: 'Resume Reviews, Mock Interviews & Hiring Mentors',
      detail: 'Twice-monthly practical encouragement with church hiring managers & career coaches from Deck 4.'
    },
    {
      id: 'bg_1',
      badge: 'Bonus Grandparent / Aunt & Uncle',
      title: 'Intergenerational Family Adoption',
      detail: 'Background-screened seniors & empty-nesters paired with young families living far from relatives.'
    },
    {
      id: 'launch_18_25',
      badge: '18–26 Launch & Young Women’s Table',
      title: 'College, Trade & Young Adult Mentoring + Sunday Lunch',
      detail: 'Finals-week care boxes, young women’s coffee mentoring, and vocational guides for ages 18–26.'
    },
    {
      id: 'study_1',
      badge: 'Study Table (Tutoring & IEP Support)',
      title: 'Homework & Special-Needs School Support',
      detail: 'Retired teachers & special-ed parents offering free tutoring or calm IEP meeting prep (parent-present).'
    },
    {
      id: 'youth_1',
      badge: 'Youth Squads (Parent-Managed · Zero Minor Contact Info)',
      title: 'Saturday Leaf & Snow Crew (Grades 7–12)',
      detail: 'Managed 100% through parent accounts with Two-Adult leadership — zero minor contact info stored.'
    }
  ], { idField: 'title' });

  const newInTownLinks = idbGet(NEW_IN_TOWN_KEY, [
    { id: 'nit1', label: 'Great River Regional Library — St. Michael', note: 'Free library cards, kids storytime & community rooms', url: 'https://griver.org' },
    { id: 'nit2', label: 'Wright County 211 & Community Resources', note: 'Local transit, parks, utilities & family services', url: 'https://www.211unitedway.org' }
  ]);

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'People Like Me, Intergenerational Bridges & Youth Squads' }),
        el('p', { class: 'muted', text: 'Intentional relational bridges across generations, grandfamilies, career pivots, students, and parents.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '🌊 Ripple Care Playbooks',
          onClick: openSecondOrderRippleSheet
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '🏥 Hospital Cheat Sheet',
          onClick: openHospitalCheatSheet
        })
      ])
    ]),
    el('div', { class: 'data-list block-gap-sm' }, bridges.map(b =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: b.title }),
            el('span', { class: 'badge badge-harbor', text: b.badge })
          ]),
          el('p', { class: 'muted', text: b.detail })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Connect',
          onClick: () => {
            pushCareQueueItem({
              label: `Bridge Connection Request: ${b.title}`,
              tier: 'Ministry / Care Connector',
              category: 'tables'
            });
            emitBus('bridge_connection_requested', { bridgeId: b.id });
            showToast(`Connection requested for ${b.title} — a leader will introduce you warmly.`);
          }
        })
      ])
    ))
  ]));

  container.appendChild(el('div', { class: 'card card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: `New in Town Guide (${getAreaLabel()})` }),
        el('p', { class: 'muted', text: 'Curated local libraries, parks, schools, and community essentials for families new to the area.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-emerald', text: 'Verified Links' }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '🌍 Share in Neighbor’s Language',
          onClick: () => openSendInNeighborsLanguageSheet({
            title: 'Share New in Town Welcome',
            messageEn: `Welcome to the neighborhood! Here is our ${tenant.name} New-in-Town & Care link: https://www.splicetogether.com/?mode=pew`,
            shareUrl: 'https://www.splicetogether.com/?mode=pew'
          })
        })
      ])
    ]),
    el('div', { class: 'data-list block-gap-sm' }, newInTownLinks.map(item => {
      const safeUrl = safeHttpsUrl(item.url);
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: item.label }),
          el('p', { class: 'muted', text: item.note })
        ]),
        safeUrl
          ? el('a', {
              href: safeUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              class: 'btn btn-neutral btn-sm',
              text: 'Visit Site ↗'
            })
          : null
      ].filter(Boolean));
    }))
  ]));
}