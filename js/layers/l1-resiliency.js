import { openZeroKnowledgeBinderSheet } from './w3-emergency-binder.js';
import { renderZeroKnowledgeBinderCard } from './w3-emergency-binder.js';
import { renderOfflineStormPackCard } from './w6-storm-print-kit.js';
/**
 * Splice™ v20.2 — Household Readiness, Unified Peace-of-Mind Binder & Resiliency Suite (Step 2B-3)
 * Preserves all v19.6–v20.1 exports and canonical hooks while adding:
 *  - Unified Household Peace-of-Mind Binder (Fridge Sheet + 15-Min Home Video Walk + Legacy Wishes + 1-Tap Backup)
 *  - ?embed=1 Church App Tab WebView awareness
 *  - Warm plain-English copy scrub (zero inline styles, zero innerHTML)
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, getTerm, isPlaceholderPhone,
  isIosNonStandalone, isEmbeddedAppMode,
  saveProfile, pushCareQueueItem, notify
} from '../core/state.js';
import { spotArt } from '../core/art.js';
import { emitBus } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openUrgentConfirmSheet, closeShell } from '../core/shells.js';
import { openEmergencyFridgeBinder, openPeaceOfMindSheet } from './l1-accessibility.js';

const FRIDGE_KEY = 'splice_v194_emergency_fridge_binder';
const PEACE_OF_MIND_KEY = 'splice_v197_peace_of_mind';
const VIDEO_WALK_KEY = 'splice_v202_home_video_walk';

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
    summary: 'A clear, pressure-free overview of the Christian faith for anyone asking honest questions about Jesus, forgiveness, and starting fresh.',
    counselorNote: 'Want to talk through questions over coffee? Request an unhurried conversation with a pastor anytime.'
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
    summary: 'Practical tips for caregiver breaks, family teamwork, and avoiding burnout when one household cannot carry everything alone.',
    counselorNote: 'Independent Regional Resource: County Area Agency on Aging & Eldercare Locator (1-800-677-1116).'
  }
];

const HOPE_ANCHOR_CARDS = [
  { id: 'hp_fear', label: 'When Fear Won’t Let Go', ref: 'Isaiah 41:10 & Psalm 46:1 (WEB)', prompt: 'God is your refuge and strength right now. Breathe slowly and focus only on the next 60 minutes.' },
  { id: 'hp_grief', label: 'When Grief Feels Heavy', ref: 'Psalm 34:18 & Revelation 21:4 (WEB)', prompt: 'The Lord is near to the brokenhearted. Let trusted neighbors carry the errands while you rest today.' },
  { id: 'hp_exhausted', label: 'When You Are Too Tired to Pray', ref: 'Romans 8:26 & Matthew 11:28 (WEB)', prompt: 'The Holy Spirit intercedes even when words run out. Rest in Christ’s finished work today.' },
  { id: 'hp_waiting', label: 'When Waiting for Answers', ref: 'Psalm 27:14 & Lamentations 3:22–23 (WEB)', prompt: 'His mercies are new every morning. Take one small faithful step today and leave tomorrow in His hands.' }
];

const STORM_FIVE_CHECKS = [
  { id: 'st_heat', label: '1. Safe Backup Heat Plan (or Trusted Neighbor Warm Room Identified)' },
  { id: 'st_power', label: '2. Flashlights, Charged Power Bank & 72-Hour Water / Pantry Basics' },
  { id: 'st_meds', label: '3. 7-Day Essential Medications & Printed Emergency Contact Card' },
  { id: 'st_snow', label: '4. Driveway, Sidewalk & Medical-Access Plan Confirmed' },
  { id: 'st_binder', label: '5. Household Peace-of-Mind Binder Printed & Trusted Key-Holder Noted' }
];

const HOME_VIDEO_WALK_STEPS = [
  { id: 'vw_exterior', label: '1. Exterior, Roofline, Windows & Outbuildings (Slow 360° Walk Outside)' },
  { id: 'vw_kitchen', label: '2. Kitchen, Major Appliances & Pantry Cabinets (Open Doors Briefly)' },
  { id: 'vw_living', label: '3. Living Spaces, Bedrooms, Closets & Everyday Furniture' },
  { id: 'vw_mech', label: '4. Heating/Cooling Unit, Water Heater, Shutoffs & Electrical Panel Serial Plates' },
  { id: 'vw_garage', label: '5. Garage / Storage, Tools, Lawn/Storm Gear & Bicycles (Read Brand/Model Out Loud)' },
  { id: 'vw_cloud', label: '6. Saved Video to Personal Cloud / Off-Site USB Drive (Never Uploaded to Splice)' }
];

function loadLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveLocalJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

// ===== UNIFIED HOUSEHOLD PEACE-OF-MIND BINDER (100% ON-DEVICE + 1-TAP BACKUP) =====
export function openHouseholdPeaceOfMindBinder(initialSection = 'fridge') {
  if (initialSection) { openZeroKnowledgeBinderSheet(); return; }
  const tenant = getTenant();
  let activeTab = ['fridge', 'video', 'legacy'].includes(initialSection) ? initialSection : 'fridge';

  const fridgeData = loadLocalJson(FRIDGE_KEY, {
    householdName: '',
    emergencyContacts: '',
    familySafeWord: '',
    allergiesMeds: '',
    shutoffsAndPets: '',
    hospitalAndDoctor: '',
    pastorOrNeighbor: ''
  });

  const legacyData = loadLocalJson(PEACE_OF_MIND_KEY, {
    directiveLocation: '',
    healthcareProxy: '',
    pastorToCall: '',
    favoriteScripturesHymns: '',
    familyWishes: ''
  });

  const videoWalkData = loadLocalJson(VIDEO_WALK_KEY, {
    checks: {},
    recordedDate: '',
    savedWhereNote: ''
  });

  const exportBinderBackupJson = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      storageGuarantee: '100% On-Device Personal Household Binder — Never Uploaded to Splice Servers',
      fridgeEmergencySheet: fridgeData,
      homeInventoryVideoWalk: videoWalkData,
      legacyAndServiceWishes: legacyData
    };
    const blob = new Blob([`${JSON.stringify(snapshot, null, 2)}\n`], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `splice-household-binder-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('Downloaded local backup of your Household Peace-of-Mind Binder.');
  };

  const wipeAllBinderData = () => {
    try {
      localStorage.removeItem(FRIDGE_KEY);
      localStorage.removeItem(PEACE_OF_MIND_KEY);
      localStorage.removeItem(VIDEO_WALK_KEY);
    } catch { /* ignore */ }
  };

  const host = el('div', { class: 'data-list' });

  const makeBoundInput = (storeObj, storageKey, fieldKey, label, placeholder, multi = false) => {
    const inp = multi
      ? el('textarea', { class: 'textarea', placeholder })
      : el('input', { class: 'input', value: storeObj[fieldKey] || '', placeholder });
    if (multi) inp.value = storeObj[fieldKey] || '';
    inp.addEventListener('input', () => {
      storeObj[fieldKey] = inp.value;
      saveLocalJson(storageKey, storeObj);
    });
    return el('div', { class: 'field' }, [el('label', { text: label }), inp]);
  };

  const draw = () => {
    clear(host);
    const walkCount = HOME_VIDEO_WALK_STEPS.filter(s => Boolean(videoWalkData.checks?.[s.id])).length;

    host.appendChild(el('div', { class: 'notice-bar notice-emerald' }, [
      el('strong', { text: '100% On-Device Privacy Lock: ' }),
      el('span', {
        text: 'Nothing typed in this binder is ever sent to church servers. Print a paper copy for your home folder or save a backup copy right to your phone or computer.'
      })
    ]));

    const tabBar = el('div', { class: 'stage-tabs' }, [
      { id: 'fridge', label: '1. Fridge Emergency & Safe Word' },
      { id: 'video', label: `2. 15-Min Home Video Walk (${walkCount}/6)` },
      { id: 'legacy', label: '3. Legacy & Service Wishes' }
    ].map(tab =>
      el('button', {
        type: 'button',
        class: activeTab === tab.id ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
        text: tab.label,
        onClick: () => { activeTab = tab.id; draw(); }
      })
    ));
    host.appendChild(tabBar);

    if (activeTab === 'fridge') {
      host.appendChild(el('div', { class: 'fridge-binder-grid' }, [
        el('div', { class: 'fridge-box' }, [
          el('strong', { text: 'Household, Emergency Contacts & Family Safe Word' }),
          makeBoundInput(fridgeData, FRIDGE_KEY, 'householdName', 'Household Name & Street Address', 'e.g., Lindsey Home · 123 Oak Ln'),
          makeBoundInput(fridgeData, FRIDGE_KEY, 'emergencyContacts', 'Emergency Contacts (2 Family / Neighbors)', 'Name + Mobile (1) & (2)', true),
          makeBoundInput(fridgeData, FRIDGE_KEY, 'familySafeWord', 'Family Safe Word (AI Voice-Scam Shield)', 'Secret word for urgent calls — if caller cannot give it, hang up & dial saved number')
        ]),
        el('div', { class: 'fridge-box' }, [
          el('strong', { text: 'Critical Allergies, Meds & Preferred Hospital' }),
          makeBoundInput(fridgeData, FRIDGE_KEY, 'allergiesMeds', 'Critical Allergies & Key Meds (Optional)', 'e.g., Penicillin allergy · EpiPen in kitchen drawer', true),
          makeBoundInput(fridgeData, FRIDGE_KEY, 'hospitalAndDoctor', 'Preferred Hospital / Clinic', 'e.g., Northside Regional Hospital · Primary Clinic')
        ]),
        el('div', { class: 'fridge-box' }, [
          el('strong', { text: 'Utility Shutoffs, Pets & Key-Holder Reminder' }),
          makeBoundInput(fridgeData, FRIDGE_KEY, 'shutoffsAndPets', 'Water/Gas Shutoff, Pets & Key-Holder Note', 'e.g., Main water valve under stairs; spare key with neighbor Tom', true),
          makeBoundInput(fridgeData, FRIDGE_KEY, 'pastorOrNeighbor', 'Church Care Contact', isPlaceholderPhone(tenant.carePhone) ? `${tenant.name} Care Desk` : `${tenant.name} · ${tenant.carePhone}`)
        ])
      ]));
      return;
    }

    if (activeTab === 'video') {
      const dateIn = el('input', {
        type: 'date',
        class: 'input',
        value: videoWalkData.recordedDate || '',
        'aria-label': 'Date video walk was recorded'
      });
      dateIn.addEventListener('change', () => {
        videoWalkData.recordedDate = dateIn.value;
        saveLocalJson(VIDEO_WALK_KEY, videoWalkData);
      });

      const whereIn = el('input', {
        class: 'input',
        value: videoWalkData.savedWhereNote || '',
        placeholder: 'Where YOU stored the video (e.g., Google Photos "Home 2026" album + fireproof USB)'
      });
      whereIn.addEventListener('input', () => {
        videoWalkData.savedWhereNote = whereIn.value;
        saveLocalJson(VIDEO_WALK_KEY, videoWalkData);
      });

      host.appendChild(el('div', { class: 'brief-box' }, [
        el('strong', { text: '15-Minute Home Inventory Video Walk (Insurance Proof Before Fire or Storm)' }),
        el('p', {
          class: 'muted block-gap-sm',
          text: 'Open your phone’s normal Camera app, walk slowly through each area below narrating brands and serial plates out loud, and back that video up to your own cloud or USB drive. Never upload home videos into Splice.'
        }),
        el('div', { class: 'check-grid block-gap-sm' }, HOME_VIDEO_WALK_STEPS.map(step => {
          const cb = el('input', { type: 'checkbox', checked: Boolean(videoWalkData.checks?.[step.id]) });
          cb.addEventListener('change', () => {
            videoWalkData.checks = videoWalkData.checks || {};
            videoWalkData.checks[step.id] = cb.checked;
            saveLocalJson(VIDEO_WALK_KEY, videoWalkData);
            draw();
          });
          return el('label', { class: 'check-tile' }, [cb, el('span', { text: step.label })]);
        })),
        el('div', { class: 'cols-2 card-grid block-gap-md' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Date Last Recorded' }), dateIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Where My Video Copy Lives (Reminder Note)' }), whereIn])
        ])
      ]));
      return;
    }

    // Tab 3: Legacy, Documents & Memorial Service Wishes
    host.appendChild(el('div', { class: 'notice-bar notice-amber' }, [
      el('span', {
        text: 'Personal Family Notes Only: Helps loved ones locate your legal binder and honor comforting Scriptures or hymns without guesswork. Not a legal will or advance directive.'
      })
    ]));
    host.appendChild(el('div', { class: 'data-list' }, [
      makeBoundInput(legacyData, PEACE_OF_MIND_KEY, 'directiveLocation', 'Where My Will, Insurance & Healthcare Directive Folder Is Kept', 'e.g., Fireproof lockbox on top shelf of home office closet'),
      makeBoundInput(legacyData, PEACE_OF_MIND_KEY, 'healthcareProxy', 'Named Healthcare Agent & Family Point Person', 'Name & mobile number'),
      makeBoundInput(legacyData, PEACE_OF_MIND_KEY, 'pastorToCall', 'Pastor or Elder to Contact', 'Name & church'),
      makeBoundInput(legacyData, PEACE_OF_MIND_KEY, 'favoriteScripturesHymns', 'Favorite Scriptures, Psalms & Hymns', 'e.g., Psalm 23, Romans 8:38–39, Great Is Thy Faithfulness', true),
      makeBoundInput(legacyData, PEACE_OF_MIND_KEY, 'familyWishes', 'Simple Notes for Family & Service', 'Preferences or encouraging words to spare loved ones guesswork in a tender week…', true)
    ]));
  };

  draw();

  openSheet({
    title: 'Household Peace-of-Mind Binder (100% On-Device)',
    subtitle: 'Fridge Emergency Sheet · 15-Min Home Video Walk · Legacy & Service Wishes',
    wakeLock: true,
    bodyNodes: [host],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Print & Clear Shared Device',
        onClick: () => {
          window.print();
          wipeAllBinderData();
          closeShell(true);
          showToast('Printed & cleared from this browser.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Save Backup Copy',
        onClick: exportBinderBackupJson
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Print / Save PDF',
        onClick: () => window.print()
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Done ✓',
        onClick: () => {
          closeShell(true);
          showToast('Saved locally on this device.');
        }
      })
    ]
  });
}

// ===== Q-90: HOLD ONTO HOPE DRAWER =====
export function openHoldOntoHopeDrawer() {
  let selectedId = HOPE_ANCHOR_CARDS[0].id;
  const cardHost = el('div', { class: 'data-list block-gap-sm' });
  const graceIn = el('input', {
    class: 'input',
    maxlength: '140',
    placeholder: 'Optional 1-line Look-Back Grace Note: One small mercy I noticed today…'
  });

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
          text: 'Talk With Someone Who Walked This Road',
          onClick: () => {
            pushCareQueueItem({
              label: `Walked-This-Road Hope Pairing Requested (${active.label})`,
              tier: 'Ordained Pastor / Care Lead',
              category: 'care'
            });
            showToast('Requested quietly — a pastor will check in before making any private introduction.');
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
        [...chips.children].forEach((btn, idx) =>
          btn.setAttribute('aria-pressed', String(HOPE_ANCHOR_CARDS[idx].id === selectedId))
        );
        renderAnchor();
      }
    })
  ));
  renderAnchor();

  const mercies = idbGet(HOPE_LOG_KEY, []);

  openSheet({
    title: 'Hold Onto Hope (Storm & Recovery Companion)',
    subtitle: 'One hour at a time · Scripture promises, audio reading & private Grace Log',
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
            text: 'Save Note',
            onClick: () => {
              const txt = graceIn.value.trim();
              if (!txt) return;
              const next = [{ date: new Date().toLocaleDateString(), text: txt }, ...mercies].slice(0, 20);
              idbSet(HOPE_LOG_KEY, next);
              graceIn.value = '';
              showToast('Saved privately to your on-device Grace Log.');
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
    el('option', { value: 'Marriage & Family Rhythm', text: '2. Marriage & Family Encouragement (Couple-to-Couple)' }),
    el('option', { value: 'Life, Work & Parenting Transition', text: '3. Life, Work & Parenting Transition' }),
    el('option', { value: 'Walking Through Hardship Steadily', text: '4. Walking Through Hardship Steadily' })
  ]);
  const formatSel = el('select', { class: 'select', 'aria-label': 'Pairing preference' }, [
    el('option', { value: 'same_gender', text: 'Same-Gender 1-on-1 Mentoring (Default)' }),
    el('option', { value: 'couples', text: 'Couples-to-Couples Mentoring' })
  ]);
  const covenantCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Life & Faith Mentoring (Pastor-Approved)',
    subtitle: 'Structured 6-month discipleship pairing · Screened & approved by pastors and elders',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Mentoring Scope: Mentors are screened, mature believers offering Scripture encouragement and practical life wisdom — not licensed therapists, physicians, attorneys, or financial advisors. Strictly adults 18+, and mandatory child/vulnerable-adult reporting laws always apply.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Choose a 6-Month Track' }), trackSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Pairing Format' }), formatSel]),
        el('label', { class: 'check-tile' }, [
          covenantCb,
          el('span', { text: 'I am 18 or older and understand this is peer Biblical mentoring (not clinical counseling) with a 90-day check-in.' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Request Mentor Pairing ✓',
        onClick: () => {
          if (!covenantCb.checked) { showToast('Please check the 18+ peer-mentoring confirmation first.'); return; }
          const reqs = idbGet(MENTORING_KEY, []);
          reqs.unshift({
            id: `lfm_${Date.now()}`,
            track: trackSel.value,
            format: formatSel.value,
            status: 'Awaiting Pastor Match',
            createdAt: new Date().toISOString().slice(0, 10)
          });
          idbSet(MENTORING_KEY, reqs.slice(0, 20));
          pushCareQueueItem({
            label: `Life & Faith Mentoring Request: ${trackSel.value} (${formatSel.value === 'couples' ? 'Couples' : 'Same-Gender'})`,
            tier: 'Ordained Pastor / Ministry Lead Approval',
            category: 'mentor'
          });
          closeShell(true);
          showToast('Mentoring request sent to Pastors for a thoughtful match.');
          notify();
        }
      })
    ]
  });
}

// ===== Q-54 & Q-95: CHRONIC-CARE FLARE WITH SPLIT HEALTH CONSENT =====
function openChronicFlareSheet() {
  const p = state.profile;
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const savePrivateCb = el('input', { type: 'checkbox', checked: Boolean(p.consentHealthSave) });
  const shareHelpersCb = el('input', { type: 'checkbox', checked: Boolean(p.consentHealthShare) });
  const flareNoteIn = el('input', {
    class: 'input',
    maxlength: '140',
    placeholder: 'Practical support only (e.g., "Porch meal drop + dog walk this week; resting quietly")'
  });

  openSheet({
    title: 'Chronic-Care Flare & Resting-Day Support',
    subtitle: 'Get practical help without re-explaining your whole story (you choose what is shared)',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Your Privacy Control: Recovery and mobility notes are strictly optional, never sold or location-tracked, and can be cleared anytime in My House → Privacy, Backup & Exit.'
        }),
        el('label', { class: 'check-tile' }, [
          savePrivateCb,
          el('span', { text: 'Opt-In 1 (Optional): Save my resting-day preference privately on my Care Card.' })
        ]),
        el('label', { class: 'check-tile' }, [
          shareHelpersCb,
          el('span', { text: `Opt-In 2 (Separate Choice): Share practical porch and allergy cues with assigned ${careTeamTerm} helpers.` })
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'What Would Help Most This Week?' }), flareNoteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Turn On Resting-Day Support ✓',
        onClick: () => {
          p.consentHealthSave = savePrivateCb.checked;
          p.consentHealthShare = shareHelpersCb.checked;
          p.lowEnergyDay = true;
          saveProfile();
          pushCareQueueItem({
            label: `Chronic-Care Flare Support (Porch Drop Only): ${flareNoteIn.value.trim() || 'Meals & errands check-in'}`,
            tier: `${careTeamTerm} Quiet Support`,
            category: 'meals'
          });
          closeShell(true);
          showToast('Resting-day support active — contactless porch drops only.');
          notify();
        }
      })
    ]
  });
}

// ===== MAIN RENDERER FOR FAITH & HOUSEHOLD READINESS =====
export function renderResiliencyAndGrowthSuite(container) {
  renderOfflineStormPackCard(container);
  const cfg = getConfig();
  const p = state.profile;
  const embedded = isEmbeddedAppMode();
  const careLeadTerm = getTerm('careLead', 'Care Lead');
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const careFundTerm = getTerm('careFund', 'Care Fund');

  const stormState = idbGet(STORM_CHECK_KEY, { st_heat: true });
  const stormDone = STORM_FIVE_CHECKS.filter(c => Boolean(stormState[c.id])).length;
  const rollCall = idbGet(ROLL_CALL_KEY, { status: 'unset', updatedAt: '' });
  const mondayAction = idbGet(MONDAY_ACTION_KEY, { selected: '' });
  const pulseSaved = idbGet(PULSE_CHECK_KEY, { q1: '', q2: '' });
  const mentoringList = idbGet(MENTORING_KEY, []);
  const walkData = loadLocalJson(VIDEO_WALK_KEY, { checks: {} });
  const walkCount = HOME_VIDEO_WALK_STEPS.filter(s => Boolean(walkData.checks?.[s.id])).length;

  // 1. Severe Weather Roll Call (Q-29 / Ring 2 Contextual Trigger)
  if (cfg.disasterSurgeActive || rollCall.status !== 'unset') {
    container.appendChild(el('div', { class: 'surge-banner' }, [
      el('div', {}, [
        el('strong', { text: '⛈️ Severe Weather & Outage Roll Call (72-Hr Auto-Clear)' }),
        el('p', {
          class: 'muted',
          text: rollCall.status === 'unset'
            ? `Let our ${careTeamTerm} know if your household is safe or needs power, weather, or medical backup.`
            : `Current Status: ${rollCall.status} (${rollCall.updatedAt})`
        })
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
              summary: 'Flags your household on the Severe Weather Roll Call for power, climate, or medical backup.',
              warning: `For life-threatening emergencies, always call 911 first. Confirming notifies our On-Call ${careTeamTerm} immediately.`,
              confirmLabel: 'Send Urgent Weather Alert',
              onConfirm: () => {
                idbSet(ROLL_CALL_KEY, { status: 'Need Help', updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
                pushCareQueueItem({ label: 'URGENT Weather Roll Call: Household Needs Backup', tier: 'On-Call Care Team', category: 'crisis' });
                showToast(`Urgent weather check-in routed to On-Call ${careTeamTerm}.`);
                notify();
              }
            });
          }
        })
      ])
    ]));
  }

  // 2. Unified Household Peace-of-Mind Binder Hero Card (100% On-Device)
  container.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', { class: 'stack-row' }, [
        spotArt('peace-binder', { variant: 'two-tone' }),
        el('div', {}, [
          el('h2', { text: 'Household Peace-of-Mind Binder (100% On-Device)' }),
          el('p', {
            class: 'muted',
            text: `One private printable binder for your Emergency Fridge Sheet, 15-Minute Home Video Walk (${walkCount}/6 rooms), and Legacy Wishes — never uploaded to church servers.`
          })
        ])
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Zero-Cloud Lock' })
    ]),
    (isIosNonStandalone() && !embedded)
      ? el('div', {
          class: 'notice-bar notice-amber block-gap-sm',
          text: 'Browser Backup Tip: Print a copy or tap "Save Backup Copy" inside the binder so mobile browser cache clears never erase your notes.'
        })
      : null,
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Open Complete Peace-of-Mind Binder →',
        onClick: () => openHouseholdPeaceOfMindBinder('fridge')
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: `📹 15-Min Home Video Walk (${walkCount}/6)`,
        onClick: () => openHouseholdPeaceOfMindBinder('video')
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '🧊 Quick Fridge Sheet',
        onClick: openEmergencyFridgeBinder
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '🕊️ Legacy Wishes',
        onClick: openPeaceOfMindSheet
      })
    ])
  ].filter(Boolean)));

  // 3. 5-Check Storm Ready, Key-Holder, Caregiver Breather, Tight Month & Flare Care
  const keyHolderCb = el('input', { type: 'checkbox', checked: Boolean(p.hasLocalKeyHolder) });
  keyHolderCb.addEventListener('change', () => {
    p.hasLocalKeyHolder = keyHolderCb.checked;
    saveProfile();
    showToast(keyHolderCb.checked ? 'Trusted key-holder noted (record exact name only inside your on-device binder).' : 'Updated.');
  });

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '5-Check Storm Readiness & Quiet Household Bridges' }),
        el('p', { class: 'muted', text: 'Prepare ahead of local weather outages, protect tired caregivers, and request confidential practical bridges.' })
      ]),
      el('span', { class: stormDone === 5 ? 'badge badge-emerald' : 'badge badge-amber', text: `Storm Ready: ${stormDone}/5` })
    ]),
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
      el('span', { text: 'Trusted Local Key-Holder Confirmed: A nearby friend or relative holds a spare key for wellness/EMS checks (names stay on-device only).' })
    ]),
    el('div', { class: 'stack-row block-gap-md' }, [
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '🕯️ Hold Onto Hope Companion', onClick: openHoldOntoHopeDrawer }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🩺 Resting-Day / Flare Support', onClick: openChronicFlareSheet }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '🔋 Caregiver Needs a Breather',
        onClick: () => {
          pushCareQueueItem({ label: 'Caregiver Breather Requested — 2–4 Hr Respite / Meal Check-In', tier: `${careTeamTerm} Respite`, category: 'care' });
          showToast(`${careTeamTerm} notified quietly to arrange a caregiver breather.`);
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: `💛 Tight Month? (${careFundTerm} Check-In)`,
        onClick: () => {
          pushCareQueueItem({ label: 'Tight Month Confidential Check-In (Groceries / Utility Bridge)', tier: `${careFundTerm} / ${careLeadTerm} Review`, category: 'finance' });
          showToast(`Sent privately to ${careLeadTerm}s — never posted on a public board.`);
        }
      })
    ])
  ]));

  // 4. Pastor-Approved Life & Faith Mentoring + Everyday Monday Step + 2-Question Check-In
  const mondayOptions = [
    'Pray for & encourage 1 neighbor on my street this week',
    'Offer 1 Open Seat or invite a newcomer to coffee',
    'Cover 1 practical favor or porch meal drop',
    'Protect an unhurried rest day & read Scripture with a friend'
  ];

  const milestones = idbGet(MILESTONES_KEY, [
    { id: 'ms1', label: 'First Sunday Visit → Connected With Local Group', date: 'Fall 2026' },
    { id: 'ms2', label: 'Covered First Porch Meal Drop', date: 'Nov 2026' }
  ]);

  container.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Life & Faith Mentoring (Pastor-Approved)' }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Request Mentor', onClick: openLifeFaithMentoringSheet })
      ]),
      el('p', { class: 'muted', text: '6-month relational discipleship pairings screened and approved by pastors and elders (adults 18+).' }),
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
                  pushCareQueueItem({ label: `Ask a Pastor to Step In (${m.track})`, tier: 'Ordained Pastor', category: 'pastor' });
                  showToast('Private note sent to an Ordained Pastor to walk alongside you.');
                }
              })
            ])
          ))
        : el('p', { class: 'muted block-gap-sm', text: 'No active mentoring track yet — tap "+ Request Mentor" whenever you would like a 6-month walk.' }),
      el('strong', { class: 'block-gap-md', text: 'Shared Faith & Care Milestones' }),
      el('div', { class: 'data-list block-gap-sm' }, milestones.map(ms =>
        el('div', { class: 'data-row' }, [
          el('span', { text: ms.label }),
          el('span', { class: 'badge badge-emerald', text: ms.date })
        ])
      ))
    ]),
    el('div', { class: 'card' }, [
      el('h2', { text: 'Sunday Message → Monday Step' }),
      el('p', { class: 'muted', text: 'Choose one practical everyday step to carry into Monday morning:' }),
      el('div', { class: 'chip-row block-gap-sm' }, mondayOptions.map(opt =>
        el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(mondayAction.selected === opt),
          text: mondayAction.selected === opt ? `${opt} ✓` : opt,
          onClick: () => {
            idbSet(MONDAY_ACTION_KEY, { selected: opt, date: new Date().toISOString().slice(0, 10) });
            emitBus('monday_action_picked', { action: opt });
            showToast('Monday step saved!');
            notify();
          }
        })
      )),
      el('strong', { class: 'block-gap-md', text: '2-Question Church Check-In (Anonymous Summary)' }),
      el('p', { class: 'muted', text: 'Helps pastors and elders spot quiet schedule barriers across the congregation:' }),
      el('div', { class: 'chip-row block-gap-sm' }, [
        'Connected & Supported ✓',
        'Work / Shift Conflict',
        'Looking for a Group Fit',
        'Walking Through a Heavy Season'
      ].map(ans =>
        el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(pulseSaved.q1 === ans),
          text: pulseSaved.q1 === ans ? `${ans} ✓` : ans,
          onClick: () => {
            idbSet(PULSE_CHECK_KEY, { q1: ans, updatedAt: new Date().toISOString().slice(0, 10) });
            showToast('Anonymous check-in recorded — thank you!');
            notify();
          }
        })
      ))
    ])
  ]));

  // 5. 9-Season Life & Faith Shelf Directory & Independent Referrals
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
        el('p', { class: 'muted', text: 'Licensed clinicians and regional resources listed here operate independently of this church — confirm credentials and coverage directly.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: '9 Seasons' })
    ]),
    shelfCatSel,
    shelfExtrasHost
  ]));
}