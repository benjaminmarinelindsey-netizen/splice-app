import { el, clear, showToast } from '../core/dom.js';
import {
  getTenant, getConfig, isPlaceholderPhone, getResponseWindow, isIosNonStandalone
} from '../core/state.js';
import { openSheet, closeShell } from '../core/shells.js';

const FRIDGE_KEY = 'splice_v194_emergency_fridge_binder';
const PEACE_OF_MIND_KEY = 'splice_v197_peace_of_mind';
const PUSH_PREFS_KEY = 'splice_v194_push_welcome';
const ACCESS_PREFS_KEY = 'splice_v194_sunday_access';

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

// ===== F-070: ZERO-APP SMS/VOICE PORCH BRIDGE, PASSWORDLESS LOGIN & 3-TOUCH WELCOME =====
export function openZeroAppPorchBridge() {
  const tenant = getTenant();
  const phoneDisplay = isPlaceholderPhone(tenant.carePhone) ? '(Set real church phone in Church Setup)' : tenant.carePhone;
  const prefs = loadJson(PUSH_PREFS_KEY, {
    pushEnabled: false,
    onlyUrgentPush: true,
    passkeyReady: false,
    touch1Done: true,
    touch2Done: false,
    touch3Done: false
  });

  const iosNote = isIosNonStandalone()
    ? el('div', {
        class: 'notice-bar notice-amber',
        text: 'iPhone / iPad Notice: Apple only delivers web push notifications after you tap Share → Add to Home Screen. Otherwise, turn on Text / SMS Alerts below.'
      })
    : null;

  const emailOrPhoneIn = el('input', {
    class: 'input',
    placeholder: 'Mobile number or email for 1-tap passwordless sign-in link'
  });

  const pushBtn = el('button', {
    type: 'button',
    class: prefs.pushEnabled ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
    text: prefs.pushEnabled ? 'Gentle Push Alerts: ON ✓' : 'Enable Permission-First Push',
    onClick: async () => {
      if ('Notification' in window && Notification.permission === 'default') {
        try {
          const perm = await Notification.requestPermission();
          prefs.pushEnabled = perm === 'granted';
        } catch {
          prefs.pushEnabled = !prefs.pushEnabled;
        }
      } else {
        prefs.pushEnabled = !prefs.pushEnabled;
      }
      saveJson(PUSH_PREFS_KEY, prefs);
      pushBtn.className = prefs.pushEnabled ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm';
      pushBtn.textContent = prefs.pushEnabled ? 'Gentle Push Alerts: ON ✓' : 'Enable Permission-First Push';
      showToast(prefs.pushEnabled
        ? 'Permission-First Push enabled (muted during Quiet Week & Sabbath).'
        : 'Push notifications paused cleanly.');
    }
  });

  const t2Cb = el('input', { type: 'checkbox', checked: Boolean(prefs.touch2Done) });
  const t3Cb = el('input', { type: 'checkbox', checked: Boolean(prefs.touch3Done) });
  t2Cb.addEventListener('change', () => { prefs.touch2Done = t2Cb.checked; saveJson(PUSH_PREFS_KEY, prefs); });
  t3Cb.addEventListener('change', () => { prefs.touch3Done = t3Cb.checked; saveJson(PUSH_PREFS_KEY, prefs); });

  openSheet({
    title: 'Zero-App SMS/Voice Bridge & Passwordless Sign-In',
    subtitle: `${tenant.name} · No smartphone or password ever required to receive care`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        iosNote,
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '1. Zero-App SMS / Voice Porch Bridge (Flip-Phone & Landline Safe)' }),
          el('p', { class: 'muted block-gap-sm', text: `Neighbors without smartphones can call or text ${phoneDisplay} directly. Reply STOP, QUIT, END, REVOKE, OPT OUT, CANCEL, or UNSUBSCRIBE anytime for instant text opt-out.` }),
          el('div', { class: 'data-row block-gap-sm' }, [
            el('span', { text: 'Text Keywords: HELP (Practical Need) · PRAY (Prayer Team) · PASTOR (Callback)' }),
            el('span', { class: 'badge badge-emerald', text: 'Instant-STOP ✓' })
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '2. Passwordless Magic-Link / 6-Digit Code / Passkey Sign-In' }),
          el('p', { class: 'muted block-gap-sm', text: 'Never memorize another password. Sign in with a 10-minute single-use link, a 6-digit fallback code (for work/church email filters), or FaceID/Fingerprint passkey. One unique login per adult.' }),
          el('div', { class: 'stack-row block-gap-sm' }, [
            emailOrPhoneIn,
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Send 1-Tap Sign-In Link',
              onClick: () => {
                if (!emailOrPhoneIn.value.trim()) { showToast('Enter your mobile number or email first.'); return; }
                showToast(`Passwordless 10-minute link + 6-digit fallback code queued for ${emailOrPhoneIn.value.trim()}.`);
              }
            })
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '3. Permission-First Push & 3-Touch Welcome Rhythm' }),
          el('p', { class: 'muted block-gap-sm', text: `Splice never ambushes you with browser permission popups on first visit. New guests receive at most 3 warm touches (${getResponseWindow('guest')} hello → Day 10 Shared Table → Day 28 check-in) with zero volunteer asks for 30 days.` }),
          el('div', { class: 'stack-row block-gap-sm' }, [pushBtn]),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Touch 1 · Warm Personal Hello (Within 48 Hours) — Completed ✓' })]),
            el('label', { class: 'check-tile' }, [t2Cb, el('span', { text: 'Touch 2 · Day 10 Low-Pressure Coffee / Shared Table Invite' })]),
            el('label', { class: 'check-tile' }, [t3Cb, el('span', { text: 'Touch 3 · Day 28 "How Can We Pray For Your Home?" Check-In' })])
          ])
        ])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
    ]
  });
}

// ===== F-074 + v19.7 AI VOICE-CLONE SAFE WORD: ON-DEVICE PRINTABLE EMERGENCY FRIDGE BINDER =====
export function openEmergencyFridgeBinder() {
  const tenant = getTenant();
  const saved = loadJson(FRIDGE_KEY, {
    householdName: '',
    emergencyContacts: '',
    familySafeWord: '',
    allergiesMeds: '',
    shutoffsAndPets: '',
    hospitalAndDoctor: '',
    pastorOrNeighbor: ''
  });

  const makeField = (key, label, placeholder, multi = false) => {
    const inp = multi
      ? el('textarea', { class: 'textarea', placeholder })
      : el('input', { class: 'input', value: saved[key] || '', placeholder });
    if (multi) inp.value = saved[key] || '';
    inp.addEventListener('input', () => {
      saved[key] = inp.value;
      saveJson(FRIDGE_KEY, saved);
    });
    return el('div', { class: 'field' }, [el('label', { text: label }), inp]);
  };

  openSheet({
    title: 'On-Device Emergency Fridge Binder (Printable)',
    subtitle: '100% On-Device Only — NEVER uploaded to church servers or the cloud',
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Zero-Cloud Privacy Lock: Everything typed here stays strictly inside your phone/browser so you can print a clean 1-page magnet sheet for EMS, babysitters, or neighbors.' }),
        el('div', {
          class: 'notice-bar notice-amber',
          text: isIosNonStandalone()
            ? 'Print or Save as PDF (Recommended): Apple Safari clears un-installed browser data after 7 quiet days. Print a paper copy or tap Share → Add to Home Screen so your binder is never lost.'
            : 'Print or Save as PDF (Recommended): Browser storage is temporary if you clear history or change phones — always keep a printed copy on your fridge.'
        }),
        el('div', { class: 'fridge-binder-grid' }, [
          el('div', { class: 'fridge-box' }, [
            el('strong', { text: '1. Household, Contacts & AI Voice-Clone Safe Word' }),
            makeField('householdName', 'Household Name & Street Address', 'e.g., Lindsey Home · 123 Oak Ln'),
            makeField('emergencyContacts', 'ICE Contacts (2 Family / Neighbors)', 'Name + Mobile (1) & (2)', true),
            makeField('familySafeWord', 'Family Safe Word (AI Voice-Clone Scam Shield)', 'Secret word for urgent calls — if caller won’t say it, hang up & call saved number')
          ]),
          el('div', { class: 'fridge-box' }, [
            el('strong', { text: '2. Allergies, Meds & Preferred Hospital' }),
            makeField('allergiesMeds', 'Critical Allergies / Key Meds (Optional)', 'e.g., Penicillin allergy · EpiPen in kitchen drawer', true),
            makeField('hospitalAndDoctor', 'Preferred Hospital / Clinic', 'e.g., Maple Grove Hospital · Primary Clinic')
          ]),
          el('div', { class: 'fridge-box' }, [
            el('strong', { text: '3. Utility Shutoffs, Pets & Church Care Desk' }),
            makeField('shutoffsAndPets', 'Water/Gas Shutoff & Pet Care Notes', 'e.g., Main water valve under basement stairs; dog food in pantry', true),
            makeField('pastorOrNeighbor', 'Trusted Church Contact / Care Desk', isPlaceholderPhone(tenant.carePhone) ? `${tenant.name} Care Desk` : `${tenant.name} · ${tenant.carePhone}`)
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Wipe On-Device Data',
        onClick: () => {
          localStorage.removeItem(FRIDGE_KEY);
          closeShell(true);
          showToast('Emergency Fridge Binder wiped cleanly from this device.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Print & Wipe From Device',
        onClick: () => {
          window.print();
          try { localStorage.removeItem(FRIDGE_KEY); } catch { /* ignore */ }
          closeShell(true);
          showToast('Printed & wiped cleanly from this browser (safe for shared computers).');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Print or Save PDF (Recommended)', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Save On-Device ✓', onClick: () => { saveJson(FRIDGE_KEY, saved); closeShell(true); showToast('Saved 100% on this device — remember to print or save as PDF.'); } })
    ]
  });
}

// ===== v19.7: 100% ON-DEVICE "PEACE OF MIND / FINISH WELL" PREFERENCES SHEET =====
export function openPeaceOfMindSheet() {
  const saved = loadJson(PEACE_OF_MIND_KEY, {
    directiveLocation: '',
    healthcareProxy: '',
    pastorToCall: '',
    favoriteScripturesHymns: '',
    familyWishes: ''
  });

  const makeField = (key, label, placeholder, multi = false) => {
    const inp = multi
      ? el('textarea', { class: 'textarea', placeholder })
      : el('input', { class: 'input', value: saved[key] || '', placeholder });
    if (multi) inp.value = saved[key] || '';
    inp.addEventListener('input', () => {
      saved[key] = inp.value;
      saveJson(PEACE_OF_MIND_KEY, saved);
    });
    return el('div', { class: 'field' }, [el('label', { text: label }), inp]);
  };

  openSheet({
    title: 'Peace of Mind / Finish Well Preferences (On-Device)',
    subtitle: '100% On-Device Only — NEVER uploaded to church servers · Personal gift to your family',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-amber', text: 'Personal Preferences Only: This printable sheet helps loved ones know where your documents live and what Scriptures/hymns bring comfort. It is NOT a legal will or healthcare directive. Print or Save as PDF so browser clears never erase it.' }),
        makeField('directiveLocation', 'Where My Healthcare Directive / Important Binder Is Kept', 'e.g., Fireproof box in home office closet'),
        makeField('healthcareProxy', 'Named Healthcare Agent / Family Point Person', 'Name & phone number'),
        makeField('pastorToCall', 'Pastor or Trusted Friend to Call', 'Name & church'),
        makeField('favoriteScripturesHymns', 'Favorite Scriptures, Psalms & Hymns', 'e.g., Psalm 23, Romans 8:38–39, It Is Well With My Soul', true),
        makeField('familyWishes', 'Gentle Notes for Family & Service', 'Any simple wishes to spare your family guesswork in a hard week…', true)
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Print & Wipe From Device',
        onClick: () => {
          window.print();
          try { localStorage.removeItem(PEACE_OF_MIND_KEY); } catch { /* ignore */ }
          closeShell(true);
          showToast('Printed & wiped cleanly from this browser.');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Print or Save PDF (Recommended)', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Save On-Device ✓', onClick: () => { saveJson(PEACE_OF_MIND_KEY, saved); closeShell(true); showToast('Saved 100% on this device — remember to print or save as PDF.'); } })
    ]
  });
}

// ===== F-074: SUNDAY ACCESSIBILITY, LIVE CAPTIONS & SENSORY-FRIENDLY GUIDE =====
export function renderAccessibilityAndPorchCard(container) {
  const cfg = getConfig();
  const accessPrefs = loadJson(ACCESS_PREFS_KEY, {
    sensoryQuietRoom: false,
    liveCaptionsNeeded: false,
    aslSeatingNeeded: false,
    mobilityDropoff: false
  });

  const card = el('div', { class: 'card card-harbor block-gap-md' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Sunday Accessibility, Live Captions & Emergency Binders' }),
        el('p', { class: 'muted', text: 'Sensory-friendly alerts, live sermon captions, zero-app SMS/Voice access, and your 100% on-device Family Emergency Binders.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Inclusive Welcome' })
    ]));

    const toggles = [
      { key: 'liveCaptionsNeeded', label: 'Live Sermon Captions Link (Phone/Tablet Text Stream)' },
      { key: 'aslSeatingNeeded', label: 'ASL Sightline Seating / Deaf Community Welcome' },
      { key: 'sensoryQuietRoom', label: 'Sensory-Friendly Alert (Warn Before Loud Music, Haze, or Dimmed Lights)' },
      { key: 'mobilityDropoff', label: 'Step-Free Front Curb Drop-Off & Wheelchair Space' }
    ];

    card.appendChild(el('div', { class: 'check-grid block-gap-sm' }, toggles.map(item => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(accessPrefs[item.key]) });
      cb.addEventListener('change', () => {
        accessPrefs[item.key] = cb.checked;
        saveJson(ACCESS_PREFS_KEY, accessPrefs);
        showToast(cb.checked ? `Saved Sunday preference: ${item.label.split(' (')[0]}` : 'Preference cleared.');
      });
      return el('label', { class: 'check-tile' }, [cb, el('span', { text: item.label })]);
    })));

    card.appendChild(el('div', {
      class: 'notice-bar block-gap-sm',
      text: 'Family & Interpreter Safeguard: Our church never asks a member’s child to serve as an informal ASL or language interpreter for services or pastoral conversations — we use qualified interpreters, live captions, or assistive audio instead.'
    }));

    if (accessPrefs.sensoryQuietRoom) {
      card.appendChild(el('div', {
        class: 'notice-bar notice-emerald block-gap-sm',
        text: 'Sensory Note for This Sunday: Quiet viewing room with soft volume, ear defenders at the Welcome Desk, and zero strobe lighting during worship.'
      }));
    }

    card.appendChild(el('div', { class: 'stack-row block-gap-md' }, [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '🧊 Fridge Binder + AI Safe Word', onClick: openEmergencyFridgeBinder }),
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '🕊️ Peace of Mind Sheet', onClick: openPeaceOfMindSheet }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '📱 Zero-App SMS / Sign-In', onClick: openZeroAppPorchBridge }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '📺 Live Captions View',
        onClick: () => openSheet({
          title: 'Sunday Live Captions & Sermon Notes',
          subtitle: `${getTenant().name} · Works on any phone browser (High-Contrast Ready)`,
          wakeLock: true,
          bodyNodes: [
            el('div', { class: 'data-list' }, [
              el('div', { class: 'notice-bar notice-emerald', text: 'Live Captions Ready: Connect your church’s caption feed URL in Church Setup, or use built-in iOS Live Captions / Android Live Transcribe right from your seat.' }),
              el('div', { class: 'brief-box' }, [
                el('strong', { text: 'Quick Phone Caption Setup (Zero Extra Hardware)' }),
                el('p', { class: 'muted block-gap-sm', text: 'iPhone: Settings → Accessibility → Live Captions. Android: Settings → Accessibility → Live Transcribe & Sound Notifications. Also ask any Usher for assistive audio or a large-print outline.' })
              ]),
              el('p', { class: 'muted', text: `Care Commitment: ${cfg.welcomeLine}` })
            ])
          ],
          footerNodes: [el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })]
        })
      })
    ]));
  };

  draw();
}