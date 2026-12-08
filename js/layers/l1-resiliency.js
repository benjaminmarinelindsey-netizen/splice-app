/**
 * Splice™ v19.8 — Resiliency & Growth Engine (l1-resiliency.js)
 * Covers: Life & Faith Shelf 9-Season Library (Q-94), Pastor-Approved Life & Faith Mentoring (Q-85),
 * Hold Onto Hope Crisis Scripture & Walked-That-Road (Q-90), 5-Check Storm Ready (Q-66),
 * On-Device Fridge Binder + Local Key-Holder (Q-70), Caregiver Battery (Q-25),
 * Tight Month? Dignity Gate (Q-26), Chronic-Care Flare with WA MHMDA Split Consent (Q-54/Q-95),
 * Severe Weather Roll Call (Q-29), Shared Milestones (Q-48), Weekend Message to Monday Action (Q-51),
 * and 2-Question Church Check-In (Q-52).
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getConfig, isIosNonStandalone,
  saveProfile, pushCareQueueItem, notify
} from '../core/state.js';
import { emitBus } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openUrgentConfirmSheet, closeShell } from '../core/shells.js';
import { openEmergencyFridgeBinder, openPeaceOfMindSheet } from './l1-accessibility.js';

const STORM_CHECK_KEY = 'splice_v196_storm_ready_5';
const MENTORING_KEY = 'splice_v196_life_faith_mentoring';
const ROLL_CALL_KEY = 'splice_v196_weather_roll_call';
const MILESTONES_KEY = 'splice_v196_shared_milestones';
const MONDAY_ACTION_KEY = 'splice_v196_monday_action';
const PULSE_CHECK_KEY = 'splice_v196_two_q_pulse';
const HOPE_LOG_KEY = 'splice_v196_look_back_grace';

export const NINE_SHELF_CATEGORIES = [
  'Exploring Jesus & Faith Foundations',
  'Grief & Loss',
  'Marriage & Family',
  'Anxiety & Mental Health',
  'Addiction & Recovery',
  'Finances & Work',
  'Caregiving & Aging',
  'Parenting & Teens',
  'Veterans & First Responders'
];

const CURATED_SHELF_ADDITIONS = [
  {
    id: 'sh_jesus_1',
    category: 'Exploring Jesus & Faith Foundations',
    title: 'Who Is Jesus & Why Grace Changes Everything',
    scriptureRef: 'John 3:16–17 · Romans 5:8 · Ephesians 2:8–9',
    summary: 'A clear, pressure-free overview of the Gospel for anyone asking honest questions about Jesus, forgiveness, and starting fresh.',
    counselorNote: 'Want to talk through questions over coffee? Request a zero-pressure conversation with a pastor anytime.'
  },
  {
    id: 'sh_vet_1',
    category: 'Veterans & First Responders',
    title: 'Carrying Invisible Weight After Service & Shift Work',
    scriptureRef: 'Psalm 91:1–2 · Isaiah 41:10 · Matthew 11:28',
    summary: 'Grounded encouragement for veterans, law enforcement, firefighters, EMTs, and dispatchers navigating transition or hypervigilance.',
    counselorNote: 'Independent Regional Resource: VA Veterans Crisis Line (Dial 988 then Press 1) & state-licensed trauma-informed clinicians.'
  },
  {
    id: 'sh_caregiver_1',
    category: 'Caregiving & Aging',
    title: 'Sustaining Strength When Caring for Aging Parents or Chronic Illness',
    scriptureRef: 'Isaiah 40:29–31 · 2 Corinthians 12:9',
    summary: 'Practical rhythms for respite, sibling communication, and releasing guilt when you cannot do everything alone.',
    counselorNote: 'Independent Regional Resource: County Area Agency on Aging & Eldercare Locator (1-800-677-1116).'
  }
];

// Public-domain / open-license Scripture anchors (zero copyrighted translation text)
const HOPE_ANCHOR_CARDS = [
  { id: 'hp_fear', label: 'When Fear Won’t Let Go', ref: 'Isaiah 41:10 & Psalm 46:1 (WEB)', prompt: 'God is your refuge and strength right now. Breathe slowly and focus only on the next 60 minutes.' },
  { id: 'hp_grief', label: 'When Grief Feels Heavy', ref: 'Psalm 34:18 & Revelation 21:4 (WEB)', prompt: 'The Lord is near to the brokenhearted. Tears are not weakness; let your church carry the logistics today.' },
  { id: 'hp_exhausted', label: 'When You Are Too Tired to Pray', ref: 'Romans 8:26 & Matthew 11:28 (WEB)', prompt: 'The Holy Spirit intercedes even when words run out. Rest in Christ’s finished work today.' },
  { id: 'hp_waiting', label: 'When Waiting for Answers', ref: 'Psalm 27:14 & Lamentations 3:22–23 (WEB)', prompt: 'His mercies are new every morning. Take one small faithful step today and leave tomorrow in His hands.' }
];

const STORM_FIVE_CHECKS = [
  { id: 'st_heat', label: '1. Safe Backup Heat / Warmth Plan (or Neighbor Warm Room Identified)' },
  { id: 'st_power', label: '2. Flashlights, Charged Power Bank & 72-Hour Water / Pantry Basics' },
  { id: 'st_meds', label: '3. 7-Day Essential Medications & Written Emergency Contact Card' },
  { id: 'st_snow', label: '4. Driveway / Sidewalk Snow & Medical-Access Plan Confirmed' },
  { id: 'st_binder', label: '5. On-Device Emergency Fridge Binder Printed & Trusted Key-Holder Noted' }
];

// ===== Q-90: HOLD ONTO HOPE DRAWER =====
export function openHoldOntoHopeDrawer() {
  let selectedId = HOPE_ANCHOR_CARDS[0].id;
  const cardHost = el('div', { class: 'data-list block-gap-sm' });
  const graceIn = el('input', { class: 'input', maxlength: '140', placeholder: 'Optional 1-line Look-Back Grace Log: One small mercy I noticed today…' });

  const renderAnchor = () => {
    clear(cardHost);
    const active = HOPE_ANCHOR_CARDS.find(c => c.id === selectedId) || HOPE_ANCHOR_CARDS[0];
    cardHost.appendChild(el('div', { class: 'brief-box' }, [
      el('strong', { text: `${active.label} · ${active.ref}` }),
      el('p', { class: 'block-gap-sm', text: active.prompt }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: '🔊 Read Aloud',
          onClick: () => {
            if ('speechSynthesis' in window) {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance(`${active.label}. ${active.ref}. ${active.prompt}`);
              window.speechSynthesis.speak(u);
            }
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Walked-That-Road Connection',
          onClick: () => {
            pushCareQueueItem({
              label: `Walked-That-Road Hope Pairing Requested (${active.label})`,
              tier: 'Ordained Pastor / Care Lead',
              category: 'care'
            });
            showToast('Requested quietly — a pastor will check in before making any double-blind peer intro.');
          }
        })
      ])
    ]));
  };

  const chips = el('div', { class: 'chip-row' }, HOPE_ANCHOR_CARDS.map(c =>
    el('button', {
      type: 'button',
      class: 'chip-btn',
      'aria-pressed': String(c.id === selectedId),
      text: c.label,
      onClick: () => {
        selectedId = c.id;
        [...chips.children].forEach((btn, idx) => btn.setAttribute('aria-pressed', String(HOPE_ANCHOR_CARDS[idx].id === selectedId)));
        renderAnchor();
      }
    })
  ));
  renderAnchor();

  const mercies = idbGet(HOPE_LOG_KEY, []);

  openSheet({
    title: 'Hold Onto Hope (Storm & Recovery Companion)',
    subtitle: 'One day at a time · Scripture anchors, audio comfort & private Look-Back Grace Log',
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        chips,
        cardHost,
        el('div', { class: 'stack-row block-gap-sm' }, [
          graceIn,
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Save Mercy',
            onClick: () => {
              const txt = graceIn.value.trim();
              if (!txt) return;
              const next = [{ date: new Date().toLocaleDateString(), text: txt }, ...mercies].slice(0, 20);
              idbSet(HOPE_LOG_KEY, next);
              graceIn.value = '';
              showToast('Saved privately to your on-device Look-Back Grace Log.');
            }
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Close',
        onClick: () => {
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
          closeShell(true);
        }
      })
    ]
  });
}

// ===== Q-85: PASTOR-APPROVED LIFE & FAITH MENTORING =====
function openLifeFaithMentoringSheet() {
  const trackSel = el('select', { class: 'select', 'aria-label': 'Mentoring track' }, [
    el('option', { value: 'New in Faith & Foundations', text: '1. New in Faith & Foundations (6-Month Track)' }),
    el('option', { value: 'Marriage & Family Rhythm', text: '2. Marriage & Family Rhythm (Couples-to-Couples)' }),
    el('option', { value: 'Life, Work & Fatherhood/Motherhood', text: '3. Life, Work & Parenting Transition' }),
    el('option', { value: 'Walking Through Hardship Steadily', text: '4. Walking Through Hardship Steadily' })
  ]);
  const formatSel = el('select', { class: 'select', 'aria-label': 'Pairing preference' }, [
    el('option', { value: 'same_gender', text: 'Same-Gender 1-on-1 Mentoring (Default)' }),
    el('option', { value: 'couples', text: 'Couples-to-Couples Mentoring' })
  ]);
  const covenantCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Life & Faith Mentoring (Pastor-Approved)',
    subtitle: 'Structured 6-month discipleship pairing · Screened & approved by pastors/elders',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Clear Boundary Agreement: Splice mentors are vetted, mature believers offering biblical encouragement and life wisdom — NOT licensed therapists, doctors, lawyers, or financial advisors. Zero unproxied under-18 pairings, and mandatory child/vulnerable-adult reporting laws always apply.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Choose a 6-Month Track' }), trackSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Pairing Format' }), formatSel]),
        el('label', { class: 'check-tile' }, [
          covenantCb,
          el('span', { text: 'I am 18+ and understand this is peer/biblical mentoring (not clinical counseling) with a 90-day check-in and 6-month renewal.' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Request Pastor-Approved Match ✓',
        onClick: () => {
          if (!covenantCb.checked) { showToast('Please check the 18+ peer-mentoring acknowledgment first.'); return; }
          const reqs = idbGet(MENTORING_KEY, []);
          reqs.unshift({
            id: `lfm_${Date.now()}`,
            track: trackSel.value,
            format: formatSel.value,
            status: 'Pending Pastor Approval',
            createdAt: new Date().toISOString().slice(0, 10)
          });
          idbSet(MENTORING_KEY, reqs.slice(0, 20));
          pushCareQueueItem({
            label: `Life & Faith Mentoring Request: ${trackSel.value} (${formatSel.value === 'couples' ? 'Couples' : 'Same-Gender'})`,
            tier: 'Ordained Pastor / Ministry Lead Approval',
            category: 'mentor'
          });
          closeShell(true);
          showToast('Request sent to Pastors for vetted mentor pairing.');
          notify();
        }
      })
    ]
  });
}

// ===== Q-54 & Q-95: CHRONIC-CARE FLARE WITH WA MHMDA SPLIT CONSENT =====
function openChronicFlareSheet() {
  const p = state.profile;
  const savePrivateCb = el('input', { type: 'checkbox', checked: Boolean(p.consentHealthSave) });
  const shareHelpersCb = el('input', { type: 'checkbox', checked: Boolean(p.consentHealthShare) });
  const flareNoteIn = el('input', {
    class: 'input',
    placeholder: 'Practical support only (e.g., "Porch meal drop + dog walk this week; no knocking")'
  });

  openSheet({
    title: 'Chronic-Care Flare & Low-Energy Support',
    subtitle: '1-tap practical care without re-explaining your whole story (WA MHMDA & 50-state privacy protected)',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Your Privacy Control: Health & recovery notes are strictly optional, never sold or geofenced, and can be wiped anytime in Alerts & Boundaries.'
        }),
        el('label', { class: 'check-tile' }, [
          savePrivateCb,
          el('span', { text: 'Consent 1 (Optional): Save my flare/mobility preference privately on my Care Card.' })
        ]),
        el('label', { class: 'check-tile' }, [
          shareHelpersCb,
          el('span', { text: 'Consent 2 (Separate Opt-In): Share practical porch/allergy instructions with assigned Care Leads & Helpers.' })
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'What Would Help Most Right Now?' }), flareNoteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Activate Quiet Flare Care ✓',
        onClick: () => {
          p.consentHealthSave = savePrivateCb.checked;
          p.consentHealthShare = shareHelpersCb.checked;
          p.lowEnergyDay = true;
          saveProfile();
          pushCareQueueItem({
            label: `Chronic-Care Flare Support (Low-Energy Porch Drop): ${flareNoteIn.value.trim() || 'Meals & errands check-in'}`,
            tier: 'Care Team Quiet Support',
            category: 'meals'
          });
          closeShell(true);
          showToast('Low-Energy Flare Care activated — porch-drop only, zero knocking.');
          notify();
        }
      })
    ]
  });
}

// ===== MAIN RENDERER FOR RESILIENCY & GROWTH =====
export function renderResiliencyAndGrowthSuite(container) {
  const cfg = getConfig();
  const p = state.profile;
  const stormState = idbGet(STORM_CHECK_KEY, { st_heat: true });
  const stormDone = STORM_FIVE_CHECKS.filter(c => Boolean(stormState[c.id])).length;
  const rollCall = idbGet(ROLL_CALL_KEY, { status: 'unset', updatedAt: '' });
  const mondayAction = idbGet(MONDAY_ACTION_KEY, { selected: '' });
  const pulseSaved = idbGet(PULSE_CHECK_KEY, { q1: '', q2: '' });
  const mentoringList = idbGet(MENTORING_KEY, []);

  // 1. Severe Weather Roll Call (surfaces prominently when surge/storm active, or accessible quietly anytime)
  if (cfg.disasterSurgeActive || rollCall.status !== 'unset') {
    container.appendChild(el('div', { class: 'surge-banner' }, [
      el('div', {}, [
        el('strong', { text: '⛈️ Severe Weather & Outage Roll Call (72-Hr Auto-Clear)' }),
        el('p', { class: 'muted', text: rollCall.status === 'unset' ? 'Let your Care Team know if your household is safe or needs generator/snow/medical backup.' : `Current Status: ${rollCall.status} (${rollCall.updatedAt})` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: rollCall.status === 'Safe ✓' ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: 'I Am Safe ✓',
          onClick: () => {
            idbSet(ROLL_CALL_KEY, { status: 'Safe ✓', updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
            showToast('Marked Safe ✓ — thank you for checking in.');
            notify();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-rose btn-sm',
          text: 'Need Help Now',
          onClick: () => {
            openUrgentConfirmSheet({
              title: 'Send Urgent Weather Help Request?',
              summary: 'Flags your household on the Severe Weather Roll Call for generator, warmth, snow, or medical backup.',
              warning: 'For life-threatening emergencies, always call 911 first. Confirming notifies the On-Call Care Team immediately.',
              confirmLabel: 'Send Urgent Weather Alert',
              onConfirm: () => {
                idbSet(ROLL_CALL_KEY, { status: 'Need Help', updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
                pushCareQueueItem({ label: 'URGENT Weather Roll Call: Household Needs Backup', tier: 'On-Call Care Team', category: 'crisis' });
                showToast('Urgent weather check-in routed to On-Call Care Team!');
                notify();
              }
            });
          }
        })
      ])
    ]));
  }

  // 2. Resiliency Track: 5-Check Storm Ready, Family Emergency Binders, Caregiver Battery, Tight Month? & Flare
  const keyHolderCb = el('input', { type: 'checkbox', checked: Boolean(p.hasLocalKeyHolder) });
  keyHolderCb.addEventListener('change', () => {
    p.hasLocalKeyHolder = keyHolderCb.checked;
    saveProfile();
    showToast(keyHolderCb.checked ? 'Local Key-Holder noted (keep exact name & key in your on-device Fridge Binder).' : 'Updated.');
  });

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Resiliency Track · Storm Ready, Caregiver Battery & Practical Bridges' }),
        el('p', { class: 'muted', text: 'Prepare before storms hit, protect exhausted caregivers, and ask for help with dignity.' })
      ]),
      el('span', { class: stormDone === 5 ? 'badge badge-emerald' : 'badge badge-amber', text: `Storm Ready: ${stormDone}/5` })
    ]),
    isIosNonStandalone()
      ? el('div', {
          class: 'notice-bar notice-amber block-gap-sm',
          text: 'iPhone Tip: Print or Save as PDF (Recommended) — Apple Safari clears un-installed browser data after 7 quiet days. Add Splice to your Home Screen to protect on-device binders.'
        })
      : null,
    el('div', { class: 'check-grid block-gap-sm' }, STORM_FIVE_CHECKS.map(chk => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(stormState[chk.id]) });
      cb.addEventListener('change', () => {
        stormState[chk.id] = cb.checked;
        idbSet(STORM_CHECK_KEY, stormState);
        notify();
      });
      return el('label', { class: 'check-tile' }, [cb, el('span', { text: chk.label })]);
    })),
    el('label', { class: 'check-tile block-gap-sm' }, [
      keyHolderCb,
      el('span', { text: 'Local Trusted Key-Holder Confirmed: A neighbor or family member has a spare key for wellness/EMS checks (stored 100% on-device in your Fridge Binder, never on church servers).' })
    ]),
    el('div', { class: 'stack-row block-gap-md' }, [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '🧊 Emergency Fridge Binder', onClick: openEmergencyFridgeBinder }),
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '🕊️ Peace of Mind Sheet', onClick: openPeaceOfMindSheet }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '🕯️ Hold Onto Hope Drawer', onClick: openHoldOntoHopeDrawer }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🩺 Chronic-Care Flare (1-Tap)', onClick: openChronicFlareSheet }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '🔋 Caregiver Battery Low',
        onClick: () => {
          pushCareQueueItem({ label: 'Caregiver Battery Low — 2–4 Hr Respite / Meal Check-In', tier: 'Care Team Respite', category: 'care' });
          showToast('Care Team notified quietly to arrange a caregiver breather.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '💛 Tight Month? (Groceries / Bills)',
        onClick: () => {
          pushCareQueueItem({ label: 'Tight Month Quiet Check-In (Groceries / Utility Bridge)', tier: 'Care Fund / Deacon Review', category: 'finance' });
          showToast('Sent privately to Care Leads — zero shame, zero public board.');
        }
      })
    ])
  ].filter(Boolean)));

  // 3. Pastor-Approved Life & Faith Mentoring + Weekend Message to Monday Action + 2-Question Check-In
  const mondayOptions = [
    'Pray for & bless 1 neighbor on my block this week',
    'Offer 1 Open Seat or invite a newcomer to coffee',
    'Cover 1 practical favor or meal drop',
    'Take an unhurried Sabbath & read Scripture with a friend'
  ];

  const milestones = idbGet(MILESTONES_KEY, [
    { id: 'ms1', label: 'First Sunday Visit → Joined Northside Small Group', date: 'Fall 2026' },
    { id: 'ms2', label: 'Served First Porch Meal Drop', date: 'Nov 2026' }
  ]);

  container.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Life & Faith Mentoring (Pastor-Approved)' }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Request Mentor', onClick: openLifeFaithMentoringSheet })
      ]),
      el('p', { class: 'muted', text: '6-month relational discipleship pairings vetted and approved by pastors/elders (18+ peer mentoring).' }),
      mentoringList.length
        ? el('div', { class: 'data-list block-gap-sm' }, mentoringList.slice(0, 2).map(m =>
            el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: m.track }),
                el('p', { class: 'muted', text: `${m.status} · ${m.createdAt}` })
              ]),
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Bring in a Pastor',
                onClick: () => {
                  pushCareQueueItem({ label: `Mentoring Escalation: Bring in a Pastor (${m.track})`, tier: 'Ordained Pastor', category: 'pastor' });
                  showToast('Private note sent to an Ordained Pastor to step alongside you.');
                }
              })
            ])
          ))
        : el('p', { class: 'muted block-gap-sm', text: 'No active mentoring track yet — tap "+ Request Mentor" to start a 6-month walk.' }),
      el('strong', { class: 'block-gap-md', text: 'Shared Faith & Care Milestones' }),
      el('div', { class: 'data-list block-gap-sm' }, milestones.map(ms =>
        el('div', { class: 'data-row' }, [
          el('span', { text: ms.label }),
          el('span', { class: 'badge badge-emerald', text: ms.date })
        ])
      ))
    ]),
    el('div', { class: 'card' }, [
      el('h2', { text: 'Weekend Message → Monday Action' }),
      el('p', { class: 'muted', text: 'Turn Sunday’s message into one concrete, zero-guilt step on Monday morning:' }),
      el('div', { class: 'chip-row block-gap-sm' }, mondayOptions.map(opt =>
        el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(mondayAction.selected === opt),
          text: mondayAction.selected === opt ? `${opt} ✓` : opt,
          onClick: () => {
            idbSet(MONDAY_ACTION_KEY, { selected: opt, date: new Date().toISOString().slice(0, 10) });
            emitBus('monday_action_picked', { action: opt });
            showToast('Monday Action saved!');
            notify();
          }
        })
      )),
      el('strong', { class: 'block-gap-md', text: '2-Question Church Check-In (Anonymous Aggregate)' }),
      el('p', { class: 'muted', text: 'Helps elders spot silent barriers without singling anyone out:' }),
      el('div', { class: 'chip-row block-gap-sm' }, [
        'Connected & Supported ✓',
        'Schedule / Shift Conflict',
        'Hard to Find a Group',
        'Walking Through a Heavy Season'
      ].map(ans =>
        el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(pulseSaved.q1 === ans),
          text: pulseSaved.q1 === ans ? `${ans} ✓` : ans,
          onClick: () => {
            idbSet(PULSE_CHECK_KEY, { q1: ans, updatedAt: new Date().toISOString().slice(0, 10) });
            showToast('Anonymous 2-question check-in recorded — thank you!');
            notify();
          }
        })
      ))
    ])
  ]));

  // 4. Expanded 9-Season Life & Faith Shelf Quick Directory (Complements data/faith_shelf.json)
  const shelfCatSel = el('select', { class: 'select', 'aria-label': 'Browse all 9 Life & Faith Shelf seasons' }, [
    el('option', { value: 'All', text: 'All 9 Life & Faith Seasons' }),
    ...NINE_SHELF_CATEGORIES.map(c => el('option', { value: c, text: c }))
  ]);
  const shelfExtrasHost = el('div', { class: 'data-list block-gap-sm' });
  const drawExtras = () => {
    clear(shelfExtrasHost);
    const filter = shelfCatSel.value;
    const rows = filter === 'All' ? CURATED_SHELF_ADDITIONS : CURATED_SHELF_ADDITIONS.filter(x => x.category === filter);
    if (!rows.length) {
      shelfExtrasHost.appendChild(el('p', { class: 'muted', text: 'Use the Life & Faith Shelf card above to read guides in this season.' }));
      return;
    }
    for (const item of rows) {
      shelfExtrasHost.appendChild(el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: item.title }),
            el('span', { class: 'badge badge-harbor', text: item.category })
          ]),
          el('p', { class: 'muted', text: `${item.scriptureRef} · ${item.summary}` }),
          el('p', { class: 'muted', text: item.counselorNote })
        ])
      ]));
    }
  };
  shelfCatSel.addEventListener('change', drawExtras);
  drawExtras();

  container.appendChild(el('div', { class: 'card card-harbor block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '9-Season Life & Faith Shelf Directory & Independent Referrals' }),
        el('p', { class: 'muted', text: 'State-licensed providers listed are independent of this church — verify credentials and insurance directly.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: '9 Seasons' })
    ]),
    shelfCatSel,
    shelfExtrasHost
  ]));
}