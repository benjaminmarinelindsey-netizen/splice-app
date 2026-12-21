/**
 * Splice™ v20.5.0 — 2-Zone Living Mosaic Pass & Statutory Health/Matching Controls
 * Tier 3 Layer Companion Module (zero innerHTML, zero inline styles, 3-tier acyclic).
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, saveProfile, saveProfileSilent,
  WEEK_FEELING_OPTIONS, isEmbeddedAppMode
} from '../core/state.js';
import { apiEraseHealthSignals, apiSyncBodyGraph, apiReportWatchtowerResidual } from '../core/api.js';
import { compileProfileToBodyGraph } from '../services/body-graph.js';
import { appendLocalPorchOp } from '../services/porch-oplog.js';
import { getSignalTaxonomyV22 } from '../core/data.js';
import { uiIcon } from '../core/art.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openSafetyGate, closeShell } from '../core/shells.js';
import {
  SAFE_HARBOR_GUARDRAILS, OCCUPATION_ARCHETYPES, THIS_OR_THAT_CARDS,
  STORES_PASSED_OPTIONS, LIVING_MOSAIC_TILES,
  parseNaturalSentenceToSignals, unfoldArchetypeToSignals, countTotalProfileDataPoints
} from '../services/mosaic-unfolder.js';

const DSAR_AUDIT_KEY = 'splice_v196_dsar_receipts';

export function ensureMosaicSignalsShape() {
  const p = state.profile;
  if (!p.mosaicSignals || typeof p.mosaicSignals !== 'object') p.mosaicSignals = {};
  const ms = p.mosaicSignals;
  if (!Array.isArray(ms.mosaicChips)) ms.mosaicChips = [];
  if (!Array.isArray(ms.storesPassed)) ms.storesPassed = [];
  if (!ms.knowTeachLearn || typeof ms.knowTeachLearn !== 'object') ms.knowTeachLearn = {};
  if (!ms.thisOrThat || typeof ms.thisOrThat !== 'object') ms.thisOrThat = {};
  if (!Array.isArray(ms.chosenKinCircle)) ms.chosenKinCircle = [];
  if (!ms.houseInOrder || typeof ms.houseInOrder !== 'object') {
    ms.houseInOrder = {
      proxySigned: false,
      standbyGuardian: false,
      beneficiariesCurrent: false,
      funeralWishesSaved: false,
      docLocationPointer: ''
    };
  }
  return ms;
}

export function eraseOptionalHealthSignalsFromProfile({ getDeckState, saveDeckState, onDone = null } = {}) {
  const p = state.profile;
  const ms = ensureMosaicSignalsShape();
  p.consentHealthSave = false;
  p.consentHealthShare = false;
  p.consentHealthCareMatch = false;
  p.allergiesNotes = '';
  p.lowEnergyDay = false;
  ms.flareTwinOptIn = false;
  ms.dementiaBuddyOptIn = false;
  ms.tenderSundayShield = false;
  ms.mosaicChips = ms.mosaicChips.filter(c => !/Hospital|Sedation|Pharmacy|Allergy|Dementia/i.test(c));

  if (typeof getDeckState === 'function' && typeof saveDeckState === 'function') {
    const cur = getDeckState();
    cur.selectedChips.hard_roads = (cur.selectedChips.hard_roads || []).filter(
      c => !/Illness|Miscarriage|Dementia|Sobriety/i.test(c)
    );
    saveDeckState(cur);
  }
  const curJ22 = idbGet("splice_v22_porch_journal", null);
  if (curJ22) {
    const wiped = appendLocalPorchOp(curJ22, { ownerHash: state.memberHash, opVerb: "WIPE_HEALTH_EPOCH", taxonomy: getSignalTaxonomyV22() });
    idbSet("splice_v22_porch_journal", wiped.journal);
  }
  saveProfile();

  const receipts = idbGet(DSAR_AUDIT_KEY, []);
  receipts.unshift({
    requestHash: `mhmda_erase_${Date.now()}`,
    actionType: 'MHMDA_HEALTH_SIGNAL_ERASURE',
    fulfilledAt: new Date().toISOString()
  });
  idbSet(DSAR_AUDIT_KEY, receipts.slice(0, 100));

  if (!getConfig().practiceMode) {
    apiEraseHealthSignals(getTenant().id).catch(() => {});
  }
  if (typeof onDone === 'function') onDone();
  showToast('All optional health, allergy, and medical-season signals were withdrawn and erased.');
}

export function openChosenKinAndHouseInOrderSheet(onSaved) {
  const ms = ensureMosaicSignalsShape();
  const kinIn = el('input', {
    class: 'input',
    value: ms.chosenKinCircle.join(', '),
    placeholder: 'Up to 3 trusted church friends (e.g., Sarah M., Mark D., Claire P.)'
  });
  const ptrIn = el('input', {
    class: 'input',
    maxlength: '90',
    value: ms.houseInOrder.docLocationPointer || '',
    placeholder: 'On-device pointer only (e.g., "Top hallway drawer — blue folder")'
  });
  const proxyCb = el('input', { type: 'checkbox', checked: Boolean(ms.houseInOrder.proxySigned) });
  const guardCb = el('input', { type: 'checkbox', checked: Boolean(ms.houseInOrder.standbyGuardian) });
  const todCb = el('input', { type: 'checkbox', checked: Boolean(ms.houseInOrder.beneficiariesCurrent) });
  const hymnCb = el('input', { type: 'checkbox', checked: Boolean(ms.houseInOrder.funeralWishesSaved) });
  const escortCb = el('input', { type: 'checkbox', checked: Boolean(ms.sedationEscortReady) });

  openSheet({
    title: 'Trusted Emergency Contacts & Important Papers Checklist',
    subtitle: 'Saved privately on your device—prevents outpatient procedure cancellations and guides loved ones in emergencies.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: SAFE_HARBOR_GUARDRAILS.upl_legal_estate }),
        el('div', { class: 'field' }, [
          el('label', { text: 'Up to 3 Trusted Friends Who Can Give a Medical Ride or Help in an Emergency' }),
          kinIn
        ]),
        el('label', { class: 'check-tile' }, [
          escortCb,
          el('span', { text: 'I am willing to serve as a 3–4 hour Outpatient Procedure / Sedation Discharge Escort for a neighbor without local kin.' })
        ]),
        el('strong', { class: 'block-gap-sm', text: 'Important Papers Checklist (No Account Numbers Needed)' }),
        el('label', { class: 'check-tile' }, [proxyCb, el('span', { text: 'Medical decision-maker (Healthcare Directive) signed' })]),
        el('label', { class: 'check-tile' }, [guardCb, el('span', { text: 'Minor-child Standby Guardianship named (if applicable)' })]),
        el('label', { class: 'check-tile' }, [todCb, el('span', { text: 'Bank / retirement Payable-on-Death beneficiaries reviewed' })]),
        el('label', { class: 'check-tile' }, [hymnCb, el('span', { text: 'Preferred funeral Scriptures & hymns written down for family' })]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Physical Document Location Reminder (Saved Strictly On This Device)' }),
          ptrIn
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Readiness Privately ✓',
        onClick: () => {
          ms.chosenKinCircle = kinIn.value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
          ms.sedationEscortReady = escortCb.checked;
          if (escortCb.checked && !ms.mosaicChips.includes('Outpatient Procedure & Sedation Escort (3–4 Hr)')) {
            ms.mosaicChips.push('Outpatient Procedure & Sedation Escort (3–4 Hr)');
          }
          ms.houseInOrder = {
            proxySigned: proxyCb.checked,
            standbyGuardian: guardCb.checked,
            beneficiariesCurrent: todCb.checked,
            funeralWishesSaved: hymnCb.checked,
            docLocationPointer: ptrIn.value.trim()
          };
          saveProfileSilent();
          closeShell(true);
          if (typeof onSaved === 'function') onSaved();
          showToast('Emergency contacts and checklist saved on this device.');
        }
      })
    ]
  });
}

export function openThisOrThatMicroStackSheet({ getDeckState, saveDeckState, onSaved }) {
  const ms = ensureMosaicSignalsShape();
  const host = el('div', { class: 'data-list' });

  const drawStack = () => {
    clear(host);
    for (const card of THIS_OR_THAT_CARDS) {
      const picked = ms.thisOrThat[card.id] || '';
      const pickSide = side => {
        ms.thisOrThat[card.id] = side.value;
        if (side.addChip && typeof getDeckState === 'function') {
          const cur = getDeckState();
          const arr = cur.selectedChips[side.addChip.deckId] || [];
          if (!arr.includes(side.addChip.chip)) cur.selectedChips[side.addChip.deckId] = [...arr, side.addChip.chip];
          saveDeckState(cur);
        }
        if (side.mosaicTag && !ms.mosaicChips.includes(side.mosaicTag)) {
          ms.mosaicChips.push(side.mosaicTag);
        }
        if (side.profileFlag) {
          state.profile[side.profileFlag] = true;
        }
        saveProfileSilent();
        drawStack();
      };

      host.appendChild(el('div', { class: 'brief-box' }, [
        el('strong', { text: card.prompt }),
        el('div', { class: 'cols-2 card-grid block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: picked === card.left.value ? 'profile-tile tile-selected' : 'profile-tile',
            'aria-pressed': String(picked === card.left.value),
            onClick: () => pickSide(card.left)
          }, [el('span', { text: `${picked === card.left.value ? '✓ ' : ''}${card.left.label}` })]),
          el('button', {
            type: 'button',
            class: picked === card.right.value ? 'profile-tile tile-selected' : 'profile-tile',
            'aria-pressed': String(picked === card.right.value),
            onClick: () => pickSide(card.right)
          }, [el('span', { text: `${picked === card.right.value ? '✓ ' : ''}${card.right.label}` })])
        ])
      ]));
    }
  };
  drawStack();

  openSheet({
    title: 'Quick Style Check (5 Questions)',
    subtitle: 'Five quick picks help us suggest favors that actually fit how you like to help.',
    bodyNodes: [host],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Done ✓',
        onClick: () => {
          closeShell(true);
          if (typeof onSaved === 'function') onSaved();
          showToast('Care & Serve preferences tuned!');
        }
      })
    ]
  });
}

function openArchetypePreviewSheet(archetypeId, { getDeckState, saveDeckState, onApplied }) {
  const arch = unfoldArchetypeToSignals(archetypeId);
  if (!arch) return;
  const ms = ensureMosaicSignalsShape();
  const picked = new Set(arch.mosaicChips);

  let guardrailText = '';
  if (archetypeId === 'legal_notary_realty') guardrailText = SAFE_HARBOR_GUARDRAILS.upl_legal_estate;
  else if (archetypeId === 'veteran_first_responder') guardrailText = SAFE_HARBOR_GUARDRAILS.va_vso_38cfr;
  else if (archetypeId === 'cpa_finance_tax' || archetypeId === 'rn_healthcare') guardrailText = SAFE_HARBOR_GUARDRAILS.vita_501r_tax;
  else if (archetypeId === 'kitchen_garden_coop') guardrailText = SAFE_HARBOR_GUARDRAILS.butcher_wild_game;

  const chipHost = el('div', { class: 'chip-row' });
  const drawChips = () => {
    clear(chipHost);
    for (const label of arch.mosaicChips) {
      const on = picked.has(label);
      chipHost.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn',
        'aria-pressed': String(on),
        text: on ? `${label} ✓` : label,
        onClick: () => {
          if (on) picked.delete(label); else picked.add(label);
          drawChips();
        }
      }));
    }
  };
  drawChips();

  openSheet({
    title: `Suggested Ways to Pitch In — ${arch.label}`,
    subtitle: `Uncheck anything that isn’t a fit before adding to your pass.`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        guardrailText ? el('div', { class: 'notice-bar notice-emerald', text: guardrailText }) : null,
        el('div', { class: 'field' }, [
          el('label', { text: 'Suggested Practical Neighbor-Care Capabilities' }),
          chipHost
        ])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Confirm & Add to My House ✓',
        onClick: () => {
          const cur = getDeckState();
          for (const [dId, list] of Object.entries(arch.deckChips || {})) {
            const existing = cur.selectedChips[dId] || [];
            cur.selectedChips[dId] = [...new Set([...existing, ...list])];
          }
          ms.mosaicChips = [...new Set([...ms.mosaicChips, ...picked])];
          saveDeckState(cur);
          saveProfileSilent();
          closeShell(true);
          if (typeof onApplied === 'function') onApplied();
          showToast(`Added ${picked.size} capabilities from ${arch.label}.`);
        }
      })
    ]
  });
}

function openMosaicTileQuickSheet(tile, { openDeckDeepDetailsSheet, onUpdated }) {
  const ms = ensureMosaicSignalsShape();
  const bodyNodes = [];

  if (tile.tileId === 'wheels_shed') {
    const storeHost = el('div', { class: 'chip-row' });
    const drawStores = () => {
      clear(storeHost);
      for (const stName of STORES_PASSED_OPTIONS) {
        const on = ms.storesPassed.includes(stName);
        storeHost.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(on),
          text: on ? `${stName} ✓` : stName,
          onClick: () => {
            ms.storesPassed = on ? ms.storesPassed.filter(x => x !== stName) : [...ms.storesPassed, stName];
            saveProfileSilent();
            drawStores();
          }
        }));
      }
    };
    drawStores();
    bodyNodes.push(el('div', { class: 'field' }, [
      el('label', { text: 'Stores I Pass on My Normal Weekly Drive' }),
      storeHost
    ]));
  } else if (tile.tileId === 'hands_triads') {
    const triadSkills = ['Home Carpentry & Grab-Bars', 'Basic Auto Brakes/Oil/Battery', 'Allergy-Safe Batch Cooking', 'Household Budgeting & Escrow', 'Gardening & Food Preservation'];
    const triadHost = el('div', { class: 'data-list' });
    const drawTriads = () => {
      clear(triadHost);
      for (const sk of triadSkills) {
        const cur = ms.knowTeachLearn[sk] || 'off';
        triadHost.appendChild(el('div', { class: 'data-row' }, [
          el('strong', { text: sk }),
          el('div', { class: 'seg-toggle', role: 'group', 'aria-label': sk },
            [['off', 'Off'], ['know', 'Can Do'], ['teach', 'Can Teach'], ['learn', 'Want to Learn']].map(([val, lbl]) =>
              el('button', {
                type: 'button',
                class: 'seg-btn',
                'aria-pressed': String(cur === val),
                text: lbl,
                onClick: () => {
                  if (val === 'off') delete ms.knowTeachLearn[sk];
                  else ms.knowTeachLearn[sk] = val;
                  saveProfileSilent();
                  drawTriads();
                }
              })
            )
          )
        ]));
      }
    };
    drawTriads();
    bodyNodes.push(triadHost);
  } else if (tile.tileId === 'pace_flare') {
    const flareCb = el('input', { type: 'checkbox', checked: Boolean(ms.flareTwinOptIn) });
    flareCb.addEventListener('change', () => { ms.flareTwinOptIn = flareCb.checked; saveProfileSilent(); });
    bodyNodes.push(el('label', { class: 'check-tile' }, [
      flareCb,
      el('span', { text: 'Partner Up on Light Roles: Pair me with a buddy so either of us can easily swap on a low-energy day.' })
    ]));
  } else if (tile.tileId === 'tables_pacts_coop') {
    const pactSel = el('select', { class: 'select', 'aria-label': 'Wait-Together Family Smartphone Pact Grade Band' }, [
      el('option', { value: '', text: 'Optional: Connect with same-grade parents holding off on kids’ smartphones (no child names saved)…' }),
      el('option', { value: 'K-2', text: 'Grades K–2 Group (Delay smartphones until 14 / social media 16)', selected: ms.familyTechPactGrade === 'K-2' }),
      el('option', { value: '3-5', text: 'Grades 3–5 Group (Screen-Free Friday Open-Gym & Backyard Pacts)', selected: ms.familyTechPactGrade === '3-5' }),
      el('option', { value: '6-8', text: 'Grades 6–8 Group (Basic/Flip Phone & Screen-Free Hangouts)', selected: ms.familyTechPactGrade === '6-8' })
    ]);
    pactSel.addEventListener('change', () => { ms.familyTechPactGrade = pactSel.value; saveProfileSilent(); });

    const diasCb = el('input', { type: 'checkbox', checked: Boolean(ms.diasporaHostOptIn) });
    diasCb.addEventListener('change', () => { ms.diasporaHostOptIn = diasCb.checked; saveProfileSilent(); });

    const demCb = el('input', { type: 'checkbox', checked: Boolean(ms.dementiaBuddyOptIn) });
    demCb.addEventListener('change', () => { ms.dementiaBuddyOptIn = demCb.checked; saveProfileSilent(); });

    const coopCb = el('input', { type: 'checkbox', checked: Boolean(ms.bulkCoopOptIn) });
    coopCb.addEventListener('change', () => { ms.bulkCoopOptIn = coopCb.checked; saveProfileSilent(); });

    const gameCb = el('input', { type: 'checkbox', checked: Boolean(ms.licensedGameDonor) });
    gameCb.addEventListener('change', () => { ms.licensedGameDonor = gameCb.checked; saveProfileSilent(); });

    bodyNodes.push(
      el('div', { class: 'field' }, [el('label', { text: 'Collective Family Smartphone & Screen-Free Youth Pact' }), pactSel]),
      el('label', { class: 'check-tile' }, [diasCb, el('span', { text: 'Sunday Lunch & Laundry Host for local college students, apprentices, or young service members.' })]),
      el('label', { class: 'check-tile' }, [demCb, el('span', { text: 'Sunday Memory-Care Companion: Sit with a loved one experiencing memory loss so their spouse can enjoy the service peacefully.' })]),
      el('label', { class: 'check-tile' }, [coopCb, el('span', { text: '4-Family Bulk Grocery Split & Extra Garden Produce Sharing.' })]),
      el('div', { class: 'notice-bar notice-amber', text: SAFE_HARBOR_GUARDRAILS.butcher_wild_game }),
      el('label', { class: 'check-tile' }, [gameCb, el('span', { text: 'Shared Freezer Meat/Venison Donor (I confirm all meat is processed and labeled by a state- or USDA-licensed butcher).' })])
    );
  } else if (tile.tileId === 'walked_roads') {
    const tenderCb = el('input', { type: 'checkbox', checked: Boolean(ms.tenderSundayShield) });
    tenderCb.addEventListener('change', () => { ms.tenderSundayShield = tenderCb.checked; saveProfileSilent(); });
    bodyNodes.push(el('label', { class: 'check-tile' }, [
      tenderCb,
      el('span', { text: 'Quiet Holiday Heads-Up: Send me a gentle pastoral heads-up 7 days before Mother’s Day, Father’s Day, or Baby Dedications.' })
    ]));
  } else if (tile.tileId === 'pro_advocacy') {
    bodyNodes.push(
      el('div', { class: 'notice-bar notice-emerald', text: SAFE_HARBOR_GUARDRAILS.vita_501r_tax }),
      el('div', { class: 'notice-bar', text: SAFE_HARBOR_GUARDRAILS.va_vso_38cfr })
    );
  }

  openSheet({
    title: tile.title,
    subtitle: tile.summary,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        ...bodyNodes,
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Full Section Chips, Credentials & Visibility Lock' }),
            el('p', { class: 'muted', text: 'Open the complete checklist and privacy lock for this section.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Open Full Checklist →',
            onClick: () => {
              closeShell(true);
              openDeckDeepDetailsSheet(tile.deckId, onUpdated);
            }
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save & Close ✓',
        onClick: () => {
          closeShell(true);
          if (typeof onUpdated === 'function') onUpdated();
        }
      })
    ]
  });
}

export function mountLivingMosaicHeader(container, {
  decksCatalog,
  getDeckTotalSelected,
  getDeckState,
  saveDeckState,
  openDeckDeepDetailsSheet,
  onCorridorSynced,
  onSelectDeckTab,
  onSignalsChanged
}) {
  const p = state.profile;
  ensureMosaicSignalsShape();

  if (isEmbeddedAppMode()) {
    container.appendChild(el('div', { class: 'notice-bar notice-amber card-spaced', role: 'status' }, [
      el('div', { class: 'stack-row' }, [
        el('span', { text: 'Tip: In-app browsers can clear saved notes when closed. Open Splice in your regular browser once to keep your Emergency Binder saved.' }),
        el('a', {
          href: 'https://www.splicetogether.com/?go=mycare',
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'btn btn-amber btn-sm',
          text: 'Open Full-Screen Splice ↗'
        })
      ])
    ]));
  }

  const walletMirrorHost = el('div', { class: 'mosaic-wallet-mirror' });
  const mosaicGridHost = el('div', { class: 'mosaic-grid-8' });
  const signalBadgeEl = el('span', { class: 'badge badge-emerald' });
  const sentenceIn = el('input', {
    class: 'input',
    maxlength: '260',
    placeholder: 'Tell us in 1 sentence (e.g., "RN commuting Eastside, own a pickup truck or spare power bank, speak Spanish")…'
  });
  const candidateHost = el('div', {});

  const refresh = () => {
    const ds = getDeckState();
    const ms = ensureMosaicSignalsShape();
    const totalPts = countTotalProfileDataPoints(p, ds);
    signalBadgeEl.textContent = `${totalPts} Active Care & Serve Signals`;

    clear(walletMirrorHost);
    const feelObj = WEEK_FEELING_OPTIONS.find(o => o.id === (p.howThisWeekFeels || 'steady')) || WEEK_FEELING_OPTIONS[0];
    const allergyTxt = (p.consentHealthSave && p.allergiesNotes) ? p.allergiesNotes : 'No allergy notes saved';
    const porchTxt = p.porchNotes ? p.porchNotes : 'Standard porch drop';
    const matchTxt = p.optOutSmartMatching
      ? 'Manual browse only (Smart Matching paused)'
      : `Up to ${p.monthlyCap || 2}x/mo · Protected rest on ${p.sabbathDay || 'Sunday'}s`;

    walletMirrorHost.append(
      el('div', { class: 'card-head' }, [
        el('strong', { text: 'How Our Church Cares for Us' }),
        signalBadgeEl
      ]),
      el('p', {
        class: 'mosaic-mirror-sentence',
        text: `“${feelObj.label} · ${matchTxt} · ${porchTxt} · ${allergyTxt}.”`
      }),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Pace, Rest & Porch Notes',
          onClick: () => openDeckDeepDetailsSheet('rhythm_comfort', notifyAll)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Emergency Contacts & Checklist 🔒',
          onClick: () => openChosenKinAndHouseInOrderSheet(notifyAll)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Quick Style Check',
          onClick: () => openThisOrThatMicroStackSheet({ getDeckState, saveDeckState, onSaved: notifyAll })
        })
      ])
    );

    clear(mosaicGridHost);
    for (const tile of LIVING_MOSAIC_TILES) {
      const deckObj = decksCatalog.find(d => d.id === tile.deckId) || decksCatalog[0];
      let tileCount = getDeckTotalSelected(deckObj, ds);
      if (tile.tileId === 'wheels_shed') tileCount += ms.storesPassed.length;
      if (tile.tileId === 'hands_triads') tileCount += Object.keys(ms.knowTeachLearn).length;
      if (tile.tileId === 'tables_pacts_coop') {
        tileCount += (ms.familyTechPactGrade ? 1 : 0) + (ms.diasporaHostOptIn ? 1 : 0) + (ms.dementiaBuddyOptIn ? 1 : 0) + (ms.bulkCoopOptIn ? 1 : 0);
      }

      mosaicGridHost.appendChild(el('button', {
        type: 'button',
        class: tileCount > 0 ? 'mosaic-tile-card has-signals' : 'mosaic-tile-card',
        onClick: () => {
          if (typeof onSelectDeckTab === 'function') onSelectDeckTab(tile.deckId);
          openMosaicTileQuickSheet(tile, { openDeckDeepDetailsSheet, onUpdated: notifyAll });
        }
      }, [
        el('div', { class: 'mosaic-tile-top' }, [
          uiIcon(tile.iconName, { size: 18 }),
          el('span', { class: tileCount > 0 ? 'badge badge-emerald' : 'badge', text: tileCount > 0 ? `✓ ${tileCount} Active` : tile.badge })
        ]),
        el('strong', { text: tile.title }),
        el('span', { class: 'muted', text: tile.summary })
      ]));
    }
  };

  function notifyAll() {
    refresh();
    if (typeof onSignalsChanged === 'function') onSignalsChanged();
    const compiled = compileProfileToBodyGraph({
      tenantId: getTenant().id,
      memberHash: state.memberHash,
      profile: state.profile,
      deckState: getDeckState()
    });
    idbSet("splice_v21_local_graph_snapshot", compiled.summary);
    if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
      apiSyncBodyGraph({ tenantId: getTenant().id, ownerHash: state.memberHash, nodes: compiled.cloudNodes, edges: compiled.cloudEdges }).catch(() => {});
    }
  }

  const reportedResidualsThisSession = new Set();
  sentenceIn.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const raw = sentenceIn.value.trim();
    if (raw.length < 12 || parseNaturalSentenceToSignals(raw).length > 0) return;
    if (reportedResidualsThisSession.has(raw.toLowerCase())) return;
    reportedResidualsThisSession.add(raw.toLowerCase());
    if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
      apiReportWatchtowerResidual(getTenant().id, raw).catch(() => {});
    }
  });
  sentenceIn.addEventListener('input', () => {
    clear(candidateHost);
    const cands = parseNaturalSentenceToSignals(sentenceIn.value);
    if (!cands.length) return;
    const activeSet = new Set(cands.map(c => c.id));
    const chipsWrap = el('div', { class: 'chip-row' });

    const drawCands = () => {
      clear(chipsWrap);
      for (const c of cands) {
        const on = activeSet.has(c.id);
        chipsWrap.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(on),
          text: on ? `${c.label} ✓` : c.label,
          onClick: () => {
            if (on) activeSet.delete(c.id); else activeSet.add(c.id);
            drawCands();
          }
        }));
      }
    };
    drawCands();

    candidateHost.appendChild(el('div', { class: 'mosaic-candidate-box' }, [
      el('strong', { text: `Spotted ${cands.length} Signal${cands.length === 1 ? '' : 's'} — Tap to Confirm:` }),
      chipsWrap,
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Confirm & Add Selected ✓',
          onClick: () => {
            const cur = getDeckState();
            const ms = ensureMosaicSignalsShape();
            let applied = 0;
            for (const c of cands) {
              if (!activeSet.has(c.id)) continue;
              applied += 1;
              if (c.kind === 'corridor') {
                p.workCorridor = c.value;
                if (typeof onCorridorSynced === 'function') onCorridorSynced(c.value);
              } else if (c.kind === 'store' && !ms.storesPassed.includes(c.value)) {
                ms.storesPassed.push(c.value);
              } else if (c.kind === 'mosaic' && !ms.mosaicChips.includes(c.value)) {
                ms.mosaicChips.push(c.value);
              } else if ((c.kind === 'deck' || c.kind === 'archetype' || c.kind === 'road') && c.deckId) {
                if (c.kind === 'road') p.consentSensitiveRoads = true;
                const prev = cur.selectedChips[c.deckId] || [];
                if (!prev.includes(c.value)) cur.selectedChips[c.deckId] = [...prev, c.value];
              }
            }
            sentenceIn.value = '';
            clear(candidateHost);
            saveDeckState(cur);
            saveProfileSilent();
            notifyAll();
            showToast(`Confirmed and added ${applied} signal${applied === 1 ? '' : 's'} to your Pass.`);
          }
        })
      ])
    ]));
  });

  const archetypeBar = el('div', { class: 'mosaic-archetype-strip', role: 'group', 'aria-label': '1-Tap Job Title and Household Unfolders' },
    OCCUPATION_ARCHETYPES.map(arch =>
      el('button', {
        type: 'button',
        class: 'mosaic-archetype-pill',
        text: arch.label,
        onClick: () => openArchetypePreviewSheet(arch.id, { getDeckState, saveDeckState, onApplied: notifyAll })
      })
    )
  );

  container.appendChild(walletMirrorHost);
  refresh();

  return {
    refreshMosaic: refresh,
    sentenceField: el('div', { class: 'field block-gap-sm' }, [
      el('label', { text: 'Tell Us in One Sentence (Work, Route, Tools, or Languages)' }),
      sentenceIn
    ]),
    candidateHost,
    archetypeField: el('div', { class: 'field block-gap-sm' }, [
      el('label', { text: 'Quick Starter Groups by Work or Life Experience' }),
      archetypeBar
    ]),
    mosaicGridHost
  };
}

export function mountStatutoryPrivacyRightsCard(container, { getDeckState, saveDeckState }) {
  const p = state.profile;
  const pauseCb = el('input', { type: 'checkbox', checked: Boolean(p.optOutSmartMatching) });
  pauseCb.addEventListener('change', () => {
    p.optOutSmartMatching = pauseCb.checked;
    saveProfileSilent();
    showToast(p.optOutSmartMatching
      ? 'Automated Smart Matching paused — you can still browse open favors anytime.'
      : 'Smart Whisper Matching re-enabled within your rest boundaries.');
  });

  container.appendChild(el('div', { class: 'card card-emerald card-spaced', id: 'l1-mycare-statutory-rights' }, [
    el('h2', { text: 'How Suggestions Work & Your Health Privacy' }),
    el('p', {
      class: 'muted',
      text: 'How suggestions work: We only look at your general route, monthly limit, rest day, and the ways you chose to help—never giving records, live GPS tracking, or hidden scores.'
    }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('label', { class: 'check-tile' }, [
        pauseCb,
        el('span', { text: 'Turn Off Automatic Favor Suggestions (I Prefer to Browse Open Needs Myself)' })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Health & Allergy Notes (Clear Anytime)' }),
          el('p', { class: 'muted', text: 'Immediately withdraws consent and erases optional allergy, mobility, flare-day, and health-recovery notes.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-rose-outline btn-sm',
          text: 'Clear Health & Allergy Notes',
          onClick: () => openSafetyGate({
            title: 'Clear All Optional Health & Allergy Notes?',
            warning: 'This immediately removes optional food allergy, mobility, energy, and medical recovery notes while keeping the rest of your account as-is.',
            confirmLabel: 'Clear Notes',
            onConfirm: () => eraseOptionalHealthSignalsFromProfile({ getDeckState, saveDeckState })
          })
        })
      ])
    ])
  ]));
}
