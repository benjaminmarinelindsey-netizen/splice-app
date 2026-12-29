import { getBespokeDemoSeeds } from '../core/church-dna.js';
/**
 * Splice™ v20.2 — Care Tide Family Updates, Everyday Neighbor Sharing (Small Wishes, Bulk Co-Op &
 * 90-Min Food Rescue), Second-Order Ripple Care, "While You're Nearby" Add-Ons & Shed Guidelines
 * Tier 3 Layer Module (zero innerHTML, zero inline styles, 3-tier acyclic).
 */

import { el, clear, showToast, safeHttpsUrl, nativeShareOrCopy } from '../core/dom.js';
import { state, getTenant, getConfig, getTerm, getAreaLabel, pushCareQueueItem, notify, getChurchDNA } from '../core/state.js';
import { emitBus } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import {
  openSheet, closeShell, createDignityPledgeBanner, createPredictabilityReceipt
} from '../core/shells.js';
import { openSendInNeighborsLanguageSheet } from '../core/i18n.js';
import { filterSafePairs, detectPeerOvershare } from '../services/safety.js';
import { ensureVolunteerDriverAttested } from './l1-porch-plus.js';

const OPEN_SEATS_KEY = 'splice_v196_open_seats';
const CARPOOLS_KEY = 'splice_v196_carpools';
const TABLE_SIX_KEY = 'splice_v196_table_for_six';
const ERRANDS_KEY = 'splice_v196_errand_radar';
const FREE_GEAR_KEY = 'splice_v196_free_gear';
const SHED_LOANS_KEY = 'splice_v196_shed_loans';
const NEW_IN_TOWN_KEY = 'splice_v196_new_in_town';

const CARE_PAGES_SHARED_KEY = 'splice_v184_care_pages';
const CARE_PAGE_META_KEY = 'splice_v202_care_page_meta';
const SMALL_WISHES_KEY = 'splice_v202_small_wishes';
const BULK_COOP_KEY = 'splice_v202_bulk_coop';
const FOOD_RESCUE_KEY = 'splice_v202_food_rescue_90m';

const REGULATED_GEAR_BLOCKLIST = [
  'car seat', 'carseat', 'booster seat', 'crib', 'drop-side', 'bassinet',
  'medication', 'prescription', 'inhaler', 'cpap', 'formula', 'breastmilk',
  'firearm', 'gun', 'ammo', 'ammunition', 'weapon', 'helmet', 'recall',
  'raw milk', 'unpasteurized', 'alcohol', 'wine', 'beer'
];

const CHARLESTON_DONATION_BLOCK_RE =
  /\b(gofundme|venmo|cashapp|cash\s*app|zelle|paypal|donate\s+cash|wire\s+money|crowdfund\w*)\b/i;

const HOSPITAL_CHEAT_SHEETS = [
  {
    id: 'hosp_maple_grove',
    name: 'Northside Regional Hospital',
    parking: 'Free surface lot & Main Ramp P1–P2 (closest to Surgery & Birth Center).',
    entrance: 'Main Lobby Entrance (6 AM–8 PM); Emergency Entrance after 8 PM with visitor badge.',
    tips: 'Coffee & quiet family lounge on Level 2 near Surgical Waiting; ask charge nurse for pastoral care badge.'
  },
  {
    id: 'hosp_buffalo',
    name: 'Westview Community Hospital',
    parking: 'Free East Main Entrance lot right outside patient registration.',
    entrance: 'East Main Doors; Birth Center & Inpatient check-in straight ahead.',
    tips: 'Cafeteria open until 6:30 PM; bring a light sweater for waiting rooms.'
  },
  {
    id: 'hosp_pinecrest',
    name: 'Riverview Hospital & Birth Center',
    parking: 'Free main surface lot off East Broadway & 11th Street.',
    entrance: 'Main East Entrance for inpatient & surgical family waiting; West ER entrance overnight.',
    tips: 'Quiet chapel & coffee nook just past main registration desk.'
  },
  {
    id: 'hosp_st_cloud',
    name: 'Central Regional Hospital',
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
    summary: 'While parents are at the hospital, a screened family buddy covers kids’ practice rides, pet feeding, and mail/trash bins so home life stays steady.',
    actionLabel: 'Activate Sibling & Home-Front Ripple'
  },
  {
    id: 'rip_grief_week3',
    trigger: 'Bereavement / Loss (Weeks 3–12)',
    title: 'Ripple 2 · The Quiet "Week 3 Drop-Off" & Paperwork Buddy',
    summary: 'After out-of-town family heads home, pairs a steady Care Helper for Week 3–12 porch soup drops plus a 20-min Ask-a-Pro helper to sort estate or insurance mail.',
    actionLabel: 'Activate Week 3–12 Grief Ripple'
  },
  {
    id: 'rip_job_loss',
    trigger: 'Layoff / Sudden Income Drop',
    title: 'Ripple 3 · Kids’ Activities Continuity & Career Bridge',
    summary: 'Covers youth camp or sports fees directly to the league (zero donor earmarking) and connects a Career & Trade Mentor for resume and interview prep.',
    actionLabel: 'Activate Job-Shift Family Ripple'
  },
  {
    id: 'rip_caregiver_spouse',
    trigger: 'Chronic Illness / Dementia Caregiving',
    title: 'Ripple 4 · Primary Caregiver Sleep & Errand Relief',
    summary: 'Protects the caregiving spouse or adult child with a predictable twice-monthly 3-hour breather window and single-serve freezer portions.',
    actionLabel: 'Activate Caregiver Relief Ripple'
  }
];

const FALLBACK_SHARED_CARE_PAGES = [
  {
    id: 'cp1',
    shareToken: 'peterson-recovery',
    title: 'Post-Surgery Recovery — Peterson Family',
    seasonType: 'Medical Recovery',
    neighborhoodLabel: 'Northside Area',
    allergies: 'Nut-free · Mild spice',
    porchNotes: 'Leave in blue cooler by side garage door. Resting 2–4 PM.',
    freezerFull: false,
    lowEnergyDay: false,
    slots: [
      { id: 's1', category: 'Meal', title: 'Week 1 · Dinner for 4 (Warm or Freezer)', windowLabel: 'Thu 5:00–6:00 PM', status: 'claimed', claimedBy: 'You' },
      { id: 's2', category: 'Meal', title: 'Week 2 · Soup & Bread Drop', windowLabel: 'Next Sat 4:30–5:30 PM', status: 'open', claimedBy: null },
      { id: 's3', category: 'Errand', title: 'Week 3 · Grocery Pickup (Prepaid Curbside)', windowLabel: 'In 2 Weeks · Mon 10:00 AM', status: 'open', claimedBy: null }
    ]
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

function readSharedCarePages() {
  try {
    const raw = localStorage.getItem(CARE_PAGES_SHARED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch { /* fallback */ }
  return FALLBACK_SHARED_CARE_PAGES.map(p => ({ ...p, slots: p.slots.map(s => ({ ...s })) }));
}

function writeSharedCarePages(pages) {
  try {
    localStorage.setItem(CARE_PAGES_SHARED_KEY, JSON.stringify(pages));
  } catch { /* ignore quota */ }
}

function getCarePageMetaMap() {
  return idbGet(CARE_PAGE_META_KEY, {
    cp1: {
      vigilMode: false,
      hospitalId: 'hosp_maple_grove',
      pinboardTips: 'Blue cooler by side garage door · Disposable foil pans appreciated · Short handwritten sticky note welcome.',
      updates: [
        {
          id: 'upd_seed_1',
          author: 'Care Captain (Sarah M.)',
          when: 'Yesterday · 4:15 PM',
          text: 'Home safely and resting well! Thank you for keeping meals mild and nut-free this week.'
        }
      ],
      shadowHolds: []
    }
  });
}

function saveCarePageMetaMap(map) {
  idbSet(CARE_PAGE_META_KEY, map);
}

// ===== 1. "WHILE YOU'RE NEARBY" PRIVACY-SHIELDED ADD-ON MATCHER =====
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
    subtitle: `Along your "${sourceTitle || areaLabel || 'current'}" route · Street address stays hidden until you tap Add`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'No extra trip required: These quick stops sit along the same route. Heavy crisis or grief visits are never suggested as quick add-ons.'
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
              showToast(`Added "${s.title}" to Your Next 7 Days — porch details unlocked.`);
              notify();
            }
          })
        ]))
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Just My Current Stop', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 2. SECOND-ORDER RIPPLE CARE PLAYBOOKS SHEET =====
export function openSecondOrderRippleSheet() {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  openSheet({
    title: 'Extended Family & Second-Order Ripple Guides',
    subtitle: 'Supporting the quiet secondary needs around a hospital stay, loss, or sudden layoff',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: `Every major hardship creates secondary strain—kids’ rides, pet care, Week 3 grief quietness, or caregiver sleep. Tap any guide below to coordinate discreet ${careTeamTerm} support.`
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
                  tier: `${careTeamTerm} Ripple Coordinator`,
                  category: 'care'
                });
                closeShell(true);
                showToast(`Queued "${rp.title}" for ${careTeamTerm} follow-up.`);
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

// ===== 3. CARE PAGES 2.0: ZERO-LOGIN NEIGHBOR LINK, UPDATE STRIP, PINBOARD & VIGIL MODE =====
export function openZeroLoginNeighborPreviewSheet(pageId = '') {
  const pages = readSharedCarePages();
  const page = pages.find(p => p.id === pageId || p.shareToken === pageId) || pages[0];
  if (!page) return;

  const metaMap = getCarePageMetaMap();
  const meta = metaMap[page.id] || { updates: [], shadowHolds: [], pinboardTips: page.porchNotes || '' };
  const openSlots = (page.slots || []).filter(s => s.status === 'open');
  const careLeadTerm = getTerm('careLead', 'Care Lead');

  const guestNameIn = el('input', { class: 'input', maxlength: '50', placeholder: 'Your first & last name (e.g., Tom Jenkins — next-door neighbor)' });
  const guestContactIn = el('input', { class: 'input', maxlength: '80', placeholder: 'Mobile number or email so Care Captain can send drop-off address' });
  const slotSel = el('select', { class: 'select', 'aria-label': 'Choose an open spot to cover' },
    openSlots.length
      ? openSlots.map(s => el('option', { value: s.id, text: `${s.category}: ${s.title} (${s.windowLabel})` }))
      : [el('option', { value: '', text: 'All current spots are covered right now!' })]
  );

  openSheet({
    title: `Neighbor Share Link Preview — ${page.title}`,
    subtitle: 'No account needed · Keeps the family’s street address private until confirmed',
    showDignityPledge: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'How Zero-Login Safety Works: Street neighbors, coworkers, or extended relatives can sign up for a meal or errand without creating an account. Their spot reserves immediately ("Reserved Spot") so nobody duplicates the meal, while the street address is shared privately only after the Care Captain confirms.'
        }),
        el('div', {
          class: 'notice-bar',
          text: 'Zero-Fundraising Boundary (Charleston Principles): Care Pages coordinate practical meals, errands, and waiting-room shifts only—never cash donations or crowdfunding links.'
        }),
        meta.updates?.[0]
          ? el('div', { class: 'brief-box' }, [
              el('strong', { text: `Latest Family Update (${meta.updates[0].when})` }),
              el('p', { class: 'muted block-gap-sm', text: meta.updates[0].text })
            ])
          : null,
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `General Area: ${page.neighborhoodLabel}` }),
            el('p', { class: 'muted', text: `Allergies: ${page.allergies || 'None noted'} · Street address withheld until Care Captain confirms.` })
          ])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Choose an Open Spot' }), slotSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Your Name & Relationship (Neighbor, Coworker, Relative)' }), guestNameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Mobile Number or Email for Drop-Off Confirmation' }), guestContactIn]),
        createPredictabilityReceipt({
          seenBy: `Family Care Captain & ${careLeadTerm} only`,
          replyChannel: 'Personal text or email once your Shadow-Hold is confirmed',
          replyWindow: 'Usually within a few hours',
          cancelNote: 'Prevents duplicate meals while keeping the family’s home address off public links.'
        })
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        disabled: !openSlots.length,
        text: 'Sign Up for This Spot ✓',
        onClick: () => {
          const who = guestNameIn.value.trim();
          const contact = guestContactIn.value.trim();
          if (!who || !contact) {
            showToast('Please enter your name and mobile/email so the Care Captain can confirm.');
            return;
          }
          const targetSlot = page.slots.find(s => s.id === slotSel.value);
          if (targetSlot) {
            targetSlot.status = 'claimed';
            targetSlot.claimedBy = `${who} (Pending Captain Confirm)`;
            writeSharedCarePages(pages);
          }
          const curMap = getCarePageMetaMap();
          const curMeta = curMap[page.id] || { updates: [], shadowHolds: [] };
          curMeta.shadowHolds = [
            {
              id: `sh_${Date.now()}`,
              slotId: slotSel.value,
              slotTitle: targetSlot?.title || 'Care Spot',
              guestName: who,
              guestContact: contact,
              createdAt: 'Just now'
            },
            ...(curMeta.shadowHolds || [])
          ];
          curMap[page.id] = curMeta;
          saveCarePageMetaMap(curMap);
          pushCareQueueItem({
            label: `Neighbor Signup Pending Confirmation: ${who} offered "${targetSlot?.title || 'Meal Spot'}" on ${page.title}`,
            tier: `${careLeadTerm} / Care Captain Confirm`,
            category: 'meals'
          });
          closeShell(true);
          showToast('Spot reserved! The page organizer will confirm drop-off details shortly.');
          notify();
        }
      })
    ]
  });
}

export function openCarePage20HubSheet(initialPageId = '') {
  const host = el('div', { class: 'data-list' });
  let selectedId = initialPageId;

  const draw = () => {
    clear(host);
    const pages = readSharedCarePages();
    if (!selectedId || !pages.some(p => p.id === selectedId)) {
      selectedId = pages[0]?.id || '';
    }
    const page = pages.find(p => p.id === selectedId);
    if (!page) {
      host.appendChild(el('p', { class: 'muted', text: 'No active Family Care Pages yet — start one in Family Care Pages.' }));
      return;
    }

    const metaMap = getCarePageMetaMap();
    const meta = metaMap[page.id] || {
      vigilMode: false,
      hospitalId: 'hosp_maple_grove',
      pinboardTips: page.porchNotes || 'Cooler on porch · No need to knock.',
      updates: [],
      shadowHolds: []
    };

    const pagePicker = pages.length > 1
      ? el('div', { class: 'chip-row' }, pages.map(p =>
          el('button', {
            type: 'button',
            class: 'chip-btn',
            'aria-pressed': String(p.id === page.id),
            text: p.title,
            onClick: () => { selectedId = p.id; draw(); }
          })
        ))
      : null;

    const shareUrl = `${window.location?.origin || 'https://www.splicetogether.com'}/?carepage=${encodeURIComponent(page.shareToken)}`;

    // 1. Family Update Strip (1-Line Broadcast — Saves Answering 30 Texts)
    const updateIn = el('input', {
      class: 'input',
      maxlength: '180',
      placeholder: 'Post a 1-line family update (e.g., "Surgery went smoothly — resting quietly tonight")…'
    });

    const updateSection = el('div', { class: 'brief-box' }, [
      el('div', { class: 'stack-row' }, [
        el('strong', { text: 'Family Update Strip (One Note Updates Everyone)' }),
        el('span', { class: 'badge badge-emerald', text: 'Zero Group-Text Flood' })
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        updateIn,
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Post Update',
          onClick: () => {
            const raw = updateIn.value.trim();
            if (!raw) { showToast('Write a short 1-line update first.'); return; }
            if (CHARLESTON_DONATION_BLOCK_RE.test(raw)) {
              showToast('Care Pages cannot include cash or crowdfunding links (Charleston Principles zero-solicitation rule).');
              return;
            }
            const check = detectPeerOvershare(raw, { maxChars: 180 });
            if (check.reasons.includes('street_address')) {
              showToast('Keep street addresses out of the update strip—confirmed helpers receive drop-off directions privately.');
              return;
            }
            meta.updates = [
              {
                id: `upd_${Date.now()}`,
                author: 'Family / Care Captain',
                when: 'Just now',
                text: raw.slice(0, 180)
              },
              ...(meta.updates || [])
            ].slice(0, 8);
            metaMap[page.id] = meta;
            saveCarePageMetaMap(metaMap);
            draw();
            showToast('Family update posted to Care Page.');
          }
        })
      ]),
      (meta.updates || []).length
        ? el('div', { class: 'data-list block-gap-sm' }, meta.updates.slice(0, 3).map(u =>
            el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: `${u.author} · ${u.when}` }),
                el('p', { class: 'muted', text: u.text })
              ])
            ])
          ))
        : el('p', { class: 'muted block-gap-sm', text: 'No updates posted yet — add a quick line anytime so helpers know how the week is going.' })
    ]);

    // 2. Helper Pinboard & Hospital Waiting-Room Vigil Mode
    const pinboardIn = el('input', {
      class: 'input',
      maxlength: '160',
      value: meta.pinboardTips || page.porchNotes || '',
      placeholder: 'Cooler location, gate code for confirmed helpers, favorite soup, or quiet rest hours…'
    });

    const pinboardSection = el('div', { class: 'brief-box' }, [
      el('div', { class: 'stack-row' }, [
        el('strong', { text: 'Helper Pinboard & Hospital Vigil Mode' }),
        meta.vigilMode
          ? el('span', { class: 'badge badge-rose', text: 'Hospital Vigil Active' })
          : el('span', { class: 'badge badge-harbor', text: 'Porch Recovery Mode' })
      ]),
      el('p', {
        class: 'muted block-gap-sm',
        text: `Allergies: ${page.allergies || 'None noted'} · Area: ${page.neighborhoodLabel}`
      }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        pinboardIn,
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Save Pinboard',
          onClick: () => {
            const val = pinboardIn.value.trim();
            if (CHARLESTON_DONATION_BLOCK_RE.test(val)) {
              showToast('Fundraising or payment apps cannot be posted on the Helper Pinboard.');
              return;
            }
            meta.pinboardTips = val;
            metaMap[page.id] = meta;
            saveCarePageMetaMap(metaMap);
            page.porchNotes = val || page.porchNotes;
            writeSharedCarePages(pages);
            showToast('Helper Pinboard updated.');
          }
        })
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: meta.vigilMode ? 'btn btn-rose-outline btn-sm' : 'btn btn-neutral btn-sm',
          text: meta.vigilMode ? 'Hospital Vigil Mode: ON ✓' : 'Turn On Hospital Vigil Mode',
          onClick: () => {
            meta.vigilMode = !meta.vigilMode;
            if (meta.vigilMode && !page.slots.some(s => s.category === 'Vigil')) {
              page.slots.unshift({
                id: `vig_${Date.now()}`,
                category: 'Vigil',
                title: '2-Hr Quiet Waiting-Room Presence & Coffee Run',
                windowLabel: 'Today / Tomorrow',
                status: 'open',
                claimedBy: null
              });
              writeSharedCarePages(pages);
            }
            metaMap[page.id] = meta;
            saveCarePageMetaMap(metaMap);
            draw();
            showToast(meta.vigilMode
              ? 'Hospital Vigil Mode active — waiting-room shift added & hospital parking guide linked.'
              : 'Returned to Porch recovery mode.');
            notify();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: '🏥 Hospital Parking & Entrance Guide',
          onClick: openHospitalCheatSheet
        })
      ])
    ]);

    // 3. Pending Zero-Login Neighbor Shadow-Holds (1-Tap Captain Approve/Release)
    const holds = Array.isArray(meta.shadowHolds) ? meta.shadowHolds : [];
    const holdsSection = holds.length
      ? el('div', { class: 'brief-box' }, [
          el('strong', { text: `Pending Neighbor Link Confirmations (${holds.length})` }),
          el('div', { class: 'data-list block-gap-sm' }, holds.map(h =>
            el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: `${h.guestName} — ${h.slotTitle}` }),
                el('p', { class: 'muted', text: `Contact: ${h.guestContact} · Address still shielded` })
              ]),
              el('div', { class: 'stack-row' }, [
                el('button', {
                  type: 'button',
                  class: 'btn btn-emerald btn-sm',
                  text: 'Confirm & Share Drop-Off ✓',
                  onClick: () => {
                    const sl = page.slots.find(s => s.id === h.slotId);
                    if (sl) sl.claimedBy = `${h.guestName} (Confirmed Neighbor)`;
                    writeSharedCarePages(pages);
                    meta.shadowHolds = meta.shadowHolds.filter(x => x.id !== h.id);
                    metaMap[page.id] = meta;
                    saveCarePageMetaMap(metaMap);
                    draw();
                    showToast(`Confirmed ${h.guestName} — drop-off instructions ready to text/email.`);
                    notify();
                  }
                }),
                el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: 'Reopen Spot',
                  onClick: () => {
                    const sl = page.slots.find(s => s.id === h.slotId);
                    if (sl) {
                      sl.status = 'open';
                      sl.claimedBy = null;
                    }
                    writeSharedCarePages(pages);
                    meta.shadowHolds = meta.shadowHolds.filter(x => x.id !== h.id);
                    metaMap[page.id] = meta;
                    saveCarePageMetaMap(metaMap);
                    draw();
                    showToast('Reservation cleared and spot reopened.');
                    notify();
                  }
                })
              ])
            ])
          ))
        ])
      : null;

    // 4. Share Zero-Login Neighbor Link Row
    const shareBar = el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: 'Zero-Login Neighbor & Relative Link' }),
        el('p', { class: 'muted', text: 'Neighbors or extended family can reserve a meal spot with zero app login and zero street-address exposure.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Preview Guest View',
          onClick: () => openZeroLoginNeighborPreviewSheet(page.id)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Share Neighbor Link',
          onClick: () => nativeShareOrCopy({
            title: `${page.title} — Care Calendar`,
            text: `Help support ${page.title} (${page.neighborhoodLabel}) with a porch meal or errand — no account needed:`,
            url: shareUrl
          })
        })
      ])
    ]);

    host.append(...[pagePicker, shareBar, updateSection, pinboardSection, holdsSection].filter(Boolean));
  };

  draw();

  openSheet({
    title: 'Care Tide Family Updates, Vigil Shifts & Neighbor Link',
    subtitle: 'Protects resting families from text overload while letting next-door neighbors pitch in safely',
    bodyNodes: [host],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 4. SUNDAY PREVIEW, AFTER-CHURCH HANG, CARE PAGES 2.0 BAR, OPEN SEAT & CARPOOL =====
export function renderWeekendConnectionCard(container) {
  const tenant = getTenant();
  const cfg = getConfig();
  const me = state.memberHash || 'member_local';
  const twoHoursFromNow = Date.now() + 2 * 60 * 60 * 1000;

  const previewText = cfg.sundayPreview || 'This Sunday: Worship & Scripture teaching (~65 min) · Unhurried welcome · Quiet sensory room open if needed.';
  const hangSpot = cfg.afterChurchHangSpot || 'Corner Table Coffee / Main Street Diner · Sundays 12:15 PM · Pay your own way · No RSVP needed.';

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'What to Expect This Sunday & After-Church Hang' }),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-harbor', text: 'Come As You Are' }),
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
    cfg.serviceTimesNote
      ? el('div', { class: 'stack-row block-gap-sm' }, [
          el('span', { class: 'badge badge-emerald', text: `🕒 Service Times: ${cfg.serviceTimesNote}` }),
          /^https:\/\//i.test(String(cfg.livestreamUrl || ''))
            ? el('a', { class: 'btn btn-neutral btn-sm', href: cfg.livestreamUrl, target: '_blank', rel: 'noopener noreferrer', text: '▶ Watch Live / Sermons' })
            : null
        ])
      : null,
    el('p', { class: 'muted', text: previewText }),
    el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: '☕ Weekly After-Church Hang (Same Spot Every Sunday)' }),
        el('p', { class: 'muted', text: `${hangSpot} (No attendee list published — pull up a chair anytime.)` })
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Drop-In Friendly' })
    ])
  ]));

  // Care Tide Family Updates Quick-Launch Strip (Update Strip + Neighbor Link + Hospital Vigil Mode)
  const sharedPages = readSharedCarePages();
  container.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Family Care Pages — Meal Signups, Updates & Quiet Prayer' }),
        el('p', {
          class: 'muted',
          text: `Post one update for everyone, turn on Hospital Waiting-Room Vigil shifts, or share a zero-login link with next-door neighbors (${sharedPages.length} active).`
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Preview Neighbor Link',
          onClick: () => openZeroLoginNeighborPreviewSheet(sharedPages[0]?.id || '')
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Open Care Tide Family Updates →',
          onClick: () => openCarePage20HubSheet(sharedPages[0]?.id || '')
        })
      ])
    ])
  ]));

  const seats = filterSafePairs(me, getActiveItems(OPEN_SEATS_KEY, [
    { id: 'os1', hostName: 'Marcus & Hannah T.', service: 'Sunday 9:30 AM', section: 'Main Lobby Welcome Doors · Center-Left', note: 'Kids in elementary class — glad to meet you at the lobby coffee table 10 min before!', taken: false, expiresAt: twoHoursFromNow },
    { id: 'os2', hostName: 'David & Sarah K.', service: 'Thursday 6:30 PM', section: 'Main Entrance Sightline · Right Side', note: 'Coming solo or visiting for the first time? Meet us inside the main doors.', taken: false, expiresAt: twoHoursFromNow }
  ]), { idField: 'hostName' });

  const carpools = filterSafePairs(me, getActiveItems(CARPOOLS_KEY, [
    { id: 'cp_r1', driverName: 'Thomas W.', corridor: 'Northwest Area', service: 'Sunday 9:30 AM', seatsOpen: 2, claimed: false, expiresAt: twoHoursFromNow }
  ]), { idField: 'driverName' });

  const postSeatSheet = () => {
    const svcSel = el('select', { class: 'select', 'aria-label': 'Service time' }, [
      el('option', { value: 'Thursday 6:30 PM', text: 'Thursday 6:30 PM' }),
      el('option', { value: 'Sunday 8:00 AM', text: 'Sunday 8:00 AM' }),
      el('option', { value: 'Sunday 9:30 AM', text: 'Sunday 9:30 AM' }),
      el('option', { value: 'Sunday 11:00 AM', text: 'Sunday 11:00 AM' })
    ]);
    const secIn = el('input', { class: 'input', placeholder: 'Lobby meetup spot & general section (e.g., Main Doors -> Center-Left)' });
    const noteIn = el('input', { class: 'input', placeholder: 'e.g., Saving 2 chairs — glad to grab coffee together before service!' });

    openSheet({
      title: 'Offer an Open Seat Next to Us',
      subtitle: 'Meet in the main lobby sightline · Auto-expires 2 hours after service ends.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Which Service?' }), svcSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Lobby Meetup Spot & General Section' }), secIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Welcome Note' }), noteIn])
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
              section: secIn.value.trim() || 'Main Lobby Welcome Area',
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

  const offerCarpoolSheet = () => {
    ensureVolunteerDriverAttested(() => {
      const svcSel = el('select', { class: 'select', 'aria-label': 'Service time' }, [
        el('option', { value: 'Sunday 8:00 AM', text: 'Sunday 8:00 AM' }),
        el('option', { value: 'Sunday 9:30 AM', text: 'Sunday 9:30 AM' }),
        el('option', { value: 'Sunday 11:00 AM', text: 'Sunday 11:00 AM' })
      ]);
      const routeIn = el('input', {
        class: 'input',
        value: state.profile?.workCorridor ? state.profile.workCorridor.split(' (')[0] : '',
        placeholder: 'General pickup area (e.g., Northside / West Area — no street address)'
      });
      const seatsSel = el('select', { class: 'select', 'aria-label': 'Seats available' }, [
        el('option', { value: '1', text: '1 passenger seat' }),
        el('option', { value: '2', text: '2 passenger seats' }),
        el('option', { value: '3', text: '3 passenger seats' })
      ]);

      openSheet({
        title: 'Offer a Sunday Carpool Ride',
        subtitle: 'Adults 18+ (or parent-accompanied households) · Personal auto insurance primary',
        bodyNodes: [
          el('div', { class: 'data-list' }, [
            el('div', { class: 'field' }, [el('label', { text: 'Service Time' }), svcSel]),
            el('div', { class: 'field' }, [el('label', { text: 'General Area / Route' }), routeIn]),
            el('div', { class: 'field' }, [el('label', { text: 'Open Passenger Seats' }), seatsSel])
          ])
        ],
        footerNodes: [
          el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber',
            text: 'Post Carpool ✓',
            onClick: () => {
              const cur = getActiveItems(CARPOOLS_KEY, carpools);
              cur.unshift({
                id: `cp_r_${Date.now()}`,
                driverName: 'You (Driver Checked ✓)',
                corridor: routeIn.value.trim() || getAreaLabel(),
                service: svcSel.value,
                seatsOpen: Number(seatsSel.value) || 2,
                claimed: false,
                expiresAt: Date.now() + 6 * 3600000
              });
              idbSet(CARPOOLS_KEY, cur.slice(0, 15));
              closeShell(true);
              showToast('Sunday carpool posted.');
              notify();
            }
          })
        ]
      });
    });
  };

  container.appendChild(el('div', { class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Open Seat Next to Me & Carpool to Service' }),
        el('p', { class: 'muted', text: `Meet a welcoming household in the lobby at ${tenant.name} or share a ride along your route.` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+ Offer Carpool', onClick: offerCarpoolSheet }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Offer Open Seat', onClick: postSeatSheet })
      ])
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
          el('p', { class: 'muted', text: `${c.seatsOpen} seat${c.seatsOpen === 1 ? '' : 's'} available · Adult / parent-accompanied neighbor ride` })
        ]),
        el('button', {
          type: 'button',
          class: c.claimed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: c.claimed ? 'Ride Saved ✓' : 'Request Ride',
          onClick: () => {
            c.claimed = !c.claimed;
            idbSet(CARPOOLS_KEY, carpools);
            showToast(c.claimed ? `Carpool seat requested with ${c.driverName}.` : 'Carpool seat released.');
            notify();
          }
        })
      ]))
    ])
  ]));
}

// ===== 5. TABLE FOR 6 & QUIET TABLES (4-ITEM FIRST-TIMER PREVIEW) =====
export function renderTableForSixCard(container) {
  const me = state.memberHash || 'member_local';
  const cohorts = filterSafePairs(me, idbGet(TABLE_SIX_KEY, [
    {
      id: 't6_1',
      title: 'Northside Supper Club (6 Households)',
      rhythm: '1st Saturday Evening · Rotating Homes · Phone-Free Optional',
      spotsLeft: 2,
      joined: false,
      preview: [
        'Who is coming: 4 families & couples across generations',
        'What to bring: Just a simple side or bread — zero fuss',
        'Kids & Pets: Kids welcome; friendly golden retriever on site',
        'Schedule: 5:30 PM arrival · Dinner at 6:00 PM · Wraps by 8:00 PM'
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
        'What to bring: Nothing needed — warm soup & bread provided',
        'Atmosphere: Calm acoustics, zero forced icebreakers, easy 75-min wrap',
        'Step-Free: Main-level accessible entrance & seating'
      ]
    }
  ]), { idField: 'title' });

  container.appendChild(el('div', { class: 'card card-harbor block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Table for 6 & Quiet Tables (First-Timer Preview)' }),
        el('p', { class: 'muted', text: 'Rotating 3-month meal circles with clear upfront details so nobody walks into a room wondering what to expect.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-emerald', text: 'Easy First Step' }),
        el('span', { class: 'badge badge-harbor', text: 'Cross-Generation Welcome' })
      ])
    ]),
    el('div', { class: 'data-list block-gap-sm' }, cohorts.map(c =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: c.title }),
            el('span', { class: 'badge badge-emerald', text: `${c.spotsLeft} chair${c.spotsLeft === 1 ? '' : 's'} open` })
          ]),
          el('p', { class: 'muted', text: c.rhythm }),
          el('p', { class: 'muted', text: c.preview.join(' · ') })
        ]),
        el('button', {
          type: 'button',
          class: c.joined ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: c.joined ? 'Chair Saved ✓' : 'Join Table',
          onClick: () => {
            c.joined = !c.joined;
            c.spotsLeft = Math.max(0, c.spotsLeft + (c.joined ? -1 : 1));
            idbSet(TABLE_SIX_KEY, cohorts);
            showToast(c.joined ? `Joined ${c.title}!` : 'Chair released.');
            notify();
          }
        })
      ])
    ))
  ]));
}
// ===== 6. HEADING INTO TOWN, FREE GEAR, SMALL WISHES, CO-OP BULK BUY & 90-MIN FOOD RESCUE =====
export function renderErrandRadarAndFreeGear(container) {
  const me = state.memberHash || 'member_local';
  const areaLbl = getAreaLabel();

  const errands = filterSafePairs(me, getActiveItems(ERRANDS_KEY, [
    { id: 'er1', runner: 'Rachel M.', store: `${areaLbl} Local Grocery`, window: 'Next 2 Hours', note: 'Glad to pick up 1–2 porch-drop items for a recovering or homebound neighbor.', claimed: false, expiresAt: Date.now() + 3 * 3600000 }
  ]), { idField: 'runner' });

  const _dnaSeeds = getBespokeDemoSeeds(getChurchDNA());
  const rawFreeGear = idbGet(FREE_GEAR_KEY, [
    { id: 'fg1', seedOrigin: 'demo', item: 'Solid Oak Dining Table + 4 Chairs', area: areaLbl, note: 'Clean condition — happy to help load into a pickup.', claimed: false },
    { id: 'fg2', seedOrigin: 'demo', item: _dnaSeeds.freeGearItem, area: 'Central Area', note: 'Clean, smoke-free home.', claimed: false }
  ]).map(x => (x && x.id === 'fg2' && !x.claimed) ? { ...x, seedOrigin: 'demo', item: _dnaSeeds.freeGearItem } : x);
  const freeGear = filterSafePairs(me, rawFreeGear, { idField: 'item' });

  const smallWishes = filterSafePairs(me, idbGet(SMALL_WISHES_KEY, [
    { id: 'sw1', seedOrigin: 'demo', kind: 'Quick Borrow (48h)', item: '2 Folding Banquet Tables for Saturday Graduation Open House', postedBy: 'Hannah T.', area: 'Northside', fulfilled: false },
    { id: 'sw2', seedOrigin: 'demo', kind: 'Small Wish', item: 'Sturdy Cardboard Moving Boxes (10–15 Medium)', postedBy: 'Marcus D.', area: 'West Corridor', fulfilled: false }
  ]), { idField: 'postedBy' });

  const rawBulkSplits = idbGet(BULK_COOP_KEY, [
    { id: 'bc1', seedOrigin: 'demo', item: _dnaSeeds.bulkCoopItem, host: 'Thomas W.', shareNote: _dnaSeeds.bulkCoopNote, spotsLeft: 2, joined: false },
    { id: 'bc2', seedOrigin: 'demo', item: 'Local Orchard Honeycrisp Apples — Full Bushel Crate (3 Families)', host: 'Claire P.', shareNote: 'Exact farm-stand receipt split', spotsLeft: 1, joined: false }
  ]).map(x => (x && x.id === 'bc1' && !x.joined) ? { ...x, seedOrigin: 'demo', item: _dnaSeeds.bulkCoopItem, shareNote: _dnaSeeds.bulkCoopNote } : x);
  const bulkSplits = filterSafePairs(me, rawBulkSplits, { idField: 'host' });

  const rawFoodRescues = getActiveItems(FOOD_RESCUE_KEY, [
    {
      id: 'fr1',
      seedOrigin: 'demo',
      title: '6 Unopened Foil Pans of Baked Lasagna & Salad Kits (Fellowship Luncheon Surplus)',
      pickupSpot: _dnaSeeds.foodRescuePickupSpot,
      allergenNote: _dnaSeeds.foodRescueAllergenNote,
      portionsLeft: 4,
      claimedByMe: false,
      expiresAt: Date.now() + 75 * 60000
    }
  ]).map(x => (x && x.id === 'fr1' && !x.claimedByMe) ? { ...x, seedOrigin: 'demo', pickupSpot: _dnaSeeds.foodRescuePickupSpot, allergenNote: _dnaSeeds.foodRescueAllergenNote } : x);
  const foodRescues = filterSafePairs(me, rawFoodRescues, { idField: 'title' });

  const postErrandSheet = () => {
    const storeIn = el('input', { class: 'input', placeholder: 'e.g., Grocery, Pharmacy, or Hardware Store' });
    const winSel = el('select', { class: 'select', 'aria-label': 'Errand time window' }, [
      el('option', { value: '2', text: 'Heading out now (Active 2 Hours)' }),
      el('option', { value: '4', text: 'Heading out later today (Active 4 Hours)' })
    ]);
    const noteIn = el('input', { class: 'input', maxlength: '120', placeholder: 'e.g., Happy to pick up prepaid curbside groceries or prescriptions' });

    openSheet({
      title: 'Post a Heading Into Town Run',
      subtitle: 'Auto-expires in 2–4 hours — turns an ordinary store run into practical care.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Store or Neighborhood Route' }), storeIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Active Window' }), winSel]),
          el('div', { class: 'field' }, [el('label', { text: 'What Can You Grab?' }), noteIn])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Start Heading Into Town ✓',
          onClick: () => {
            const hrs = Number(winSel.value) || 2;
            const storeLabel = storeIn.value.trim() || 'Local Store Run';
            const cur = getActiveItems(ERRANDS_KEY, errands);
            cur.unshift({
              id: `er_${Date.now()}`,
              runner: 'You',
              store: storeLabel,
              window: `Next ${hrs} Hours`,
              note: noteIn.value.trim() || 'Glad to pick up 1–2 items on my way home.',
              claimed: false,
              expiresAt: Date.now() + hrs * 3600000
            });
            idbSet(ERRANDS_KEY, cur.slice(0, 15));
            closeShell(true);
            showToast(`Heading Into Town active for ${hrs} hours!`);
            notify();
            openNearbyAddOnSheet({ sourceTitle: storeLabel, areaLabel: state.profile?.workCorridor || storeLabel });
          }
        })
      ]
    });
  };

  const postFreeGearSheet = () => {
    const itemIn = el('input', { class: 'input', maxlength: '90', placeholder: 'e.g., Patio chairs, kids bike, toaster oven' });
    const areaIn = el('input', { class: 'input', maxlength: '60', placeholder: `General ${areaLbl} (never a street address)` });
    const noteIn = el('input', { class: 'input', maxlength: '120', placeholder: 'Condition & porch pickup window' });

    openSheet({
      title: 'Pass Along Free Household Gear',
      subtitle: '100% free neighbor-to-neighbor sharing (recalled & regulated items blocked automatically).',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Safety Blocklist: Used car seats, cribs, recalled baby gear, medications, medical devices, raw dairy, and firearms cannot be listed.' }),
          el('div', { class: 'field' }, [el('label', { text: 'Item Name' }), itemIn]),
          el('div', { class: 'field' }, [el('label', { text: 'General Area' }), areaIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Pickup Notes' }), noteIn])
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
            if (!title) { showToast('Please enter an item name first.'); return; }
            const blockedTerm = containsRegulatedGear(`${title} ${noteIn.value}`);
            if (blockedTerm) {
              showToast(`Safety Block: "${blockedTerm}" cannot be listed due to recall and safety rules.`);
              return;
            }
            const cur = idbGet(FREE_GEAR_KEY, freeGear);
            cur.unshift({
              id: `fg_${Date.now()}`,
              item: title,
              area: areaIn.value.trim() || areaLbl,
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

  const openSmallWishSheet = () => {
    const kindSel = el('select', { class: 'select', 'aria-label': 'Wish or borrow type' }, [
      el('option', { value: 'Quick Borrow (48h)', text: 'Quick 48-Hour Borrow (e.g., Folding tables, carpet fan, punch bowl)' }),
      el('option', { value: 'Small Wish', text: 'Everyday Small Wish (e.g., Moving boxes, kitchen gear, kids school backpack)' })
    ]);
    const itemIn = el('input', { class: 'input', maxlength: '110', placeholder: 'What simple item would save you a store purchase this week?' });
    const whoIn = el('input', { class: 'input', maxlength: '40', placeholder: 'Your first name (or leave blank for Anonymous Until Claimed)' });
    const areaIn = el('input', { class: 'input', maxlength: '50', placeholder: `General ${areaLbl} only` });

    openSheet({
      title: 'Post a Small Wish or Quick Borrow',
      subtitle: 'Practical items already sitting in a neighbor’s closet or garage — zero cash asks.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Borrow or Keep?' }), kindSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Item Needed (110 Chars Max)' }), itemIn]),
          el('div', { class: 'field' }, [el('label', { text: 'First Name (Optional)' }), whoIn]),
          el('div', { class: 'field' }, [el('label', { text: 'General Area' }), areaIn]),
          createDignityPledgeBanner()
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Post Small Wish ✓',
          onClick: () => {
            const rawItem = itemIn.value.trim();
            if (!rawItem) { showToast('Describe the practical item first.'); return; }
            if (CHARLESTON_DONATION_BLOCK_RE.test(rawItem)) {
              showToast('Small Wishes are strictly for tangible household items—route financial needs to Private Care Fund support.');
              return;
            }
            const blockedTerm = containsRegulatedGear(rawItem);
            if (blockedTerm) {
              showToast(`Safety Block: "${blockedTerm}" cannot be requested on the peer board.`);
              return;
            }
            const over = detectPeerOvershare(rawItem, { maxChars: 110 });
            if (over.flagged) {
              showToast(over.nudge);
              return;
            }
            const cur = idbGet(SMALL_WISHES_KEY, smallWishes);
            cur.unshift({
              id: `sw_${Date.now()}`,
              kind: kindSel.value,
              item: over.cleanText,
              postedBy: whoIn.value.trim() || 'Church Neighbor (Anonymous)',
              area: areaIn.value.trim() || areaLbl,
              fulfilled: false
            });
            idbSet(SMALL_WISHES_KEY, cur.slice(0, 25));
            closeShell(true);
            showToast('Small Wish posted!');
            notify();
          }
        })
      ]
    });
  };

  const openBulkCoopSheet = () => {
    const itemIn = el('input', { class: 'input', maxlength: '100', placeholder: _dnaSeeds.bulkCoopPlaceholder });
    const splitIn = el('input', { class: 'input', maxlength: '80', placeholder: 'Exact receipt split note (e.g., ~$9 per 12-lb bag — zero markup)' });
    const spotsSel = el('select', { class: 'select', 'aria-label': 'Households to split with' }, [
      el('option', { value: '2', text: 'Split with 2 other households' }),
      el('option', { value: '3', text: 'Split with 3 other households' }),
      el('option', { value: '4', text: 'Split with 4 other households' })
    ]);
    const atCostCb = el('input', { type: 'checkbox' });

    openSheet({
      title: 'Start a Co-Op Bulk Staple Split',
      subtitle: 'Split warehouse, farm-stand, or seasonal bulk staples strictly at receipt cost.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Non-Commercial Rule: Bulk splits are strictly at-cost receipt sharing among neighbors (zero markup, zero MLM/resale, and zero in-app payment processing).' }),
          el('div', { class: 'field' }, [el('label', { text: 'Bulk Item' }), itemIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Estimated At-Cost Share' }), splitIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Open Shares' }), spotsSel]),
          el('label', { class: 'check-tile' }, [
            atCostCb,
            el('span', { text: 'I confirm this is a non-commercial, exact-cost staple split (no raw milk, alcohol, medications, or regulated items).' })
          ])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald',
          text: 'Post Bulk Split ✓',
          onClick: () => {
            const title = itemIn.value.trim();
            if (!title) { showToast('Enter the bulk staple item first.'); return; }
            if (!atCostCb.checked) { showToast('Please confirm the non-commercial at-cost check first.'); return; }
            const blockedTerm = containsRegulatedGear(`${title} ${splitIn.value}`);
            if (blockedTerm) {
              showToast(`Safety Block: "${blockedTerm}" cannot be listed.`);
              return;
            }
            const cur = idbGet(BULK_COOP_KEY, bulkSplits);
            cur.unshift({
              id: `bc_${Date.now()}`,
              item: title,
              host: 'Your Household',
              shareNote: splitIn.value.trim() || 'Exact receipt split · Zero markup',
              spotsLeft: Number(spotsSel.value) || 2,
              joined: false
            });
            idbSet(BULK_COOP_KEY, cur.slice(0, 20));
            closeShell(true);
            showToast('Bulk staple split posted!');
            notify();
          }
        })
      ]
    });
  };

  const openFoodRescueSheet = () => {
    const titleIn = el('input', { class: 'input', maxlength: '100', placeholder: 'e.g., 5 Unopened Trays of Roasted Chicken & Rolls (Event Surplus)' });
    const spotIn = el('input', { class: 'input', maxlength: '80', placeholder: 'Pickup point (e.g., Church Fellowship Kitchen Door — Next 90 Min)' });
    const allergenIn = el('input', { class: 'input', maxlength: '100', placeholder: 'FDA Top-9 allergens & holding temp (e.g., Contains Wheat, Milk · Refrigerated 38°F)' });
    const portionsSel = el('select', { class: 'select', 'aria-label': 'Family shares available' }, [
      el('option', { value: '2', text: '2 family pickups' }),
      el('option', { value: '4', text: '4 family pickups' }),
      el('option', { value: '6', text: '6 family pickups' }),
      el('option', { value: '8', text: '8 family pickups' })
    ]);
    const tempSafeCb = el('input', { type: 'checkbox' });
    const unservedCb = el('input', { type: 'checkbox' });

    openSheet({
      title: 'Post a 90-Minute Surplus Food Rescue',
      subtitle: 'Auto-expires in 90 minutes · Good Samaritan food-safety guardrails enforced',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', {
            class: 'notice-bar notice-amber',
            text: 'Food-Safety Boundary (Bill Emerson Good Samaritan Food Donation Act): Only wholesome, unopened or kitchen-held surplus kept cold (40°F or below) or hot (140°F or above) may be shared. Never post food left out over 2 hours or previously set on a self-serve public buffet.'
          }),
          el('div', { class: 'field' }, [el('label', { text: 'Surplus Food Description' }), titleIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Pickup Location (Next 90 Minutes)' }), spotIn]),
          el('div', { class: 'field' }, [el('label', { text: 'FDA Top-9 Allergens & Holding Temperature' }), allergenIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Family Shares Available' }), portionsSel]),
          el('label', { class: 'check-tile' }, [
            tempSafeCb,
            el('span', { text: 'Time & Temperature Verified: Kept continuously at 40°F or colder (or 140°F or hotter) and out of temperature control for less than 2 hours.' })
          ]),
          el('label', { class: 'check-tile' }, [
            unservedCb,
            el('span', { text: 'Wholesome & Unserved: Never placed on an open public buffet line, and major allergens are clearly noted above.' })
          ])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Start 90-Min Rescue ✓',
          onClick: () => {
            const title = titleIn.value.trim();
            if (!title || !allergenIn.value.trim()) {
              showToast('Please enter the food description and allergen/temperature note.');
              return;
            }
            if (!tempSafeCb.checked || !unservedCb.checked) {
              showToast('Both food-safety confirmations are required before posting surplus food.');
              return;
            }
            const cur = getActiveItems(FOOD_RESCUE_KEY, foodRescues);
            cur.unshift({
              id: `fr_${Date.now()}`,
              title,
              pickupSpot: spotIn.value.trim() || 'Church Kitchen Pickup',
              allergenNote: allergenIn.value.trim(),
              portionsLeft: Number(portionsSel.value) || 4,
              claimedByMe: false,
              expiresAt: Date.now() + 90 * 60000
            });
            idbSet(FOOD_RESCUE_KEY, cur.slice(0, 12));
            closeShell(true);
            showToast('90-Minute Food Rescue live — auto-clears in 90 minutes.');
            notify();
          }
        })
      ]
    });
  };

  const _gearVault = el("div");
  // Row 1: Heading Into Town + Free Gear
  _gearVault.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-amber' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Heading Into Town (Live 2–4 Hr Runs)' }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ I’m Running Out', onClick: postErrandSheet })
      ]),
      el('p', { class: 'muted', text: 'Already heading to the grocery store or pharmacy? Offer a quick porch pickup along your route.' }),
      el('div', { class: 'data-list block-gap-sm' }, errands.map(er =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${er.store} (${er.runner})` }),
            el('p', { class: 'muted', text: `${er.window} · ${er.note}` })
          ]),
          el('button', {
            type: 'button',
            class: er.claimed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: er.claimed ? 'Requested ✓' : 'Ask for Pickup',
            onClick: () => {
              er.claimed = true;
              idbSet(ERRANDS_KEY, errands);
              showToast(`Pickup request sent to ${er.runner}.`);
              notify();
            }
          })
        ])
      ))
    ]),
    el('div', { class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Free Gear & Hand-Me-Downs' }),
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '+ Offer Free Item', onClick: postFreeGearSheet })
      ]),
      el('p', { class: 'muted', text: 'Pass along clean furniture, kids seasonal gear, and household items freely.' }),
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

  // Row 2: Small Wishes & Quick Borrows + Co-Op Bulk Buy
  _gearVault.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Small Wishes & Quick 48-Hr Borrows' }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Post Small Wish', onClick: openSmallWishSheet })
      ]),
      el('p', { class: 'muted', text: 'Before buying a folding table, moving boxes, or seasonal gear for one weekend, ask if a neighbor has one sitting idle.' }),
      el('div', { class: 'data-list block-gap-sm' }, smallWishes.map(sw =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('div', { class: 'stack-row' }, [
              el('strong', { text: sw.item }),
              el('span', { class: 'badge badge-harbor', text: sw.kind })
            ]),
            el('p', { class: 'muted', text: `${sw.postedBy} · ${sw.area}` })
          ]),
          el('button', {
            type: 'button',
            class: sw.fulfilled ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: sw.fulfilled ? 'Covered ✓' : 'I Have One!',
            onClick: () => {
              sw.fulfilled = !sw.fulfilled;
              idbSet(SMALL_WISHES_KEY, smallWishes);
              showToast(sw.fulfilled ? `Thank you! Connected on "${sw.item}".` : 'Wish reopened.');
              notify();
            }
          })
        ])
      ))
    ]),
    el('div', { class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Group Grocery Bulk Splits (At Cost)' }),
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '+ Start Bulk Split', onClick: openBulkCoopSheet })
      ]),
      el('p', { class: 'muted', text: _dnaSeeds.bulkCoopSubtitle }),
      el('div', { class: 'data-list block-gap-sm' }, bulkSplits.map(bc =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('div', { class: 'stack-row' }, [
              el('strong', { text: bc.item }),
              el('span', { class: 'badge badge-emerald', text: `${bc.spotsLeft} share${bc.spotsLeft === 1 ? '' : 's'} left` })
            ]),
            el('p', { class: 'muted', text: `${bc.host} · ${bc.shareNote}` })
          ]),
          el('button', {
            type: 'button',
            class: bc.joined ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
            disabled: !bc.joined && bc.spotsLeft <= 0,
            text: bc.joined ? 'In Split ✓' : 'Claim Share',
            onClick: () => {
              bc.joined = !bc.joined;
              bc.spotsLeft = Math.max(0, bc.spotsLeft + (bc.joined ? -1 : 1));
              idbSet(BULK_COOP_KEY, bulkSplits);
              showToast(bc.joined ? `Reserved a share of "${bc.item}".` : 'Share released.');
              notify();
            }
          })
        ])
      ))
    ])
  ]));

  // Row 3: 90-Minute Surplus Food Rescue (Time/Temp + Allergen Guarded)
  _gearVault.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '90-Minute Surplus Food Rescue' }),
        el('p', {
          class: 'muted',
          text: 'Share wholesome, temperature-safe surplus pans from church fellowships, funeral luncheons, or local bakeries before they go to waste (auto-clears in 90 min).'
        })
      ]),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Post 90-Min Rescue', onClick: openFoodRescueSheet })
    ]),
    el('div', { class: 'data-list block-gap-sm' },
      foodRescues.length
        ? foodRescues.map(fr => {
            const minsLeft = Math.max(5, Math.round((fr.expiresAt - Date.now()) / 60000));
            return el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('div', { class: 'stack-row' }, [
                  el('strong', { text: fr.title }),
                  el('span', { class: 'badge badge-amber', text: `${minsLeft} min left` }),
                  el('span', { class: 'badge badge-emerald', text: `${fr.portionsLeft} left` })
                ]),
                el('p', { class: 'muted', text: `Pickup: ${fr.pickupSpot} · ${fr.allergenNote}` })
              ]),
              el('button', {
                type: 'button',
                class: fr.claimedByMe ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
                disabled: !fr.claimedByMe && fr.portionsLeft <= 0,
                text: fr.claimedByMe ? 'Reserved ✓' : 'Reserve Pickup',
                onClick: () => {
                  fr.claimedByMe = !fr.claimedByMe;
                  fr.portionsLeft = Math.max(0, fr.portionsLeft + (fr.claimedByMe ? -1 : 1));
                  idbSet(FOOD_RESCUE_KEY, foodRescues);
                  showToast(fr.claimedByMe
                    ? `Reserved pickup at ${fr.pickupSpot} — refrigerate promptly!`
                    : 'Pickup reservation released.');
                  notify();
                }
              })
            ]);
          })
        : [el('p', { class: 'muted', text: 'No active 90-minute food rescues right now.' })]
    )
  ]));

  const _cards = Array.from(_gearVault.querySelectorAll(".card"));
  const _tileSpecs = [
    { ico: "🚗", title: "Heading Into Town", hint: "Live 2–4 hr store & pharmacy runs", badge: errands.length + " Active", card: _cards[0] },
    { ico: "🛋️", title: "Free Gear & Hand-Me-Downs", hint: "Furniture, kids gear & home items", badge: freeGear.length + " Listed", card: _cards[1] },
    { ico: "🧺", title: "Small Wishes & Borrows", hint: "48-hr borrows & weekend items", badge: smallWishes.length + " Open", card: _cards[2] },
    { ico: "🍎", title: "Co-Op Splits & Food Rescue", hint: "At-cost bulk splits & surplus pans", badge: (bulkSplits.length + foodRescues.length) + " Ready", card: _cards[3] || _cards[4] }
  ];
  container.appendChild(el("div", { class: "gui-tile-grid is-2x2-smart block-gap-sm", id: "v307-sharing-tiles" }, _tileSpecs.map(sp => el("div", { class: "gui-tile-cell" }, [
    el("button", {
      type: "button",
      class: "gui-tile-btn",
      onClick: () => openSheet({
        title: sp.ico + " " + sp.title,
        subtitle: sp.hint,
        bodyNodes: sp.card ? [sp.card, ...(_cards.length > 4 && sp.card === _cards[3] ? [_cards[4]] : [])] : []
      })
    }, [
      el("div", { class: "gui-tile-top" }, [
        el("span", { class: "gui-tile-icon", "aria-hidden": "true", text: sp.ico }),
        el("span", { class: "badge badge-emerald", text: sp.badge })
      ]),
      el("strong", { class: "gui-tile-title", text: sp.title }),
      el("span", { class: "gui-tile-hint", text: sp.hint })
    ])
  ]))));
}

// ===== 7. FULL TOOL & GEAR SHED GUIDELINES & BORROWING FLOW =====
export function openShedPoliciesAndBorrowSheet(gearItem) {
  const cfg = getConfig();
  const isMotorized = Boolean(gearItem?.motorized);
  const asIsCb = el('input', { type: 'checkbox' });
  const operatorSel = el('select', { class: 'select', 'aria-label': 'Operator option' }, [
    el('option', { value: 'steward', text: 'Have a Screened Shed Steward operate it for our household (Recommended)' }),
    el('option', { value: 'self', text: 'I am 18+ with verified operator experience on My House' })
  ]);

  openSheet({
    title: `Shed Check-Out & Guidelines — ${gearItem?.name || 'Tool & Gear Shed'}`,
    subtitle: '72-hour default return window · Grace-first wear policy · Zero home address leaks',
    showDignityPledge: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Grace-First Shed Policy: Normal wear and tear is covered by the church. If something breaks, simply let the Shed Steward know so the next neighbor is never left with unready equipment. Refill fuel if you are able.'
        }),
        isMotorized
          ? el('div', {
              class: 'notice-bar notice-amber',
              text: `Motorized Equipment Rule (Adults 18+ Only): ${cfg.motorizedGearAllowed ? 'Choose Shed Steward operation or verified adult operator below.' : 'Church policy currently assigns motorized equipment to a Shed Steward.'}`
            })
          : null,
        isMotorized ? el('div', { class: 'field' }, [el('label', { text: 'Operation Mode' }), operatorSel]) : null,
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Sanitization & Safety Check (Walkers, Ramps & Hosting Kits)' }),
          el('span', { class: 'badge badge-emerald', text: 'Sanitized & Ready ✓' })
        ]),
        el('label', { class: 'check-tile' }, [
          asIsCb,
          el('span', { text: 'AS-IS Neighbor Sharing Acknowledgment: I am 18+, will inspect this equipment before use, and will return it within 72 hours (or extend through the Care Closet).' })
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
            conditionChip: 'Runs Clean · Ready',
            status: 'Checked Out'
          });
          idbSet(SHED_LOANS_KEY, loans.slice(0, 30));
          closeShell(true);
          showToast(`Checked out ${gearItem?.name || 'equipment'} (72-hour window).`);
          notify();
        }
      })
    ]
  });
}

// ===== 8. LOCAL HOSPITAL PARKING & ENTRANCE CHEAT SHEET =====
export function openHospitalCheatSheet() {
  openSheet({
    title: 'Local Hospital Parking & Entrance Guide',
    subtitle: 'Saves tired families, waiting-room vigil helpers, and meal runners 15 minutes at the hospital',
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
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 9. LIFE-STAGE BRIDGES, GRANDFAMILIES, PARENT TECH PACT & NEW IN TOWN =====
export function renderLifeStageBridgesCard(container) {
  const me = state.memberHash || 'member_local';
  const tenant = getTenant();
  const bridges = filterSafePairs(me, [
    {
      id: 'plm_1',
      badge: 'People Like Me',
      title: 'Parents of Teens & Full Weeknights',
      detail: 'Connect with 2–3 nearby families navigating the same school, sports, and evening rhythm.'
    },
    {
      id: 'gf_1',
      badge: 'Grandfamilies & Kinship Care',
      title: 'Grandparents & Relatives Raising Kids Again',
      detail: 'Practical school-run backup, respite evenings, and encouragement for kinship caregivers.'
    },
    {
      id: 'ptp_1',
      badge: 'Parent Tech Pact (Wait-Until-8th / Phone-Free)',
      title: 'Shared Family Screen & First-Phone Pact Circle',
      detail: 'Team up with parents in your kids’ grade holding off on smartphones and social media together.'
    },
    {
      id: 'job_1',
      badge: 'Job Transition & Career Pivot',
      title: 'Resume Reviews, Mock Interviews & Observational Shadowing',
      detail: 'Practical encouragement with church hiring managers and experienced trade/career mentors.'
    },
    {
      id: 'bg_1',
      badge: 'Bonus Grandparent / Aunt & Uncle',
      title: 'Cross-Generational Family Connection',
      detail: 'Screened older adults and empty-nesters paired with young families living far from extended relatives.'
    },
    {
      id: 'launch_18_25',
      badge: '18–26 Launch & Young Adults Table',
      title: 'College, Trade & Young Adult Mentoring + Sunday Lunch',
      detail: 'Exam-week care boxes, coffee mentoring, and vocational encouragement for ages 18–26.'
    },
    {
      id: 'study_1',
      badge: 'Study Table (Tutoring & IEP Support)',
      title: 'Homework & Special-Needs School Support',
      detail: 'Teachers and experienced parents offering free tutoring or calm IEP meeting prep (parent-present).'
    },
    {
      id: 'youth_1',
      badge: 'Youth Crews (Parent-Managed · Zero Minor Contact Info)',
      title: getBespokeDemoSeeds(getChurchDNA()).youthCrewTitle,
      detail: 'Coordinated 100% through parent accounts under Two-Adult supervision — zero minor phone numbers stored.'
    }
  ], { idField: 'title' });

  const newInTownLinks = idbGet(NEW_IN_TOWN_KEY, [
    { id: 'nit1', label: 'Meadowbrook Public Library', note: 'Free library cards, kids storytime & community meeting rooms', url: 'https://griver.org' },
    { id: 'nit2', label: 'Local 211 & County Community Resources', note: 'Local transit, parks, utility bridges & family services', url: 'https://www.211unitedway.org' }
  ]);

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Cross-Generational Bridges, Parent Circles & Youth Crews' }),
        el('p', { class: 'muted', text: 'Practical connections across generations, grandfamilies, career transitions, students, and parents.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '🌊 Extended Family Ripple Guides',
          onClick: openSecondOrderRippleSheet
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '🏥 Hospital Parking Guide',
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
            showToast(`Introduction requested for ${b.title} — a leader will connect you warmly.`);
          }
        })
      ])
    ))
  ]));

  container.appendChild(el('div', { class: 'card card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: `New in Town Guide (${getAreaLabel()})` }),
        el('p', { class: 'muted', text: 'Helpful local libraries, parks, transit, and community essentials for families new to the area.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-emerald', text: 'Verified Local Links' }),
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