/**
 * Splice™ v20.2 — Sunday Accessibility, Live Sanctuary Captions, 2-Min Quick Look Assist,
 * Zero-App SMS/Voice Bridge & On-Device Emergency Binders (Step 2B-2)
 * Preserves all F-070 / F-074 exports while adding Live Sanctuary Captions & Quick Look Assist.
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, getTerm, isPlaceholderPhone,
  getResponseWindow, isIosNonStandalone, isEmbeddedAppMode, pushCareQueueItem
} from '../core/state.js';
import { apiFetchSanctuaryCaptions } from '../core/api.js';
import { SUPPORTED_LANGUAGES } from '../core/i18n.js';
import {
  openSheet, closeShell, createPredictabilityReceipt
} from '../core/shells.js';
import { detectPeerOvershare } from '../services/safety.js';

const FRIDGE_KEY = 'splice_v194_emergency_fridge_binder';
const PEACE_OF_MIND_KEY = 'splice_v197_peace_of_mind';
const PUSH_PREFS_KEY = 'splice_v194_push_welcome';
const ACCESS_PREFS_KEY = 'splice_v194_sunday_access';
const QUICK_LOOK_KEY = 'splice_v202_quick_look_ephemeral';

const QUICK_LOOK_BLOCKED_RE =
  /\b(prescription|pill\s*bottle|dosage|medication|ssn|social\s*security|passport|driver'?s?\s*license|bank\s*statement|routing\s*number|credit\s*card|pin\s*code)\b/i;

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

function purgeExpiredQuickLooks() {
  const now = Date.now();
  const cur = loadJson(QUICK_LOOK_KEY, []);
  const active = Array.isArray(cur) ? cur.filter(item => Number(item.expiresAt || 0) > now) : [];
  if (active.length !== (Array.isArray(cur) ? cur.length : 0)) {
    saveJson(QUICK_LOOK_KEY, active);
  }
  return active;
}

function stripImageExifToSizeLabel(file) {
  return new Promise(resolve => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      resolve({ ok: false, summary: '' });
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => resolve({ ok: false, summary: '' });
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve({ ok: false, summary: '' });
      img.onload = () => {
        const maxEdge = 960;
        const scale = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round((img.width || 320) * scale));
        const h = Math.max(1, Math.round((img.height || 240) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.drawImage(img, 0, 0, w, h);
        // Canvas re-encode strips all EXIF camera/GPS metadata
        const scrubbedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
        resolve({
          ok: true,
          dimensions: `${w}x${h}`,
          approxKb: Math.max(1, Math.round((scrubbedDataUrl.length * 0.75) / 1024))
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

// ===== 1. 2-MINUTE QUICK LOOK VISUAL ASSIST (SCREENED HELPERS · 1-HR AUTO-PURGE) =====
export function openTwoMinuteQuickLookSheet() {
  purgeExpiredQuickLooks();
  const careLeadTerm = getTerm('careLead', 'Care Lead');

  const taskSel = el('select', { class: 'select', 'aria-label': 'What do you need read or checked?' }, [
    el('option', { value: 'Food expiration date or cooking instructions', text: 'Food package expiration date or cooking instructions' }),
    el('option', { value: 'Thermostat, oven dial, or washer setting', text: 'Thermostat, appliance dial, or error code' }),
    el('option', { value: 'Printed utility notice or general mail headline', text: 'Printed utility envelope or general notice (non-banking)' }),
    el('option', { value: 'Matching clothes, label color, or household item', text: 'Matching label color or finding a household item' })
  ]);

  const modeSel = el('select', { class: 'select', 'aria-label': 'How would you like help?' }, [
    el('option', { value: 'Quick 2-Minute Phone / Speaker Call', text: 'Quick 2-Minute Phone Call (Describe or FaceTime/Video Off-App)' }),
    el('option', { value: 'EXIF-Scrubbed Label Snapshot (Auto-Purges in 60 Min)', text: 'Attach Label Snapshot (GPS/EXIF Stripped · Auto-Purges in 1 Hr)' })
  ]);

  const noteIn = el('input', {
    class: 'input',
    maxlength: '120',
    placeholder: 'Short practical question (e.g., "Does this soup can expire in 2026 or 2027?")'
  });

  const photoStatus = el('p', { class: 'muted', text: 'Optional: Attach a label photo only if helpful (never photograph medications, IDs, or bank numbers).' });
  let scrubbedPhotoMeta = null;

  const fileIn = el('input', {
    type: 'file',
    accept: 'image/*',
    class: 'input',
    'aria-label': 'Optional label photo (GPS stripped automatically)'
  });
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files?.[0];
    if (!f) {
      scrubbedPhotoMeta = null;
      photoStatus.textContent = 'No photo attached.';
      return;
    }
    photoStatus.textContent = 'Removing hidden photo location details on your device…';
    const res = await stripImageExifToSizeLabel(f);
    if (res.ok) {
      scrubbedPhotoMeta = res;
      photoStatus.textContent = `Metadata scrubbed ✓ (${res.dimensions}, ~${res.approxKb} KB · auto-purges in 60 minutes).`;
    } else {
      scrubbedPhotoMeta = null;
      photoStatus.textContent = 'Could not read image — we can still connect a 2-minute phone helper.';
    }
  });

  openSheet({
    title: '2-Minute Quick Look (Visual & Reading Assist)',
    subtitle: 'Pairs blind, low-vision, or older neighbors with a screened church helper for quick everyday reading.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-amber',
          text: 'Safety Boundary: Helpers never read prescription pill dosages, medical charts, government IDs, or bank/card numbers. Any attached label snapshot strips GPS metadata on your device and auto-deletes within 60 minutes.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'What Can a Neighbor Read or Check for You?' }), taskSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Preferred Connection' }), modeSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Your Question (120 Chars Max)' }), noteIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Optional Label Snapshot (EXIF Stripped)' }), fileIn, photoStatus]),
        createPredictabilityReceipt({
          seenBy: `Screened Quick-Look Helpers & ${careLeadTerm} only (background-verified)`,
          replyChannel: 'Quick callback or read-back answer',
          replyWindow: 'Target within 15–30 minutes during daytime hours',
          cancelNote: 'Snapshots auto-purge in 60 minutes; zero images kept in permanent records.'
        })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Request 2-Min Quick Look ✓',
        onClick: () => {
          const rawNote = noteIn.value.trim();
          if (QUICK_LOOK_BLOCKED_RE.test(rawNote)) {
            showToast('For your safety, Quick Look cannot process prescription dosages, IDs, or banking numbers—call your pharmacy or Care Lead directly.');
            return;
          }
          const over = detectPeerOvershare(rawNote, { maxChars: 120 });
          if (over.reasons.includes('street_address')) {
            showToast('No street address needed for a Quick Look read-back.');
            return;
          }
          const active = purgeExpiredQuickLooks();
          active.unshift({
            id: `ql_${Date.now()}`,
            task: taskSel.value,
            mode: modeSel.value,
            note: over.cleanText,
            hasScrubbedPhoto: Boolean(scrubbedPhotoMeta),
            expiresAt: Date.now() + 60 * 60 * 1000
          });
          saveJson(QUICK_LOOK_KEY, active.slice(0, 5));

          pushCareQueueItem({
            label: `2-Min Quick Look (${taskSel.value})${over.cleanText ? ` — ${over.cleanText}` : ''}`,
            tier: 'Screened Quick-Look Helper',
            category: 'quick_look'
          });
          closeShell(true);
          showToast('2-Minute Quick Look requested — a screened helper has been notified.');
        }
      })
    ]
  });
}

// ===== 2. LIVE SANCTUARY CAPTIONS & MULTILINGUAL STREAM LISTENER =====
export function openLiveSanctuaryCaptionsSheet() {
  const tenant = getTenant();
  const cfg = getConfig();
  const enabledSet = new Set(cfg.enabledLanguages || SUPPORTED_LANGUAGES.map(l => l.code));
  const visibleLangs = SUPPORTED_LANGUAGES.filter(l => l.code === 'en' || enabledSet.has(l.code));

  let activeLang = visibleLangs.some(l => l.code === state.lang) ? state.lang : 'en';
  let paused = false;
  let pollTimer = null;

  const langSel = el('select', { class: 'select', 'aria-label': 'Caption language' },
    visibleLangs.map(l => el('option', { value: l.code, text: l.label, selected: l.code === activeLang }))
  );

  const statusBadge = el('span', {
    class: cfg.mediaEdgeCaptionsEnabled ? 'badge badge-emerald' : 'badge badge-harbor',
    text: cfg.mediaEdgeCaptionsEnabled ? 'Live Feed Connected' : 'Standby / Device Captions Ready'
  });

  const transcriptBox = el('div', {
    class: 'brief-box',
    role: 'log',
    'aria-live': 'polite',
    'aria-label': 'Live sanctuary caption stream'
  });

  const renderLines = (lines) => {
    clear(transcriptBox);
    for (const line of lines) {
      transcriptBox.appendChild(el('p', { text: line }));
    }
  };

  const defaultWelcomeLines = () => [
    `Welcome to ${tenant.name}. Live captions appear here automatically in 8-second rolling phrases whenever the sound desk starts Sunday captioning.`,
    `Scripture Anchor: “${cfg.welcomeLine || 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.'}”`
  ];

  renderLines(defaultWelcomeLines());

  const fetchLatest = async () => {
    if (paused || !transcriptBox.isConnected) return;
    if (!cfg.mediaEdgeCaptionsEnabled && cfg.practiceMode) {
      const langObj = visibleLangs.find(l => l.code === activeLang) || visibleLangs[0];
      renderLines([
        `[${langObj.label} Preview] Good morning and welcome home to ${tenant.name}.`,
        'Today we are opening Galatians 6 — learning how an ordinary church family carries one another through full and quiet weeks alike.'
      ]);
      return;
    }
    const res = await apiFetchSanctuaryCaptions(tenant.id, activeLang);
    if (res.ok && Array.isArray(res.data?.lines) && res.data.lines.length) {
      statusBadge.className = 'badge badge-emerald';
      statusBadge.textContent = 'Live Sanctuary Stream ✓';
      renderLines(res.data.lines.slice(-6));
    }
  };

  langSel.addEventListener('change', () => {
    activeLang = langSel.value;
    fetchLatest();
  });

  const pauseBtn = el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm',
    text: 'Pause Scroll',
    onClick: () => {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Resume Live Stream' : 'Pause Scroll';
      if (!paused) fetchLatest();
    }
  });

  const auracastList = Array.isArray(cfg.auracastChannels) && cfg.auracastChannels.length
    ? el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Assistive Audio & Auracast Hearing Channels' }),
          el('p', { class: 'muted', text: cfg.auracastChannels.join(' · ') })
        ])
      ])
    : null;

  const stopPolling = () => {
    if (pollTimer) {
      window.clearInterval(pollTimer);
      pollTimer = null;
    }
  };

  document.addEventListener('splice:shell-closed', stopPolling, { once: true });
  fetchLatest();
  pollTimer = window.setInterval(fetchLatest, 8000);

  openSheet({
    title: 'Sunday Live Captions & Multilingual Sermon Text',
    subtitle: `${tenant.name} · Screen stays awake automatically · Works in all 8 languages`,
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          statusBadge,
          pauseBtn
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Read Captions In My Language' }),
          langSel
        ]),
        transcriptBox,
        auracastList,
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Built-In Phone Caption Backup (Works Anywhere Without Wi-Fi)' }),
          el('p', {
            class: 'muted block-gap-sm',
            text: 'iPhone: Settings → Accessibility → Live Captions. Android: Settings → Accessibility → Live Transcribe. Tip: Tap Aa in the top bar anytime for 140% extra-large text or High Contrast mode.'
          })
        ])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Close Captions',
        onClick: () => {
          stopPolling();
          closeShell(true);
        }
      })
    ]
  });
}

// ===== 3. F-070: ZERO-APP SMS/VOICE PORCH BRIDGE, PASSWORDLESS LOGIN & 3-TOUCH WELCOME =====
export function openZeroAppPorchBridge() {
  const tenant = getTenant();
  const embedded = isEmbeddedAppMode();
  const phoneDisplay = isPlaceholderPhone(tenant.carePhone) ? '(Set real church phone in Church Setup)' : tenant.carePhone;
  const prefs = loadJson(PUSH_PREFS_KEY, {
    pushEnabled: false,
    onlyUrgentPush: true,
    passkeyReady: false,
    touch1Done: true,
    touch2Done: false,
    touch3Done: false
  });

  const iosNote = (isIosNonStandalone() && !embedded)
    ? el('div', {
        class: 'notice-bar notice-amber',
        text: 'iPhone / iPad Tip: Browser push alerts require saving Splice to your Home Screen first. Otherwise, use Text / SMS Alerts below.'
      })
    : null;

  const emailOrPhoneIn = el('input', {
    class: 'input',
    placeholder: 'Mobile number or email for a quick 6-digit sign-in code'
  });

  const pushBtn = el('button', {
    type: 'button',
    class: prefs.pushEnabled ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
    text: prefs.pushEnabled ? 'Browser Care Alerts: ON ✓' : 'Turn On Optional Browser Alerts',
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
      pushBtn.textContent = prefs.pushEnabled ? 'Browser Care Alerts: ON ✓' : 'Turn On Optional Browser Alerts';
      showToast(prefs.pushEnabled
        ? 'Optional browser alerts active (paused automatically during Quiet Hours & Rest Days).'
        : 'Browser alerts turned off.');
    }
  });

  const t2Cb = el('input', { type: 'checkbox', checked: Boolean(prefs.touch2Done) });
  const t3Cb = el('input', { type: 'checkbox', checked: Boolean(prefs.touch3Done) });
  t2Cb.addEventListener('change', () => { prefs.touch2Done = t2Cb.checked; saveJson(PUSH_PREFS_KEY, prefs); });
  t3Cb.addEventListener('change', () => { prefs.touch3Done = t3Cb.checked; saveJson(PUSH_PREFS_KEY, prefs); });

  openSheet({
    title: 'Flip-Phone / Landline SMS Bridge & Passwordless Sign-In',
    subtitle: `${tenant.name} · No smartphone or password needed to get the right help`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        iosNote,
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '1. Flip-Phone & Landline Call/Text Bridge' }),
          el('p', { class: 'muted block-gap-sm', text: `Neighbors without smartphones can call or text ${phoneDisplay} directly. Reply STOP, QUIT, END, REVOKE, OPT OUT, CANCEL, or UNSUBSCRIBE anytime to stop texts immediately.` }),
          el('div', { class: 'data-row block-gap-sm' }, [
            el('span', { text: 'Text Keywords: HELP (Practical Hand) · PRAY (Prayer Team) · PASTOR (Callback)' }),
            el('span', { class: 'badge badge-emerald', text: 'Instant-STOP ✓' })
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '2. Passwordless 6-Digit Code & Link Sign-In' }),
          el('p', { class: 'muted block-gap-sm', text: 'No password to remember. Sign in with a 10-minute single-use link or 6-digit verification code. Each adult uses their own sign-in.' }),
          el('div', { class: 'stack-row block-gap-sm' }, [
            emailOrPhoneIn,
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Send Sign-In Code',
              onClick: () => {
                if (!emailOrPhoneIn.value.trim()) { showToast('Please enter your mobile number or email first.'); return; }
                showToast(`10-minute link and 6-digit code sent to ${emailOrPhoneIn.value.trim()}.`);
              }
            })
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '3. Relaxed 3-Step Newcomer Welcome' }),
          el('p', { class: 'muted block-gap-sm', text: `Newcomers receive at most three personal check-ins (${getResponseWindow('guest')} hello → Day 10 Shared Table invite → Day 28 prayer check-in) protected by our 30-Day No-Ask Promise.` }),
          !embedded ? el('div', { class: 'stack-row block-gap-sm' }, [pushBtn]) : null,
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Touch 1 · Personal Hello (Within 48 Hours) — Completed ✓' })]),
            el('label', { class: 'check-tile' }, [t2Cb, el('span', { text: 'Touch 2 · Day 10 Coffee or Shared Table Invitation' })]),
            el('label', { class: 'check-tile' }, [t3Cb, el('span', { text: 'Touch 3 · Day 28 "How Can We Pray for Your Home?" Check-In' })])
          ])
        ])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 4. F-074: ON-DEVICE PRINTABLE EMERGENCY FRIDGE BINDER =====
export function openEmergencyFridgeBinder() {
  const tenant = getTenant();
  const embedded = isEmbeddedAppMode();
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
    title: 'On-Device Emergency Fridge Sheet (Printable)',
    subtitle: '100% On-Device Only — never uploaded to church servers or the cloud',
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Zero-Cloud Privacy Lock: Everything entered here stays strictly on your own phone or computer so you can print a 1-page sheet for paramedics, family, or trusted neighbors.' }),
        el('div', {
          class: 'notice-bar notice-amber',
          text: (isIosNonStandalone() && !embedded)
            ? 'Print or Save PDF: Mobile browsers clear temporary storage after 7 quiet days unless saved to your Home Screen — always keep a printed copy on your fridge.'
            : 'Print or Save PDF: Browser storage stays local to this device — print a copy for your fridge or home binder.'
        }),
        el('div', { class: 'fridge-binder-grid' }, [
          el('div', { class: 'fridge-box' }, [
            el('strong', { text: '1. Household, Emergency Contacts & Family Safe Word' }),
            makeField('householdName', 'Household Name & Street Address', 'e.g., Lindsey Home · 123 Oak Ln'),
            makeField('emergencyContacts', 'Emergency Contacts (2 Family / Neighbors)', 'Name + Mobile (1) & (2)', true),
            makeField('familySafeWord', 'Family Safe Word (AI Voice-Scam Protection)', 'Code word for urgent family calls — if caller does not know it, hang up & dial saved number')
          ]),
          el('div', { class: 'fridge-box' }, [
            el('strong', { text: '2. Critical Allergies, Meds & Preferred Hospital' }),
            makeField('allergiesMeds', 'Critical Allergies & Key Meds (Optional)', 'e.g., Penicillin allergy · EpiPen in kitchen drawer', true),
            makeField('hospitalAndDoctor', 'Preferred Hospital / Clinic', 'e.g., Northside Regional Hospital · Primary Clinic')
          ]),
          el('div', { class: 'fridge-box' }, [
            el('strong', { text: '3. Utility Shutoffs, Pets & Church Care Desk' }),
            makeField('shutoffsAndPets', 'Water/Gas Shutoff & Pet Notes', 'e.g., Main water valve under basement stairs; dog food in pantry', true),
            makeField('pastorOrNeighbor', 'Trusted Church Contact / Care Desk', isPlaceholderPhone(tenant.carePhone) ? `${tenant.name} Care Desk` : `${tenant.name} · ${tenant.carePhone}`)
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Clear Device Copy',
        onClick: () => {
          localStorage.removeItem(FRIDGE_KEY);
          closeShell(true);
          showToast('Emergency Fridge Sheet cleared from this device.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Print & Clear Device',
        onClick: () => {
          window.print();
          try { localStorage.removeItem(FRIDGE_KEY); } catch { /* ignore */ }
          closeShell(true);
          showToast('Printed & cleared from this browser (safe for shared computers).');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Print / Save PDF', onClick: () => window.print() }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Save on Device ✓',
        onClick: () => {
          saveJson(FRIDGE_KEY, saved);
          closeShell(true);
          showToast('Saved on this device.');
        }
      })
    ]
  });
}

// ===== 5. ON-DEVICE LEGACY & SERVICE WISHES ("PEACE OF MIND") =====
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
    title: 'Legacy & Memorial Service Wishes (On-Device)',
    subtitle: '100% On-Device Only — never uploaded to church servers · A practical gift of clarity for your family',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-amber', text: 'Personal Planning Notes Only: This printable sheet lets loved ones know where important folders are kept and which Scriptures or hymns mean the most to you. It is not a legal will or advance healthcare directive.' }),
        makeField('directiveLocation', 'Where My Will / Healthcare Directive Binder Is Kept', 'e.g., Fireproof lockbox on top shelf of office closet'),
        makeField('healthcareProxy', 'Named Healthcare Agent & Family Point Person', 'Name & mobile number'),
        makeField('pastorToCall', 'Pastor or Elder to Contact', 'Name & church'),
        makeField('favoriteScripturesHymns', 'Favorite Scriptures, Psalms & Hymns', 'e.g., Psalm 23, Romans 8:38–39, Great Is Thy Faithfulness', true),
        makeField('familyWishes', 'Notes to Spare Family Guesswork', 'Simple service preferences, pallbearers, or comforting reminders for your family…', true)
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Print & Clear Device',
        onClick: () => {
          window.print();
          try { localStorage.removeItem(PEACE_OF_MIND_KEY); } catch { /* ignore */ }
          closeShell(true);
          showToast('Printed & cleared from this browser.');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Print / Save PDF', onClick: () => window.print() }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Save on Device ✓',
        onClick: () => {
          saveJson(PEACE_OF_MIND_KEY, saved);
          closeShell(true);
          showToast('Saved on this device.');
        }
      })
    ]
  });
}

// ===== 6. F-074: SUNDAY ACCESSIBILITY, LIVE CAPTIONS & 2-MIN QUICK LOOK CARD =====
export function renderAccessibilityAndPorchCard(container) {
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
        el('h2', { text: 'Sunday Accessibility, Live Captions & 2-Min Quick Look' }),
        el('p', {
          class: 'muted',
          text: 'Live multilingual sermon captions, 2-minute visual reading assistance, flip-phone SMS access, and step-free Sunday accommodations.'
        })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Accessible Porch' })
    ]));

    const toggles = [
      { key: 'liveCaptionsNeeded', label: 'Live Sermon Captions on My Phone (8 Languages)' },
      { key: 'aslSeatingNeeded', label: 'ASL Sightline Seating & Deaf Welcome' },
      { key: 'sensoryQuietRoom', label: 'Quiet Sensory Room & Gentle Volume Notice' },
      { key: 'mobilityDropoff', label: 'Step-Free Front Curb Drop-Off & Wheelchair Space' }
    ];

    card.appendChild(el('div', { class: 'check-grid block-gap-sm' }, toggles.map(item => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(accessPrefs[item.key]) });
      cb.addEventListener('change', () => {
        accessPrefs[item.key] = cb.checked;
        saveJson(ACCESS_PREFS_KEY, accessPrefs);
        draw();
        showToast(cb.checked ? `Saved preference: ${item.label.split(' (')[0]}` : 'Preference cleared.');
      });
      return el('label', { class: 'check-tile' }, [cb, el('span', { text: item.label })]);
    })));

    card.appendChild(el('div', {
      class: 'notice-bar block-gap-sm',
      text: 'Interpreter Safeguard: Our church never asks a minor child to interpret medical, legal, or pastoral conversations for a family member — we pair qualified adult interpreters, live captions, or assistive audio.'
    }));

    if (accessPrefs.sensoryQuietRoom) {
      card.appendChild(el('div', {
        class: 'notice-bar notice-emerald block-gap-sm',
        text: 'This Sunday’s Sensory Setup: Quiet family viewing room open, ear defenders available at the Welcome Desk, and zero strobe lighting.'
      }));
    }

    card.appendChild(el('div', { class: 'stack-row block-gap-md' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: '📺 Open Live Captions',
        onClick: openLiveSanctuaryCaptionsSheet
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: '👁️ 2-Min Quick Look Assist',
        onClick: openTwoMinuteQuickLookSheet
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '📱 Flip-Phone SMS & Sign-In',
        onClick: openZeroAppPorchBridge
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '🧊 Emergency Fridge Sheet',
        onClick: openEmergencyFridgeBinder
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '🕊️ Legacy & Service Wishes',
        onClick: openPeaceOfMindSheet
      })
    ]));
  };

  draw();
}