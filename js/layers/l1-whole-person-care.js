/**
 * Splice™ v22.1.1 — Whole-Person "Seed & Unfold" Builder & 1-Page 3-Box Summary Sheet
 * Implements all 12 Whole-Person & Relational Dimensions with 3 Multimodal VARK Input Doors,
 * Energy/Burnout Filtering (Happy to Help / Pinch Only / Want to Learn), and Mastery Badges.
 */
import { el, clear, showToast, runViewTransition } from '../core/dom.js';
import { openSheet, closeShell } from '../core/shells.js';
import { state } from '../core/state.js';
import { appendLocalPorchOp, createInitialPorchJournal } from '../services/porch-oplog.js';
import { WHOLE_LIFE_CHAPTERS, unfoldWholeLifeStory } from '../services/mosaic-unfolder.js';

const LIFE_STAGES = [
  { id: 'raising_kids', label: 'Raising Kids / Teens' },
  { id: 'young_adult', label: 'Young Adult / Student' },
  { id: 'single_adult', label: 'Single Adult' },
  { id: 'empty_nest', label: 'Empty Nester' },
  { id: 'senior_living_alone', label: 'Senior Living Alone' },
  { id: 'retired_couple', label: 'Retired Household' },
  { id: 'caregiver', label: 'Caring for a Loved One' },
  { id: 'military_veteran', label: 'Military / Veteran Family' }
];

const CORE_LANGUAGES = [
  'English',
  'ASL (Sign Language)',
  'Spanish',
  'Hmong',
  'Somali',
  'Vietnamese',
  'Arabic',
  'Russian',
  'Mandarin'
];

const HEART_AFFINITIES = [
  'Seniors living alone',
  'Veterans & military families',
  'Youth & students',
  'Busy working parents',
  'People building fitness & healthy habits',
  'First-time guests & newcomers',
  'People restarting career or finances',
  'Grieving or recovering families'
];

const TOWN_BRIDGES = [
  'Local Schools / Youth Sports',
  'VA / Veteran Community',
  'Hospital / Local Clinic',
  'Skilled Trades / Local Shops',
  'First Responders / Township',
  'Fitness / Wellness Community'
];

const NEIGHBORHOOD_AREAS = [
  { code: 'STMICHAEL_CORE', label: 'St. Michael / Albertville' },
  { code: 'I94_EAST', label: 'I-94 East · Rogers / Maple Grove' },
  { code: 'I94_WEST', label: 'I-94 West · Monticello' },
  { code: 'HWY101_NORTH', label: 'Hwy 101 North · Elk River / Otsego' },
  { code: 'HWY55_SOUTH', label: 'Hwy 55 South · Buffalo / Rockford' }
];

const REST_DAYS = ['Sundays', 'Saturdays', 'Fridays', 'Mondays', 'Wednesdays', 'No fixed day'];
const COMMON_ALLERGIES = ['Peanut / Tree-Nut Free', 'Gluten / Celiac Safe', 'Dairy Free', 'Pork / Shellfish Free', 'Low Sodium / Mild Spice'];

const EVERYDAY_HAND_IDS = [
  'kitchen_batch_meals',
  'porch_drop_only',
  'escort_sedation_ride',
  'heavy_outdoor_lifting',
  'skill_carpentry_grabbars',
  'shed_generator',
  'veh_pickup_truck',
  'phone_prayer_home'
];

const HOST_SPACE_IDS = [
  'place_step_free_living_room',
  'place_backyard_firepit',
  'place_garage_workshop',
  'place_extra_freezer',
  'table_shared_host'
];

const VALLEY_IDS = [
  'valley_grief_loss',
  'valley_serious_illness',
  'valley_job_loss_pivot',
  'valley_caregiving_aging',
  'valley_military_transition',
  'valley_infertility_infant_loss',
  'valley_recovery_sobriety',
  'valley_blended_single_parent'
];

const BINDER_LOCAL_KEY = 'splice_v22_local_emergency_binder';

function readLocalBinder() {
  try {
    const raw = localStorage.getItem(BINDER_LOCAL_KEY);
    return raw ? JSON.parse(raw) : { contacts: '', medicalNotes: '', homeShutoffs: '' };
  } catch {
    return { contacts: '', medicalNotes: '', homeShutoffs: '' };
  }
}

function writeLocalBinder(next) {
  try { localStorage.setItem(BINDER_LOCAL_KEY, JSON.stringify(next)); } catch { /* private mode */ }
}

function getSeeds(journal) {
  const raw = journal?.householdMeta?.seeds;
  const base = (raw && typeof raw === 'object') ? raw : {};
  return {
    seedCompleted: Boolean(base.seedCompleted),
    lifeStages: Array.isArray(base.lifeStages) ? [...base.lifeStages] : [],
    languages: Array.isArray(base.languages) && base.languages.length ? [...base.languages] : ['English'],
    culturalRoots: String(base.culturalRoots || ''),
    knownFriends: String(base.knownFriends || ''),
    lifeChapters: Array.isArray(base.lifeChapters) ? [...base.lifeChapters] : [],
    heartAffinities: Array.isArray(base.heartAffinities) ? [...base.heartAffinities] : [],
    communityBridges: Array.isArray(base.communityBridges) ? [...base.communityBridges] : [],
    workingStyle: (base.workingStyle && typeof base.workingStyle === 'object')
      ? { setting: base.workingStyle.setting || 'either', roleType: base.workingStyle.roleType || 'either' }
      : { setting: 'either', roleType: 'either' },
    storySummary: String(base.storySummary || ''),
    dismissedDrips: Array.isArray(base.dismissedDrips) ? [...base.dismissedDrips] : []
  };
}

function getHouseholdSettings(journal) {
  const hm = journal?.householdMeta || {};
  return {
    areaCode: String(hm.corridor || hm.areaCode || state?.profile?.corridor || 'STMICHAEL_CORE'),
    restDay: String(hm.restDay || state?.profile?.sabbathDay || 'Sundays'),
    monthlyCap: Number(hm.monthlyCap || state?.profile?.monthlyCap || 2),
    allergies: Array.isArray(hm.allergies) ? [...hm.allergies] : [],
    porchNote: String(hm.porchNote || state?.profile?.porchDropNote || ''),
    petsNote: String(hm.petsNote || '')
  };
}

function areaLabel(code) {
  return NEIGHBORHOOD_AREAS.find(a => a.code === code)?.label || 'St. Michael / Albertville';
}

function sigTitle(sig) {
  return sig?.title || sig?.label || sig?.legacyMosaicChip || sig?.id || 'Skill';
}

function masteryBadgeText(m) {
  if (m === 'certified') return '🎓 Certified';
  if (m === 'worked_it') return '🛠️ Worked It';
  return '🤝 Personal';
}

function startSpeechCapture(onTranscript) {
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SR) {
    showToast('Voice mic not available in this browser — type or paste right into the box.');
    return;
  }
  try {
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    showToast('Listening… rattle off past jobs, certifications, or skills.');
    rec.onresult = e => {
      const spoken = e.results?.[0]?.[0]?.transcript || '';
      if (spoken) onTranscript(spoken);
    };
    rec.onerror = () => showToast('Could not hear clearly — try again or type into the box.');
    rec.start();
  } catch {
    showToast('Type or paste your past roles into the box below.');
  }
}

let wizardOpenOverride = null; // null = auto, true = force open 5-step builder, false = force summary
let activeWizardStep = 0;

export function renderWholePersonCareSurface({
  host,
  taxonomy,
  readJournal,
  commitJournal,
  onOpenPrivacySheet
}) {
  if (!host) return;
  const allSignals = Array.isArray(taxonomy?.signals) ? taxonomy.signals : [];
  const sigById = new Map(allSignals.map(s => [s.id, s]));

  const ownerHash = () => state?.profile?.memberHash || state?.memberHash || 'local_household';

  const applyMeta = (metaKey, value) => {
    const cur = readJournal();
    const res = appendLocalPorchOp(cur, {
      ownerHash: ownerHash(),
      opVerb: 'SET_META',
      metaKey,
      payload: { value },
      taxonomy
    });
    commitJournal(res.journal);
  };

  const saveSeeds = nextSeeds => applyMeta('seeds', nextSeeds);

  const equipWithPrefs = (signalId, { mastery = 'personal', energy = 'love', lock, readiness } = {}) => {
    const sig = sigById.get(signalId);
    if (!sig) return;
    let cur = readJournal();
    cur = appendLocalPorchOp(cur, {
      ownerHash: ownerHash(),
      opVerb: 'EQUIP',
      signalId,
      lock: lock || sig.defaultLock || (sig.taxonomyCode?.startsWith('DECK:HARD_ROADS') ? 'pastors_only' : 'care_match'),
      triad: energy === 'learning' ? 'learn' : 'know',
      readiness: readiness || 'ready',
      payload: { mastery, energy },
      taxonomy
    }).journal;
    if (cur.equipped?.[signalId]) {
      cur.equipped[signalId].mastery = mastery;
      cur.equipped[signalId].energy = energy;
      if (readiness) cur.equipped[signalId].readiness = readiness;
    }
    commitJournal(cur);
  };

  const removeSignal = signalId => {
    const cur = readJournal();
    const res = appendLocalPorchOp(cur, {
      ownerHash: ownerHash(),
      opVerb: 'UNEQUIP',
      signalId,
      taxonomy
    });
    commitJournal(res.journal);
  };

  const setPaceMode = mode => {
    let cur = readJournal();
    const sceneMap = { open: 'steady', light: 'busy_week', paused: 'away' };
    cur = appendLocalPorchOp(cur, {
      ownerHash: ownerHash(),
      opVerb: 'SET_SCENE',
      sceneId: sceneMap[mode] || 'steady',
      taxonomy
    }).journal;
    const cap = mode === 'light' ? 1 : (mode === 'paused' ? 0 : 2);
    cur = appendLocalPorchOp(cur, {
      ownerHash: ownerHash(),
      opVerb: 'SET_META',
      metaKey: 'monthlyCap',
      payload: { value: cap },
      taxonomy
    }).journal;
    commitJournal(cur);
    const msg = mode === 'paused'
      ? 'Volunteer requests paused — take all the breathing room you need.'
      : (mode === 'light' ? 'Set to Keep It Light (at most 1 small ask a month).' : 'Marked Open to occasional neighbor requests ✓');
    showToast(msg);
  };

  // Hide any legacy parent sub-view pill bar sitting directly above My Care so zero double-tabs ever appear
  const hideDuplicateParentSubBar = () => {
    const parent = host.parentElement;
    if (!parent) return;
    for (const child of parent.children) {
      if (child === host) continue;
      if (child.matches?.('.subnav-bar, .sub-tabs, [role="tablist"]') ||
          (child.querySelectorAll?.('button').length === 2 && /Privacy|Boundaries|My Care and Serve Card/i.test(child.textContent || ''))) {
        child.hidden = true;
      }
    }
  };
  /* sub-bar managed cleanly by parent */
  

  const journal = (typeof readJournal === "function" ? readJournal() : null) || createInitialPorchJournal();
  const seeds = getSeeds(journal);
  const hh = getHouseholdSettings(journal);
  const equippedEntries = Object.entries(journal?.equipped || {}).filter(([, v]) => v && v.status !== 'removed');
  const activeCount = equippedEntries.filter(([, v]) => v.status === 'active').length;

  const showWizard = wizardOpenOverride !== null
    ? wizardOpenOverride
    : (!seeds.seedCompleted && activeCount === 0 && seeds.lifeChapters.length === 0);

  clear(host);

  // ==========================================================================
  // TOP HEADER STRIP (Calm, Unmistakable Purpose + 1-Tap Intro / Backup Actions)
  // ==========================================================================
  const topCard = el('section', { class: 'card card-emerald card-spaced wp-care-hero' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('h2', { text: 'My Care & Whole-Life Skills' }),
        el('p', {
          class: 'muted',
          text: showWizard
            ? 'Five quick, optional steps (~60 seconds) so we match your real background, protect your time, and know how to care for your household.'
            : 'Control when we can reach out, share past careers & certifications so leaders know your real strengths, and keep drop-off notes handy for your family.'
        })
      ]),
      el('div', { class: 'stack-row' }, [
        showWizard
          ? el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Skip to Summary →',
              onClick: () => {
                wizardOpenOverride = false;
                saveSeeds({ ...seeds, seedCompleted: true });
              }
            })
          : el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: '✏️ 5-Step Quick Intro',
              onClick: () => {
                activeWizardStep = 0;
                wizardOpenOverride = true;
                runViewTransition(() => renderWholePersonCareSurface({ host, taxonomy, readJournal, commitJournal, onOpenPrivacySheet }));
              }
            })
      ])
    ])
  ]);
  host.appendChild(topCard);

  // ==========================================================================
  // SHEET HELPERS FOR DEEP EDITING & 3 MULTIMODAL VARK DOORS
  // ==========================================================================
  const openChipEditorSheet = signalId => {
    const sig = sigById.get(signalId);
    if (!sig) return;
    const entry = readJournal()?.equipped?.[signalId] || { mastery: 'personal', energy: 'love', status: 'active' };
    let selMastery = entry.mastery || 'personal';
    let selEnergy = entry.energy || (entry.triad === 'learn' ? 'learning' : 'love');

    const mWrap = el('div', { class: 'wp-chip-grid' });
    const eWrap = el('div', { class: 'wp-chip-grid' });

    const paintChoices = () => {
      clear(mWrap);
      for (const opt of [
        { id: 'certified', label: '🎓 Certified / Licensed Pro' },
        { id: 'worked_it', label: '🛠️ Worked This Job / Military Role' },
        { id: 'personal', label: '🤝 Personal Experience / Happy to Help' }
      ]) {
        mWrap.appendChild(el('button', {
          type: 'button',
          class: `chip-btn ${selMastery === opt.id ? 'is-active' : ''}`,
          'aria-pressed': String(selMastery === opt.id),
          text: opt.label,
          onClick: () => { selMastery = opt.id; paintChoices(); }
        }));
      }
      clear(eWrap);
      for (const opt of [
        { id: 'love', label: '💚 Happy to Help Occasionally' },
        { id: 'pinch_only', label: '🛟 Emergency Pinch Only (Protect My Day Job)' },
        { id: 'learning', label: '🌱 Want to Learn / Team Up With Someone' }
      ]) {
        eWrap.appendChild(el('button', {
          type: 'button',
          class: `chip-btn ${selEnergy === opt.id ? 'is-active' : ''}`,
          'aria-pressed': String(selEnergy === opt.id),
          text: opt.label,
          onClick: () => { selEnergy = opt.id; paintChoices(); }
        }));
      }
    };
    paintChoices();

    openSheet({
      title: sigTitle(sig),
      subtitle: 'Tell leaders your background level and how you feel about using this skill.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: '1. My Background With This' }), mWrap]),
          el('div', { class: 'field' }, [el('label', { text: '2. When Should Leaders Think of Me?' }), eWrap])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Remove From Card',
          onClick: () => { closeShell(true); removeSignal(signalId); showToast('Removed from your card.'); }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save Skill ✓',
          onClick: () => {
            closeShell(true);
            equipWithPrefs(signalId, { mastery: selMastery, energy: selEnergy });
            showToast('Updated skill preferences ✓');
          }
        })
      ]
    });
  };

  const openBrowseChecklistSheet = () => {
    let query = '';
    const searchIn = el('input', {
      class: 'input',
      type: 'search',
      placeholder: 'Search skills (e.g., fitness, ASL, video, snow, recruiting, cooking)…',
      'aria-label': 'Search all ways to help'
    });
    const listWrap = el('div', { class: 'data-list block-gap-sm' });

    const GROUPS = [
      { title: '💪 Life-Change, Fitness & Career Coaching', match: s => /coach_|recruiter|claims|vita|layoff|fair_chance|veteran/i.test(s.id) },
      { title: '🤟 Languages, ASL, Media & Radio Comms', match: s => /asl|lang|video|radio|scam_portal|tutor|notary/i.test(s.id) },
      { title: '🛠️ Construction, Landscaping, Trucks & Tools', match: s => /GARAGE_GEAR|construction|landscaping|cdl|carpentry|auto_|heavy_outdoor/i.test(s.id + ' ' + s.taxonomyCode) },
      { title: '🍲 Meals, Rides, Visits & Host Spaces', match: s => /KITCHEN|TABLE|porch_drop|escort|phone_prayer|face_to_face|place_/i.test(s.id + ' ' + s.taxonomyCode) }
    ];

    const drawList = () => {
      clear(listWrap);
      const curEq = readJournal()?.equipped || {};
      const q = query.trim().toLowerCase();
      const visible = allSignals.filter(s => !s.taxonomyCode?.startsWith('DECK:HARD_ROADS') && (!q || `${sigTitle(s)} ${s.subtitle || ''} ${s.id}`.toLowerCase().includes(q)));

      for (const grp of GROUPS) {
        const items = visible.filter(grp.match);
        if (!items.length) continue;
        listWrap.appendChild(el('h3', { class: 'wp-group-heading', text: grp.title }));
        for (const s of items) {
          const eq = curEq[s.id];
          const isOn = Boolean(eq && eq.status === 'active');
          listWrap.appendChild(el('div', { class: 'data-row wp-check-row' }, [
            el('div', {}, [
              el('strong', { text: sigTitle(s) }),
              s.subtitle ? el('p', { class: 'muted', text: s.subtitle }) : null,
              isOn ? el('span', { class: 'pill pill-emerald', text: `${masteryBadgeText(eq.mastery)} · ${eq.energy === 'pinch_only' ? '🛟 Pinch Only' : (eq.energy === 'learning' ? '🌱 Want to Learn' : '💚 Happy to Help')}` }) : null
            ]),
            el('div', { class: 'stack-row' }, [
              isOn
                ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Adjust', onClick: () => { closeShell(true); openChipEditorSheet(s.id); } })
                : null,
              el('button', {
                type: 'button',
                class: `btn ${isOn ? 'btn-harbor' : 'btn-amber'} btn-sm`,
                text: isOn ? '✓ Added' : '+ Add',
                onClick: () => {
                  if (isOn) removeSignal(s.id);
                  else equipWithPrefs(s.id, { mastery: 'personal', energy: 'love' });
                  drawList();
                }
              })
            ])
          ]));
        }
      }
    };

    searchIn.addEventListener('input', () => { query = searchIn.value; drawList(); });
    drawList();

    openSheet({
      title: 'Browse All Skills & Ways to Help',
      subtitle: 'Add anything you know how to do—then tap Adjust to mark Certified, Past Job, or Pinch Only.',
      detent: 'full',
      bodyNodes: [searchIn, listWrap],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
      ]
    });
  };

  const openSpeakOrTypeStorySheet = () => {
    const curSeeds = getSeeds(readJournal());
    const ta = el('textarea', {
      class: 'textarea',
      rows: '4',
      placeholder: 'Example: "Working VA claims now; earlier in life I was an ASL interpreter, Marine radio chief and recruiter, finance recruiter, video editor, worked construction and landscaping, drove trucks, and coach fitness on the side."',
      'aria-label': 'List past jobs, military service, certifications, and hobbies'
    });
    ta.value = curSeeds.storySummary || '';
    const previewBox = el('div', { class: 'data-list block-gap-sm' });
    let unpacked = [];
    let matchedChapIds = [];

    const runUnpack = () => {
      clear(previewBox);
      const res = unfoldWholeLifeStory(ta.value, taxonomy);
      unpacked = res.unpackedSignals;
      matchedChapIds = res.matchedChapters.map(c => c.id);
      if (!unpacked.length) {
        previewBox.appendChild(el('p', { class: 'muted', text: 'As you speak or type past jobs, military roles, or certifications, matching skills appear right here for your review.' }));
        return;
      }
      previewBox.appendChild(el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: `Found ${unpacked.length} matching skills across ${res.matchedChapters.length || 1} life chapters — adjust any item before saving:` })
      ]));
      for (const item of unpacked) {
        const rowSelect = el('select', { class: 'select', 'aria-label': `Level for ${item.title}` }, [
          el('option', { value: 'certified', text: '🎓 Certified / Licensed', ...(item.mastery === 'certified' ? { selected: 'selected' } : {}) }),
          el('option', { value: 'worked_it', text: '🛠️ Worked This Job', ...(item.mastery === 'worked_it' ? { selected: 'selected' } : {}) }),
          el('option', { value: 'personal', text: '🤝 Personal Skill', ...(item.mastery === 'personal' ? { selected: 'selected' } : {}) })
        ]);
        rowSelect.addEventListener('change', () => { item.mastery = rowSelect.value; });

        const energySelect = el('select', { class: 'select', 'aria-label': `Availability for ${item.title}` }, [
          el('option', { value: 'love', text: '💚 Happy to Help', selected: 'selected' }),
          el('option', { value: 'pinch_only', text: '🛟 Pinch Only' }),
          el('option', { value: 'learning', text: '🌱 Want to Learn' }),
          el('option', { value: 'skip', text: '✕ Skip' })
        ]);
        energySelect.addEventListener('change', () => { item.energy = energySelect.value; });

        previewBox.appendChild(el('div', { class: 'data-row wp-unpack-row' }, [
          el('strong', { text: item.title }),
          el('div', { class: 'stack-row' }, [rowSelect, energySelect])
        ]));
      }
    };

    ta.addEventListener('input', runUnpack);
    if (ta.value) runUnpack();

    openSheet({
      title: 'Say or Type Past Jobs, Military & Side Certs',
      subtitle: 'Rattle off every chapter you have lived—nothing gets saved until you review and confirm below.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '🎙️ Tap to Speak',
            onClick: () => startSpeechCapture(spoken => {
              ta.value = (ta.value ? ta.value + '; ' : '') + spoken;
              runUnpack();
            })
          })
        ]),
        ta,
        previewBox
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Add Confirmed Skills ✓',
          onClick: () => {
            let cur = readJournal();
            let added = 0;
            for (const item of unpacked) {
              if (item.energy === 'skip') continue;
              cur = appendLocalPorchOp(cur, {
                ownerHash: ownerHash(),
                opVerb: 'EQUIP',
                signalId: item.signalId,
                triad: item.energy === 'learning' ? 'learn' : 'know',
                payload: { mastery: item.mastery, energy: item.energy || 'love' },
                taxonomy
              }).journal;
              if (cur.equipped?.[item.signalId]) {
                cur.equipped[item.signalId].mastery = item.mastery;
                cur.equipped[item.signalId].energy = item.energy || 'love';
              }
              added += 1;
            }
            const nextS = getSeeds(cur);
            nextS.storySummary = ta.value.trim().slice(0, 600);
            nextS.lifeChapters = Array.from(new Set([...nextS.lifeChapters, ...matchedChapIds]));
            cur = appendLocalPorchOp(cur, {
              ownerHash: ownerHash(),
              opVerb: 'SET_META',
              metaKey: 'seeds',
              payload: { value: nextS },
              taxonomy
            }).journal;
            closeShell(true);
            commitJournal(cur);
            showToast(`Added ${added} whole-life skills to your card ✓`);
          }
        })
      ]
    });
  };

  const openQuickYesNoDeckSheet = () => {
    const curEq = readJournal()?.equipped || {};
    const deck = allSignals.filter(s => !s.taxonomyCode?.startsWith('DECK:HARD_ROADS') && !curEq[s.id]);
    let idx = 0;
    const cardHost = el('div', { class: 'data-list' });

    const drawCard = () => {
      clear(cardHost);
      if (idx >= deck.length) {
        cardHost.appendChild(el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: 'You have reviewed every card in the deck!' })
        ]));
        return;
      }
      const s = deck[idx];
      cardHost.appendChild(el('div', { class: 'card card-spaced' }, [
        el('span', { class: 'pill pill-harbor', text: `Card ${idx + 1} of ${deck.length}` }),
        el('h3', { class: 'block-gap-sm', text: sigTitle(s) }),
        el('p', { class: 'muted', text: s.dealerPrompt || s.subtitle || 'Would you enjoy helping a neighbor with this occasionally, or learning alongside someone?' }),
        el('div', { class: 'wp-yesno-stack block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber',
            text: '💚 Yes — Happy to Help (Personal / Worked It)',
            onClick: () => { equipWithPrefs(s.id, { mastery: 'worked_it', energy: 'love' }); idx += 1; drawCard(); }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor',
            text: '🎓 Yes — I Am Certified / Licensed in This',
            onClick: () => { equipWithPrefs(s.id, { mastery: 'certified', energy: 'love' }); idx += 1; drawCard(); }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral',
            text: '🛟 Emergency Pinch Only',
            onClick: () => { equipWithPrefs(s.id, { mastery: 'worked_it', energy: 'pinch_only' }); idx += 1; drawCard(); }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral',
            text: '🌱 Want to Learn / Team Up',
            onClick: () => { equipWithPrefs(s.id, { mastery: 'personal', energy: 'learning' }); idx += 1; drawCard(); }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Skip →',
            onClick: () => { idx += 1; drawCard(); }
          })
        ])
      ]));
    };
    drawCard();

    openSheet({
      title: 'Quick One-at-a-Time Cards',
      subtitle: 'Tap what fits and stop whenever you want—every tap saves right away.',
      detent: 'full',
      bodyNodes: [cardHost],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Save & Done ✓', onClick: () => closeShell(true) })
      ]
    });
  };

  const openAreaAndPaceSheet = () => {
    const curHh = getHouseholdSettings(readJournal());
    const areaSel = el('select', { class: 'select', 'aria-label': 'Neighborhood area' },
      NEIGHBORHOOD_AREAS.map(a => el('option', { value: a.code, text: a.label, ...(curHh.areaCode === a.code ? { selected: 'selected' } : {}) }))
    );
    const restSel = el('select', { class: 'select', 'aria-label': 'Weekly rest day' },
      REST_DAYS.map(d => el('option', { value: d, text: d, ...(curHh.restDay === d ? { selected: 'selected' } : {}) }))
    );
    const capSel = el('select', { class: 'select', 'aria-label': 'Maximum requests per month' },
      [1, 2, 3, 4].map(n => el('option', { value: String(n), text: `At most ${n}x per month`, ...(curHh.monthlyCap === n ? { selected: 'selected' } : {}) }))
    );

    openSheet({
      title: 'My Area, Rest Day & Monthly Limit',
      subtitle: 'We never send routine volunteer invites on your rest day or past your monthly limit.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Neighborhood / Drive Area' }), areaSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Weekly Rest Day (Zero Routine Asks)' }), restSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Monthly Volunteer Limit' }), capSel])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save Pace ✓',
          onClick: () => {
            let cur = readJournal();
            for (const [k, v] of [['corridor', areaSel.value], ['restDay', restSel.value], ['monthlyCap', Number(capSel.value)]]) {
              cur = appendLocalPorchOp(cur, { ownerHash: ownerHash(), opVerb: 'SET_META', metaKey: k, payload: { value: v }, taxonomy }).journal;
            }
            if (state?.profile) {
              state.profile.corridor = areaSel.value;
              state.profile.sabbathDay = restSel.value;
              state.profile.monthlyCap = Number(capSel.value);
            }
            closeShell(true);
            commitJournal(cur);
            showToast('Saved area and rest-day boundaries ✓');
          }
        })
      ]
    });
  };

  const openPorchAndAllergiesSheet = () => {
    const curHh = getHouseholdSettings(readJournal());
    let selAllergies = [...curHh.allergies];
    const chipBox = el('div', { class: 'wp-chip-grid' });
    const paintAllergies = () => {
      clear(chipBox);
      for (const a of COMMON_ALLERGIES) {
        const on = selAllergies.includes(a);
        chipBox.appendChild(el('button', {
          type: 'button',
          class: `chip-btn ${on ? 'is-active' : ''}`,
          'aria-pressed': String(on),
          text: on ? `✓ ${a}` : a,
          onClick: () => {
            selAllergies = on ? selAllergies.filter(x => x !== a) : [...selAllergies, a];
            paintAllergies();
          }
        }));
      }
    };
    paintAllergies();

    const porchIn = el('input', { class: 'input', type: 'text', value: curHh.porchNote, placeholder: 'e.g., Blue cooler by garage door — please do not knock during nap time' });
    const petsIn = el('input', { class: 'input', type: 'text', value: curHh.petsNote, placeholder: 'e.g., Friendly German Shepherd inside, latched side gate' });

    openSheet({
      title: 'Porch Drop-Off, Pets & Food Allergies',
      subtitle: 'Only shared with a matched helper when your household actively requests a meal or porch drop.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Food Allergies & Kitchen Needs' }), chipBox]),
          el('div', { class: 'field' }, [el('label', { text: 'Drop-Off Spot & Door Instructions' }), porchIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Pets or Gate Notes' }), petsIn])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save Household Notes ✓',
          onClick: () => {
            let cur = readJournal();
            for (const [k, v] of [['allergies', selAllergies], ['porchNote', porchIn.value.trim()], ['petsNote', petsIn.value.trim()]]) {
              cur = appendLocalPorchOp(cur, { ownerHash: ownerHash(), opVerb: 'SET_META', metaKey: k, payload: { value: v }, taxonomy }).journal;
            }
            if (state?.profile) state.profile.porchDropNote = porchIn.value.trim();
            closeShell(true);
            commitJournal(cur);
            showToast('Saved drop-off and allergy notes ✓');
          }
        })
      ]
    });
  };

  const openLocalBinderSheet = () => {
    const curB = readLocalBinder();
    const cIn = el('textarea', { class: 'textarea', rows: '2', placeholder: 'e.g., Sister Michelle (555-0192), Neighbor Dan next door' });
    cIn.value = curB.contacts || '';
    const mIn = el('textarea', { class: 'textarea', rows: '2', placeholder: 'Optional clinic preference, mobility notes, or pharmacy' });
    mIn.value = curB.medicalNotes || '';
    const hIn = el('input', { class: 'input', type: 'text', value: curB.homeShutoffs || '', placeholder: 'e.g., Main water valve in basement utility closet' });

    openSheet({
      title: 'Emergency Contacts & Private Phone Binder 🔒',
      subtitle: 'Stored strictly on this device so your household has key info ready even offline during a power outage.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Trusted Emergency Contacts' }), cIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Optional Medical / Pharmacy Notes (Stays on This Device)' }), mIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Home Water / Breaker / Spare-Key Note (Stays on This Device)' }), hIn])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save on This Device ✓',
          onClick: () => {
            writeLocalBinder({ contacts: cIn.value.trim(), medicalNotes: mIn.value.trim(), homeShutoffs: hIn.value.trim() });
            closeShell(true);
            renderWholePersonCareSurface({ host, taxonomy, readJournal, commitJournal, onOpenPrivacySheet });
            showToast('Saved privately on this device ✓');
          }
        })
      ]
    });
  };

  const openValleysPrivateSheet = () => {
    const curEq = readJournal()?.equipped || {};
    const rows = el('div', { class: 'data-list' });
    const paintValleys = () => {
      clear(rows);
      const latestEq = readJournal()?.equipped || {};
      for (const vid of VALLEY_IDS) {
        const sig = sigById.get(vid);
        if (!sig) continue;
        const eq = latestEq[vid];
        const isOn = Boolean(eq && eq.status === 'active');
        const mode = eq?.readiness || 'healing';
        rows.appendChild(el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: sigTitle(sig) }),
            isOn ? el('span', { class: 'pill pill-harbor', text: mode === 'ready' ? '🤝 Ready to encourage someone else' : '🕯️ Still walking through this (gentle care)' }) : null
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: `btn ${isOn && mode === 'healing' ? 'btn-harbor' : 'btn-neutral'} btn-sm`,
              text: '🕯️ Walking Now',
              onClick: () => { equipWithPrefs(vid, { mastery: 'personal', energy: 'pinch_only', lock: 'pastors_only', readiness: 'healing' }); paintValleys(); }
            }),
            el('button', {
              type: 'button',
              class: `btn ${isOn && mode === 'ready' ? 'btn-amber' : 'btn-neutral'} btn-sm`,
              text: '🤝 Can Encourage Others',
              onClick: () => { equipWithPrefs(vid, { mastery: 'personal', energy: 'love', lock: 'pastors_only', readiness: 'ready' }); paintValleys(); }
            }),
            isOn ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '✕', 'aria-label': 'Clear', onClick: () => { removeSignal(vid); paintValleys(); } }) : null
          ])
        ]));
      }
    };
    paintValleys();

    openSheet({
      title: 'Hard Roads Walked (🔒 Pastors Only)',
      subtitle: 'Never public. Helps your pastors care for you gently or ask before connecting you with someone facing the same road.',
      detent: 'full',
      bodyNodes: [rows],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
      ]
    });
  };

  // ==========================================================================
  // MODE A: 60-SECOND 5-STEP WHOLE-PERSON SEED & UNFOLD BUILDER
  // ==========================================================================
  if (showWizard) {
    const STEP_TITLES = [
      '1. Home & Languages',
      '2. Every Hat Worn',
      '3. Hands & Spaces',
      '4. Hard Roads 🔒',
      '5. Pace & Family'
    ];

    const stepBar = el('div', { class: 'wp-step-pills block-gap-sm', role: 'tablist', 'aria-label': '5 quick setup steps' },
      STEP_TITLES.map((lbl, idx) => el('button', {
        type: 'button',
        role: 'tab',
        'aria-selected': String(activeWizardStep === idx),
        class: `chip-btn ${activeWizardStep === idx ? 'is-active' : ''}`,
        text: lbl,
        onClick: () => { activeWizardStep = idx; renderWholePersonCareSurface({ host, taxonomy, readJournal, commitJournal, onOpenPrivacySheet }); }
      }))
    );
    host.appendChild(stepBar);

    const stepCard = el('section', { class: 'card card-spaced' });

    if (activeWizardStep === 0) {
      const stageGrid = el('div', { class: 'wp-chip-grid' }, LIFE_STAGES.map(st => {
        const on = seeds.lifeStages.includes(st.id);
        return el('button', {
          type: 'button',
          class: `chip-btn ${on ? 'is-active' : ''}`,
          'aria-pressed': String(on),
          text: on ? `✓ ${st.label}` : st.label,
          onClick: () => {
            const next = on ? seeds.lifeStages.filter(x => x !== st.id) : [...seeds.lifeStages, st.id];
            saveSeeds({ ...seeds, lifeStages: next });
          }
        });
      }));

      const langGrid = el('div', { class: 'wp-chip-grid' }, CORE_LANGUAGES.map(lg => {
        const on = seeds.languages.includes(lg);
        return el('button', {
          type: 'button',
          class: `chip-btn ${on ? 'is-active' : ''}`,
          'aria-pressed': String(on),
          text: on ? `✓ ${lg}` : lg,
          onClick: () => {
            const next = on ? seeds.languages.filter(x => x !== lg) : [...seeds.languages, lg];
            if (lg === 'ASL (Sign Language)' && !on) equipWithPrefs('lang_asl_interpreter', { mastery: 'worked_it', energy: 'love' });
            saveSeeds({ ...seeds, languages: next.length ? next : ['English'] });
          }
        });
      }));

      const rootsIn = el('input', {
        class: 'input',
        type: 'text',
        value: seeds.culturalRoots,
        placeholder: 'Optional cultural, food, or regional roots (e.g., Upper Midwest, multigenerational home, PA roots)',
        onChange: e => saveSeeds({ ...getSeeds(readJournal()), culturalRoots: e.target.value.trim() })
      });
      const friendsIn = el('input', {
        class: 'input',
        type: 'text',
        value: seeds.knownFriends,
        placeholder: 'Optional: 1 or 2 people here who already know you (leave blank if you are brand new!)',
        onChange: e => saveSeeds({ ...getSeeds(readJournal()), knownFriends: e.target.value.trim() })
      });

      for (const _n of [
        el('h3', { text: 'Step 1 of 5 — Our Household, Languages & Ties' }),
        el('p', { class: 'muted', text: 'Helps match dinner tables, heart-language welcomes, and make sure newcomers never stand alone.' }),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Life Stage (tap all that fit)' }), stageGrid]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Languages Spoken or Signed (including ASL)' }), langGrid]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Cultural or Family Hospitality Notes (Optional)' }), rootsIn]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: '1–2 Church Friends Who Already Know Us (Optional)' }), friendsIn])
      ].filter(Boolean)) stepCard.appendChild(_n);
    } else if (activeWizardStep === 1) {
      const chapGrid = el('div', { class: 'wp-chip-grid' }, WHOLE_LIFE_CHAPTERS.map(ch => {
        const on = seeds.lifeChapters.includes(ch.id);
        return el('button', {
          type: 'button',
          class: `chip-btn ${on ? 'is-active' : ''}`,
          'aria-pressed': String(on),
          text: `${ch.icon} ${ch.label}`,
          onClick: () => {
            let cur = readJournal();
            const curS = getSeeds(cur);
            const nextCh = on ? curS.lifeChapters.filter(x => x !== ch.id) : [...curS.lifeChapters, ch.id];
            curS.lifeChapters = nextCh;
            cur = appendLocalPorchOp(cur, { ownerHash: ownerHash(), opVerb: 'SET_META', metaKey: 'seeds', payload: { value: curS }, taxonomy }).journal;
            if (!on) {
              for (const sid of ch.signalIds) {
                if (!sigById.has(sid)) continue;
                cur = appendLocalPorchOp(cur, {
                  ownerHash: ownerHash(),
                  opVerb: 'EQUIP',
                  signalId: sid,
                  payload: { mastery: ch.defaultMastery || 'worked_it', energy: 'love' },
                  taxonomy
                }).journal;
                if (cur.equipped?.[sid]) {
                  cur.equipped[sid].mastery = ch.defaultMastery || 'worked_it';
                  cur.equipped[sid].energy = 'love';
                }
              }
            }
            commitJournal(cur);
          }
        });
      }));

      const unpackedList = equippedEntries.filter(([sid, v]) => v.status === 'active' && !sid.startsWith('valley_'));

      for (const _n of [
        el('h3', { text: 'Step 2 of 5 — Every Hat You Have Worn (Past Jobs, Military & Side Certs)' }),
        el('p', { class: 'muted', text: 'Do not just pick your current job! Tap earlier careers, military service, trades, or volunteer certifications like fitness coaching or ASL so pastors see your full strengths.' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '🎙️ Speak or Type Every Job & Cert Instead',
            onClick: openSpeakOrTypeStorySheet
          })
        ]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Tap Every Chapter You Have Lived' }), chapGrid]),
        unpackedList.length
          ? el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
              el('div', {}, [
                el('strong', { text: `✓ ${unpackedList.length} specific skills added — tap any skill below to mark Certified, Pinch Only, or Want to Learn:` }),
                el('div', { class: 'wp-chip-grid block-gap-sm' }, unpackedList.map(([sid, v]) => {
                  const s = sigById.get(sid);
                  return el('button', {
                    type: 'button',
                    class: 'chip-btn is-active',
                    text: `${masteryBadgeText(v.mastery)} · ${sigTitle(s)} (${v.energy === 'pinch_only' ? '🛟 Pinch' : (v.energy === 'learning' ? '🌱 Learn' : '💚 Open')})`,
                    onClick: () => openChipEditorSheet(sid)
                  });
                }))
              ])
            ])
          : null
      ].filter(Boolean)) stepCard.appendChild(_n);
    } else if (activeWizardStep === 2) {
      const curEq = journal?.equipped || {};
      const makeSigGrid = ids => el('div', { class: 'wp-chip-grid' }, ids.filter(id => sigById.has(id)).map(id => {
        const s = sigById.get(id);
        const on = Boolean(curEq[id] && curEq[id].status === 'active');
        return el('button', {
          type: 'button',
          class: `chip-btn ${on ? 'is-active' : ''}`,
          'aria-pressed': String(on),
          text: on ? `✓ ${sigTitle(s)}` : sigTitle(s),
          onClick: () => on ? removeSignal(id) : equipWithPrefs(id, { mastery: 'personal', energy: 'love' })
        });
      }));

      const styleRow = el('div', { class: 'wp-chip-grid' }, [
        ...[
          { k: 'behind_scenes', label: '🔧 Prefer Behind-the-Scenes' },
          { k: 'with_people', label: '☕ Love Visiting With People' },
          { k: 'either', label: '👍 Either Setting Works' }
        ].map(o => el('button', {
          type: 'button',
          class: `chip-btn ${seeds.workingStyle.setting === o.k ? 'is-active' : ''}`,
          text: o.label,
          onClick: () => saveSeeds({ ...seeds, workingStyle: { ...seeds.workingStyle, setting: o.k } })
        })),
        ...[
          { k: 'clear_checklist', label: '📋 Give Me a Clear Task' },
          { k: 'build_organize', label: '🧭 Happy to Organize / Lead' }
        ].map(o => el('button', {
          type: 'button',
          class: `chip-btn ${seeds.workingStyle.roleType === o.k ? 'is-active' : ''}`,
          text: o.label,
          onClick: () => saveSeeds({ ...seeds, workingStyle: { ...seeds.workingStyle, roleType: o.k } })
        }))
      ]);

      const heartGrid = el('div', { class: 'wp-chip-grid' }, HEART_AFFINITIES.map(h => {
        const on = seeds.heartAffinities.includes(h);
        return el('button', {
          type: 'button',
          class: `chip-btn ${on ? 'is-active' : ''}`,
          text: on ? `✓ ${h}` : h,
          onClick: () => saveSeeds({ ...seeds, heartAffinities: on ? seeds.heartAffinities.filter(x => x !== h) : [...seeds.heartAffinities, h] })
        });
      }));

      const bridgeGrid = el('div', { class: 'wp-chip-grid' }, TOWN_BRIDGES.map(b => {
        const on = seeds.communityBridges.includes(b);
        return el('button', {
          type: 'button',
          class: `chip-btn ${on ? 'is-active' : ''}`,
          text: on ? `✓ ${b}` : b,
          onClick: () => saveSeeds({ ...seeds, communityBridges: on ? seeds.communityBridges.filter(x => x !== b) : [...seeds.communityBridges, b] })
        });
      }));

      for (const _n of [
        el('h3', { text: 'Step 3 of 5 — Everyday Hands, Host Spaces & How You Are Wired' }),
        el('p', { class: 'muted', text: 'Matches favors to how you actually enjoy serving—not just what you are capable of doing.' }),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: '20-Minute Neighbor Favors & Gear' }), makeSigGrid(EVERYDAY_HAND_IDS)]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Spaces You Could Share Occasionally (Optional)' }), makeSigGrid(HOST_SPACE_IDS)]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'How You Enjoy Helping' }), styleRow]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Who You Most Enjoy Encouraging' }), heartGrid]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Community & Workplace Bridges (Optional)' }), bridgeGrid])
      ].filter(Boolean)) stepCard.appendChild(_n);
    } else if (activeWizardStep === 3) {
      const curEq = journal?.equipped || {};
      for (const _n of [
        el('h3', { text: 'Step 4 of 5 — Hard Roads Walked (🔒 Visible Only to Pastors)' }),
        el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
          el('span', { text: '100% optional and never shown to the public directory. Helps pastors care for tender seasons or ask before pairing you to encourage someone walking the same road.' })
        ]),
        el('div', { class: 'data-list block-gap-sm' }, VALLEY_IDS.filter(id => sigById.has(id)).map(vid => {
          const sig = sigById.get(vid);
          const eq = curEq[vid];
          const isOn = Boolean(eq && eq.status === 'active');
          const mode = eq?.readiness || 'healing';
          return el('div', { class: 'data-row wp-check-row' }, [
            el('strong', { text: sigTitle(sig) }),
            el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: `btn ${isOn && mode === 'healing' ? 'btn-harbor' : 'btn-neutral'} btn-sm`,
                text: '🕯️ Walking Through Now',
                onClick: () => equipWithPrefs(vid, { mastery: 'personal', energy: 'pinch_only', lock: 'pastors_only', readiness: 'healing' })
              }),
              el('button', {
                type: 'button',
                class: `btn ${isOn && mode === 'ready' ? 'btn-amber' : 'btn-neutral'} btn-sm`,
                text: '🤝 Can Encourage Others',
                onClick: () => equipWithPrefs(vid, { mastery: 'personal', energy: 'love', lock: 'pastors_only', readiness: 'ready' })
              }),
              isOn ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '✕', onClick: () => removeSignal(vid) }) : null
            ])
          ]);
        }))
      ].filter(Boolean)) stepCard.appendChild(_n);
    } else {
      const curScene = journal?.scene || 'steady';
      const paceMode = (curScene === 'away' || curScene === 'tender' || hh.monthlyCap === 0) ? 'paused' : (curScene === 'busy_week' || hh.monthlyCap === 1 ? 'light' : 'open');

      const areaSel = el('select', { class: 'select', 'aria-label': 'Neighborhood area' },
        NEIGHBORHOOD_AREAS.map(a => el('option', { value: a.code, text: a.label, ...(hh.areaCode === a.code ? { selected: 'selected' } : {}) }))
      );
      areaSel.addEventListener('change', () => applyMeta('corridor', areaSel.value));

      const restSel = el('select', { class: 'select', 'aria-label': 'Weekly rest day' },
        REST_DAYS.map(d => el('option', { value: d, text: d, ...(hh.restDay === d ? { selected: 'selected' } : {}) }))
      );
      restSel.addEventListener('change', () => applyMeta('restDay', restSel.value));

      const porchIn = el('input', {
        class: 'input',
        type: 'text',
        value: hh.porchNote,
        placeholder: 'Optional: e.g., Leave meals in blue cooler by garage; peanut-free home',
        onChange: e => applyMeta('porchNote', e.target.value.trim())
      });

      for (const _n of [
        el('h3', { text: 'Step 5 of 5 — Your Pace & If Your Family Ever Needs a Hand' }),
        el('p', { class: 'muted', text: 'Set boundaries we automatically respect, plus any drop-off note in case your household ever needs meals.' }),
        el('div', { class: 'wp-pace-row block-gap-sm' }, [
          el('button', { type: 'button', class: `btn ${paceMode === 'open' ? 'btn-amber' : 'btn-neutral'}`, text: '✓ Yes, Open', onClick: () => setPaceMode('open') }),
          el('button', { type: 'button', class: `btn ${paceMode === 'light' ? 'btn-harbor' : 'btn-neutral'}`, text: '☕ Keep It Light (1/mo)', onClick: () => setPaceMode('light') }),
          el('button', { type: 'button', class: `btn ${paceMode === 'paused' ? 'btn-harbor' : 'btn-neutral'}`, text: '⏸️ Pause Requests', onClick: () => setPaceMode('paused') })
        ]),
        el('div', { class: 'grid-2 block-gap-sm' }, [
          el('div', { class: 'field' }, [el('label', { text: 'My Neighborhood Area' }), areaSel]),
          el('div', { class: 'field' }, [el('label', { text: 'My Weekly Rest Day' }), restSel])
        ]),
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Drop-Off & Allergy Note for Our Home (Optional)' }), porchIn])
      ].filter(Boolean)) stepCard.appendChild(_n);
    }

    stepCard.appendChild(el('div', { class: 'wp-step-nav block-gap-sm' }, [
      activeWizardStep > 0
        ? el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '← Back',
            onClick: () => { activeWizardStep -= 1; renderWholePersonCareSurface({ host, taxonomy, readJournal, commitJournal, onOpenPrivacySheet }); }
          })
        : el('span', {}),
      activeWizardStep < 4
        ? el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Next Step →',
            onClick: () => { activeWizardStep += 1; renderWholePersonCareSurface({ host, taxonomy, readJournal, commitJournal, onOpenPrivacySheet }); }
          })
        : el('button', {
            type: 'button',
            class: 'btn btn-amber',
            text: 'Save & View My Summary ✓',
            onClick: () => {
              wizardOpenOverride = false;
              saveSeeds({ ...getSeeds(readJournal()), seedCompleted: true });
              showToast('Whole-person summary saved ✓');
            }
          })
    ]));

    host.appendChild(stepCard);
    return;
  }

  // ==========================================================================
  // MODE B: THE CLEAN 1-COLUMN, 3-BOX PLAIN-ENGLISH SUMMARY SHEET
  // ==========================================================================
  const curScene = journal?.scene || 'steady';
  const paceMode = (curScene === 'away' || curScene === 'tender' || hh.monthlyCap === 0)
    ? 'paused'
    : (curScene === 'busy_week' || hh.monthlyCap === 1 ? 'light' : 'open');

  // --- BOX 1: MY AVAILABILITY & PACE ---
  const box1 = el('section', { class: 'card card-spaced' }, [
    el('h3', { text: '1. Can We Reach Out When a Neighbor Needs a Hand?' }),
    el('p', { class: 'muted', text: 'Only Care Team leaders see this. Pausing stops volunteer invites—you can still ask for help anytime.' }),
    el('div', { class: 'wp-pace-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: `btn ${paceMode === 'open' ? 'btn-amber' : 'btn-neutral'}`,
        'aria-pressed': String(paceMode === 'open'),
        text: '✓ Yes, Open',
        onClick: () => setPaceMode('open')
      }),
      el('button', {
        type: 'button',
        class: `btn ${paceMode === 'light' ? 'btn-harbor' : 'btn-neutral'}`,
        'aria-pressed': String(paceMode === 'light'),
        text: '☕ Keep It Light (1/mo)',
        onClick: () => setPaceMode('light')
      }),
      el('button', {
        type: 'button',
        class: `btn ${paceMode === 'paused' ? 'btn-harbor' : 'btn-neutral'}`,
        'aria-pressed': String(paceMode === 'paused'),
        text: '⏸️ Pause Requests',
        onClick: () => setPaceMode('paused')
      })
    ]),
    el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: `Area: ${areaLabel(hh.areaCode)}` }),
        el('p', { class: 'muted', text: `Rest day: ${hh.restDay} · Monthly limit: ${paceMode === 'paused' ? 'Paused' : `Up to ${hh.monthlyCap}x/mo`}` })
      ]),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Change', onClick: openAreaAndPaceSheet })
    ])
  ]);
  host.appendChild(box1);

  // --- BOX 2: MY WHOLE-LIFE SKILLS, PAST HATS & GROWTH (3 MULTIMODAL DOORS) ---
  const publicSkills = equippedEntries.filter(([sid, v]) => v.status === 'active' && !sid.startsWith('valley_'));
  const valleySkills = equippedEntries.filter(([sid, v]) => v.status === 'active' && sid.startsWith('valley_'));
  const loveSkills = publicSkills.filter(([, v]) => (v.energy || 'love') === 'love' && v.triad !== 'learn');
  const pinchSkills = publicSkills.filter(([, v]) => v.energy === 'pinch_only');
  const learnSkills = publicSkills.filter(([, v]) => v.energy === 'learning' || v.triad === 'learn');

  const totalGraphPoints = publicSkills.length * 4 + seeds.lifeChapters.length * 6 + seeds.languages.length * 3 + seeds.heartAffinities.length * 2 + seeds.communityBridges.length * 2 + valleySkills.length * 3;

  const renderSkillBucket = (heading, items) => {
    if (!items.length) return null;
    return el('div', { class: 'block-gap-sm' }, [
      el('strong', { class: 'wp-bucket-label', text: heading }),
      el('div', { class: 'wp-chip-grid' }, items.map(([sid, v]) => {
        const s = sigById.get(sid);
        return el('button', {
          type: 'button',
          class: 'chip-btn is-active',
          title: 'Tap to change level or availability',
          text: `${masteryBadgeText(v.mastery)} · ${sigTitle(s)}`,
          onClick: () => openChipEditorSheet(sid)
        });
      }))
    ]);
  };

  // Contextual 1-Tap Drip Prompt (Max 1 shown, non-blocking, zero creepiness)
  let dripBanner = null;
  if (!seeds.dismissedDrips.includes('drip_fitness_wellness') && !journal?.equipped?.coach_fitness_strength && !journal?.equipped?.coach_workout_walk_buddy) {
    dripBanner = el('div', { class: 'notice-bar notice-amber block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: 'Quick 1-Question Check (Helps pastors make warm referrals):' }),
        el('p', { class: 'muted', text: 'Do you have fitness/wellness training experience—or enjoy encouraging someone starting healthier exercise habits?' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: '🎓 Yes — Certified Coach / Trainer',
            onClick: () => {
              equipWithPrefs('coach_fitness_strength', { mastery: 'certified', energy: 'love' });
              saveSeeds({ ...seeds, dismissedDrips: [...seeds.dismissedDrips, 'drip_fitness_wellness'] });
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '🤝 Happy to Be a Workout Buddy',
            onClick: () => {
              equipWithPrefs('coach_workout_walk_buddy', { mastery: 'personal', energy: 'love' });
              saveSeeds({ ...seeds, dismissedDrips: [...seeds.dismissedDrips, 'drip_fitness_wellness'] });
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Not My Lane',
            onClick: () => saveSeeds({ ...seeds, dismissedDrips: [...seeds.dismissedDrips, 'drip_fitness_wellness'] })
          })
        ])
      ])
    ]);
  }

  const chapterNames = seeds.lifeChapters
    .map(cid => WHOLE_LIFE_CHAPTERS.find(c => c.id === cid)?.label)
    .filter(Boolean);

  const box2 = el('section', { class: 'card card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('h3', { text: '2. My Whole-Life Skills, Past Hats & Growth' }),
        el('p', { class: 'muted', text: 'Past jobs, military roles, languages, and side certifications help pastors know your unique strengths—tap any item to adjust.' })
      ]),
      totalGraphPoints > 0
        ? el('span', { class: 'pill pill-emerald', text: `${publicSkills.length} active · ${totalGraphPoints} connection points` })
        : null
    ]),
    chapterNames.length
      ? el('p', { class: 'muted block-gap-sm', text: `Chapters lived: ${chapterNames.join(' · ')}` })
      : null,
    publicSkills.length === 0
      ? el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
          el('span', { text: 'Nothing added yet — pick whichever way below feels easiest (check from a list, speak/type past jobs in 10 seconds, or tap quick Yes/No cards).' })
        ])
      : null,
    renderSkillBucket('💚 Happy to Help Occasionally (Tap any chip to adjust)', loveSkills),
    renderSkillBucket('🛟 Emergency Pinch Only (Protected from routine asks)', pinchSkills),
    renderSkillBucket('🌱 Want to Learn / Team Up as an Apprentice', learnSkills),

    // The 3 Multimodal VARK Entry Doors
    el('div', { class: 'wp-three-doors block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn btn-amber', text: '📋 Check From List', onClick: openBrowseChecklistSheet }),
      el('button', { type: 'button', class: 'btn btn-harbor', text: '🎙️ Say or Type Past Jobs', onClick: openSpeakOrTypeStorySheet }),
      el('button', { type: 'button', class: 'btn btn-neutral', text: '🃏 Quick Yes / No Cards', onClick: openQuickYesNoDeckSheet })
    ]),

    // Private Pastors-Only Hard Roads Summary Row
    el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: '🔒 Hard Roads Walked (Visible Only to Pastors)' }),
        el('p', {
          class: 'muted',
          text: valleySkills.length
            ? `${valleySkills.length} private road(s) shared with your pastors.`
            : 'Optional — share tough seasons survived so pastors know who can gently encourage others.'
        })
      ]),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: valleySkills.length ? 'Edit Privately' : 'Add Privately', onClick: openValleysPrivateSheet })
    ]),

    dripBanner
  ]);
  host.appendChild(box2);

  // --- BOX 3: IF MY FAMILY EVER NEEDS A HAND (GOV.UK SUMMARY ROWS) ---
  const localBinder = readLocalBinder();
  const hasBinder = Boolean(localBinder.contacts || localBinder.medicalNotes || localBinder.homeShutoffs);
  const stageLabels = seeds.lifeStages.map(id => LIFE_STAGES.find(x => x.id === id)?.label).filter(Boolean);

  const box3 = el('section', { class: 'card card-spaced' }, [
    el('h3', { text: '3. If My Family Ever Needs a Hand' }),
    el('p', { class: 'muted', text: 'Optional details that prevent awkward scrambling if your household ever hits a rough week.' }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Household, Languages & Church Friends' }),
          el('p', {
            class: 'muted',
            text: `${seeds.languages.join(', ')}${stageLabels.length ? ' · ' + stageLabels.join(', ') : ''}${seeds.knownFriends ? ' · Friends: ' + seeds.knownFriends : ''}`
          })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Edit',
          onClick: () => {
            activeWizardStep = 0;
            wizardOpenOverride = true;
            renderWholePersonCareSurface({ host, taxonomy, readJournal, commitJournal, onOpenPrivacySheet });
          }
        })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Porch Drop-Off, Pets & Food Allergies' }),
          el('p', {
            class: 'muted',
            text: (hh.allergies.length || hh.porchNote || hh.petsNote)
              ? `${hh.allergies.join(', ') || 'No allergies listed'}${hh.porchNote ? ' · ' + hh.porchNote : ''}${hh.petsNote ? ' · ' + hh.petsNote : ''}`
              : 'Optional — not added yet'
          })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: (hh.allergies.length || hh.porchNote) ? 'Edit' : 'Add', onClick: openPorchAndAllergiesSheet })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Emergency Contacts & Private Phone Binder 🔒' }),
          el('p', {
            class: 'muted',
            text: hasBinder
              ? `Saved on this device (${localBinder.contacts || 'Notes saved'})`
              : 'Saved strictly on this device — never uploaded in plain text'
          })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: hasBinder ? 'Edit' : 'Add', onClick: openLocalBinderSheet })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Texting, Quiet Hours & Privacy' }),
          el('p', { class: 'muted', text: 'Quiet hours, message controls, clear health notes, or save a personal copy' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Edit',
          onClick: () => {
            if (typeof onOpenPrivacySheet === 'function') onOpenPrivacySheet();
            else document.dispatchEvent(new CustomEvent('splice:set-l1-subview', { detail: { tab: 'mycare', sub: 'boundaries' } }));
          }
        })
      ])
    ])
  ]);
  host.appendChild(box3);
}
