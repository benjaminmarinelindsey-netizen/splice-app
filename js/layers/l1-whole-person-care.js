import { renderMyPassCalendarBadgeAndDoctorCard } from './w12-wave4-stewardship-os.js';
import { renderMyPassRecoveryAndGratitudeStrip } from './w10-wave2-caregiving.js';
import { openZeroKnowledgeBinderSheet, getSavedBinderSummary } from './w3-emergency-binder.js';
/**
 * Splice™ v22.1.5 — Universal Rule-of-7 "My Care" Summary Sheet & 4-Step Progressive Setup
 */
import { el, clear, showToast } from '../core/dom.js';
import { openSheet, closeShell } from '../core/shells.js';
import { state, getTenant } from '../core/state.js';
import { appendLocalPorchOp, createInitialPorchJournal } from '../services/porch-oplog.js';
import { UNIVERSAL_LIFE_DOMAINS, unfoldWholeLifeStory } from '../services/mosaic-unfolder.js';

const HOUSEHOLD_SEASONS = [
  { id: 'young_adult', label: 'Young Adult / Student' },
  { id: 'raising_kids', label: 'Raising Kids / Teens' },
  { id: 'adult_household', label: 'Adult Household' },
  { id: 'empty_nest', label: 'Empty Nester' },
  { id: 'retired_senior', label: 'Retired / Senior' },
  { id: 'caregiver', label: 'Caring for a Loved One' }
];

const QUICK_LANGUAGES = ['English', 'Spanish', 'ASL (Sign Language)'];
const MORE_WORLD_LANGUAGES = [
  'Amharic', 'Arabic', 'Bosnian', 'Burmese', 'Cantonese', 'Creole (Haitian)', 'Dari / Farsi',
  'French', 'German', 'Greek', 'Gujarati', 'Hebrew', 'Hindi', 'Hmong', 'Italian', 'Japanese',
  'Karen', 'Khmer', 'Korean', 'Lao', 'Mandarin', 'Nepali', 'Ojibwe', 'Oromo', 'Polish',
  'Portuguese', 'Punjabi', 'Romanian', 'Russian', 'Somali', 'Swahili', 'Tagalog', 'Tamil',
  'Telugu', 'Thai', 'Tigrinya', 'Turkish', 'Ukrainian', 'Urdu', 'Vietnamese', 'Yoruba'
];

const SIX_EVERYDAY_FAVORS = [
  { id: 'kitchen_batch_meals', label: '🍲 Bring a Meal' },
  { id: 'escort_sedation_ride', label: '🚗 Give a Ride' },
  { id: 'heavy_outdoor_lifting', label: '❄️ Yard or Snow Help' },
  { id: 'skill_carpentry_grabbars', label: '🔧 Simple Home Fix' },
  { id: 'veh_pickup_truck', label: '🏠 Lend Truck, Tools or Host Space' },
  { id: 'face_to_face_visits', label: '☕ Friendly Call or Visit' }
];

const REST_DAYS = ['Sundays', 'Saturdays', 'Fridays', 'Mondays', 'Wednesdays', 'No fixed day'];
const COMMON_ALLERGIES = ['Peanut / Tree-Nut Free', 'Gluten / Celiac Safe', 'Dairy Free', 'Shellfish / Pork Free', 'Low Sodium / Mild'];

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

function getTenantAreas() {
  const t = typeof getTenant === 'function' ? getTenant() : null;
  if (Array.isArray(t?.areas) && t.areas.length) return t.areas;
  if (Array.isArray(t?.corridors) && t.corridors.length) {
    return t.corridors.map(c => typeof c === 'string' ? { code: c, label: c } : c);
  }
  return [
    { code: 'STMICHAEL_CORE', label: 'Near Church / Central Area' },
    { code: 'HWY101_NORTH', label: 'North Area' },
    { code: 'HWY55_SOUTH', label: 'South Area' },
    { code: 'I94_EAST', label: 'East Area' },
    { code: 'I94_WEST', label: 'West Area' },
    { code: 'OUTLYING_RURAL', label: 'Outlying / Surrounding Towns' }
  ];
}

function areaLabel(code) {
  const areas = getTenantAreas();
  return areas.find(a => a.code === code)?.label || areas[0]?.label || 'Near Church / Central Area';
}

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

function readMergedMeta(journal) {
  return { ...(journal?.meta || {}), ...(journal?.householdMeta || {}) };
}

function getSeeds(journal) {
  const raw = readMergedMeta(journal).seeds;
  const base = (raw && typeof raw === 'object') ? raw : {};
  return {
    seedCompleted: Boolean(base.seedCompleted),
    setupBannerDismissed: Boolean(base.setupBannerDismissed),
    lifeStages: Array.isArray(base.lifeStages) ? [...base.lifeStages] : [],
    languages: Array.isArray(base.languages) && base.languages.length ? [...base.languages] : ['English'],
    knownFriends: String(base.knownFriends || ''),
    lifeChapters: Array.isArray(base.lifeChapters) ? [...base.lifeChapters] : [],
    workingStyle: (base.workingStyle && typeof base.workingStyle === 'object')
      ? { setting: base.workingStyle.setting || 'either', roleType: base.workingStyle.roleType || 'either' }
      : { setting: 'either', roleType: 'either' },
    storySummary: String(base.storySummary || '')
  };
}

function getHouseholdSettings(journal) {
  const hm = readMergedMeta(journal);
  const defaultCode = getTenantAreas()[0]?.code || 'STMICHAEL_CORE';
  return {
    areaCode: String(hm.corridor || hm.areaCode || state?.profile?.corridor || defaultCode),
    restDay: String(hm.restDay || state?.profile?.sabbathDay || 'Sundays'),
    monthlyCap: hm.monthlyCap !== undefined ? Number(hm.monthlyCap) : Number(state?.profile?.monthlyCap ?? 2),
    allergies: Array.isArray(hm.allergies) ? [...hm.allergies] : [],
    porchNote: String(hm.porchNote ?? state?.profile?.porchDropNote ?? ''),
    petsNote: String(hm.petsNote || '')
  };
}

function resolvePaceMode(journal, hh) {
  const sc = journal?.lifeScene || 'open_porch';
  if (sc === 'away_sabbatical' || sc === 'heavy_season' || hh.monthlyCap === 0) return 'paused';
  if (sc === 'thin_margin' || hh.monthlyCap === 1) return 'light';
  return 'open';
}

function sigTitle(sig) {
  return sig?.title || sig?.label || sig?.legacyMosaicChip || sig?.id || 'Skill';
}

function masteryShort(m) {
  if (m === 'certified') return '🎓';
  if (m === 'worked_it') return '🛠️';
  return '🤝';
}

function startSpeechCapture(onTranscript) {
  const SR = (typeof navigator === 'undefined' || !navigator.webdriver) && typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SR) {
    showToast('Voice mic unavailable in this browser — type right into the box below.');
    return;
  }
  try {
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    showToast('Listening… name any past jobs, trades, hobbies, or certifications.');
    rec.onresult = e => {
      const spoken = e.results?.[0]?.[0]?.transcript || '';
      if (spoken) onTranscript(spoken);
    };
    rec.onerror = () => showToast('Could not hear clearly — try again or type below.');
    rec.start();
  } catch {
    showToast('Type your past roles or skills into the box below.');
  }
}

export function renderWholePersonCareSurface({
  host,
  taxonomy,
  readJournal,
  commitJournal,
  onOpenPrivacySheet
}) {
  if (!host) return;
  const wave2BannerMount = el("div");

  const allSignals = Array.isArray(taxonomy?.signals) ? taxonomy.signals : [];
  const sigById = new Map(allSignals.map(s => [s.id, s]));
  const ownerHash = () => state?.profile?.memberHash || state?.memberHash || 'local_household';
  const getJ = () => (typeof readJournal === 'function' ? readJournal() : null) || createInitialPorchJournal();

  const applyMeta = (metaKey, value) => {
    const res = appendLocalPorchOp(getJ(), {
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
    const res = appendLocalPorchOp(getJ(), {
      ownerHash: ownerHash(),
      opVerb: 'EQUIP',
      signalId,
      lock: lock || sig.defaultLock || (sig.taxonomyCode?.startsWith('DECK:HARD_ROADS') ? 'pastors_only' : 'care_match'),
      triad: energy === 'learning' ? 'learn' : 'know',
      readiness: readiness || 'ready',
      payload: { mastery, energy },
      isHealthSignal: Boolean(sig.isHealthSignal),
      taxonomy
    });
    commitJournal(res.journal);
  };

  const removeSignal = signalId => {
    const res = appendLocalPorchOp(getJ(), {
      ownerHash: ownerHash(),
      opVerb: 'UNEQUIP',
      signalId,
      taxonomy
    });
    commitJournal(res.journal);
  };

  const setPaceMode = mode => {
    const sceneMap = { open: 'open_porch', light: 'thin_margin', paused: 'away_sabbatical' };
    const cap = mode === 'light' ? 1 : (mode === 'paused' ? 0 : 2);
    let cur = appendLocalPorchOp(getJ(), {
      ownerHash: ownerHash(),
      opVerb: 'SET_SCENE',
      payload: { scene: sceneMap[mode] || 'open_porch' },
      taxonomy
    }).journal;
    cur = appendLocalPorchOp(cur, {
      ownerHash: ownerHash(),
      opVerb: 'SET_META',
      metaKey: 'monthlyCap',
      payload: { value: cap },
      taxonomy
    }).journal;
    commitJournal(cur);
    showToast(
      mode === 'paused'
        ? 'Volunteer requests paused — you can still ask for help anytime.'
        : (mode === 'light' ? 'Set to Keep It Light (at most 1 request/month).' : 'Marked Open to occasional neighbor requests ✓')
    );
  };

  // Reusable 7-Domain Progressive Accordion (Only 7 tiles; max 1 open sub-list of 4-6 items)
  const buildSevenDomainAccordion = (onChanged) => {
    let expandedDomainId = null;
    let showMilitarySpecialties = false;
    const wrap = el('div', { class: 'wp-domain-grid' });

    const paintDomains = () => {
      clear(wrap);
      const curEq = getJ().equipped || {};

      for (const dom of UNIVERSAL_LIFE_DOMAINS) {
        const isOpen = expandedDomainId === dom.id;
        let selectedInDom = 0;
        for (const sub of dom.subAreas) {
          if (curEq[sub.signalId]?.status === 'active') selectedInDom += 1;
          for (const mb of (sub.militaryBranches || [])) {
            if (curEq[mb.signalId]?.status === 'active') selectedInDom += 1;
          }
        }

        const headerBtn = el('button', {
          type: 'button',
          class: 'wp-domain-tile' + (isOpen ? ' is-open' : '') + (selectedInDom > 0 ? ' has-selections' : ''),
          'aria-expanded': String(isOpen),
          onClick: () => {
            expandedDomainId = isOpen ? null : dom.id;
            paintDomains();
          }
        }, [
          el('div', { class: 'wp-domain-tile-main' }, [
            el('strong', { text: dom.icon + ' ' + dom.label }),
            el('span', { class: 'muted wp-domain-examples', text: dom.examples })
          ]),
          el('span', {
            class: 'pill ' + (selectedInDom > 0 ? 'pill-emerald' : 'pill-harbor'),
            text: selectedInDom > 0 ? ('✓ ' + selectedInDom) : (isOpen ? 'Close ▴' : 'Choose ▾')
          })
        ]);

        const cardBox = el('div', { class: 'wp-domain-wrapper' }, [headerBtn]);

        if (isOpen) {
          const subPanel = el('div', { class: 'wp-domain-subpanel' });
          for (const sub of dom.subAreas) {
            const eq = curEq[sub.signalId];
            const isOn = Boolean(eq && eq.status === 'active');
            const curMastery = eq?.mastery || sub.defaultMastery || 'worked_it';
            const curEnergy = eq?.energy || 'love';

            const rowBox = el('div', { class: 'wp-subarea-item' }, [
              el('div', { class: 'wp-subarea-top' }, [
                el('span', { class: 'wp-subarea-title', text: sub.label }),
                el('button', {
                  type: 'button',
                  class: 'btn ' + (isOn ? 'btn-harbor' : 'btn-amber') + ' btn-sm',
                  text: isOn ? '✓ Added' : '+ Add',
                  onClick: () => {
                    if (isOn) {
                      removeSignal(sub.signalId);
                    } else {
                      equipWithPrefs(sub.signalId, { mastery: sub.defaultMastery || 'worked_it', energy: 'love' });
                      if (Array.isArray(sub.militaryBranches)) showMilitarySpecialties = true;
                    }
                    paintDomains();
                    if (typeof onChanged === 'function') onChanged();
                  }
                })
              ])
            ]);

            if (isOn) {
              rowBox.appendChild(el('div', { class: 'wp-inline-prefs' }, [
                el('button', {
                  type: 'button',
                  class: 'chip-btn chip-compact' + (curMastery === 'certified' ? ' is-active' : ''),
                  text: '🎓 Certified / Licensed',
                  onClick: () => {
                    equipWithPrefs(sub.signalId, { mastery: curMastery === 'certified' ? 'worked_it' : 'certified', energy: curEnergy });
                    paintDomains();
                    if (typeof onChanged === 'function') onChanged();
                  }
                }),
                el('button', {
                  type: 'button',
                  class: 'chip-btn chip-compact' + (curEnergy === 'pinch_only' ? ' is-active' : ''),
                  text: '🛟 Pinch Only',
                  onClick: () => {
                    equipWithPrefs(sub.signalId, { mastery: curMastery, energy: curEnergy === 'pinch_only' ? 'love' : 'pinch_only' });
                    paintDomains();
                    if (typeof onChanged === 'function') onChanged();
                  }
                }),
                el('button', {
                  type: 'button',
                  class: 'chip-btn chip-compact' + (curEnergy === 'learning' ? ' is-active' : ''),
                  text: '🌱 Want to Learn',
                  onClick: () => {
                    equipWithPrefs(sub.signalId, { mastery: 'personal', energy: curEnergy === 'learning' ? 'love' : 'learning' });
                    paintDomains();
                    if (typeof onChanged === 'function') onChanged();
                  }
                })
              ]));
            }

            if (Array.isArray(sub.militaryBranches) && (isOn || showMilitarySpecialties)) {
              rowBox.appendChild(el('div', { class: 'wp-mil-branches' }, [
                el('span', { class: 'muted wp-mil-caption', text: 'Optional — tap your military specialty areas:' }),
                el('div', { class: 'wp-chip-grid' }, sub.militaryBranches.map(mb => {
                  const mbOn = Boolean(curEq[mb.signalId]?.status === 'active');
                  return el('button', {
                    type: 'button',
                    class: 'chip-btn chip-compact' + (mbOn ? ' is-active' : ''),
                    text: mbOn ? ('✓ ' + mb.label) : mb.label,
                    onClick: () => {
                      if (mbOn) removeSignal(mb.signalId);
                      else equipWithPrefs(mb.signalId, { mastery: 'worked_it', energy: 'love' });
                      paintDomains();
                      if (typeof onChanged === 'function') onChanged();
                    }
                  });
                }))
              ]));
            }

            subPanel.appendChild(rowBox);
          }
          cardBox.appendChild(subPanel);
        }

        wrap.appendChild(cardBox);
      }
    };

    paintDomains();
    return wrap;
  };

  const openChipEditorSheet = signalId => {
    const sig = sigById.get(signalId);
    if (!sig) return;
    const entry = getJ().equipped?.[signalId] || { mastery: 'worked_it', energy: 'love' };
    let selMastery = entry.mastery || 'worked_it';
    let selEnergy = entry.energy || (entry.triad === 'learn' ? 'learning' : 'love');

    const mWrap = el('div', { class: 'wp-chip-grid' });
    const eWrap = el('div', { class: 'wp-chip-grid' });

    const paintChoices = () => {
      clear(mWrap);
      for (const opt of [
        { id: 'certified', label: '🎓 Certified / Licensed Pro' },
        { id: 'worked_it', label: '🛠️ Past or Current Job / Military' },
        { id: 'personal', label: '🤝 Everyday / Personal Experience' }
      ]) {
        mWrap.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn' + (selMastery === opt.id ? ' is-active' : ''),
          text: opt.label,
          onClick: () => { selMastery = opt.id; paintChoices(); }
        }));
      }
      clear(eWrap);
      for (const opt of [
        { id: 'love', label: '💚 Happy to Help Occasionally' },
        { id: 'pinch_only', label: '🛟 Emergency Pinch Only (Protect My Time)' },
        { id: 'learning', label: '🌱 Want to Learn Alongside Someone' }
      ]) {
        eWrap.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn' + (selEnergy === opt.id ? ' is-active' : ''),
          text: opt.label,
          onClick: () => { selEnergy = opt.id; paintChoices(); }
        }));
      }
    };
    paintChoices();

    openSheet({
      title: sigTitle(sig),
      subtitle: 'Adjust your experience level or mark Pinch Only so leaders protect your day-job energy.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: '1. Experience Level' }), mWrap]),
          el('div', { class: 'field' }, [el('label', { text: '2. When Should Leaders Ask?' }), eWrap])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Remove',
          onClick: () => { closeShell(true); removeSignal(signalId); showToast('Removed from your card.'); }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save ✓',
          onClick: () => { closeShell(true); equipWithPrefs(signalId, { mastery: selMastery, energy: selEnergy }); showToast('Updated ✓'); }
        })
      ]
    });
  };

  const openSavedSkillsDrawerSheet = () => {
    const listWrap = el('div', { class: 'data-list' });
    const paintSaved = () => {
      clear(listWrap);
      const items = Object.entries(getJ().equipped || {}).filter(([sid, v]) => v && v.status === 'active' && !sid.startsWith('valley_'));
      if (!items.length) {
        listWrap.appendChild(el('p', { class: 'muted', text: 'No skills saved yet — tap Browse 7 Areas to add a few.' }));
        return;
      }
      for (const [sid, v] of items) {
        const s = sigById.get(sid);
        const paceTag = v.energy === 'pinch_only' ? '🛟 Pinch Only' : (v.energy === 'learning' ? '🌱 Want to Learn' : '💚 Happy to Help');
        listWrap.appendChild(el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: masteryShort(v.mastery) + ' ' + sigTitle(s) }),
            el('p', { class: 'muted', text: paceTag })
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Adjust', onClick: () => { closeShell(true); openChipEditorSheet(sid); } }),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '✕', 'aria-label': 'Remove', onClick: () => { removeSignal(sid); paintSaved(); } })
          ])
        ]));
      }
    };
    paintSaved();

    openSheet({
      title: 'All Saved Skills & Past Roles',
      subtitle: 'Tap Adjust on any item to mark Certified, Pinch Only, or Want to Learn.',
      detent: 'full',
      bodyNodes: [listWrap],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '+ Add More From 7 Areas', onClick: () => { closeShell(true); openSevenDomainsSheet(); } }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
      ]
    });
  };

  const openSevenDomainsSheet = () => {
    const searchIn = el('input', {
      class: 'input',
      type: 'search',
      placeholder: 'Quick filter (e.g., nursing, welding, farming, music, CPA, military, fitness)…',
      'aria-label': 'Filter skills'
    });
    const searchResults = el('div', { class: 'data-list block-gap-sm', hidden: true });
    const accordion = buildSevenDomainAccordion();

    const runFilter = () => {
      const q = searchIn.value.trim().toLowerCase();
      if (!q) {
        searchResults.hidden = true;
        accordion.hidden = false;
        return;
      }
      accordion.hidden = true;
      searchResults.hidden = false;
      clear(searchResults);
      const curEq = getJ().equipped || {};
      const hits = allSignals
        .filter(s => !s.taxonomyCode?.startsWith('DECK:HARD_ROADS') && (sigTitle(s) + ' ' + (s.subtitle || '')).toLowerCase().includes(q))
        .slice(0, 7);
      if (!hits.length) {
        searchResults.appendChild(el('p', { class: 'muted', text: 'No direct title match — try Type or Speak Roles to describe your background in plain words.' }));
        return;
      }
      for (const s of hits) {
        const isOn = Boolean(curEq[s.id]?.status === 'active');
        searchResults.appendChild(el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: sigTitle(s) }),
            s.subtitle ? el('p', { class: 'muted', text: s.subtitle }) : null
          ]),
          el('button', {
            type: 'button',
            class: 'btn ' + (isOn ? 'btn-harbor' : 'btn-amber') + ' btn-sm',
            text: isOn ? '✓ Added' : '+ Add',
            onClick: () => {
              if (isOn) removeSignal(s.id);
              else equipWithPrefs(s.id, { mastery: 'worked_it', energy: 'love' });
              runFilter();
            }
          })
        ]));
      }
    };

    searchIn.addEventListener('input', runFilter);

    openSheet({
      title: 'Browse 7 Life & Work Areas',
      subtitle: 'Tap any of the 7 areas to see 4–6 everyday roles—including past jobs, military service, homemaking, and hobbies.',
      detent: 'full',
      bodyNodes: [searchIn, searchResults, accordion],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
      ]
    });
  };

  const openSpeakOrTypeStorySheet = () => {
    const curSeeds = getSeeds(getJ());
    const ta = el('textarea', {
      class: 'textarea',
      rows: '3',
      placeholder: 'Examples: "Retired teacher and quilter, fluent in Spanish" · "Stay-at-home mom, former pediatric nurse" · "Machinist, volunteer firefighter, Navy logistics veteran" · "Accountant and certified weekend fitness coach"',
      'aria-label': 'Type or speak past jobs, military service, homemaking, hobbies, or certifications'
    });
    ta.value = curSeeds.storySummary || '';
    const previewBox = el('div', { class: 'data-list block-gap-sm' });
    let unpacked = [];
    let matchedChapIds = [];
    let showAllMatches = false;

    const runUnpack = () => {
      clear(previewBox);
      const res = unfoldWholeLifeStory(ta.value, taxonomy);
      unpacked = res.unpackedSignals;
      matchedChapIds = res.matchedChapters.map(c => c.id);
      if (!unpacked.length) {
        previewBox.appendChild(el('p', { class: 'muted', text: 'Type or speak a few words above—matching areas appear here cleanly without a long list.' }));
        return;
      }
      const visibleSlice = showAllMatches ? unpacked : unpacked.slice(0, 6);
      previewBox.appendChild(el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: 'Matched ' + unpacked.length + ' area(s) — uncheck or mark Pinch Only before saving:' })
      ]));
      for (const item of visibleSlice) {
        const keep = item.energy !== 'skip';
        previewBox.appendChild(el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: masteryShort(item.mastery) + ' ' + item.title }),
            el('p', { class: 'muted', text: item.chapterLabel })
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'chip-btn chip-compact' + (item.mastery === 'certified' ? ' is-active' : ''),
              text: '🎓 Cert',
              onClick: () => { item.mastery = item.mastery === 'certified' ? 'worked_it' : 'certified'; runUnpack(); }
            }),
            el('button', {
              type: 'button',
              class: 'chip-btn chip-compact' + (item.energy === 'pinch_only' ? ' is-active' : ''),
              text: '🛟 Pinch',
              onClick: () => { item.energy = item.energy === 'pinch_only' ? 'love' : 'pinch_only'; runUnpack(); }
            }),
            el('button', {
              type: 'button',
              class: 'btn ' + (keep ? 'btn-harbor' : 'btn-neutral') + ' btn-sm',
              text: keep ? '✓ Keep' : 'Skipped',
              onClick: () => { item.energy = keep ? 'skip' : 'love'; runUnpack(); }
            })
          ])
        ]));
      }
      if (!showAllMatches && unpacked.length > 6) {
        previewBox.appendChild(el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Show ' + (unpacked.length - 6) + ' more matched item(s) ▾',
          onClick: () => { showAllMatches = true; runUnpack(); }
        }));
      }
    };

    ta.addEventListener('input', runUnpack);
    if (ta.value) runUnpack();

    openSheet({
      title: 'Type or Speak Past Roles & Hobbies',
      subtitle: 'List current work, earlier careers, military service, homemaking, or certifications in plain words.',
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
          text: 'Add Confirmed ✓',
          onClick: () => {
            let cur = getJ();
            let added = 0;
            for (const item of unpacked) {
              if (item.energy === 'skip') continue;
              cur = appendLocalPorchOp(cur, {
                ownerHash: ownerHash(),
                opVerb: 'EQUIP',
                signalId: item.signalId,
                payload: { mastery: item.mastery, energy: item.energy || 'love' },
                taxonomy
              }).journal;
              added += 1;
            }
            const nextS = getSeeds(cur);
            nextS.storySummary = ta.value.trim().slice(0, 500);
            nextS.lifeChapters = Array.from(new Set([...nextS.lifeChapters, ...matchedChapIds]));
            cur = appendLocalPorchOp(cur, { ownerHash: ownerHash(), opVerb: 'SET_META', metaKey: 'seeds', payload: { value: nextS }, taxonomy }).journal;
            closeShell(true);
            commitJournal(cur);
            showToast('Added ' + added + ' skill(s) to your card ✓');
          }
        })
      ]
    });
  };

  const openQuickYesNoDeckSheet = () => {
    const curEq = getJ().equipped || {};
    const deck = allSignals.filter(s => !s.taxonomyCode?.startsWith('DECK:HARD_ROADS') && !curEq[s.id]);
    let idx = 0;
    const cardHost = el('div', { class: 'data-list' });

    const drawCard = () => {
      clear(cardHost);
      if (idx >= deck.length) {
        cardHost.appendChild(el('div', { class: 'notice-bar notice-emerald' }, [el('strong', { text: 'All caught up!' })]));
        return;
      }
      const s = deck[idx];
      cardHost.appendChild(el('div', { class: 'card card-spaced' }, [
        el('span', { class: 'pill pill-harbor', text: 'Card ' + (idx + 1) + ' of ' + deck.length }),
        el('h3', { class: 'block-gap-sm', text: sigTitle(s) }),
        el('p', { class: 'muted', text: s.subtitle || 'Is this something you have done or would enjoy helping with occasionally?' }),
        el('div', { class: 'wp-yesno-stack block-gap-sm' }, [
          el('button', { type: 'button', class: 'btn btn-amber', text: '💚 Yes — Happy to Help', onClick: () => { equipWithPrefs(s.id, { mastery: 'worked_it', energy: 'love' }); idx += 1; drawCard(); } }),
          el('button', { type: 'button', class: 'btn btn-harbor', text: '🎓 Yes — Certified / Licensed', onClick: () => { equipWithPrefs(s.id, { mastery: 'certified', energy: 'love' }); idx += 1; drawCard(); } }),
          el('button', { type: 'button', class: 'btn btn-neutral', text: '🛟 Emergency Pinch Only', onClick: () => { equipWithPrefs(s.id, { mastery: 'worked_it', energy: 'pinch_only' }); idx += 1; drawCard(); } }),
          el('button', { type: 'button', class: 'btn btn-neutral', text: '🌱 Want to Learn', onClick: () => { equipWithPrefs(s.id, { mastery: 'personal', energy: 'learning' }); idx += 1; drawCard(); } }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Skip →', onClick: () => { idx += 1; drawCard(); } })
        ])
      ]));
    };
    drawCard();

    openSheet({
      title: 'Quick One-at-a-Time Cards',
      subtitle: 'One simple question at a time — stop whenever you want.',
      detent: 'full',
      bodyNodes: [cardHost],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
      ]
    });
  };

  const openAreaAndPaceSheet = () => {
    const curHh = getHouseholdSettings(getJ());
    const areas = getTenantAreas();
    const areaSel = el('select', { class: 'select', 'aria-label': 'Neighborhood area' },
      areas.map(a => el('option', { value: a.code, text: a.label, ...(curHh.areaCode === a.code ? { selected: 'selected' } : {}) }))
    );
    const restSel = el('select', { class: 'select', 'aria-label': 'Weekly rest day' },
      REST_DAYS.map(d => el('option', { value: d, text: d, ...(curHh.restDay === d ? { selected: 'selected' } : {}) }))
    );
    const capSel = el('select', { class: 'select', 'aria-label': 'Monthly limit' },
      [1, 2, 3, 4].map(n => el('option', { value: String(n), text: 'At most ' + n + 'x per month', ...(curHh.monthlyCap === n ? { selected: 'selected' } : {}) }))
    );

    openSheet({
      title: 'My Area, Rest Day & Monthly Limit',
      subtitle: 'Routine volunteer invites automatically respect your rest day and monthly cap.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'General Area' }), areaSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Weekly Rest Day' }), restSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Monthly Volunteer Limit' }), capSel])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save ✓',
          onClick: () => {
            let cur = getJ();
            for (const [k, v] of [['corridor', areaSel.value], ['restDay', restSel.value], ['monthlyCap', Number(capSel.value)]]) {
              cur = appendLocalPorchOp(cur, { ownerHash: ownerHash(), opVerb: 'SET_META', metaKey: k, payload: { value: v }, taxonomy }).journal;
            }
            closeShell(true);
            commitJournal(cur);
            showToast('Saved area and rest day ✓');
          }
        })
      ]
    });
  };

  const openHouseholdAndLanguagesSheet = () => {
    const localSeeds = getSeeds(getJ());
    const stageWrap = el('div', { class: 'wp-chip-grid' });
    const langWrap = el('div', { class: 'wp-chip-grid' });
    const langSelect = el('select', { class: 'select', 'aria-label': 'Add another language' }, [
      el('option', { value: '', text: '+ Add another language (40+ languages)…' }),
      ...MORE_WORLD_LANGUAGES.map(l => el('option', { value: l, text: l }))
    ]);
    const friendsIn = el('input', {
      class: 'input',
      type: 'text',
      value: localSeeds.knownFriends,
      placeholder: 'Optional: 1–2 people here who already know your household'
    });

    const paint = () => {
      clear(stageWrap);
      for (const st of HOUSEHOLD_SEASONS) {
        const on = localSeeds.lifeStages.includes(st.id);
        stageWrap.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn' + (on ? ' is-active' : ''),
          text: on ? ('✓ ' + st.label) : st.label,
          onClick: () => {
            localSeeds.lifeStages = on ? localSeeds.lifeStages.filter(x => x !== st.id) : [...localSeeds.lifeStages, st.id];
            paint();
          }
        }));
      }
      clear(langWrap);
      const shownLangs = Array.from(new Set([...QUICK_LANGUAGES, ...localSeeds.languages]));
      for (const lg of shownLangs) {
        const on = localSeeds.languages.includes(lg);
        langWrap.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn' + (on ? ' is-active' : ''),
          text: on ? ('✓ ' + lg) : lg,
          onClick: () => {
            const next = on ? localSeeds.languages.filter(x => x !== lg) : [...localSeeds.languages, lg];
            localSeeds.languages = next.length ? next : ['English'];
            paint();
          }
        }));
      }
    };

    langSelect.addEventListener('change', () => {
      const picked = langSelect.value;
      if (picked && !localSeeds.languages.includes(picked)) {
        localSeeds.languages = [...localSeeds.languages, picked];
        paint();
      }
      langSelect.value = '';
    });
    paint();

    openSheet({
      title: 'Household, Languages & Connections',
      subtitle: 'Helps match dinner tables, heart-language welcomes, and make sure newcomers are connected.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Household Season (max 6)' }), stageWrap]),
          el('div', { class: 'field' }, [el('label', { text: 'Languages Spoken or Signed' }), langWrap, el('div', { class: 'block-gap-sm' }, [langSelect])]),
          el('div', { class: 'field' }, [el('label', { text: '1–2 People Here Who Know Us (Optional)' }), friendsIn])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save ✓',
          onClick: () => {
            localSeeds.knownFriends = friendsIn.value.trim();
            if (localSeeds.languages.includes('ASL (Sign Language)')) {
              equipWithPrefs('lang_asl_interpreter', { mastery: 'personal', energy: 'love' });
            }
            closeShell(true);
            saveSeeds(localSeeds);
            showToast('Saved household & languages ✓');
          }
        })
      ]
    });
  };

  const openPorchAndAllergiesSheet = () => {
    const curHh = getHouseholdSettings(getJ());
    let selAllergies = [...curHh.allergies];
    const chipBox = el('div', { class: 'wp-chip-grid' });
    const paintAllergies = () => {
      clear(chipBox);
      for (const a of COMMON_ALLERGIES) {
        const on = selAllergies.includes(a);
        chipBox.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn' + (on ? ' is-active' : ''),
          text: on ? ('✓ ' + a) : a,
          onClick: () => {
            selAllergies = on ? selAllergies.filter(x => x !== a) : [...selAllergies, a];
            paintAllergies();
          }
        }));
      }
    };
    paintAllergies();

    const porchIn = el('input', { class: 'input', type: 'text', value: curHh.porchNote, placeholder: 'e.g., Cooler by side door — please text instead of knocking' });
    const petsIn = el('input', { class: 'input', type: 'text', value: curHh.petsNote, placeholder: 'e.g., Friendly dog inside; side gate latched' });

    openSheet({
      title: 'Drop-Off Spot, Pets & Food Allergies',
      subtitle: 'Only shared with a matched helper when your household requests a meal or porch drop.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Food Allergies & Kitchen Safety' }), chipBox]),
          el('div', { class: 'field' }, [el('label', { text: 'Drop-Off Instructions' }), porchIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Pets or Gate Notes' }), petsIn])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Save ✓',
          onClick: () => {
            let cur = getJ();
            for (const [k, v] of [['allergies', selAllergies], ['porchNote', porchIn.value.trim()], ['petsNote', petsIn.value.trim()]]) {
              cur = appendLocalPorchOp(cur, { ownerHash: ownerHash(), opVerb: 'SET_META', metaKey: k, payload: { value: v }, taxonomy }).journal;
            }
            closeShell(true);
            commitJournal(cur);
            showToast('Saved drop-off & allergy notes ✓');
          }
        })
      ]
    });
  };

  const openLocalBinderSheet = () => {
    const curB = readLocalBinder();
    const cIn = el('textarea', { class: 'textarea', rows: '2', placeholder: 'e.g., Relative or neighbor name & phone number' });
    cIn.value = curB.contacts || '';
    const mIn = el('textarea', { class: 'textarea', rows: '2', placeholder: 'Optional clinic, pharmacy, or mobility note' });
    mIn.value = curB.medicalNotes || '';
    const hIn = el('input', { class: 'input', type: 'text', value: curB.homeShutoffs || '', placeholder: 'Optional: Water shutoff or spare-key location' });

    openSheet({
      title: 'Emergency Contacts & Private Phone Binder 🔒',
      subtitle: 'Saved strictly on this device so your household has key info ready even offline.',
      detent: 'full',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Emergency Contacts' }), cIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Optional Medical / Pharmacy Note (This Device Only)' }), mIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Optional Home Utility Note (This Device Only)' }), hIn])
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
    const rows = el('div', { class: 'data-list' });
    const paintValleys = () => {
      clear(rows);
      const latestEq = getJ().equipped || {};
      for (const vid of VALLEY_IDS) {
        const sig = sigById.get(vid);
        if (!sig) continue;
        const eq = latestEq[vid];
        const isOn = Boolean(eq && eq.status === 'active');
        const mode = eq?.readiness || 'healing';
        rows.appendChild(el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: sigTitle(sig) }),
            isOn ? el('p', { class: 'muted', text: mode === 'ready' ? '🤝 Open to encouraging someone facing this' : '🕯️ Walking through this now (gentle pastoral care)' }) : null
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn ' + (isOn && mode === 'healing' ? 'btn-harbor' : 'btn-neutral') + ' btn-sm',
              text: '🕯️ Walking Now',
              onClick: () => { equipWithPrefs(vid, { mastery: 'personal', energy: 'pinch_only', lock: 'pastors_only', readiness: 'healing' }); paintValleys(); }
            }),
            el('button', {
              type: 'button',
              class: 'btn ' + (isOn && mode === 'ready' ? 'btn-amber' : 'btn-neutral') + ' btn-sm',
              text: '🤝 Can Encourage',
              onClick: () => { equipWithPrefs(vid, { mastery: 'personal', energy: 'love', lock: 'pastors_only', readiness: 'ready' }); paintValleys(); }
            }),
            isOn ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '✕', onClick: () => { removeSignal(vid); paintValleys(); } }) : null
          ])
        ]));
      }
    };
    paintValleys();

    openSheet({
      title: 'Private Pastoral Context (🔒 Pastors Only)',
      subtitle: '100% optional and never public. Lets your pastors care for tender seasons or ask before pairing you as a peer encourager.',
      detent: 'full',
      bodyNodes: [rows],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
      ]
    });
  };

  // 4-Step Progressive Setup Sheet (Rule of 7 — max 6-7 choices per step)
  const openFourStepSetupSheet = () => {
    let step = 0;
    const stepBody = el('div', { class: 'data-list' });
    const backBtn = el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '← Back' });
    const nextBtn = el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Next Step →' });

    const paintStep = () => {
      clear(stepBody);
      const curJ = getJ();
      const curS = getSeeds(curJ);
      const curH = getHouseholdSettings(curJ);
      const curEq = curJ.equipped || {};

      backBtn.hidden = step === 0;
      nextBtn.textContent = step < 3 ? 'Next Step →' : 'Finish & Save ✓';

      let nodes = [];
      if (step === 0) {
        const langSelect = el('select', { class: 'select', 'aria-label': 'Add another language' }, [
          el('option', { value: '', text: '+ Add another language…' }),
          ...MORE_WORLD_LANGUAGES.map(l => el('option', { value: l, text: l }))
        ]);
        langSelect.addEventListener('change', () => {
          if (langSelect.value && !curS.languages.includes(langSelect.value)) {
            saveSeeds({ ...curS, languages: [...curS.languages, langSelect.value] });
            paintStep();
          }
        });
        const shownLangs = Array.from(new Set([...QUICK_LANGUAGES, ...curS.languages]));

        nodes = [
          el('span', { class: 'pill pill-harbor', text: 'Step 1 of 4 · Household & Languages' }),
          el('div', { class: 'field block-gap-sm' }, [
            el('label', { text: 'Household Season (tap any that fit)' }),
            el('div', { class: 'wp-chip-grid' }, HOUSEHOLD_SEASONS.map(st => {
              const on = curS.lifeStages.includes(st.id);
              return el('button', {
                type: 'button',
                class: 'chip-btn' + (on ? ' is-active' : ''),
                text: on ? ('✓ ' + st.label) : st.label,
                onClick: () => {
                  const next = on ? curS.lifeStages.filter(x => x !== st.id) : [...curS.lifeStages, st.id];
                  saveSeeds({ ...curS, lifeStages: next });
                  paintStep();
                }
              });
            }))
          ]),
          el('div', { class: 'field block-gap-sm' }, [
            el('label', { text: 'Languages Spoken or Signed' }),
            el('div', { class: 'wp-chip-grid' }, shownLangs.map(lg => {
              const on = curS.languages.includes(lg);
              return el('button', {
                type: 'button',
                class: 'chip-btn' + (on ? ' is-active' : ''),
                text: on ? ('✓ ' + lg) : lg,
                onClick: () => {
                  const next = on ? curS.languages.filter(x => x !== lg) : [...curS.languages, lg];
                  if (lg === 'ASL (Sign Language)' && !on) equipWithPrefs('lang_asl_interpreter', { mastery: 'personal', energy: 'love' });
                  saveSeeds({ ...curS, languages: next.length ? next : ['English'] });
                  paintStep();
                }
              });
            })),
            el('div', { class: 'block-gap-sm' }, [langSelect])
          ]),
          el('div', { class: 'field block-gap-sm' }, [
            el('label', { text: '1–2 People Here Who Already Know Us (Optional)' }),
            el('input', {
              class: 'input',
              type: 'text',
              value: curS.knownFriends,
              placeholder: 'Leave blank if you are brand new!',
              onChange: e => saveSeeds({ ...getSeeds(getJ()), knownFriends: e.target.value.trim() })
            })
          ])
        ];
      } else if (step === 1) {
        nodes = [
          el('span', { class: 'pill pill-harbor', text: 'Step 2 of 4 · Work, Past Roles & Skills (7 Universal Areas)' }),
          el('p', { class: 'muted', text: 'Tap any area you have experience in—including past jobs, military service, homemaking, trades, or side certifications.' }),
          buildSevenDomainAccordion()
        ];
      } else if (step === 2) {
        nodes = [
          el('span', { class: 'pill pill-harbor', text: 'Step 3 of 4 · Everyday 20-Minute Favors & Style' }),
          el('div', { class: 'field block-gap-sm' }, [
            el('label', { text: 'Simple Neighbor Favors (6 common ways to pitch in)' }),
            el('div', { class: 'wp-chip-grid' }, SIX_EVERYDAY_FAVORS.map(f => {
              const on = Boolean(curEq[f.id]?.status === 'active');
              return el('button', {
                type: 'button',
                class: 'chip-btn' + (on ? ' is-active' : ''),
                text: on ? ('✓ ' + f.label) : f.label,
                onClick: () => {
                  if (on) removeSignal(f.id);
                  else equipWithPrefs(f.id, { mastery: 'personal', energy: 'love' });
                  paintStep();
                }
              });
            }))
          ]),
          el('div', { class: 'field block-gap-sm' }, [
            el('label', { text: 'How You Prefer to Help' }),
            el('div', { class: 'wp-chip-grid' }, [
              { k: 'behind_scenes', label: '🔧 Behind-the-Scenes' },
              { k: 'with_people', label: '☕ Visiting With People' },
              { k: 'either', label: 'Either Works' }
            ].map(o => el('button', {
              type: 'button',
              class: 'chip-btn' + (curS.workingStyle.setting === o.k ? ' is-active' : ''),
              text: o.label,
              onClick: () => { saveSeeds({ ...curS, workingStyle: { ...curS.workingStyle, setting: o.k } }); paintStep(); }
            }))),
            el('div', { class: 'wp-chip-grid block-gap-sm' }, [
              { k: 'clear_checklist', label: 'Give Me a Clear Single Task' },
              { k: 'build_organize', label: 'Happy to Organize & Lead' }
            ].map(o => el('button', {
              type: 'button',
              class: 'chip-btn' + (curS.workingStyle.roleType === o.k ? ' is-active' : ''),
              text: o.label,
              onClick: () => { saveSeeds({ ...curS, workingStyle: { ...curS.workingStyle, roleType: o.k } }); paintStep(); }
            })))
          ])
        ];
      } else {
        const paceMode = resolvePaceMode(curJ, curH);
        const areas = getTenantAreas();
        const areaSel = el('select', { class: 'select', 'aria-label': 'General area' },
          areas.map(a => el('option', { value: a.code, text: a.label, ...(curH.areaCode === a.code ? { selected: 'selected' } : {}) }))
        );
        areaSel.addEventListener('change', () => applyMeta('corridor', areaSel.value));
        const restSel = el('select', { class: 'select', 'aria-label': 'Weekly rest day' },
          REST_DAYS.map(d => el('option', { value: d, text: d, ...(curH.restDay === d ? { selected: 'selected' } : {}) }))
        );
        restSel.addEventListener('change', () => applyMeta('restDay', restSel.value));

        nodes = [
          el('span', { class: 'pill pill-harbor', text: 'Step 4 of 4 · Your Pace & Household Drop-Off Note' }),
          el('div', { class: 'wp-pace-row block-gap-sm' }, [
            el('button', { type: 'button', class: 'btn ' + (paceMode === 'open' ? 'btn-amber' : 'btn-neutral'), text: '✓ Yes, Open', onClick: () => { setPaceMode('open'); paintStep(); } }),
            el('button', { type: 'button', class: 'btn ' + (paceMode === 'light' ? 'btn-harbor' : 'btn-neutral'), text: '☕ Keep It Light (1/mo)', onClick: () => { setPaceMode('light'); paintStep(); } }),
            el('button', { type: 'button', class: 'btn ' + (paceMode === 'paused' ? 'btn-harbor' : 'btn-neutral'), text: '⏸️ Pause Requests', onClick: () => { setPaceMode('paused'); paintStep(); } })
          ]),
          el('div', { class: 'grid-2 block-gap-sm' }, [
            el('div', { class: 'field' }, [el('label', { text: 'General Area' }), areaSel]),
            el('div', { class: 'field' }, [el('label', { text: 'Weekly Rest Day' }), restSel])
          ]),
          el('div', { class: 'field block-gap-sm' }, [
            el('label', { text: 'Drop-Off or Food Allergy Note for Our Home (Optional)' }),
            el('input', {
              class: 'input',
              type: 'text',
              value: curH.porchNote,
              placeholder: 'e.g., Cooler by side door; peanut-free household',
              onChange: e => applyMeta('porchNote', e.target.value.trim())
            })
          ])
        ];
      }

      for (const n of nodes.filter(Boolean)) stepBody.appendChild(n);
    };

    backBtn.addEventListener('click', () => { if (step > 0) { step -= 1; paintStep(); } });
    nextBtn.addEventListener('click', () => {
      if (step < 3) {
        step += 1;
        paintStep();
      } else {
        const curS = getSeeds(getJ());
        closeShell(true);
        saveSeeds({ ...curS, seedCompleted: true, setupBannerDismissed: true });
        showToast('Card saved ✓');
      }
    });

    paintStep();

    openSheet({
      title: 'Personalize Your Card (4 Quick Steps)',
      subtitle: 'Skip anything you like — you can change every item later from your summary.',
      detent: 'full',
      bodyNodes: [stepBody],
      footerNodes: [backBtn, nextBtn]
    });
  };

  // Main Page Render: Summary-First (1 Column, 3 Clean Boxes, Max 4 Visible Skill Tags)
  const journal = getJ();
  const seeds = getSeeds(journal);
  const hh = getHouseholdSettings(journal);
  const equippedEntries = Object.entries(journal.equipped || {}).filter(([, v]) => v && v.status === 'active');
  const publicSkills = equippedEntries.filter(([sid]) => !sid.startsWith('valley_'));
  const valleySkills = equippedEntries.filter(([sid]) => sid.startsWith('valley_'));

  clear(host); clear(wave2BannerMount); renderMyPassRecoveryAndGratitudeStrip(wave2BannerMount); renderMyPassCalendarBadgeAndDoctorCard(wave2BannerMount); host.appendChild(wave2BannerMount);

  const isFreshCard = !seeds.seedCompleted && !seeds.setupBannerDismissed && publicSkills.length === 0;
  host.appendChild(el('section', { class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('h2', { text: 'My House & Whole-Life Skills' }),
        el('p', {
          class: 'muted',
          text: 'Set when we can reach out, share past work or everyday skills so leaders know your strengths, and keep drop-off notes handy for your home.'
        })
      ]),
      el('button', {
        type: 'button',
        class: isFreshCard ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
        text: isFreshCard ? 'Start 4-Step Setup →' : '4-Step Setup',
        onClick: openFourStepSetupSheet
      })
    ])
  ]));

  // Box 1: Availability & Boundaries
  const paceMode = resolvePaceMode(journal, hh);

  host.appendChild(el('section', { class: 'card card-spaced' }, [
    el('h3', { text: '1. Can We Reach Out When a Neighbor Needs a Hand?' }),
    el('p', { class: 'muted', text: 'Only Care Team leaders see this. Pausing stops volunteer invites—you can still ask for help anytime.' }),
    el('div', { class: 'wp-pace-row block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn ' + (paceMode === 'open' ? 'btn-amber' : 'btn-neutral'), 'aria-pressed': String(paceMode === 'open'), text: '✓ Yes, Open', onClick: () => setPaceMode('open') }),
      el('button', { type: 'button', class: 'btn ' + (paceMode === 'light' ? 'btn-harbor' : 'btn-neutral'), 'aria-pressed': String(paceMode === 'light'), text: '☕ Keep It Light (1/mo)', onClick: () => setPaceMode('light') }),
      el('button', { type: 'button', class: 'btn ' + (paceMode === 'paused' ? 'btn-harbor' : 'btn-neutral'), 'aria-pressed': String(paceMode === 'paused'), text: '⏸️ Pause Requests', onClick: () => setPaceMode('paused') })
    ]),
    el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: 'Area: ' + areaLabel(hh.areaCode) }),
        el('p', { class: 'muted', text: 'Rest day: ' + hh.restDay + ' · Limit: ' + (paceMode === 'paused' ? 'Paused' : ('Up to ' + hh.monthlyCap + 'x/mo')) })
      ]),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Change', onClick: openAreaAndPaceSheet })
    ])
  ]));

  // Box 2: Whole-Life Skills & Past Roles (Strict Max 4 Visible Tags + "+N More")
  const sortedSkills = [...publicSkills].sort(([, a], [, b]) => {
    const rank = x => (x.mastery === 'certified' ? 0 : (x.energy === 'pinch_only' ? 2 : 1));
    return rank(a) - rank(b);
  });
  const MAX_SUMMARY_TAGS = 4;
  const visibleFour = sortedSkills.slice(0, MAX_SUMMARY_TAGS);
  const hiddenOverflowCount = Math.max(0, sortedSkills.length - MAX_SUMMARY_TAGS);

  host.appendChild(el('section', { class: 'card card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('h3', { text: '2. My Whole-Life Skills, Past Roles & Growth' }),
        el('p', { class: 'muted', text: 'Include earlier careers, military service, homemaking, trades, or certifications—and mark Pinch Only to protect your day job.' })
      ]),
      sortedSkills.length > 0
        ? el('span', { class: 'pill pill-emerald', text: sortedSkills.length + ' saved' })
        : null
    ]),
    sortedSkills.length === 0
      ? el('p', { class: 'muted block-gap-sm', text: 'No skills added yet — browse the 7 everyday areas, speak/type past roles, or flip quick Yes/No cards below.' })
      : el('div', { class: 'wp-compact-tags block-gap-sm' }, [
          ...visibleFour.map(([sid, v]) => {
            const s = sigById.get(sid);
            const suffix = v.energy === 'pinch_only' ? ' (Pinch)' : (v.energy === 'learning' ? ' (Learn)' : '');
            return el('button', {
              type: 'button',
              class: 'chip-btn is-active',
              text: masteryShort(v.mastery) + ' ' + sigTitle(s) + suffix,
              onClick: () => openChipEditorSheet(sid)
            });
          }),
          hiddenOverflowCount > 0
            ? el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: '+' + hiddenOverflowCount + ' more · View & Edit All',
                onClick: openSavedSkillsDrawerSheet
              })
            : el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'View / Edit List',
                onClick: openSavedSkillsDrawerSheet
              })
        ]),
    el('div', { class: 'wp-three-doors block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn btn-amber', text: '🗂️ Browse 7 Areas', onClick: openSevenDomainsSheet }),
      el('button', { type: 'button', class: 'btn btn-harbor', text: '🎙️ Type or Speak Roles', onClick: openSpeakOrTypeStorySheet }),
      el('button', { type: 'button', class: 'btn btn-neutral', text: '🃏 Quick Yes / No', onClick: openQuickYesNoDeckSheet })
    ])
  ]));

  // Box 3: If My Family Ever Needs a Hand
  const localBinder = readLocalBinder();
  const zkSummary = getSavedBinderSummary();
  const hasBinder = Boolean(zkSummary.hasVault || localBinder.contacts || localBinder.medicalNotes || localBinder.homeShutoffs);
  const stageLabels = seeds.lifeStages.map(id => HOUSEHOLD_SEASONS.find(x => x.id === id)?.label).filter(Boolean);

  host.appendChild(el('section', { class: 'card card-spaced' }, [
    el('h3', { text: '3. If My Family Ever Needs a Hand' }),
    el('p', { class: 'muted', text: 'Optional details ready in case your household ever needs meals, prayer, or practical support.' }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Household & Languages' }),
          el('p', { class: 'muted', text: seeds.languages.join(', ') + (stageLabels.length ? (' · ' + stageLabels.join(', ')) : '') })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Edit', onClick: openHouseholdAndLanguagesSheet })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Drop-Off Spot, Pets & Food Allergies' }),
          el('p', {
            class: 'muted',
            text: (hh.allergies.length || hh.porchNote || hh.petsNote)
              ? ((hh.allergies.join(', ') || 'No allergies listed') + (hh.porchNote ? (' · ' + hh.porchNote) : '') + (hh.petsNote ? (' · ' + hh.petsNote) : ''))
              : 'Optional — not added yet'
          })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: (hh.allergies.length || hh.porchNote) ? 'Edit' : 'Add', onClick: openPorchAndAllergiesSheet })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Emergency Contacts & Private Phone Binder 🔒' }),
          el('p', { class: 'muted', text: hasBinder ? ('Saved on this device (' + (localBinder.contacts || 'Notes saved') + ')') : 'Saved strictly on this device — works offline' })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: hasBinder ? 'Open' : 'Set Up', onClick: () => openZeroKnowledgeBinderSheet({ onSaved: () => renderWholePersonCareSurface({ host, taxonomy, readJournal, commitJournal, onOpenPrivacySheet }) }) })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Private Pastoral Context 🔒 (Optional)' }),
          el('p', { class: 'muted', text: valleySkills.length ? (valleySkills.length + ' private note(s) shared only with pastors') : 'Optional — share hard seasons privately with pastors only' })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: valleySkills.length ? 'Edit' : 'Add', onClick: openValleysPrivateSheet })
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
  ]));
}
