/**
 * Splice™ v30.5.0 (Wave A) — Clean-Fit Companion ("Your Current Tools" Switchboard + .ics Live Mirror),
 * Targeted Announcements, Simple Events & 1-Tap RSVP, 30-Sec Pew QR Connect Card,
 * Unified Care Desk "+ Quick Unpack" (Bulletin / SMS / Photo) + 90-Sec Launch Ignition + Sample Auto-Dissolve,
 * 3-Word Official Pastor Verification Seal, Circadian Porch Strip, and Unified Cross-Space Reactive Event Graph.
 * Zero inline styles, zero innerHTML, zero personal data leaks.
 */
import { el, clear, showToast } from './dom.js';
import { getTenant, getConfig, getChurchDNA, state } from './state.js';
import { readScopedJson, writeScopedJson, submitGuestRecordToEdge } from './audit-hardening-v3061.js';

const CLEAN_FIT_KEY = 'splice_v3050_clean_fit_v1';
const ANNOUNCEMENTS_KEY = 'splice_v3050_announcements_v1';
const EVENTS_KEY = 'splice_v3050_events_v1';
const CONNECT_CARDS_KEY = 'splice_v3050_connect_cards_v1';
const DISSOLVED_KEY = 'splice_v3050_sample_dissolved_v1';
const SERMON_BRIDGE_KEY = 'splice_v3042_sermon_bridge_v1';

const SEAL_WORDS = [
  'CEDAR', 'HARBOR', 'ANCHOR', 'OLIVE', 'SHELTER', 'MORNING', 'BRIDGE', 'VALLEY',
  'LANTERN', 'MEADOW', 'RIVER', 'KINDRED', 'SUMMIT', 'CANDLE', 'GARDEN', 'PEACE',
  'TIMBER', 'COMPASS', 'GRACE', 'BEACON', 'WILLOW', 'COVENANT', 'PORCH', 'MERCY'
];

function readJson(key, fallback) {
  return readScopedJson(key, fallback);
}

function writeJson(key, val) {
  writeScopedJson(key, val);
}

// === 1. UNIFIED CROSS-SPACE REACTIVE EVENT GRAPH ===
const waveAListeners = new Set();

export function onWaveAEvent(fn) {
  if (typeof fn === 'function') waveAListeners.add(fn);
  return () => waveAListeners.delete(fn);
}

export function emitWaveAEvent(eventType, detail = {}) {
  const payload = { eventType, detail, ts: Date.now() };
  for (const fn of waveAListeners) {
    try { fn(payload); } catch { /* ignore */ }
  }
  return payload;
}

export function isHouseholdShieldedFromShifts() {
  if (state?.quietWeek) return true;
  const gs = readJson('splice_v3042_growth_state_v1', {});
  if (gs?.mode === 'shelter') return true;
  if (gs?.heavyWaveUntil && Date.now() < Number(gs.heavyWaveUntil)) return true;
  const activeTides = readJson('splice_v3050_active_household_tide_v1', false);
  return Boolean(activeTides);
}

export function getSavedMyHousePorchProfile() {
  const p = state?.profile || {};
  const wl = readJson('splice_v3040_whole_life_v1', {});
  const comfort = readJson('splice_comfort_boundaries_v1', {});
  return {
    allergies: p.allergies || wl.allergies || comfort.allergies || 'Nut-free · Check dietary note',
    porchNote: p.porchNotes || wl.porchNote || comfort.porchRule || 'Leave by front door cooler; text on arrival.',
    quietHours: p.quietHours || wl.quietHours || '9:00 PM – 7:00 AM',
    shielded: isHouseholdShieldedFromShifts()
  };
}

// === 2. 3-WORD OFFICIAL PASTOR VERIFICATION SEAL ===
export function getPastorVerificationSeal() {
  const tenant = getTenant();
  const slug = String(tenant?.id || tenant?.name || 'church').toLowerCase();
  const weekBucket = Math.floor(Date.now() / (7 * 86400000));
  let h = 2166136261 ^ weekBucket;
  const src = slug + ':' + weekBucket;
  for (let i = 0; i < src.length; i++) {
    h ^= src.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const w1 = SEAL_WORDS[h % SEAL_WORDS.length];
  const w2 = SEAL_WORDS[((h >>> 5) + 7) % SEAL_WORDS.length];
  const w3 = SEAL_WORDS[((h >>> 11) + 13) % SEAL_WORDS.length];
  return `${w1} · ${w2} · ${w3}`;
}

// === 3. CLEAN-FIT COMPANION ("YOUR CURRENT TOOLS" SWITCHBOARD) ===
export function detectCurrentChurchTools(urlInput = '') {
  const tenant = getTenant();
  const cfg = getConfig();
  const raw = String(urlInput || tenant?.websiteUrl || cfg?.websiteUrl || '').toLowerCase();
  if (/churchcenter\.com|planningcenter/.test(raw)) return { name: 'Planning Center', detected: true };
  if (/subsplash\.com/.test(raw)) return { name: 'Subsplash', detected: true };
  if (/breezechms\.com/.test(raw)) return { name: 'Breeze', detected: true };
  if (/tithe\.ly|tithely/.test(raw)) return { name: 'Tithe.ly', detected: true };
  if (/churchtrac\.com/.test(raw)) return { name: 'ChurchTrac', detected: true };
  if (/flocknote\.com/.test(raw)) return { name: 'Flocknote', detected: true };
  return { name: 'No Separate Tool Detected', detected: false };
}

export function getCleanFitConfig() {
  const tenant = getTenant();
  const detected = detectCurrentChurchTools();
  const baseUrl = tenant?.websiteUrl || '';
  const defaults = {
    detectedTool: detected.name,
    announcements: 'splice', // 'splice' | 'link' | 'hide'
    events: 'splice',        // 'splice' | 'link' | 'hide'
    connectCard: 'splice',   // 'splice' | 'link' | 'hide'
    announcementsUrl: baseUrl,
    eventsUrl: baseUrl,
    connectUrl: baseUrl,
    icsFeedUrl: '',
    mirroredEvents: [],
    lastIcsSyncAt: 0
  };
  const saved = readJson(CLEAN_FIT_KEY, {});
  return { ...defaults, ...(saved && typeof saved === 'object' ? saved : {}) };
}

export function saveCleanFitConfig(patch) {
  const next = { ...getCleanFitConfig(), ...patch };
  writeJson(CLEAN_FIT_KEY, next);
  emitWaveAEvent('clean_fit_updated', next);
  return next;
}

// === 4. SAMPLE AUTO-DISSOLVE & NO-CHMS DATA STORES ===
export function getDissolvedLanes() {
  return readJson(DISSOLVED_KEY, { announcements: false, events: false, connect: false, sermon: false });
}

export function markLaneDissolved(lane) {
  const cur = getDissolvedLanes();
  if (!cur[lane]) {
    cur[lane] = true;
    writeJson(DISSOLVED_KEY, cur);
    emitWaveAEvent('sample_dissolved', { lane });
  }
  return cur;
}

export function getAnnouncements() {
  const dissolved = getDissolvedLanes();
  const saved = readJson(ANNOUNCEMENTS_KEY, []);
  if (Array.isArray(saved) && saved.length) return saved;
  if (dissolved.announcements) return [];
  return [
    {
      id: 'ann_sample_1',
      title: 'All-Church Soup & Bread Night — Next Wednesday at 6:00 PM',
      lane: 'All Church',
      body: 'Bring a pot of soup or just bring yourself. Nursery and kids room open.',
      isSample: true,
      createdAt: Date.now() - 3600000
    }
  ];
}

export function addAnnouncement({ title, lane = 'All Church', body = '' }) {
  const cleanTitle = String(title || '').trim().slice(0, 120);
  if (!cleanTitle) return null;
  const cur = readJson(ANNOUNCEMENTS_KEY, []).filter(a => !a.isSample);
  const item = { id: 'ann_' + Date.now(), title: cleanTitle, lane, body: String(body || '').trim().slice(0, 260), isSample: false, createdAt: Date.now() };
  writeJson(ANNOUNCEMENTS_KEY, [item, ...cur]);
  markLaneDissolved('announcements');
  emitWaveAEvent('announcement_added', item);
  return item;
}

export function getSimpleEvents() {
  const dissolved = getDissolvedLanes();
  const saved = readJson(EVENTS_KEY, []);
  const cf = getCleanFitConfig();
  const mirrored = Array.isArray(cf.mirroredEvents) ? cf.mirroredEvents : [];
  if (saved.length || mirrored.length) return [...saved, ...mirrored];
  if (dissolved.events) return [];
  return [
    {
      id: 'ev_sample_1',
      title: 'Saturday Morning Community Coffee & Yard Work',
      whenLabel: 'Saturday · 9:00 AM · Church North Lot',
      rsvpCount: 6,
      rsvped: false,
      isSample: true
    }
  ];
}

export function addSimpleEvent({ title, whenLabel = 'Upcoming This Week' }) {
  const cleanTitle = String(title || '').trim().slice(0, 110);
  if (!cleanTitle) return null;
  const cur = readJson(EVENTS_KEY, []).filter(e => !e.isSample);
  const item = { id: 'ev_' + Date.now(), title: cleanTitle, whenLabel: String(whenLabel || 'Upcoming').trim().slice(0, 90), rsvpCount: 1, rsvped: false, isSample: false };
  writeJson(EVENTS_KEY, [item, ...cur]);
  markLaneDissolved('events');
  emitWaveAEvent('event_added', item);
  return item;
}

export function toggleSimpleEventRsvp(eventId, headcount = 1) {
  const cur = getSimpleEvents();
  const idx = cur.findIndex(e => e.id === eventId);
  if (idx < 0) return cur;
  const target = { ...cur[idx] };
  const n = Math.max(1, Math.min(8, Number(headcount) || 1));
  if (target.rsvped) {
    target.rsvped = false;
    target.rsvpCount = Math.max(0, (target.rsvpCount || n) - (target.myCount || n));
    target.myCount = 0;
  } else {
    target.rsvped = true;
    target.myCount = n;
    target.rsvpCount = (target.rsvpCount || 0) + n;
  }
  cur[idx] = target;
  writeJson(EVENTS_KEY, cur.filter(e => !e.isMirrored));
  emitWaveAEvent('event_rsvp', target);
  return cur;
}

export function getConnectCards() {
  return readJson(CONNECT_CARDS_KEY, []);
}

export function submitConnectCard({ firstName, contactPreference = 'In-person Sunday greeting', note = '', interest = 'New Here' }) {
  const fn = String(firstName || '').trim().slice(0, 40);
  if (!fn) return null;
  const cur = getConnectCards();
  const card = {
    id: 'cc_' + Date.now(),
    firstName: fn,
    contactPreference: String(contactPreference || '').slice(0, 70),
    interest: String(interest || 'New Here').slice(0, 40),
    note: String(note || '').trim().slice(0, 200),
    createdAt: Date.now()
  };
  writeJson(CONNECT_CARDS_KEY, [card, ...cur]);
  markLaneDissolved('connect');
  emitWaveAEvent('connect_card_submitted', card);
  submitGuestRecordToEdge('connect_card', card).catch(() => {});
  return card;
}

// === 5. PORCH VERIFICATION SEAL & CIRCADIAN "RIGHT NOW" STRIP ===
export function renderPorchSealAndCircadianStrip(container, { onOpenConnect = null, onOpenSunday = null } = {}) {
  if (!container) return;
  const seal = getPastorVerificationSeal();
  const now = new Date();
  const isSundayMorning = now.getDay() === 0 && now.getHours() >= 7 && now.getHours() <= 13;
  const shielded = isHouseholdShieldedFromShifts();
  const cf = getCleanFitConfig();

  // Deduplicate activeStopBar on Porch whenever #porchSlotA already renders the upcoming stop
  const stopBar = typeof document !== 'undefined' && typeof document.getElementById === 'function' ? document.getElementById('activeStopBar') : null;
  const slotA = typeof container.querySelector === 'function' ? container.querySelector('#porchSlotA, .porch-slot-a, .porch-upcoming-strip') : null;
  if (stopBar && slotA && stopBar.classList) {
    stopBar.classList.add('v3050-dedup-hidden');
  }

  const strip = el('div', { class: 'v3050-porch-trust-strip', id: 'v3050-porch-trust-strip' }, [
    el('div', { class: 'v3050-seal-row' }, [
      el('span', { hidden: true,  class: 'badge badge-emerald', id: 'v3050-pastor-seal', text: '🛡️ Official Seal: ' + seal }),
      el('span', { class: 'muted v3050-seal-hint', text: 'Church leaders never ask for gift cards or wire transfers by text.' })
    ]),
    (isSundayMorning || cf.connectCard === 'splice')
      ? el('div', { class: 'stack-row r3-connect-strip' }, [
          shielded ? el('span', { class: 'badge badge-amber', text: 'Rest Shield Active · Shifts Paused' }) : null,
          isSundayMorning && typeof onOpenSunday === 'function'
            ? el('button', { type: 'button', class: 'chip-btn chip-compact is-active', text: '⛪ Right Now: This Sunday →', onClick: onOpenSunday })
            : null,
          cf.connectCard === 'splice' && typeof onOpenConnect === 'function'
            ? el('button', { type: 'button', id: 'v3050-porch-connect-btn', class: 'chip-btn chip-compact', text: '👋 New Here? 30-Sec Connect Card', onClick: onOpenConnect })
            : null
        ].filter(Boolean))
      : null
  ].filter(Boolean));

  const firstDoorGrid = typeof container.querySelector === 'function' ? container.querySelector('.door-grid, .core-doors, .porch-doors') : null;
  if (firstDoorGrid && firstDoorGrid.parentNode === container && typeof container.insertBefore === 'function') {
    container.insertBefore(strip, firstDoorGrid);
  } else if (typeof container.prepend === 'function') {
    container.prepend(strip);
  } else if (container.firstChild && typeof container.insertBefore === 'function') {
    container.insertBefore(strip, container.firstChild);
  } else if (typeof container.appendChild === 'function') {
    container.appendChild(strip);
  }
}

// === 6. TOGETHER CLEAN-FIT BLOCKS (ANNOUNCEMENTS, EVENTS/RSVP & PEW CONNECT) ===
export function renderTogetherCleanFitBlocks(container, { activeSub = 'tables', onOpenConnect = null, onChanged = null } = {}) {
  if (!container) return;
  const cf = getCleanFitConfig();
  const host = el('div', { class: 'data-list block-gap-sm', id: 'v3050-together-clean-fit' });

  // A. Targeted Church Announcements (on 'sunday' or 'tables')
  if (activeSub === 'sunday' && cf.announcements !== 'hide') {
    if (cf.announcements === 'link' && /^https:\/\//i.test(cf.announcementsUrl || '')) {
      host.appendChild(el('div', { class: 'card', id: 'v3050-ann-link-card' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('div', {}, [
            el('strong', { text: '📣 Church Announcements' }),
            el('p', { class: 'muted', text: 'Hosted in your church’s current tool (' + cf.detectedTool + ').' })
          ]),
          el('a', { class: 'btn btn-harbor btn-sm', href: cf.announcementsUrl, target: '_blank', rel: 'noopener noreferrer', text: 'Open Announcements ↗' })
        ])
      ]));
    } else if (cf.announcements === 'splice') {
      const anns = getAnnouncements();
      host.appendChild(el('div', { class: 'card', id: 'v3050-ann-card' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('strong', { text: '📣 Church Announcements' }),
          el('span', { class: 'badge badge-harbor', text: anns.length + ' Active' })
        ]),
        el('div', { class: 'data-list block-gap-xs' }, anns.length
          ? anns.slice(0, 4).map(a => el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: a.title }),
                a.body ? el('p', { class: 'muted', text: a.body }) : null
              ].filter(Boolean)),
              el('div', { class: 'stack-row' }, [
                el('span', { class: 'badge badge-emerald', text: a.lane || 'All Church' }),
                a.isSample ? el('span', { class: 'badge badge-amber', text: 'Sample Preview' }) : null
              ].filter(Boolean))
            ]))
          : [el('p', { class: 'muted', text: 'No current announcements posted.' })]
        )
      ]));
    }
  }

  // B. Simple Scrollable Events & 1-Tap RSVP (or Clean-Fit Link Out)
  if ((activeSub === 'tables' || activeSub === 'sunday') && cf.events !== 'hide') {
    if (cf.events === 'link' && /^https:\/\//i.test(cf.eventsUrl || '')) {
      host.appendChild(el('div', { class: 'card', id: 'v3050-events-link-card' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('div', {}, [
            el('strong', { text: '📅 Church Events & Calendar' }),
            el('p', { class: 'muted', text: 'Managed in your church’s current calendar (' + cf.detectedTool + ').' })
          ]),
          el('a', { class: 'btn btn-harbor btn-sm', id: 'v3050-events-ext-link', href: cf.eventsUrl, target: '_blank', rel: 'noopener noreferrer', text: 'Open Church Calendar ↗' })
        ])
      ]));
    } else if (cf.events === 'splice') {
      const evs = getSimpleEvents();
      host.appendChild(el('div', { class: 'card r3-events-card', id: 'v3050-events-card' }, [
        el('div', { class: 'r3-events-head' }, [
          el('span', { class: 'r3-section-eyebrow', text: 'UPCOMING CHURCH EVENTS' }),
          el('span', { class: 'muted r3-events-sub', text: '1-tap RSVP · no login needed' })
        ]),
        el('div', { class: 'data-list block-gap-xs' }, evs.slice(0, 6).map(ev => {
          const whenRaw = String(ev.whenLabel || 'Upcoming');
          const dayMatch = whenRaw.match(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)[a-z]*/i);
          const timeMatch = whenRaw.match(/\b\d{1,2}(?::\d{2})?\s*(?:AM|PM)\b/i);
          const dayTag = dayMatch ? dayMatch[1].toUpperCase() : 'SOON';
          const timeTag = timeMatch ? timeMatch[0].toUpperCase() : '';
          return el('div', { class: 'r3-event-item' }, [
            el('div', { class: 'r3-event-top' }, [
              el('div', { class: 'r3-event-datebox' }, [
                el('span', { class: 'r3-event-day', text: dayTag }),
                timeTag ? el('span', { class: 'r3-event-time', text: timeTag }) : null
              ].filter(Boolean)),
              el('div', { class: 'r3-event-copy' }, [
                el('strong', { class: 'r3-event-title', text: ev.title }),
                el('p', { class: 'muted r3-event-meta', text: whenRaw + (ev.rsvpCount ? (' · ' + ev.rsvpCount + ' coming') : '') }),
                ev.isSample ? el('span', { class: 'r3-sample-note', text: 'Sample preview' }) : null
              ].filter(Boolean))
            ]),
            el('button', {
              type: 'button',
              id: ev.id === evs[0]?.id ? 'v3050-event-rsvp-btn' : undefined,
              class: ev.rsvped ? 'btn btn-emerald btn-sm r3-event-cta' : 'btn btn-amber btn-sm r3-event-cta',
              text: ev.rsvped ? 'Going ✓' : 'Count Me In',
              onClick: () => {
                toggleSimpleEventRsvp(ev.id, 1);
                showToast(ev.rsvped ? 'RSVP removed.' : 'Counted you in — see you there! ✓');
                if (typeof onChanged === 'function') onChanged();
              }
            })
          ]);
        }))
      ]));
    }
  }

  // C. 30-Second Pew QR Connect Card on 'sunday'
  if (activeSub === 'sunday' && cf.connectCard !== 'hide') {
    if (cf.connectCard === 'link' && /^https:\/\//i.test(cf.connectUrl || '')) {
      host.appendChild(el('div', { class: 'card' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('div', {}, [el('strong', { text: '👋 Sunday Connect Card' }), el('p', { class: 'muted', text: 'Opens your church’s existing newcomer card.' })]),
          el('a', { class: 'btn btn-emerald btn-sm', href: cf.connectUrl, target: '_blank', rel: 'noopener noreferrer', text: 'Open Connect Card ↗' })
        ])
      ]));
    } else if (cf.connectCard === 'splice' && typeof onOpenConnect === 'function') {
      // Round 2: Promoted into Together -> Sunday top 2x2 tile grid
    }
  }

  if ((host.childNodes?.length || host.children?.length || 0) > 0) {
    container.appendChild(host);
  }
}

// === 7. 30-SECOND PEW QR CONNECT CARD SHEET ===
export function renderPewConnectCardSheet(container, { onDone = null } = {}) {
  if (!container) return;
  const tenant = getTenant();
  const churchName = tenant?.name || getChurchDNA().churchName || 'Our Church';

  const nameIn = el('input', { class: 'input', id: 'v3050-connect-name', maxlength: '40', placeholder: 'Your first name' });
  const interestSel = el('select', { class: 'select', id: 'v3050-connect-interest' }, [
    el('option', { value: 'New Here', text: 'First time or visiting recently' }),
    el('option', { value: 'Coffee With Pastor', text: 'Grab a casual coffee with a pastor' }),
    el('option', { value: 'Find a Group', text: 'Find a friendly small group or table' }),
    el('option', { value: 'Ways to Help', text: 'Pitch in with practical neighbor care' })
  ]);
  const prefIn = el('input', { class: 'input', id: 'v3050-connect-pref', maxlength: '70', placeholder: 'Best way to say hi (e.g., Sunday lobby, text, or email)' });
  const noteIn = el('textarea', { class: 'input', id: 'v3050-connect-note', rows: '2', maxlength: '200', placeholder: 'Optional question or prayer request' });

  container.appendChild(el('div', { class: 'data-list', id: 'v3050-connect-sheet' }, [
    el('div', { class: 'notice-bar notice-emerald' }, [
      el('strong', { text: 'Welcome to ' + churchName + '! ' }),
      el('span', { text: 'Goes straight to a real person on our Care Desk. Zero tracking, zero mass text blasts.' })
    ]),
    el('div', { class: 'field' }, [el('label', { for: 'v3050-connect-name', text: 'First Name' }), nameIn]),
    el('div', { class: 'field' }, [el('label', { for: 'v3050-connect-interest', text: 'What brings you by?' }), interestSel]),
    el('div', { class: 'field' }, [el('label', { for: 'v3050-connect-pref', text: 'Preferred Way to Say Hello' }), prefIn]),
    el('div', { class: 'field' }, [el('label', { for: 'v3050-connect-note', text: 'Anything we can pray for or answer? (Optional)' }), noteIn]),
    el('button', {
      type: 'button',
      id: 'v3050-connect-submit',
      class: 'btn btn-emerald',
      text: 'Send Connect Card ✓',
      onClick: () => {
        const res = submitConnectCard({
          firstName: nameIn.value,
          interest: interestSel.value,
          contactPreference: prefIn.value || 'Sunday lobby hello',
          note: noteIn.value
        });
        if (!res) { showToast('Enter your first name so we know how to greet you.'); return; }
        showToast('Thank you, ' + res.firstName + '! Sent warmly to our welcome team ✓');
        if (typeof onDone === 'function') onDone(res);
      }
    })
  ]));
}

// === 8. CARE DESK: "YOUR CURRENT TOOLS" CLEAN-FIT SWITCHBOARD ===
export function renderYourCurrentToolsSheet(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3050-current-tools-sheet' });

  const draw = () => {
    clear(host);
    const cf = getCleanFitConfig();
    const detected = detectCurrentChurchTools();

    const mkModeRow = (key, label, urlKey) => {
      const sel = el('select', { class: 'select', 'data-cleanfit-key': key }, [
        el('option', { value: 'splice', text: 'Run in Splice (Zero-Setup Native)', selected: cf[key] === 'splice' ? '' : undefined }),
        el('option', { value: 'link', text: 'Link Out to Our Current Tool', selected: cf[key] === 'link' ? '' : undefined }),
        el('option', { value: 'hide', text: 'Hide Completely (Zero Overlap)', selected: cf[key] === 'hide' ? '' : undefined })
      ]);
      const urlIn = el('input', {
        class: 'input',
        value: cf[urlKey] || '',
        placeholder: 'https://yourchurch.org/... (used when Link Out is chosen)'
      });
      sel.addEventListener('change', () => {
        saveCleanFitConfig({ [key]: sel.value, [urlKey]: urlIn.value.trim() });
        showToast(label + ' updated ✓');
        draw();
      });
      urlIn.addEventListener('change', () => {
        saveCleanFitConfig({ [urlKey]: urlIn.value.trim() });
      });
      return el('div', { class: 'card' }, [
        el('strong', { text: label }),
        el('div', { class: 'stack-row block-gap-xs' }, [sel]),
        cf[key] === 'link' ? el('div', { class: 'block-gap-xs' }, [urlIn]) : null
      ].filter(Boolean));
    };

    const icsIn = el('input', {
      class: 'input',
      id: 'v3050-ics-url-input',
      value: cf.icsFeedUrl || '',
      placeholder: 'Optional public https:// calendar (.ics) link from Google, Breeze, or Planning Center'
    });
    const syncIcsBtn = el('button', {
      type: 'button',
      id: 'v3050-ics-sync-btn',
      class: 'btn btn-harbor btn-sm',
      text: 'Mirror Calendar Feed Now',
      onClick: async () => {
        const u = icsIn.value.trim();
        if (!/^https:\/\//i.test(u)) { showToast('Enter a valid https:// public calendar link.'); return; }
        syncIcsBtn.disabled = true;
        syncIcsBtn.textContent = 'Syncing...';
        try {
          const resp = await fetch('/api/ics/mirror', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ icsUrl: u })
          });
          const j = await resp.json();
          if (resp.ok && Array.isArray(j.events)) {
            saveCleanFitConfig({ icsFeedUrl: u, mirroredEvents: j.events, lastIcsSyncAt: Date.now() });
            showToast('Mirrored ' + j.events.length + ' upcoming event(s) cleanly ✓');
          } else {
            showToast('Could not read that calendar feed (' + (j.error || 'check public link') + ').');
          }
        } catch {
          showToast('Offline or unreachable — saved calendar link for next sync.');
          saveCleanFitConfig({ icsFeedUrl: u });
        }
        draw();
      }
    });

    host.append(
      el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: 'Clean-Fit Companion (' + detected.name + '): ' }),
        el('span', { text: 'Core neighbor care, Meal & Care Trains, and Walking Through Hard Seasons stay always-on. Choose below whether Splice runs or tucks away everyday church notices.' })
      ]),
      mkModeRow('announcements', '1. Targeted Church Announcements', 'announcementsUrl'),
      mkModeRow('events', '2. Church Events & 1-Tap RSVP', 'eventsUrl'),
      mkModeRow('connectCard', '3. 30-Second Sunday Connect Card', 'connectUrl'),
      el('div', { class: 'card' }, [
        el('strong', { text: '📅 Zero-Key Live Calendar Mirror (.ics)' }),
        el('p', { class: 'muted block-gap-xs', text: 'Paste a public Google Calendar or church calendar link so events display inside Together with zero double-typing.' }),
        el('div', { class: 'stack-row block-gap-xs' }, [icsIn, syncIcsBtn]),
        cf.lastIcsSyncAt ? el('p', { class: 'muted block-gap-xs', text: 'Last mirrored: ' + new Date(cf.lastIcsSyncAt).toLocaleString() + ' (' + (cf.mirroredEvents || []).length + ' events)' }) : null
      ].filter(Boolean))
    );
  };

  draw();
  container.appendChild(host);
}

// === 9. CARE DESK: UNIFIED "+ QUICK UNPACK" (BULLETIN / SMS / PHOTO) + 90s LAUNCH IGNITION ===
export function parseBulletinDeterministically(rawText) {
  const lines = String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const announcements = [];
  const events = [];
  let sermonTitle = '';
  for (const line of lines) {
    if (/sermon|message|teaching|sunday text/i.test(line) && !sermonTitle) {
      sermonTitle = line.replace(/^(sermon|message|teaching)\s*[:\-–]\s*/i, '').slice(0, 80);
    } else if (/\b(mon|tue|wed|thu|fri|sat|sun|am|pm|saturday|sunday|wednesday|potluck|dinner|breakfast|coffee)\b/i.test(line)) {
      events.push({ title: line.slice(0, 95), whenLabel: 'From Weekly Bulletin' });
    } else if (line.length >= 12) {
      announcements.push({ title: line.slice(0, 100), lane: 'All Church', body: '' });
    }
  }
  if (!announcements.length && lines.length) {
    announcements.push({ title: lines[0].slice(0, 100), lane: 'All Church', body: '' });
  }
  return {
    announcements: announcements.slice(0, 3),
    events: events.slice(0, 3),
    sermonTitle: sermonTitle || '',
    sermonSteps: sermonTitle ? [
      'Monday: Pause 3 minutes to pray through "' + sermonTitle + '".',
      'Wednesday: Encourage one neighbor or church friend carrying a heavy week.',
      'Friday: Claim one 15-minute practical favor on Pitch In.'
    ] : []
  };
}

async function compressPhotoForUnpack(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1024;
        const scale = Math.min(1, maxW / Math.max(1, img.width));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function renderQuickUnpackAndIgnitionSheet(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3050-quick-unpack-sheet' });
  let stagedDraft = null;

  const draw = () => {
    clear(host);
    const dissolved = getDissolvedLanes();
    const connectCards = getConnectCards();
    const seal = getPastorVerificationSeal();

    const rawIn = el('textarea', {
      class: 'input',
      id: 'v3050-unpack-textarea',
      rows: '4',
      placeholder: 'Paste this week’s Sunday bulletin, email update, or forwarded helper text...'
    });
    const photoIn = el('input', {
      type: 'file',
      accept: 'image/*',
      capture: 'environment',
      class: 'input',
      id: 'v3050-unpack-photo'
    });

    const unpackBtn = el('button', {
      type: 'button',
      id: 'v3050-unpack-run-btn',
      class: 'btn btn-harbor btn-sm',
      text: '✨ Unpack Into Ready Drafts',
      onClick: async () => {
        const txt = rawIn.value.trim();
        let imgData = '';
        if (photoIn.files && photoIn.files[0]) {
          try { imgData = await compressPhotoForUnpack(photoIn.files[0]); } catch { /* ignore */ }
        }
        if (!txt && !imgData) { showToast('Paste bulletin/SMS text or pick a clipboard photo first.'); return; }
        unpackBtn.disabled = true;
        unpackBtn.textContent = 'Unpacking...';
        let parsed = null;
        try {
          const resp = await fetch('/api/ai/quick-unpack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rawText: txt, imageDataUrl: imgData })
          });
          if (resp.ok) {
            const j = await resp.json();
            if (j && j.draft) parsed = j.draft;
          }
        } catch { /* fallback below */ }
        stagedDraft = parsed || parseBulletinDeterministically(txt || 'Handwritten clipboard photo scanned for leader review');
        showToast('Drafts staged below — tap Approve All to publish ✓');
        draw();
      }
    });

    const draftNodes = stagedDraft
      ? [
          el('div', { class: 'card', id: 'v3050-staged-draft-card' }, [
            el('span', { class: 'badge badge-amber', text: 'Needs Leader Approval · Zero Auto-Publish' }),
            el('strong', { class: 'block-gap-xs', text: ' Staged Drafts Ready to Publish' }),
            el('p', { class: 'muted', text: `${(stagedDraft.announcements || []).length} Announcement(s) · ${(stagedDraft.events || []).length} Event(s)${stagedDraft.sermonTitle ? (' · Sermon Bridge: ' + stagedDraft.sermonTitle) : ''}` }),
            el('div', { class: 'stack-row block-gap-xs' }, [
              el('button', {
                type: 'button',
                id: 'v3050-approve-all-btn',
                class: 'btn btn-emerald btn-sm',
                text: 'Approve All & Auto-Dissolve Samples ✓',
                onClick: () => {
                  (stagedDraft.announcements || []).forEach(a => addAnnouncement(a));
                  (stagedDraft.events || []).forEach(e => addSimpleEvent(e));
                  if (stagedDraft.sermonTitle && stagedDraft.sermonSteps?.length) {
                    writeJson(SERMON_BRIDGE_KEY, { title: stagedDraft.sermonTitle, scripture: 'Sunday Message', approved: true, steps: stagedDraft.sermonSteps });
                    markLaneDissolved('sermon');
                  }
                  stagedDraft = null;
                  showToast('Published cleanly & retired sample preview items ✓');
                  draw();
                }
              }),
              el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Discard Drafts', onClick: () => { stagedDraft = null; draw(); } })
            ])
          ])
        ]
      : [];

    host.append(
      el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: '🛡️ This Week’s Official Pastor Seal: ' + seal + ' · ' }),
        el('span', { text: 'Photos and pasted text are scrubbed in memory and never stored as images.' })
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '1. + Quick Unpack (Bulletin, SMS, or Clipboard Photo)' }),
        el('div', { class: 'block-gap-xs' }, [rawIn]),
        el('div', { class: 'stack-row block-gap-xs' }, [photoIn, unpackBtn])
      ]),
      ...draftNodes,
      el('div', { class: 'card', id: 'v3050-launch-ignition' }, [
        el('h3', { text: '2. 90-Second Launch Sunday Ignition (Retires Sample Previews)' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          el('div', { class: 'data-row' }, [el('span', { text: 'Post 1 real Church Announcement' }), el('span', { class: dissolved.announcements ? 'badge badge-emerald' : 'badge badge-amber', text: dissolved.announcements ? 'Live ✓' : 'Sample Preview' })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Post 1 real Event or Mirror Calendar' }), el('span', { class: dissolved.events ? 'badge badge-emerald' : 'badge badge-amber', text: dissolved.events ? 'Live ✓' : 'Sample Preview' })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Publish 1 Sunday-to-Monday Sermon Bridge' }), el('span', { class: dissolved.sermon ? 'badge badge-emerald' : 'badge badge-amber', text: dissolved.sermon ? 'Live ✓' : 'Sample Preview' })])
        ])
      ]),
      el('div', { class: 'card', id: 'v3050-connect-inbox' }, [
        el('h3', { text: '3. Incoming Sunday Connect Cards (' + connectCards.length + ')' }),
        el('div', { class: 'data-list block-gap-xs' }, connectCards.length
          ? connectCards.slice(0, 6).map(c => el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: c.firstName + ' · ' + c.interest }),
                el('p', { class: 'muted', text: c.contactPreference + (c.note ? (' — ' + c.note) : '') })
              ]),
              el('span', { class: 'badge badge-emerald', text: 'Warm Welcome' })
            ]))
          : [el('p', { class: 'muted', text: 'New Pew Connect Card hellos appear right here for human follow-up.' })]
        )
      ])
    );
  };

  draw();
  container.appendChild(host);
}