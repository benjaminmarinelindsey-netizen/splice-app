import { bindMediaSessionAudioBrief } from '../core/zero-wall-v290.js';
/**
 * Splice™ v28.5.0 — Member Surface Pack
 * Situation-First Playbooks, 4-Stage Care Tracker, Pet Care + HIPAA Beacon,
 * Friend-Shared Soft-Knock (3A), 25s Driveway Audio Brief, Adaptive 3-Card Quick Fit,
 * Private 3-State Energy Toggle, 4-Digit Spouse Pairing (1A), and Pinpoint Search Sync.
 */

import { el, clear, showToast, nativeShareOrCopy } from '../core/dom.js';
import { state, getTenant, getConfig } from '../core/state.js';
import { openSheet, closeShell } from '../core/shells.js';
import { registerSearchEntries } from '../core/palette.js';

const TRACKER_KEY = 'splice_v285_active_tracker';
const QUICK_FIT_KEY = 'splice_v285_quick_fit';
const ENERGY_KEY = 'splice_v285_energy_ledger';
const HOUSEHOLD_PAIR_KEY = 'splice_v285_household_pair';

function readJson(key, fallback) {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

// -------------------------------------------------------------------------
// 1. Situation-First Crisis Playbooks (with Pet Care + HIPAA Room Beacon)
// -------------------------------------------------------------------------
export const SITUATION_PLAYBOOKS = [
  {
    id: 'hospital',
    icon: '🏥',
    title: 'Hospital / Surgery',
    sub: 'Meals, rides, pet care & pastor visit',
    allowPets: true,
    allowHipaa: true,
    steps: [
      { id: 'meals_5d', label: '5 days of porch-drop meals (disposable pan)', supply: '8 helpers ready' },
      { id: 'rides_clinic', label: 'Rides to follow-up appointments', supply: '4 drivers ready' },
      { id: 'rx_grocery', label: 'First pharmacy & grocery pickup', supply: '6 runners ready' },
      { id: 'shed_walker', label: 'Loaner walker or porch ramp check', supply: 'Shed ready' }
    ]
  },
  {
    id: 'new_baby',
    icon: '👶',
    title: 'New Baby Home',
    sub: 'Quiet porch dinners & sibling pickup',
    allowPets: true,
    steps: [
      { id: 'baby_meals', label: '2 weeks of no-knock porch dinners', supply: '10 helpers ready' },
      { id: 'sibling_rides', label: 'School pickup or short sibling playdate', supply: '5 helpers ready' },
      { id: 'groceries_drop', label: 'Basic milk, fruit & diaper porch run', supply: '7 runners ready' }
    ]
  },
  {
    id: 'loss',
    icon: '🕯️',
    title: 'Loss in the Family',
    sub: 'Pastoral care, meals & quiet home help',
    steps: [
      { id: 'pastor_call', label: 'Quiet check-in from a pastor', supply: 'On-call today' },
      { id: 'loss_meals', label: 'Meals for family & visiting relatives', supply: '9 helpers ready' },
      { id: 'home_watch', label: 'House watch or outdoor care during service', supply: '5 helpers ready' }
    ]
  },
  {
    id: 'home_car',
    icon: '🔧',
    title: 'Home or Car Breakdown',
    sub: 'Handyman look, jump-start or loaner rides',
    steps: [
      { id: 'pro_second_look', label: '20-min neighbor trade second opinion', supply: '4 pros ready' },
      { id: 'temp_rides', label: 'Work or school rides while car is down', supply: '6 drivers ready' },
      { id: 'shed_loan', label: 'Borrow seasonal gear, tool or power bank', supply: 'Shed ready' }
    ]
  },
  {
    id: 'money_pinch',
    icon: '🤝',
    title: 'Job or Money Pinch',
    sub: 'Confidential pantry, bill bridge & resume eye',
    steps: [
      { id: 'pantry_box', label: 'Private pantry / grocery porch drop', supply: 'Discreet team' },
      { id: 'vendor_bridge', label: 'Confidential bill/repair review (paid to vendor)', supply: 'Deacon desk' },
      { id: 'job_intro', label: 'Resume look or local job introductions', supply: '5 mentors ready' }
    ]
  },
  {
    id: 'heavy_week',
    icon: '🍲',
    title: 'Heavy Week / Exhausted',
    sub: 'Just 1–2 dinners & prayer — no explanation needed',
    steps: [
      { id: 'one_dinner', label: '1–2 porch-drop dinners (disposable pan)', supply: '8 helpers ready' },
      { id: 'quiet_prayer', label: 'Quiet prayer from the Care Team', supply: 'Begins today' }
    ]
  }
];

const PORCH_RULES = [
  'Cooler on Porch — No Knock',
  'Leave Inside Side Door',
  'Text When You Pull Up',
  'Quick 5-Min Hello Welcome'
];

export function openSituationPlaybookSheet(initialId = '') {
  const tenant = getTenant();
  let selectedId = initialId || '';
  const checked = new Set();
  let porchRule = PORCH_RULES[0];
  let disposablePan = true;
  let hasPets = false;
  let petNote = '';
  let hipaaHospital = '';
  let hipaaRoom = '';
  let shortNote = '';

  const body = el('div', { class: 'data-list' });

  const render = () => {
    clear(body);
    if (!selectedId) {
      body.appendChild(el('p', {
        class: 'muted',
        text: 'Tap what happened — Splice pre-checks what your church already has ready so you do not have to invent a list.'
      }));
      const grid = el('div', { class: 'v285-playbook-grid' });
      for (const pb of SITUATION_PLAYBOOKS) {
        grid.appendChild(el('button', {
          type: 'button',
          class: 'card v285-playbook-tile',
          dataset: { entryId: `playbook-${pb.id}` },
          onClick: () => {
            selectedId = pb.id;
            checked.clear();
            if (pb.steps[0]) checked.add(pb.steps[0].id);
            render();
          }
        }, [
          el('strong', { text: `${pb.icon} ${pb.title}` }),
          el('span', { class: 'muted', text: pb.sub })
        ]));
      }
      body.appendChild(grid);
      return;
    }

    const pb = SITUATION_PLAYBOOKS.find(p => p.id === selectedId) || SITUATION_PLAYBOOKS[0];
    body.appendChild(el('div', { class: 'v285-reorient-bar' }, [
      el('span', { text: `Asking for Help · ${pb.title} · Step 2 of 2` }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Change',
        onClick: () => { selectedId = ''; render(); }
      })
    ]));

    // Pre-matched checklist
    const listWrap = el('div', { class: 'data-list' });
    for (const st of pb.steps) {
      const isOn = checked.has(st.id);
      listWrap.appendChild(el('button', {
        type: 'button',
        class: isOn ? 'chip-btn is-active v285-check-row' : 'chip-btn v285-check-row',
        'aria-pressed': String(isOn),
        onClick: () => {
          if (checked.has(st.id)) checked.delete(st.id);
          else checked.add(st.id);
          render();
        }
      }, [
        el('span', { text: `${isOn ? '✓' : '○'} ${st.label}` }),
        el('span', { class: 'badge badge-emerald', text: st.supply })
      ]));
    }
    body.appendChild(listWrap);

    // Emergency Pet Care toggle
    if (pb.allowPets) {
      const petBtn = el('button', {
        type: 'button',
        class: hasPets ? 'chip-btn is-active' : 'chip-btn',
        'aria-pressed': String(hasPets),
        text: hasPets ? '🐾 Pets at Home: Need Feed/Walk ✓' : '🐾 Pets at Home? (Tap to add dog/cat care)',
        onClick: () => { hasPets = !hasPets; render(); }
      });
      body.appendChild(petBtn);
      if (hasPets) {
        const petInput = el('input', {
          class: 'input',
          type: 'text',
          value: petNote,
          placeholder: 'Pet type, meds or routine (e.g., German Shepherd, fed 6 PM)',
          'aria-label': 'Pet care routine'
        });
        petInput.addEventListener('input', () => { petNote = petInput.value; });
        body.appendChild(petInput);
      }
    }

    // HIPAA Hospital Visit Self-Beacon
    if (pb.allowHipaa) {
      const hospIn = el('input', {
        class: 'input',
        type: 'text',
        value: hipaaHospital,
        placeholder: 'Optional: Hospital name (alerts pastor directly — bypasses front desk)',
        'aria-label': 'Hospital name for pastor visit'
      });
      const roomIn = el('input', {
        class: 'input',
        type: 'text',
        value: hipaaRoom,
        placeholder: 'Optional: Room # (shared only with pastor)',
        'aria-label': 'Hospital room number'
      });
      hospIn.addEventListener('input', () => { hipaaHospital = hospIn.value; });
      roomIn.addEventListener('input', () => { hipaaRoom = roomIn.value; });
      body.appendChild(el('div', { class: 'card' }, [
        el('strong', { text: '🏥 Optional: Alert My Pastor I Am Admitted' }),
        el('p', { class: 'muted', text: 'Hospitals rarely call pastors automatically. Add hospital + room # here to notify your pastor directly.' }),
        hospIn,
        roomIn
      ]));
    }

    // Porch Etiquette & Disposable Pan
    const ruleBar = el('div', { class: 'stack-row' }, PORCH_RULES.map(r => el('button', {
      type: 'button',
      class: porchRule === r ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
      'aria-pressed': String(porchRule === r),
      text: r,
      onClick: () => { porchRule = r; render(); }
    })));
    body.appendChild(el('div', { class: 'field' }, [
      el('label', { text: 'Porch & Arrival Preference' }),
      ruleBar
    ]));

    body.appendChild(el('button', {
      type: 'button',
      class: disposablePan ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
      'aria-pressed': String(disposablePan),
      text: disposablePan ? '✓ Disposable Pan Preferred (Nothing to Return)' : 'Disposable Pan Preferred',
      onClick: () => { disposablePan = !disposablePan; render(); }
    }));

    const noteIn = el('textarea', {
      class: 'input v285-autogrow',
      rows: 2,
      placeholder: 'Optional short note or food allergies (leave blank if you are tired)...',
      'aria-label': 'Optional short note'
    });
    noteIn.value = shortNote;
    noteIn.addEventListener('input', () => { shortNote = noteIn.value; });
    body.appendChild(noteIn);

    body.appendChild(el('div', { class: 'v285-proof-strip', text: `Seen only by ${tenant.name} Care Team · Typical reply within 2 hours.` }));
    body.appendChild(el('button', {
      type: 'button',
      class: 'btn btn-amber',
      text: 'Send Request to Care Team',
      onClick: () => {
        writeJson(TRACKER_KEY, {
          id: `trk_${Date.now()}`,
          title: pb.title,
          stage: 1,
          porchRule,
          disposablePan,
          hasPets,
          petNote: petNote.trim(),
          hipaaHospital: hipaaHospital.trim(),
          hipaaRoom: hipaaRoom.trim(),
          selectedCount: checked.size || 1,
          updatedAt: new Date().toISOString()
        });
        closeShell(true);
        showToast(`${pb.title} request sent — Care Team notified ✓`);
        document.dispatchEvent(new CustomEvent('splice:v285-refresh'));
      }
    }));
  };

  render();
  openSheet({
    title: 'What Happened? (Tap to Start)',
    subtitle: 'Zero-typing Situation Playbooks matched to ready helpers.',
    bodyNodes: [body],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

// -------------------------------------------------------------------------
// 2. 4-Stage Live Care Tracker (Conditional Top Strip on Porch)
// -------------------------------------------------------------------------
export function renderV285LiveCareTracker(container) {
  const trk = readJson(TRACKER_KEY, null);
  if (!trk || !trk.title) return;

  const stages = ['1. Received', '2. Reviewing', '3. Assigned', '4. On the Way'];
  const curStage = Math.max(1, Math.min(4, Number(trk.stage || 1)));

  container.appendChild(el('section', {
    class: 'card v285-tracker-card block-gap-sm',
    dataset: { entryId: 'porch-live-tracker' },
    'aria-label': 'Active Care Status'
  }, [
    el('div', { class: 'card-head' }, [
      el('strong', { text: `Active Care: ${trk.title}` }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Clear',
        onClick: () => {
          writeJson(TRACKER_KEY, null);
          document.dispatchEvent(new CustomEvent('splice:v285-refresh'));
        }
      })
    ]),
    el('div', { class: 'v285-tracker-steps' }, stages.map((lbl, idx) =>
      el('span', {
        class: (idx + 1) <= curStage ? 'badge badge-emerald' : 'badge',
        text: lbl
      })
    )),
    el('p', {
      class: 'muted',
      text: `${trk.porchRule || 'Porch drop'}${trk.hasPets ? ' · Pet care included' : ''}${trk.hipaaHospital ? ` · Pastor alerted (${trk.hipaaHospital})` : ''}`
    })
  ]));
}

// -------------------------------------------------------------------------
// 3. Friend-Shared "Soft-Knock" Proxy Care (Choice 3A — Zero Cold SMS)
// -------------------------------------------------------------------------
export function openSoftKnockSheet() {
  const tenant = getTenant();
  const nameIn = el('input', {
    class: 'input',
    type: 'text',
    placeholder: 'Friend\'s first name (optional)',
    'aria-label': 'Friend first name'
  });
  const body = el('div', { class: 'data-list' }, [
    el('p', {
      class: 'muted',
      text: 'The people hurting most rarely ask. Share this zero-pressure note directly from your own phone — Splice never cold-texts strangers or posts their name.'
    }),
    nameIn,
    el('button', {
      type: 'button',
      class: 'btn btn-amber',
      text: 'Share Gentle Invite Card',
      onClick: async () => {
        const who = nameIn.value.trim();
        const url = typeof window !== 'undefined' ? window.location.href.split('#')[0] : 'https://www.splicetogether.com';
        const msg = `Hey${who ? ' ' + who : ''} — you were on my mind today. Our church family at ${tenant.name} has a few no-knock porch meals and helping hands ready this week if you\'d like one, or we can simply pray for you. Zero pressure: ${url}`;
        await nativeShareOrCopy({ title: `Care from ${tenant.name}`, text: msg, url });
        closeShell(true);
        showToast('Gentle Soft-Knock card ready to send ✓');
      }
    })
  ]);

  openSheet({
    title: 'Soft-Knock for a Friend',
    subtitle: 'Dignified, zero-pressure care sent directly by you.',
    bodyNodes: [body],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

// -------------------------------------------------------------------------
// 4. 25-Second Offline Driveway Audio Briefing
// -------------------------------------------------------------------------
export function playDrivewayAudioBrief({ title = 'Neighbor Porch Drop', porchRule = 'Cooler on Porch — No Knock', allergy = 'Check dish card', when = 'today' } = {}) {
  const text = `Driveway brief. ${title}, ${when}. Arrival rule: ${porchRule}. Allergy note: ${allergy}. Thank you for showing up.`;
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.96;
      bindMediaSessionAudioBrief({ title: title || "Driveway Audio Brief" });
      window.speechSynthesis.speak(u);
      showToast('Playing 25-second Driveway Audio Brief…');
      return true;
    }
  } catch {}
  showToast(text);
  return false;
}

// -------------------------------------------------------------------------
// 5. Porch "More on the Porch" Collapsible Drawer (hidden="until-found" safe)
// -------------------------------------------------------------------------
export function renderPorchMoreDrawer(container, { openSayThanksSheet, openHeavyWeekMealSheet } = {}) {
  const details = el('details', { class: 'card v285-drawer block-gap-md' }, [
    el('summary', { class: 'v285-drawer-summary', text: 'More on the Porch (Playbooks, Soft-Knock & Thank-You)' }),
    el('div', { class: 'btn-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        dataset: { entryId: 'porch-situation-playbooks' },
        text: 'Situation Playbooks',
        onClick: () => openSituationPlaybookSheet()
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        dataset: { entryId: 'porch-soft-knock' },
        text: 'Soft-Knock a Friend',
        onClick: openSoftKnockSheet
      }),
      typeof openSayThanksSheet === 'function' ? el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        dataset: { entryId: 'porch-say-thanks' },
        text: 'Say Thanks',
        onClick: openSayThanksSheet
      }) : null,
      typeof openHeavyWeekMealSheet === 'function' ? el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        dataset: { entryId: 'porch-heavy-week' },
        text: 'Heavy Week Dinner',
        onClick: openHeavyWeekMealSheet
      }) : null
    ].filter(Boolean))
  ]);
  container.appendChild(details);
}

// -------------------------------------------------------------------------
// 6. My House: 3-Card Quick Fit + Private 3-State Energy Toggle + 4-Digit Spouse Link (1A)
// -------------------------------------------------------------------------
const ENERGY_LANES = [
  { id: 'meals', label: 'Cooking & Porch Meals' },
  { id: 'rides', label: 'Rides & Errands' },
  { id: 'repairs', label: 'Home, Yard & Outdoor' },
  { id: 'babysitting', label: 'Childcare & Babysitting' },
  { id: 'pets', label: 'Emergency Pet Care' },
  { id: 'visits', label: 'Hospital & Senior Visits' },
  { id: 'organizing', label: 'Coordinating & Logistics' }
];

const ENERGY_STATES = [
  { key: 'lights_up', label: 'Lights Me Up', cls: 'badge-emerald' },
  { key: 'pinch', label: 'In a Pinch', cls: 'badge-harbor' },
  { key: 'wears_down', label: 'Wears Me Down Now', cls: 'badge-amber' }
];

export function renderMyHouseV285Stack(container, { onUpdated, hideEnergyDrawer = false } = {}) {
  const fit = readJson(QUICK_FIT_KEY, { way: '', window: '', cap: '', collapsed: false });
  const energy = readJson(ENERGY_KEY, {});
  const pair = readJson(HOUSEHOLD_PAIR_KEY, { code: '', linked: false });

  // A. Adaptive 3-Card Quick Fit (collapses once answered)
  const fitDone = Boolean(fit.way && fit.window && fit.cap);
  if (fitDone && fit.collapsed) {
    container.appendChild(el('div', {
      class: 'card v285-fit-summary block-gap-sm',
      dataset: { entryId: 'myhouse-quick-fit' }
    }, [
      el('span', { text: `My Fit: ${fit.way} · ${fit.window} · ${fit.cap}` }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Update',
        onClick: () => {
          writeJson(QUICK_FIT_KEY, { ...fit, collapsed: false });
          if (onUpdated) onUpdated();
        }
      })
    ]));
  } else {
    const pickRow = (field, options) => el('div', { class: 'stack-row' }, options.map(opt => el('button', {
      type: 'button',
      class: fit[field] === opt ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
      'aria-pressed': String(fit[field] === opt),
      text: opt,
      onClick: () => {
        const next = { ...fit, [field]: opt };
        if (next.way && next.window && next.cap) next.collapsed = true;
        writeJson(QUICK_FIT_KEY, next);
        showToast('Saved to My House ✓');
        if (onUpdated) onUpdated();
      }
    })));

    const qfSummary = [fit.way, fit.window, fit.cap].filter(Boolean).join(' · ') || 'Tap to set your 3 quick helper defaults';
    container.appendChild(el('details', {
      class: 'card v307-tool-drawer block-gap-sm',
      dataset: { entryId: 'myhouse-quick-fit' },
      open: (!fit.way && !fit.window && !fit.cap) ? '' : undefined
    }, [
      el('summary', { text: '⚡ Quick Fit: ' + qfSummary + ' ▾' }),
      el('div', { class: 'block-gap-xs' }, [
        el('div', { class: 'field' }, [el('label', { text: '1/3 · Easiest way I help' }), pickRow('way', ['Porch Meals', 'Rides / Errands', 'Hands-On Fix', 'Prayer & Calls'])]),
        el('div', { class: 'field' }, [el('label', { text: '2/3 · Usual open window' }), pickRow('window', ['Weekday Daytime', 'Weekday Evenings', 'Weekends', 'Flexible'])]),
        el('div', { class: 'field' }, [el('label', { text: '3/3 · Monthly pace cap' }), pickRow('cap', ['Resting Right Now', '1 Stop / Month', '2 Stops / Month', 'Weekly'])])
      ])
    ]));
  }

  // B. Private 3-State Energy Toggle (In-place updates — zero collapse on tap!)
  if (!hideEnergyDrawer) {
    const energyRows = ENERGY_LANES.map(lane => {
      const cur = energy[lane.id]?.state || '';
      const rowBtns = [];
      return el('div', {
        class: 'v285-energy-row',
        dataset: { entryId: `myhouse-energy-${lane.id}` }
      }, [
        el('span', { class: 'v285-energy-label', text: lane.label }),
        el('div', { class: 'stack-row' }, ENERGY_STATES.map(st => {
          const btn = el('button', {
            type: 'button',
            class: cur === st.key ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
            'aria-pressed': String(cur === st.key),
            text: st.label,
            onClick: () => {
              const latest = readJson(ENERGY_KEY, {});
              const nowCur = latest[lane.id]?.state || '';
              const next = { ...latest };
              let applied = '';
              if (nowCur === st.key) delete next[lane.id];
              else { next[lane.id] = { state: st.key, setAt: new Date().toISOString(), refreshDays: 90 }; applied = st.key; }
              writeJson(ENERGY_KEY, next);
              rowBtns.forEach(item => {
                const active = item.key === applied;
                item.el.className = active ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact';
                item.el.setAttribute('aria-pressed', String(active));
              });
              showToast(`Energy preference saved privately for ${lane.label} ✓`);
            }
          });
          rowBtns.push({ key: st.key, el: btn });
          return btn;
        }))
      ]);
    });

    container.appendChild(el('details', { class: 'card v285-drawer block-gap-sm', open: '' }, [
      el('summary', { class: 'v285-drawer-summary', text: 'What Feeds Me vs. Wears Me Down (Private Burnout Shield)' }),
      el('p', {
        class: 'muted block-gap-sm',
        text: 'God wires everyone differently. Doing things you are good at — but that wear you out right now — causes burnout. Private to you; refreshes every 90 days.'
      }),
      el('div', { class: 'data-list' }, energyRows)
    ]));
  }

  // C. Optional 4-Digit Spouse / Household Pairing (Choice 1A)
  const pairInput = el('input', {
    class: 'input',
    type: 'text',
    maxlength: '4',
    placeholder: 'Enter 4-digit code from spouse',
    'aria-label': '4-digit household pairing code'
  });

  container.appendChild(el('details', {
    class: 'card v285-drawer block-gap-sm',
    dataset: { entryId: 'myhouse-spouse-pair' }
  }, [
    el('summary', {
      class: 'v285-drawer-summary',
      text: pair.linked ? `Household Linked (Code ${pair.code}) ✓` : 'Link Spouse / Household Phone (Optional)'
    }),
    el('p', {
      class: 'muted block-gap-sm',
      text: 'Share monthly pace caps, porch-drop rules, and allergy locks across both phones. Private Pastor Talk always stays strictly individual.'
    }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: pair.code ? `Code: ${pair.code}` : 'Create 4-Digit Code',
        onClick: () => {
          const code = String(1000 + Math.floor(Math.random() * 9000));
          writeJson(HOUSEHOLD_PAIR_KEY, { code, linked: true });
          showToast(`Household pairing code ${code} created ✓`);
          if (onUpdated) onUpdated();
        }
      }),
      pairInput,
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Link Phone',
        onClick: () => {
          const c = pairInput.value.replace(/\D/g, '').slice(0, 4);
          if (c.length !== 4) { showToast('Enter a 4-digit household code.'); return; }
          writeJson(HOUSEHOLD_PAIR_KEY, { code: c, linked: true });
          showToast(`Linked to household ${c} ✓`);
          if (onUpdated) onUpdated();
        }
      })
    ])
  ]));
}

// -------------------------------------------------------------------------
// 7. Live Pinpoint Search Registry Sync (Fixes Section-Only Jumping)
// -------------------------------------------------------------------------
export function syncL1SearchRegistry({ openNeeds = [], services = [], tables = [] } = {}) {
  const entries = [];

  for (const pb of SITUATION_PLAYBOOKS) {
    entries.push({
      id: `pb-${pb.id}`,
      entryId: `playbook-${pb.id}`,
      label: `Playbook: ${pb.title}`,
      hint: pb.sub,
      keywords: `${pb.title} ${pb.sub} ${pb.steps.map(s => s.label).join(' ')} ${pb.allowPets ? 'pet dog cat' : ''}`,
      group: 'Porch Playbooks',
      layer: 'l1',
      tab: 'home',
      actionLabel: 'Open',
      onAction: () => openSituationPlaybookSheet(pb.id)
    });
  }

  for (const nd of (openNeeds || []).slice(0, 24)) {
    entries.push({
      id: `need-${nd.id}`,
      entryId: `need-${nd.id}`,
      label: nd.title || 'Neighbor Need',
      hint: `${nd.area || 'Nearby'} · ${nd.when || 'This week'}`,
      keywords: `${nd.title || ''} ${nd.lane || ''} ${nd.notes || ''} pitch in help`,
      group: 'Open Neighbor Needs',
      layer: 'l1',
      tab: 'serve',
      sub: 'needs'
    });
  }

  for (const svc of (services || []).slice(0, 30)) {
    entries.push({
      id: `service-${svc.id}`,
      entryId: `service-${svc.id}`,
      label: svc.title || 'Neighbor Service',
      hint: `${svc.offeredBy || 'Member'} · ${svc.area || ''} (${svc.lane || 'service'})`,
      keywords: `${svc.title || ''} ${svc.lane || ''} ${svc.notes || ''} ${svc.offeredBy || ''} babysitting childcare`,
      group: 'Member Services & Babysitting',
      layer: 'l1',
      tab: 'serve',
      sub: 'services'
    });
  }

  for (const lane of ENERGY_LANES) {
    entries.push({
      id: `energy-${lane.id}`,
      entryId: `myhouse-energy-${lane.id}`,
      label: `My House Skill & Energy: ${lane.label}`,
      hint: 'Set Lights Me Up, In a Pinch, or Wears Me Down Now',
      keywords: `${lane.label} skill energy burnout ${lane.id}`,
      group: 'My House',
      layer: 'l1',
      tab: 'mycare',
      sub: 'card'
    });
  }

  for (const tb of (tables || []).slice(0, 16)) {
    entries.push({
      id: `table-${tb.id}`,
      entryId: `table-${tb.id}`,
      label: tb.title || 'Open Supper Table',
      hint: `${tb.when || 'This week'} · ${tb.area || ''}`,
      keywords: `${tb.title || ''} dinner supper table together`,
      group: 'Together Tables',
      layer: 'l1',
      tab: 'gather',
      sub: 'tables'
    });
  }

  registerSearchEntries('l1-member-live', entries);
}
