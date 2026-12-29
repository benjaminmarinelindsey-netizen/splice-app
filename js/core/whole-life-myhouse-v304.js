/**
 * Splice™ v30.4.0 — Whole-Life My House 5-Card Deck, Quiet Porch Nudge & Dual 5 Closest Homes Kit
 * Zero inline styles (strict CSP), zero PII leaks, k>=5 coarse proximity, non-clinical storm check-in.
 */
import { el, clear, showToast } from './dom.js';
import { getTenant, getConfig, getChurchDNA } from './state.js';
import { openQuickCard } from './shells.js';

const WHOLE_LIFE_KEY = 'splice_v304_whole_life_profile_v1';
const STREET_HOMES_KEY = 'splice_v304_street_5homes_v1';
const CHURCH_WAVES_KEY = 'splice_v304_church_waves_v1';
const QUICK_FIT_KEY = 'splice_v285_quick_fit_v1';
const ENERGY_KEY = 'splice_v285_energy_v1';

const ENERGY_LANES = [
  { id: 'meals', label: 'Cooking & Porch Meals' },
  { id: 'rides', label: 'Rides & Errands' },
  { id: 'yard', label: 'Home, Yard & Outdoor' },
  { id: 'babysitting', label: 'Childcare & Babysitting' },
  { id: 'pets', label: 'Emergency Pet Care' },
  { id: 'visits', label: 'Hospital & Senior Visits' },
  { id: 'organizing', label: 'Coordinating & Logistics' }
];

const ENERGY_STATES = [
  { key: 'lights_up', label: 'Lights Me Up' },
  { key: 'pinch', label: 'In a Pinch' },
  { key: 'wears_down', label: 'Wears Me Down Now' }
];

const CRAFT_CLUSTERS = [
  {
    id: 'trades',
    title: 'Trades & Home Repair',
    items: ['Roofing', 'Electrical', 'Plumbing', 'HVAC', 'Carpentry', 'Auto / Small Engine', 'Yard / Snow', 'Moving / Hauling']
  },
  {
    id: 'career',
    title: 'Career, Hiring & Finance',
    items: ['Resume Review', 'Mock Interviewing', 'Hiring / HR Insight', 'Job Networking', 'Budgeting / Debt', 'Tax / CPA', 'Legal / Notary', 'VA / Benefits Navigation']
  },
  {
    id: 'medical',
    title: 'Medical & Caregiving',
    items: ['RN / LPN / MD', 'EMT / Paramedic', 'PT / OT', 'Eldercare', 'Special Needs Support', 'CPR / First Aid', 'Mental Health First Aid']
  },
  {
    id: 'hospitality',
    title: 'Hospitality, Meals & Practicals',
    items: ['Home Cooking', 'Allergy-Safe Baking', 'Groceries / Errands', 'Rides', 'Childcare', 'Pet Care']
  },
  {
    id: 'quiet_gifts',
    title: 'Homebound, Senior & Quiet Assets',
    items: ['Intercessory Prayer', 'Handwritten Notes', 'Phone Check-Ins', 'Mending / Sewing', 'Tutoring', 'Tech Help']
  }
];

const LENDABLE_ITEMS = [
  { id: 'truck_trailer', label: 'Pickup Truck / Trailer', highRisk: true },
  { id: 'chainsaw_snow', label: 'Chainsaw / Snowblower', highRisk: true },
  { id: 'ladder', label: 'Extension Ladder', highRisk: true },
  { id: 'generator', label: 'Generator / Solar Backup', highRisk: false },
  { id: 'mobility', label: 'Wheelchair / Walker / Crutches', highRisk: false },
  { id: 'freezer', label: 'Extra Freezer Space', highRisk: false },
  { id: 'guest_space', label: 'Quiet Study / Guest Space', highRisk: false },
  { id: 'baby_gear', label: 'Baby Gear / Pack-n-Play', highRisk: false },
  { id: 'sewing', label: 'Sewing / Mending Tools', highRisk: false }
];

let activeDeckCard = 0;

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

export function getWholeLifeProfile() {
  const base = {
    sundayTeamProtected: false,
    askFirstLocked: true,
    crisisReach: [],
    crisisComfort: [],
    sensoryPrefs: [],
    priorityStormCheck: false,
    priorityStormNote: '',
    crafts: [],
    credentialLevel: 'Capable DIY / Peer',
    credentialNote: '',
    dayJobPinchOnly: true,
    barriers: [],
    walkedRoads: [],
    relationalSetting: '',
    responseTiming: '',
    supportNetwork: '',
    upcoming90d: [],
    lendables: [],
    lendablesOwnerOperated: true,
    localBridges: [],
    optInChurchNeighbors: false,
    churchNeighborService: '9:00 AM Service',
    pausedUntil: 0,
    seasonDone: false,
    updatedAt: ''
  };
  const saved = readJson(WHOLE_LIFE_KEY, {});
  return { ...base, ...(saved && typeof saved === 'object' ? saved : {}) };
}

export function saveWholeLifeProfile(patch) {
  const next = { ...getWholeLifeProfile(), ...patch, updatedAt: new Date().toISOString() };
  writeJson(WHOLE_LIFE_KEY, next);
  return next;
}

export function getWholeLifeCompletionSummary() {
  const p = getWholeLifeProfile();
  const fit = readJson(QUICK_FIT_KEY, { way: '', window: '', cap: '' });
  const energy = readJson(ENERGY_KEY, {});
  const cardChecks = [
    Boolean((fit.way && fit.cap) || p.crisisReach.length || p.sensoryPrefs.length || p.priorityStormCheck),
    Boolean(p.crafts.length || p.credentialNote),
    Boolean(Object.keys(energy || {}).length || p.barriers.length),
    Boolean(p.walkedRoads.length || p.relationalSetting || p.upcoming90d.length),
    Boolean(p.lendables.length || p.localBridges.length || p.optInChurchNeighbors)
  ];
  const doneCount = cardChecks.filter(Boolean).length;
  const firstIncomplete = cardChecks.findIndex(v => !v);
  const labels = [
    'Shield, Pace & How to Care for Me',
    'Whole-Life Craft & Training',
    'What Feeds Me vs. Wears Me Down',
    'Walked-This-Road & Seasons',
    'Lendables, Bridges & 5 Closest Homes'
  ];
  const isPaused = Boolean(p.seasonDone || (p.pausedUntil && Date.now() < Number(p.pausedUntil)));
  return {
    doneCount,
    total: 5,
    cardChecks,
    nextCardIndex: firstIncomplete >= 0 ? firstIncomplete : 0,
    nextCardLabel: labels[firstIncomplete >= 0 ? firstIncomplete : 0],
    isComplete: doneCount === 5,
    isPaused
  };
}

export function getWholeLifeBenchStrengthSummary() {
  const p = getWholeLifeProfile();
  return {
    craftsLogged: p.crafts.length,
    lendablesLogged: p.lendables.length,
    bridgesLogged: p.localBridges.length,
    walkedRoadsLogged: p.walkedRoads.length,
    priorityStormFlagged: Boolean(p.priorityStormCheck),
    churchNeighborsOptIn: Boolean(p.optInChurchNeighbors)
  };
}

export function renderPorchMyHouseNudgeRibbon(container, { onOpenMyHouse } = {}) {
  if (!container) return;
  const sum = getWholeLifeCompletionSummary();
  if (sum.isComplete || sum.isPaused) return;

  const ribbon = el('section', {
    class: 'card card-spaced',
    id: 'v304-porch-myhouse-nudge',
    'aria-label': 'Whole-Life My House profile prompt'
  }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'badge badge-emerald', text: 'My House (' + sum.doneCount + '/5) · ~90 Sec' }),
        el('strong', { class: 'block-gap-xs', text: ' Next: ' + sum.nextCardLabel }),
        el('p', { class: 'muted', text: 'Protect your quiet hours, allergies & favorite ways to pitch in.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Continue →',
          onClick: () => {
            activeDeckCard = sum.nextCardIndex;
            if (typeof onOpenMyHouse === 'function') onOpenMyHouse();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Pause 30d',
          onClick: () => {
            saveWholeLifeProfile({ pausedUntil: Date.now() + 30 * 86400000 });
            ribbon.remove();
            showToast('Paused for 30 days — you can update My House anytime ✓');
          }
        })
      ])
    ])
  ]);

  container.appendChild(ribbon);
}

function toggleArrayItem(arr, item) {
  const list = Array.isArray(arr) ? [...arr] : [];
  const idx = list.indexOf(item);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(item);
  return list;
}

export function renderWholeLifeStepperDeck(container, { onOpenBlockKit = null } = {}) {
  if (!container) return;
  const host = el('section', { class: 'card card-spaced', id: 'v304-myhouse-stepper' });

  const CARD_TITLES = [
    '1. Shield & Pace',
    '2. Skills & Certs',
    '3. What Fuels Me',
    '4. Roads I’ve Walked',
    '5. Tools & 5 Homes'
  ];

  const draw = () => {
    const savedY = typeof window !== 'undefined' ? window.scrollY : 0;
    clear(host);
    const p = getWholeLifeProfile();
    const fit = readJson(QUICK_FIT_KEY, { way: '', window: '', cap: '' });
    const energy = readJson(ENERGY_KEY, {});
    const sum = getWholeLifeCompletionSummary();

    const header = el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'badge badge-emerald', text: sum.isComplete ? 'Whole-Life Profile Complete (5/5) ✓' : ('Whole-Life Profile (' + sum.doneCount + '/5)') }),
        el('h2', { class: 'block-gap-xs', text: 'My House — How I’m Wired & How to Care for Me' }),
        el('p', {
          class: 'muted',
          text: 'Sunday ministry keeps the doors open—and God also wired you with skills, training, and life experience that bless your church family Monday through Saturday. Share what you know, what you’ve walked through, and the pace that fits your season. Everything stays behind your Ask-First shield.'
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: p.seasonDone ? 'Resume Updates' : 'Done for This Season',
          onClick: () => {
            saveWholeLifeProfile({ seasonDone: !p.seasonDone, pausedUntil: !p.seasonDone ? (Date.now() + 90 * 86400000) : 0 });
            showToast(!p.seasonDone ? 'Saved for this season — quiet 90-day check-in set ✓' : 'Profile updates resumed ✓');
            draw();
          }
        })
      ])
    ]);

    const pillNav = el('div', { class: 'r3-stepper-pills block-gap-sm', id: 'v304-stepper-pills' },
      CARD_TITLES.map((lbl, idx) => el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (activeDeckCard === idx ? ' is-active' : ''),
        'data-card-idx': String(idx),
        text: (sum.cardChecks[idx] ? '✓ ' : '') + lbl,
        onClick: () => {
          const y = typeof window !== 'undefined' ? window.scrollY : 0;
          activeDeckCard = idx;
          draw();
          if (typeof window !== 'undefined') requestAnimationFrame(() => window.scrollTo(0, y));
        }
      }))
    );

    const cardBody = el('div', { class: 'data-list block-gap-sm', id: 'v304-stepper-card-body' });

    const makeMultiChips = (field, options) => {
      const wrap = el('div', { class: 'stack-row block-gap-xs' });
      options.forEach(opt => {
        const isOn = (p[field] || []).includes(opt);
        const btn = el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (isOn ? ' is-active' : ''),
          'aria-pressed': String(isOn),
          text: opt,
          onClick: () => {
            const cur = getWholeLifeProfile();
            const nextArr = toggleArrayItem(cur[field], opt);
            saveWholeLifeProfile({ [field]: nextArr });
            const nowOn = nextArr.includes(opt);
            btn.className = 'chip-btn chip-compact' + (nowOn ? ' is-active' : '');
            btn.setAttribute('aria-pressed', String(nowOn));
          }
        });
        wrap.appendChild(btn);
      });
      return wrap;
    };

    const makeSingleChips = (field, options, onSave) => {
      const wrap = el('div', { class: 'stack-row block-gap-xs' });
      const btns = [];
      options.forEach(opt => {
        const isOn = (onSave ? fit[field] : p[field]) === opt;
        const btn = el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (isOn ? ' is-active' : ''),
          'aria-pressed': String(isOn),
          text: opt,
          onClick: () => {
            if (onSave) onSave(opt);
            else saveWholeLifeProfile({ [field]: opt });
            btns.forEach(b => {
              const active = b.textContent === opt;
              b.className = 'chip-btn chip-compact' + (active ? ' is-active' : '');
              b.setAttribute('aria-pressed', String(active));
            });
          }
        });
        btns.push(btn);
        wrap.appendChild(btn);
      });
      return wrap;
    };

    if (activeDeckCard === 0) {
      // CARD 1: Shield, Pace, Crisis Playbook, Sensory/Visit Prefs & Non-Clinical Storm Priority
      const saveFitField = (field, val) => {
        const curFit = readJson(QUICK_FIT_KEY, { way: '', window: '', cap: '', collapsed: false });
        writeJson(QUICK_FIT_KEY, { ...curFit, [field]: val });
        showToast('Saved to My House ✓');
      };
      const stormNoteIn = el('input', {
        class: 'input',
        id: 'v304-storm-note-in',
        maxlength: '120',
        value: p.priorityStormNote || '',
        placeholder: 'Optional practical note (e.g., Need early porch check if power is out 12+ hrs)'
      });
      stormNoteIn.addEventListener('change', () => saveWholeLifeProfile({ priorityStormNote: stormNoteIn.value.trim() }));

      const sundayBtn = el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (p.sundayTeamProtected ? ' is-active' : ''),
        text: p.sundayTeamProtected ? '✓ Sunday Team Margin Protected (Keep Midweek Light)' : '○ I serve on a Sunday team — protect my midweek margin',
        onClick: () => {
          const next = saveWholeLifeProfile({ sundayTeamProtected: !getWholeLifeProfile().sundayTeamProtected });
          sundayBtn.className = 'chip-btn chip-compact' + (next.sundayTeamProtected ? ' is-active' : '');
          sundayBtn.textContent = next.sundayTeamProtected ? '✓ Sunday Team Margin Protected (Keep Midweek Light)' : '○ I serve on a Sunday team — protect my midweek margin';
        }
      });

      const stormBtn = el('button', {
        type: 'button',
        id: 'v304-storm-priority-btn',
        class: 'chip-btn chip-compact' + (p.priorityStormCheck ? ' is-active' : ''),
        text: p.priorityStormCheck ? '✓ Priority Storm Check-In ON (Pastors & Care Leads Only)' : '○ Flag my home for an early Priority Storm Check-In',
        onClick: () => {
          const next = saveWholeLifeProfile({ priorityStormCheck: !getWholeLifeProfile().priorityStormCheck });
          stormBtn.className = 'chip-btn chip-compact' + (next.priorityStormCheck ? ' is-active' : '');
          stormBtn.textContent = next.priorityStormCheck ? '✓ Priority Storm Check-In ON (Pastors & Care Leads Only)' : '○ Flag my home for an early Priority Storm Check-In';
        }
      });

      cardBody.append(
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '🛡️ Pastors & Care Leads Only (Need-to-Know): ' }),
          el('span', { text: 'Lock your pace and tell us how you like to be supported when life gets heavy — before we ask for a single skill.' })
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Easiest Way I Help' }), makeSingleChips('way', ['Porch Meals', 'Rides / Errands', 'Hands-On Fix', 'Prayer & Calls'], v => saveFitField('way', v))]),
        el('div', { class: 'field' }, [el('label', { text: 'Usual Open Window' }), makeSingleChips('window', ['Weekday Daytime', 'Weekday Evenings', 'Weekends', 'Flexible'], v => saveFitField('window', v))]),
        el('div', { class: 'field' }, [el('label', { text: 'Monthly Pace Cap' }), makeSingleChips('cap', ['Resting Right Now', '1 Stop / Month', '2 Stops / Month', 'Weekly'], v => saveFitField('cap', v))]),
        el('div', { class: 'card r3-hiring-nudge' }, [
          el('strong', { text: '💼 Own a Business, Hire Locally, or Work in a Trade?' }),
          el('p', { class: 'muted block-gap-xs', text: 'Let your pastor know privately so they can send vetted neighbors your way when job leads or mentoring come up.' }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm block-gap-xs',
            text: 'Join Private Pastor Hiring Pool →',
            onClick: () => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('splice:open-hiring-lead')); }
          })
        ]),
        el('div', { class: 'field' }, [sundayBtn]),
        el('details', { class: 'card v307-tool-drawer block-gap-xs' }, [
          el('summary', { text: '🤝 How to Check On Me (Overwhelmed & Sensory Preferences) ▾' }),
          el('div', { class: 'field block-gap-xs' }, [
            el('label', { text: 'When life feels heavy or overwhelming' }),
            makeMultiChips('crisisReach', ['Text Only (No Calls)', 'Porch Drop (Skip Doorbell)', 'Check In via Spouse / Friend', 'Give 48 Hrs Then Check In']),
            makeMultiChips('crisisComfort', ['Practical Help Over Talking', 'Sit & Pray / Listen', 'Normalcy (Coffee / Distraction)'])
          ]),
          el('div', { class: 'field' }, [
            el('label', { text: 'Sensory, Communication & Home-Visit Preferences' }),
            makeMultiChips('sensoryPrefs', ['Plain Language / Large Print', 'Voice / Landline Preferred', 'Quiet Arrival (No Knock)', 'Hearing / ASL Support', 'Stair-Free Access Needed'])
          ])
        ]),
        el('div', { class: 'card' }, [
          el('strong', { text: 'Storm & Power-Outage Check-In (Non-Clinical)' }),
          el('p', { class: 'muted block-gap-xs', text: 'Splice is a neighbor check-in tool, not a 911 or utility medical-priority registry. Always register medical devices with your electric utility and call 911 in an emergency.' }),
          stormBtn,
          el('div', { class: 'block-gap-xs' }, [stormNoteIn])
        ])
      );
    } else if (activeDeckCard === 1) {
      // CARD 2: Whole-Life Craft, Training, Certifications & Day-Job Shield
      const certNoteIn = el('input', {
        class: 'input',
        id: 'v304-cert-note-in',
        maxlength: '120',
        value: p.credentialNote || '',
        placeholder: 'Optional specifics (e.g., 15 yrs HVAC, HR hiring manager, retired RN, notary, bilingual)'
      });
      certNoteIn.addEventListener('change', () => saveWholeLifeProfile({ credentialNote: certNoteIn.value.trim() }));

      const pinchBtn = el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (p.dayJobPinchOnly ? ' is-active' : ''),
        text: p.dayJobPinchOnly ? '🛟 Day-Job Shield ON (Emergency Pinch Only — No Routine Chores)' : '💚 Open to Routine Requests in My Trade',
        onClick: () => {
          const next = saveWholeLifeProfile({ dayJobPinchOnly: !getWholeLifeProfile().dayJobPinchOnly });
          pinchBtn.className = 'chip-btn chip-compact' + (next.dayJobPinchOnly ? ' is-active' : '');
          pinchBtn.textContent = next.dayJobPinchOnly ? '🛟 Day-Job Shield ON (Emergency Pinch Only — No Routine Chores)' : '💚 Open to Routine Requests in My Trade';
        }
      });

      const clusterNodes = CRAFT_CLUSTERS.map(cl => {
        const selectedCount = cl.items.filter(it => (p.crafts || []).includes(it)).length;
        return el('details', { class: 'card', open: selectedCount > 0 ? '' : undefined }, [
          el('summary', { class: 'v285-drawer-summary', text: cl.title + (selectedCount ? (' (' + selectedCount + ' selected)') : '') }),
          makeMultiChips('crafts', cl.items)
        ]);
      });

      cardBody.append(
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '🤝 Ask-First Match Only: ' }),
          el('span', { text: 'What do friends or coworkers usually ask you for advice on, or what can you fix, cook, review, or organize without breaking a sweat? Self-Reported Background (Not Church-Verified) — peer guidance and informal neighbor help only.' })
        ]),
        ...clusterNodes,
        el('div', { class: 'field' }, [
          el('label', { text: 'Training / Clearance Level (Self-Reported)' }),
          makeSingleChips('credentialLevel', ['Capable DIY / Peer', 'Trained / Certified', 'Licensed / Pro (Active or Retired)', 'Active Background Clearance'])
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Specific Experience or Certifications (Optional)' }),
          certNoteIn
        ]),
        el('div', { class: 'field' }, [pinchBtn])
      );
    } else if (activeDeckCard === 2) {
      // CARD 3: What Feeds Me vs. Wears Me Down (In-Place — ZERO Collapse!) + Invisible Barriers
      const energyRows = ENERGY_LANES.map(lane => {
        const curState = energy[lane.id]?.state || '';
        const btns = [];
        const row = el('div', { class: 'v285-energy-row', dataset: { entryId: 'myhouse-energy-' + lane.id } }, [
          el('span', { class: 'v285-energy-label', text: lane.label }),
          el('div', { class: 'stack-row' }, ENERGY_STATES.map(st => {
            const btn = el('button', {
              type: 'button',
              class: curState === st.key ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
              'aria-pressed': String(curState === st.key),
              text: st.label,
              onClick: () => {
                const latest = readJson(ENERGY_KEY, {});
                const nowCur = latest[lane.id]?.state || '';
                const next = { ...latest };
                let applied = '';
                if (nowCur === st.key) {
                  delete next[lane.id];
                } else {
                  next[lane.id] = { state: st.key, setAt: new Date().toISOString(), refreshDays: 90 };
                  applied = st.key;
                }
                writeJson(ENERGY_KEY, next);
                btns.forEach(item => {
                  const active = item.key === applied;
                  item.el.className = active ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact';
                  item.el.setAttribute('aria-pressed', String(active));
                });
                showToast('Saved privately for ' + lane.label + ' ✓');
              }
            });
            btns.push({ key: st.key, el: btn });
            return btn;
          }))
        ]);
        return row;
      });

      cardBody.append(
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '🔒 Private Burnout Shield: ' }),
          el('span', { text: 'Doing things you are good at—but that wear you out right now—causes burnout. Tap straight down the list; anything marked Wears Me Down stays hidden from your Pitch In feed.' })
        ]),
        el('div', { class: 'data-list', id: 'v304-energy-list' }, energyRows),
        el('div', { class: 'field block-gap-sm' }, [
          el('label', { text: '🛡️ Invisible Barriers Right Now (Pastors & Care Leads Only — stops us from misreading a busy season)' }),
          makeMultiChips('barriers', ['Need Childcare to Plug In', 'Tight Transportation', 'Night / Rotating Shift Work', 'Physical Mobility Limits', 'Tight Gas / Grocery Margin'])
        ])
      );
    } else if (activeDeckCard === 3) {
      // CARD 4: Walked-This-Road, Relational Wiring & Upcoming 90-Day Transitions
      cardBody.append(
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '🛡️ Pastors & Care Leads Only: ' }),
          el('span', { text: 'What hard season have you walked through that helps you spot when someone else is carrying it? Only matched via Ask-First.' })
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Walked-This-Road Life Chapters' }),
          makeMultiChips('walkedRoads', ['Grief / Loss', 'Aging Parent Caregiver', 'Military / Veteran', 'Job Transition', 'New Baby / Postpartum', 'Chronic Illness', 'Special Needs Family', 'Divorce / Blended Family', 'Financial Reset'])
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'How I Prefer to Connect & Respond' }),
          makeSingleChips('relationalSetting', ['Solo / Behind-the-Scenes', '1-on-1 Coffee', 'Small Crew']),
          makeSingleChips('responseTiming', ['Planned Ahead', 'Rapid-Response in a Pinch']),
          makeSingleChips('supportNetwork', ['Nearby Family', 'Close Church Friend', 'Mostly Solo Right Now'])
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Any Big Chapter Coming in the Next 90 Days? (So we can pray or plan ahead)' }),
          makeMultiChips('upcoming90d', ['Baby Due', 'Upcoming Surgery', 'Retirement', 'Job Search', 'Deployment', 'Empty Nest', 'Moving'])
        ])
      );
    } else {
      // CARD 5: Tangible Lendables, Local Bridges & Dual 5 Closest Homes
      const ownerOpBtn = el('button', {
        type: 'button',
        id: 'v304-owner-operated-btn',
        class: 'chip-btn chip-compact' + (p.lendablesOwnerOperated ? ' is-active' : ''),
        text: p.lendablesOwnerOperated ? '✓ Power Tools & Vehicles: Owner-Operated Only (“I’ll bring it and help”)' : '○ Open to Direct Loan of Checked Gear',
        onClick: () => {
          const next = saveWholeLifeProfile({ lendablesOwnerOperated: !getWholeLifeProfile().lendablesOwnerOperated });
          ownerOpBtn.className = 'chip-btn chip-compact' + (next.lendablesOwnerOperated ? ' is-active' : '');
          ownerOpBtn.textContent = next.lendablesOwnerOperated ? '✓ Power Tools & Vehicles: Owner-Operated Only (“I’ll bring it and help”)' : '○ Open to Direct Loan of Checked Gear';
        }
      });

      cardBody.append(
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '🤝 Tangible Lendables & Local Bridges: ' }),
          el('span', { text: 'What’s sitting in your garage or closet you’d gladly lend a neighbor for a weekend—or what local workplace/school/agency bridge could help a family?' })
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Garage, Home & Mobility Lendables (Neighbor-to-Neighbor Understanding)' }),
          makeMultiChips('lendables', LENDABLE_ITEMS.map(x => x.label)),
          el('div', { class: 'block-gap-xs' }, [ownerOpBtn])
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: '🛡️ Gifts of Human Connection — Warm Local Bridges (Pastors & Care Leads Only)' }),
          makeMultiChips('localBridges', ['Hiring Manager / HR', 'Trustworthy Mechanic', 'Local School Staff', 'Hospital / Clinic Staff', 'VA / County Benefits', 'Housing / Landlord Connector'])
        ]),
        el('div', { class: 'card' }, [
          el('div', { class: 'wp-hero-top' }, [
            el('div', {}, [
              el('strong', { text: '🏡 Dual 5 Closest Homes Kit' }),
              el('p', { class: 'muted', text: 'Track your 5 physical street neighbors privately + opt into double-blind Porch Waves with your 5 closest same-church households.' })
            ]),
            el('button', {
              type: 'button',
              class: 'btn btn-emerald btn-sm',
              text: 'Open 5 Closest Homes →',
              onClick: () => {
                if (typeof onOpenBlockKit === 'function') onOpenBlockKit();
              }
            })
          ])
        ])
      );
    }

    const navFooter = el('div', { class: 'wp-hero-top block-gap-md' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '← Previous Card',
        disabled: activeDeckCard === 0 ? '' : undefined,
        onClick: () => {
          if (activeDeckCard > 0) { activeDeckCard--; draw(); }
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: activeDeckCard < 4 ? 'Save & Next Card →' : 'Finish Whole-Life Profile ✓',
        onClick: () => {
          saveWholeLifeProfile({});
          if (activeDeckCard < 4) {
            activeDeckCard++;
            draw();
          } else {
            showToast('Whole-Life Profile saved — Pitch In & Care Desk updated ✓');
            draw();
          }
        }
      })
    ]);

    host.append(header, pillNav, cardBody, navFooter);
  };

  draw();
  container.appendChild(host);
}

export function renderDualFiveClosestHomesSheet(container) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();
  const dna = getChurchDNA();
  const churchName = tenant?.name || dna.churchName || 'Your Church';
  let activeTab = 'street';

  const wrap = el('div', { class: 'data-list', id: 'v304-five-closest-homes' });

  const defaultStreet = () => [
    { slot: 'Next Door (Left)', names: '', note: '' },
    { slot: 'Next Door (Right)', names: '', note: '' },
    { slot: 'Directly Across', names: '', note: '' },
    { slot: 'Back / Behind Us', names: '', note: '' },
    { slot: 'Two Doors Down', names: '', note: '' }
  ];

  const draw = () => {
    clear(wrap);
    const p = getWholeLifeProfile();
    const streetHomes = readJson(STREET_HOMES_KEY, defaultStreet());
    const waveState = readJson(CHURCH_WAVES_KEY, { weekKey: '', sentIds: [], paused: false });
    const nowWeekKey = new Date().toISOString().slice(0, 10).slice(0, 7) + '-W' + Math.ceil(new Date().getDate() / 7);
    const weeklySent = waveState.weekKey === nowWeekKey ? (waveState.sentIds || []) : [];

    const tabs = el('div', { class: 'stack-row block-gap-xs' }, [
      el('button', {
        type: 'button',
        id: 'v304-tab-street',
        class: 'chip-btn chip-compact' + (activeTab === 'street' ? ' is-active' : ''),
        text: '🏡 5 Street Neighbors (Private)',
        onClick: () => { activeTab = 'street'; draw(); }
      }),
      el('button', {
        type: 'button',
        id: 'v304-tab-church',
        class: 'chip-btn chip-compact' + (activeTab === 'church' ? ' is-active' : ''),
        text: '⛪ 5 Closest Church Neighbors (Double-Blind)',
        onClick: () => { activeTab = 'church'; draw(); }
      })
    ]);

    wrap.appendChild(tabs);

    if (activeTab === 'street') {
      const list = el('div', { class: 'data-list block-gap-sm' });
      streetHomes.forEach((h, idx) => {
        const nameIn = el('input', { class: 'input', maxlength: '48', value: h.names || '', placeholder: 'First names / dog’s name' });
        const noteIn = el('input', { class: 'input', maxlength: '90', value: h.note || '', placeholder: 'Prayer note or helpful detail (stays on your phone)' });
        const saveRow = () => {
          const latest = readJson(STREET_HOMES_KEY, defaultStreet());
          latest[idx] = { slot: h.slot, names: nameIn.value.trim(), note: noteIn.value.trim() };
          writeJson(STREET_HOMES_KEY, latest);
        };
        nameIn.addEventListener('change', saveRow);
        noteIn.addEventListener('change', saveRow);
        list.appendChild(el('div', { class: 'card' }, [
          el('strong', { text: (idx + 1) + '. ' + h.slot }),
          el('div', { class: 'stack-row block-gap-xs' }, [nameIn, noteIn])
        ]));
      });

      wrap.append(
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '🔒 100% Private to Your Device: ' }),
          el('span', { text: 'Nothing here is ever uploaded. Jot names as you meet your 5 closest street homes, or print a friendly doorstep intro card.' })
        ]),
        list,
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '🖨️ Print Doorstep Neighbor Intro Card',
            onClick: () => openQuickCard({
              title: 'Hello From Down the Street!',
              subtitle: 'Friendly Neighbor Intro Card · Drop on a Doorstep Anytime',
              printable: true,
              items: [
                { label: 'Who We Are', detail: 'We live right on your block and wanted to say hi—no pitch, just neighbors looking out for each other.' },
                { label: 'Text Us Anytime For', detail: 'Grabbing a package while you’re away, borrowing a tool, jumping a car battery, or an extra cup of sugar.' },
                { label: 'Our Name & Cell', detail: '_______________________________________' }
              ]
            })
          })
        ])
      );
    } else {
      if (cfg.allowChurchNeighbors === false) {
        wrap.appendChild(el('div', { class: 'notice-bar' }, [
          el('strong', { text: 'Church-Wide Setting Paused: ' }),
          el('span', { text: churchName + ' currently has Same-Church Neighbor Matching turned off in Care Desk Setup.' })
        ]));
        return;
      }

      const optBtn = el('button', {
        type: 'button',
        id: 'v304-church-neighbors-optin-btn',
        class: p.optInChurchNeighbors ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
        text: p.optInChurchNeighbors ? 'Silent Pause / Opt Out' : 'Opt In to Double-Blind Porch Waves ✓',
        onClick: () => {
          const next = saveWholeLifeProfile({ optInChurchNeighbors: !getWholeLifeProfile().optInChurchNeighbors });
          showToast(next.optInChurchNeighbors ? 'Opted in — zero addresses or names are ever shown until you wave back ✓' : 'Paused — hidden from Same-Church Neighbor Waves ✓');
          draw();
        }
      });

      wrap.append(
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '🛡️ Privacy Shield (k ≥ 5 Coarse Area · Opt-In Only): ' }),
          el('span', { text: 'No map pins, no street addresses, and no names are ever shown unless both households wave back. Capped at 3 outbound Porch Waves/week with zero repeat nudges.' })
        ]),
        el('div', { class: 'wp-hero-top block-gap-xs' }, [
          el('span', { class: 'muted', text: p.optInChurchNeighbors ? ('Active · Weekly Porch Waves used: ' + weeklySent.length + '/3') : 'Currently OFF by default (your household is invisible here).' }),
          optBtn
        ])
      );

      if (p.optInChurchNeighbors) {
        const sampleNeighbors = [
          { id: 'cn_1', area: 'Same Neighborhood Area (Within ~2 mi)', service: '9:00 AM Service' },
          { id: 'cn_2', area: 'Same Neighborhood Area (Within ~2 mi)', service: '11:00 AM Service' },
          { id: 'cn_3', area: 'Same Neighborhood Area (Within ~2 mi)', service: 'Saturday / Midweek' },
          { id: 'cn_4', area: 'Same Neighborhood Area (Within ~2 mi)', service: '9:00 AM Service' },
          { id: 'cn_5', area: 'Same Neighborhood Area (Within ~2 mi)', service: '11:00 AM Service' }
        ];
        const cards = sampleNeighbors.map((n, i) => {
          const alreadySent = weeklySent.includes(n.id);
          const capHit = weeklySent.length >= 3 && !alreadySent;
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: churchName + ' Neighbor #' + (i + 1) }),
              el('p', { class: 'muted', text: n.area + ' · ' + n.service + ' · Name & street hidden until mutual wave' })
            ]),
            el('button', {
              type: 'button',
              class: alreadySent ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
              disabled: (alreadySent || capHit) ? '' : undefined,
              text: alreadySent ? 'Porch Wave Sent ✓' : (capHit ? 'Weekly Limit (3/3)' : 'Send Porch Wave 👋'),
              onClick: () => {
                const latestWave = readJson(CHURCH_WAVES_KEY, { weekKey: '', sentIds: [], paused: false });
                const curSent = latestWave.weekKey === nowWeekKey ? (latestWave.sentIds || []) : [];
                if (curSent.includes(n.id) || curSent.length >= 3) return;
                const nextSent = [...curSent, n.id];
                writeJson(CHURCH_WAVES_KEY, { weekKey: nowWeekKey, sentIds: nextSent, paused: false });
                showToast('Double-blind Porch Wave sent — their info stays private unless they wave back ✓');
                draw();
              }
            })
          ]);
        });
        wrap.appendChild(el('div', { class: 'data-list block-gap-sm', id: 'v304-church-neighbor-list' }, cards));
      }
    }
  };

  draw();
  container.appendChild(wrap);
}
