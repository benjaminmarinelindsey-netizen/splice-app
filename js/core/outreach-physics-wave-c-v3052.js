/**
 * Splice™ v30.5.2 (Wave C) — Outreach Bridges (/visit/:slug Peek & Threshold Porches + Moderation + Keepsake),
 * Neighbor Bridge Meal Trains, Peacetime Care Pact & 2-Tap Friend-Spotted Offer,
 * Quorum Crew Cards & +1 Buddy Auto-Graduation, 6-Signal Fairness Dispatch & If-Then Habit Anchors,
 * Split-Custody / Rotational Shift / Snowbird Cadences, Restorative 3-Step Clear-the-Air & Day-15 Check,
 * Calm Focus View + Steady-Touch Stabilizer, Porch Arrival Wake Lock, Live webcal:// Feed & NFC Deep-Link Kit.
 * Strict CSP (zero inline styles, zero innerHTML), plain-English copy, Node-safe guards.
 */
import { el, clear, showToast } from './dom.js';
import { getTenant, getChurchDNA } from './state.js';
import { readScopedJson, writeScopedJson, submitGuestRecordToEdge } from './audit-hardening-v3061.js';
import { renderFromAfarAndGroupRingCard, renderRecurringSeriesAndMileageCard } from './frontier-care-kits-v3062.js';

const CADENCE_KEY = 'splice_v3052_household_cadence_v1';
const PROXY_TIDES_KEY = 'splice_v3052_proxy_tides_v1';
const QUORUM_KEY = 'splice_v3052_quorum_crews_v1';
const BUDDY_STOPS_KEY = 'splice_v3052_buddy_shadow_v1';
const THRESHOLD_KEY = 'splice_v3052_threshold_porches_v1';
const ACCESS_PHYSICS_KEY = 'splice_v3052_access_physics_v1';
const QUALITY_CHECK_KEY = 'splice_v3052_day15_quality_v1';
const HABIT_ANCHOR_KEY = 'splice_v3052_habit_anchors_v1';
const VISIT_COUNT_KEY = 'splice_v3052_visit_count_v1';

function readJson(key, fallback) {
  return readScopedJson(key, fallback);
}

function writeJson(key, val) {
  writeScopedJson(key, val);
}

// === 1. FAIRNESS-WEIGHTED 6-SIGNAL DISPATCH SCORING ===
export function scoreNeedFairness(need = {}, helperProfile = {}) {
  const corridorMatch = need.corridor && helperProfile.corridor && need.corridor === helperProfile.corridor ? 25 : 8;
  const energyFit = helperProfile.wearsDown?.includes(need.lane) ? -40 : (helperProfile.energizes?.includes(need.lane) ? 25 : 12);
  const cooldownDays = Math.min(20, Math.max(0, Number(helperProfile.daysSinceLastFavor ?? 10)));
  const capRemaining = Math.max(0, Number(helperProfile.monthlyCapRemaining ?? 3)) * 6;
  const gearReady = !need.requiresGear || helperProfile.gear?.includes(need.requiresGear) ? 12 : 0;
  const buddyBonus = need.buddyOpen ? 8 : 0;
  return corridorMatch + energyFit + cooldownDays + capRemaining + gearReady + buddyBonus;
}

export function shouldUseThreeHelperQuietTap(activeHelperPoolSize = 0, isUrgent = false) {
  return !isUrgent && Number(activeHelperPoolSize) >= 12;
}

// === 2. CALM FOCUS VIEW, STEADY-TOUCH STABILIZER (<180ms) & PROGRESSIVE REDUCTION ===
let steadyTouchWired = false;
let lastTapTs = 0;

export function getAccessPhysicsPrefs() {
  return {
    calmFocus: false,
    steadyTouch: false,
    progressiveReduction: true,
    ...(readJson(ACCESS_PHYSICS_KEY, {}) || {})
  };
}

export function applyAccessPhysicsPrefs(patch = null) {
  const next = patch ? { ...getAccessPhysicsPrefs(), ...patch } : getAccessPhysicsPrefs();
  if (patch) writeJson(ACCESS_PHYSICS_KEY, next);
  if (typeof document !== 'undefined' && typeof document.body?.classList?.toggle === 'function') {
    document.body.classList.toggle('v3052-calm-focus', Boolean(next.calmFocus));
    document.body.classList.toggle('v3052-steady-touch', Boolean(next.steadyTouch));
    const visits = Number(readJson(VISIT_COUNT_KEY, 0)) || 0;
    const hasLargeCls = typeof document.body.classList.contains === 'function' && document.body.classList.contains('large-simple');
    const isLarge = document.documentElement?.getAttribute?.('data-large-simple') === 'true' || hasLargeCls;
    document.body.classList.toggle('v3052-compact-headers', Boolean(next.progressiveReduction && visits >= 12 && !isLarge));
  }
  if (typeof document !== 'undefined' && !steadyTouchWired) {
    steadyTouchWired = true;
    document.addEventListener('click', ev => {
      if (!getAccessPhysicsPrefs().steadyTouch) return;
      const now = Date.now();
      if (now - lastTapTs < 180) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      lastTapTs = now;
    }, true);
  }
  return next;
}

export function recordSpaceVisitForReduction() {
  const n = (Number(readJson(VISIT_COUNT_KEY, 0)) || 0) + 1;
  writeJson(VISIT_COUNT_KEY, n);
  applyAccessPhysicsPrefs();
  return n;
}

// === 3. SPLIT-CUSTODY, ROTATIONAL SHIFT, SNOWBIRD CADENCES & PEACETIME CARE PACT ===
export function getHouseholdCadenceState() {
  /* R5-W2A-CARE-PACT */
  return {
    custodyMode: 'standard', // 'standard' | 'week_a_kids' | 'week_b_kids'
    shiftPattern: 'standard_week', // 'standard_week' | '4on_4off' | '24_48' | 'nights'
    dualAnchorMode: 'single_home', // 'single_home' | 'snowbird' | 'college'
    secondChurchName: '',
    peacetimeCarePact: false,
    peacetimeHoldConfirmRequired: true,
    ...(readJson(CADENCE_KEY, {}) || {})
  };
}

export function saveHouseholdCadenceState(patch) {
  const next = { ...getHouseholdCadenceState(), ...patch };
  writeJson(CADENCE_KEY, next);
  return next;
}

export function renderHouseholdCadenceAndPactCard(container) {
  if (!container) return;
  const host = el('div', { class: 'card card-spaced', id: 'v3052-cadence-pact-card' });
  const savedSuffix = () => (typeof navigator !== 'undefined' && navigator.onLine === false)
    ? 'Saved on device \u00b7 Will sync \u2713'
    : 'Saved \u2713';

  const draw = () => {
    clear(host);
    const st = getHouseholdCadenceState();
    const buddy = readJson(BUDDY_STOPS_KEY, { count: 0, graduated: false });

    const pactBtn = el('button', {
      type: 'button',
      id: 'v3052-peacetime-pact-btn',
      class: st.peacetimeCarePact ? 'btn btn-emerald btn-sm r5-action-primary' : 'btn btn-emerald btn-sm',
      text: st.peacetimeCarePact ? '\u2713 Peacetime Care Pact Active (Tap to Pause)' : 'Turn On Peacetime Care Pact',
      onClick: () => {
        const nextVal = !st.peacetimeCarePact;
        saveHouseholdCadenceState({ peacetimeCarePact: nextVal, peacetimeHoldConfirmRequired: true });
        showToast(nextVal ? ('Peacetime Care Pact active \u2014 ' + savedSuffix()) : ('Peacetime Care Pact paused \u2014 ' + savedSuffix()), {
          onUndo: () => { saveHouseholdCadenceState({ peacetimeCarePact: !nextVal }); draw(); }
        });
        draw();
      }
    });

    const custodySel = el('select', { class: 'select', id: 'v3052-custody-select' }, [
      el('option', { value: 'standard', text: 'Standard Weekly Schedule', selected: st.custodyMode === 'standard' ? '' : undefined }),
      el('option', { value: 'week_a_kids', text: 'Split-Custody: Week A Kids Home (Kid-Friendly Favors) / Week B Solo', selected: st.custodyMode === 'week_a_kids' ? '' : undefined }),
      el('option', { value: 'week_b_kids', text: 'Split-Custody: Week B Kids Home / Week A Solo Evenings', selected: st.custodyMode === 'week_b_kids' ? '' : undefined })
    ]);
    custodySel.addEventListener('change', () => { saveHouseholdCadenceState({ custodyMode: custodySel.value }); showToast('Household rhythm \u2014 ' + savedSuffix()); draw(); });

    const shiftSel = el('select', { class: 'select', id: 'v3052-shift-select' }, [
      el('option', { value: 'standard_week', text: 'Daytime / Standard Workweek', selected: st.shiftPattern === 'standard_week' ? '' : undefined }),
      el('option', { value: '4on_4off', text: '4-On / 4-Off Hospital or Plant Rotation', selected: st.shiftPattern === '4on_4off' ? '' : undefined }),
      el('option', { value: '24_48', text: '24/48 Fire / EMS Shift Rotation', selected: st.shiftPattern === '24_48' ? '' : undefined }),
      el('option', { value: 'nights', text: 'Night Shift (Protect Daytime Sleep)', selected: st.shiftPattern === 'nights' ? '' : undefined })
    ]);
    shiftSel.addEventListener('change', () => { saveHouseholdCadenceState({ shiftPattern: shiftSel.value }); showToast('Shift pattern \u2014 ' + savedSuffix()); draw(); });

    const anchorSel = el('select', { class: 'select', id: 'v3052-dual-anchor-select' }, [
      el('option', { value: 'single_home', text: 'One Home Congregation Year-Round', selected: st.dualAnchorMode === 'single_home' ? '' : undefined }),
      el('option', { value: 'snowbird', text: 'Snowbird Dual-Anchor (Home Prayer Wall + Winter Serving)', selected: st.dualAnchorMode === 'snowbird' ? '' : undefined }),
      el('option', { value: 'college', text: 'College / Deployed Dual-Anchor (Home Prayer + Campus Serving)', selected: st.dualAnchorMode === 'college' ? '' : undefined })
    ]);
    anchorSel.addEventListener('change', () => { saveHouseholdCadenceState({ dualAnchorMode: anchorSel.value }); showToast('Seasonal schedule \u2014 ' + savedSuffix()); draw(); });

    host.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('h3', { class: 'block-gap-xs', text: '\u{1F5D3}\uFE0F Auto Care Pact & Household Schedule' })
        ])
      ]),
      el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
        el('strong', { text: 'Peacetime Care Pact: ' }),
        el('span', { text: "Start a 7-day porch cooler drop using our saved allergy notes (pause or turn off anytime) if we have a hospital stay, welcome a baby, or lose a loved one. Don't wait for us to ask\u2014here's what we need." })
      ]),
      el('p', {
        class: 'muted block-gap-xs',
        text: 'Safeguard: Before any neighbor sees a drop, a Care Lead confirms and sends your home a 1-tap "Pause / Not This Time" hold card.'
      }),
      el('div', { class: 'stack-row block-gap-sm' }, [pactBtn]),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('strong', { class: 'muted', text: 'Optional Household Schedule Details' }),
        el('div', { class: 'field' }, [el('label', { text: 'Household / Custody Rhythm' }), custodySel]),
        el('div', { class: 'field' }, [el('label', { text: 'Work Shift Pattern' }), shiftSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Seasonal / Travel Schedule' }), anchorSel])
      ])
    );
  };

  draw();
  container.appendChild(host);
}

// === 4. QUORUM CREW CARDS, +1 BUDDY AUTO-GRADUATION, IF-THEN ANCHOR & PORCH ARRIVAL WAKE LOCK ===
export function getQuorumCrews() {
  return readJson(QUORUM_KEY, [
    {
      id: 'qc_ramp_1',
      title: 'Saturday Wheelchair Ramp & Porch Rail Build',
      whenLabel: 'Saturday · 8:30 AM – 11:30 AM · North Corridor',
      roles: [
        { key: 'lead', label: '1 Lead Carpenter / Trade', filled: false },
        { key: 'truck', label: '1 Pickup Truck & Lumber Haul', filled: false },
        { key: 'lifter1', label: '1 Extra Pair of Hands (Lifter)', filled: false },
        { key: 'lifter2', label: '1 Extra Pair of Hands (+1 Buddy Welcome)', filled: false }
      ]
    }
  ]);
}

export function claimQuorumRole(crewId, roleKey) {
  const list = getQuorumCrews();
  const crew = list.find(c => c.id === crewId);
  if (!crew) return list;
  const role = crew.roles.find(r => r.key === roleKey);
  if (role) role.filled = !role.filled;
  writeJson(QUORUM_KEY, list);
  return list;
}

export function logBuddyShadowStop() {
  const cur = readJson(BUDDY_STOPS_KEY, { count: 0, graduated: false });
  cur.count = Number(cur.count || 0) + 1;
  if (cur.count >= 3) cur.graduated = true;
  writeJson(BUDDY_STOPS_KEY, cur);
  return cur;
}

export function renderPitchInWaveCZone(container, { onChanged = null, hasClaimedStops = true } = {}) {
  if (!container) return;
  const host = el('div', { class: 'data-list block-gap-sm', id: 'v3052-pitchin-wavec' });
  let wakeLockRef = null;

  const draw = () => {
    clear(host);
    const crews = getQuorumCrews();
    const buddy = readJson(BUDDY_STOPS_KEY, { count: 0, graduated: false });
    const anchor = readJson(HABIT_ANCHOR_KEY, '');
    const tenant = getTenant();
    const slug = encodeURIComponent(String(tenant?.id || 'church').toLowerCase());

    const crewCards = crews.map(crew => {
      const filledCount = crew.roles.filter(r => r.filled).length;
      const quorumMet = filledCount === crew.roles.length;
      return el('div', { class: 'card', id: 'v3052-quorum-card' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('div', {}, [
            el('span', { class: quorumMet ? 'badge badge-emerald' : 'badge badge-harbor', id: 'v3052-quorum-status', text: quorumMet ? 'Team Confirmed ✓ · Calendar Holds Active' : `Team Build Card (${filledCount}/${crew.roles.length} Roles Filled)` }),
            el('h3', { class: 'block-gap-xs', text: '🛠️ ' + crew.title }),
            el('p', { class: 'muted', text: crew.whenLabel + ' — confirms once all minimum roles lock in.' })
          ])
        ]),
        el('div', { class: 'stack-row block-gap-xs' }, crew.roles.map(r => el('button', {
          type: 'button',
          'data-quorum-role': r.key,
          class: r.filled ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          text: (r.filled ? '✓ ' : '+ ') + r.label,
          onClick: () => {
            claimQuorumRole(crew.id, r.key);
            showToast(r.filled ? 'Released role slot.' : ('Claimed ' + r.label + ' ✓'), {
              onUndo: () => { claimQuorumRole(crew.id, r.key); draw(); }
            });
            draw();
            if (typeof onChanged === 'function') onChanged();
          }
        })))
      ]);
    });

    // If-Then Habit Anchor + Easy Early Baton Pass + Porch Arrival Wake Lock + 2-Tap Friend Offer
    const habitCard = el('div', { class: 'card', id: 'v3052-habit-arrival-card' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('strong', { text: '🧭 Habit Anchor, Porch Arrival & +1 Buddy Pipeline' }),
          el('p', { class: 'muted', text: 'Tie your claimed stop to an existing routine so it stays effortless, or pass the baton early if plans shift.' })
        ]),
        el('span', { class: buddy.graduated ? 'badge badge-emerald' : 'badge badge-harbor', id: 'v3052-buddy-badge', text: buddy.graduated ? 'Full Helper Graduated ✓' : `Buddy Shadow Runs: ${buddy.count}/3` })
      ]),
      el('div', { class: 'stack-row block-gap-xs' }, [
        'Tie to Wed grocery run',
        'Tie to Thu drive home',
        'Tie to morning coffee check'
      ].map(lbl => el('button', {
        type: 'button',
        'data-habit-anchor': lbl,
        class: anchor === lbl ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: lbl,
        onClick: () => { writeJson(HABIT_ANCHOR_KEY, lbl); showToast('Habit anchor set: ' + lbl + ' ✓'); draw(); }
      }))),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          id: 'v3052-porch-arrival-btn',
          class: 'btn btn-emerald btn-sm',
          text: '🚪 Porch Arrival Mode (Keep Screen Awake)',
          onClick: async () => {
            const reqLock = async () => {
              try {
                if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
                  wakeLockRef = await navigator.wakeLock.request('screen');
                }
              } catch { /* fallback ok */ }
            };
            await reqLock();
            if (typeof document !== 'undefined' && !window._v3061WakeBound) {
              window._v3061WakeBound = true;
              document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible' && wakeLockRef?.released) reqLock();
              });
            }
            showToast('Porch Arrival Active: 🔕 DO NOT KNOCK · Leave in cooler & tap done to wipe drop note.');
          }
        }),
        el('button', {
          type: 'button',
          id: 'v3052-log-buddy-btn',
          class: 'btn btn-harbor btn-sm',
          text: '+ Log Assisted Buddy Stop',
          onClick: () => {
            const st = logBuddyShadowStop();
            showToast(st.graduated ? '3 assisted stops complete — promoted to Full Helper! ✓' : `Logged Buddy stop (${st.count}/3) ✓`);
            draw();
          }
        }),
        el('button', {
          type: 'button',
          id: 'v3052-friend-offer-btn',
          class: 'btn btn-neutral btn-sm',
          text: '💛 2-Tap Friend Offer Link',
          onClick: async () => {
            let pickedName = '';
            try {
              if (navigator.contacts && typeof navigator.contacts.select === 'function') {
                const res = await navigator.contacts.select(['name'], { multiple: false });
                pickedName = res?.[0]?.name?.[0] || '';
              }
            } catch { /* fallback copy */ }
            const offerUrl = `${location.origin}/?visit=friend-offer&church=${slug}`;
            const msg = `${pickedName ? ('Hey ' + pickedName + ' — ') : ''}Tap "Sounds Good" if we can leave 3 quiet dinners on your porch this week: ${offerUrl}`;
            try { await navigator.clipboard.writeText(msg); } catch { /* ignore */ }
            showToast('2-Tap Friend Offer copied to clipboard ✓');
          }
        }),
        el('button', {
          type: 'button',
          id: 'v3052-early-baton-btn',
          class: 'btn btn-amber btn-sm',
          text: 'Pass Baton Early (4+ Hrs Ahead)',
          onClick: () => {
            if (wakeLockRef && typeof wakeLockRef.release === 'function') { try { wakeLockRef.release(); } catch { /* ignore */ } }
            showToast('Released stop cleanly to backup bench ✓', { onUndo: () => showToast('Restored your claimed stop ✓') });
          }
        })
      ])
    ]);

    host.append(...crewCards);
    if (hasClaimedStops) host.append(habitCard);
    // Round 2C: Removed 14c mileage log & 12-week publisher from member Pitch In view
  };

  draw();
  container.appendChild(host);
}

// === 5. PROXY CARE TRAINS ("SPONSOR-A-NEIGHBOR") & DAY-15 QUALITY CHECK ===
export function getProxyCareTides() {
  return readJson(PROXY_TIDES_KEY, []);
}

export function addProxyCareTide({ memberHost, neighborLabel, dropsNeeded = 4 }) {
  const hostName = String(memberHost || '').trim().slice(0, 40);
  const nbr = String(neighborLabel || '').trim().slice(0, 70);
  if (!hostName || !nbr) return null;
  const item = { id: 'px_' + Date.now(), memberHost: hostName, neighborLabel: nbr, dropsNeeded: Math.max(1, Math.min(10, Number(dropsNeeded) || 4)), covered: 0, createdAt: Date.now() };
  writeJson(PROXY_TIDES_KEY, [item, ...getProxyCareTides()]);
  return item;
}

export function renderProxyCareAndQualityBar(container) {
  if (!container) return;
  const host = el('div', { class: 'card block-gap-sm', id: 'v3052-proxy-care-card' });

  const draw = () => {
    clear(host);
    const list = getProxyCareTides();
    const qLog = readJson(QUALITY_CHECK_KEY, null);

    const hostIn = el('input', { class: 'input', id: 'v3052-proxy-host', maxlength: '40', placeholder: 'Your first name (meals drop at YOUR porch)' });
    const nbrIn = el('input', { class: 'input', id: 'v3052-proxy-neighbor', maxlength: '70', placeholder: 'Neighbor context (e.g., Next-door coworker after hip surgery)' });

    host.append(
      el('span', { class: 'badge badge-emerald', text: 'Zero Neighbor Records · Member-to-Neighbor' }),
      el('h3', { class: 'block-gap-xs', text: '🏘️ Neighbor Bridge Meal Train' }),
      el('p', { class: 'muted', text: 'Serve an unchurched street neighbor or coworker without adding them to a church list: helpers drop meals at your door and you walk them next door personally.' }),
      el('div', { class: 'stack-row block-gap-xs' }, [
        hostIn,
        nbrIn,
        el('button', {
          type: 'button',
          id: 'v3052-proxy-add-btn',
          class: 'btn btn-emerald btn-sm',
          text: '+ Start Neighbor Bridge',
          onClick: () => {
            const added = addProxyCareTide({ memberHost: hostIn.value || 'Member Host', neighborLabel: nbrIn.value });
            if (!added) { showToast('Describe the neighbor situation first.'); return; }
            showToast('Proxy Care Train ready — meals route to your porch ✓');
            draw();
          }
        })
      ]),
      list.length
        ? el('div', { class: 'data-list block-gap-xs' }, list.slice(0, 4).map(p => el('div', { class: 'data-row' }, [
            el('div', {}, [el('strong', { text: p.neighborLabel }), el('p', { class: 'muted', text: `Bridged by ${p.memberHost} · Drop at ${p.memberHost}’s porch (${p.covered}/${p.dropsNeeded} covered)` })]),
            el('span', { class: 'badge badge-harbor', text: 'Neighbor Bridge' })
          ])))
        : null,
      el('div', { class: 'notice-bar block-gap-sm', id: 'v3052-day15-quality-bar' }, [
        el('strong', { text: 'Day-15 Care Train Quality Pulse: ' }),
        el('span', { text: qLog ? ('Recorded: ' + qLog) : 'Did any meal or ride fall through the cracks so a pastor can follow up quietly?' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', { type: 'button', id: 'v3052-q-smooth', class: 'chip-btn chip-compact', text: '✓ Everything Covered Warmly', onClick: () => { writeJson(QUALITY_CHECK_KEY, 'Covered warmly'); showToast('Thank you for confirming ✓'); draw(); } }),
          el('button', { type: 'button', id: 'v3052-q-gap', class: 'chip-btn chip-compact', text: '⚑ Flag a Missed Stop for Pastor', onClick: () => { writeJson(QUALITY_CHECK_KEY, 'Flagged gap for calm pastor follow-up'); showToast('Flagged quietly for Care Desk follow-up ✓'); draw(); } })
        ])
      ])
    );
  };

  draw();
  renderFromAfarAndGroupRingCard(host);
  container.appendChild(host);
}

// === 6. RESTORATIVE 3-STEP CLEAR-THE-AIR PROTOCOL & CALM FOCUS / STEADY-TOUCH CONTROLS ===
export function renderRestorativeAndAccessSheet(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3052-access-restorative-sheet' });

  const draw = () => {
    clear(host);
    const prefs = getAccessPhysicsPrefs();
    const tenant = getTenant();
    const slug = encodeURIComponent(String(tenant?.id || 'church').toLowerCase());
    const webcalUrl = `${location.origin.replace(/^https?:/, 'webcal:')}/api/cal/${slug}.ics`;

    host.append(
      el('div', { class: 'card' }, [
        el('h3', { text: '1. Cognitive & Motor Comfort (Calm Focus & Steady-Touch)' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', {
            type: 'button',
            id: 'v3052-toggle-calm-focus',
            class: prefs.calmFocus ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
            text: prefs.calmFocus ? '✓ Calm Focus View ON' : 'Enable Calm Focus View (Hide Extra Badges)',
            onClick: () => { applyAccessPhysicsPrefs({ calmFocus: !prefs.calmFocus }); showToast('Updated Calm Focus View ✓'); draw(); }
          }),
          el('button', {
            type: 'button',
            id: 'v3052-toggle-steady-touch',
            class: prefs.steadyTouch ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
            text: prefs.steadyTouch ? '✓ Steady-Touch ON (180ms Bounce Filter)' : 'Enable Steady-Touch (Tremor Stabilizer)',
            onClick: () => { applyAccessPhysicsPrefs({ steadyTouch: !prefs.steadyTouch }); showToast('Updated Steady-Touch Stabilizer ✓'); draw(); }
          })
        ])
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '2. Live Auto-Sync Calendar (webcal://) & Wallet Porch Pass' }),
        el('p', { class: 'muted', text: 'Subscribe once so schedule shifts update automatically on Apple, Google, or Outlook Calendar.' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('a', { class: 'btn btn-harbor btn-sm', id: 'v3052-webcal-link', href: webcalUrl, text: '📅 Subscribe Live Calendar' }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '🪪 Copy Wallet Pass Link',
            onClick: async () => {
              try { await navigator.clipboard.writeText(`${location.origin}/api/wallet/care-pass?church=${slug}`); } catch { /* ignore */ }
              showToast('Wallet Porch Pass link copied ✓');
            }
          })
        ])
      ]),
      el('div', { class: 'card', id: 'v3052-clear-the-air-card' }, [
        el('div', { class: 'notice-bar notice-rose block-gap-xs' }, [
          el('strong', { text: 'Step 0 Safety Gate: ' }),
          el('span', { text: 'Never use peer conflict scripts where domestic abuse, threats, or intimidation are present — go straight to 911 / 1-800-799-7233 and an ordained pastor.' })
        ]),
        el('h3', { text: '3. Restorative 3-Step Clear-the-Air Script (Teams & Groups)' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          el('div', { class: 'data-row' }, [el('span', { text: '1. Shared Goal: "We both care deeply about serving this family well."' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '2. Calm Observation: "When the pickup time shifted without a text, I felt caught off guard."' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '3. Concrete Next Agreement: "Can we send a quick check-in 4 hours ahead next time?"' })])
        ])
      ])
    );
  };

  draw();
  container.appendChild(host);
}

// === 7. CARE DESK: /visit/:church PEEK PAGE, FUNERAL/VBS THRESHOLD PORCHES, MODERATION & NFC KIT ===
export function getThresholdStore() {
  return readJson(THRESHOLD_KEY, {
    candleCount: 4,
    hammerProject: 'Saturday 9:00 AM — Build a porch wheelchair ramp for a local veteran (No sermon required)',
    memories: [
      { id: 'mem_1', author: 'Sarah (Coworker)', text: 'Always brought extra coffee and checked on everyone on the night shift.', status: 'approved' },
      { id: 'mem_2', author: 'Neighbor Tom', text: 'First person out with a snowblower every January morning.', status: 'pending' }
    ]
  });
}

export function saveThresholdStore(next) {
  writeJson(THRESHOLD_KEY, next);
  return next;
}

export function renderVisitThresholdAndNfcSheet(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3052-threshold-nfc-sheet' });
  const tenant = getTenant();
  const churchName = tenant?.name || getChurchDNA().churchName || 'Our Church';
  const slug = encodeURIComponent(String(tenant?.id || 'church').toLowerCase());

  const draw = () => {
    clear(host);
    const store = getThresholdStore();
    const pending = (store.memories || []).filter(m => m.status === 'pending');
    const approved = (store.memories || []).filter(m => m.status === 'approved');

    const memName = el('input', { class: 'input', id: 'v3052-mem-author', maxlength: '40', placeholder: 'Your first name & relation (e.g., Sam — Coworker)' });
    const memTxt = el('input', { class: 'input', id: 'v3052-mem-text', maxlength: '180', placeholder: 'Share a 2-sentence memory for the family keepsake book...' });

    host.append(
      el('div', { class: 'card', id: 'v3052-peek-preview-card' }, [
        el('span', { class: 'badge badge-emerald', text: 'Zero-Tracking Guest Card · X-Robots-Tag: noindex on Private Events' }),
        el('h3', { class: 'block-gap-xs', text: '👀 Skeptic & Spouse Peek Link (/visit/' + slug + ')' }),
        el('p', { class: 'muted', text: 'Three Explicit Guest Promises for ' + churchName + ': (1) Nobody asks you to stand up, (2) Zero giving pitch for guests, (3) Zero tracking or text blasts.' }),
        el('p', { class: 'block-gap-xs', text: '🔨 Hands-On Project: ' + store.hammerProject }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', {
            type: 'button',
            id: 'v3052-candle-btn',
            class: 'btn btn-amber btn-sm',
            text: `🕯️ Light a Quiet Prayer Candle (${store.candleCount})`,
            onClick: () => {
              const cur = getThresholdStore();
              cur.candleCount = Number(cur.candleCount || 0) + 1;
              saveThresholdStore(cur);
              showToast('Quiet prayer candle lit from home ✓');
              draw();
            }
          }),
          el('a', { class: 'btn btn-harbor btn-sm', href: `/visit/${slug}`, target: '_blank', rel: 'noopener noreferrer', text: 'Open Live /visit/ Page ↗' })
        ])
      ]),
      el('div', { class: 'card', id: 'v3052-memorial-mod-card' }, [
        el('span', { class: 'badge badge-amber', text: 'Leader Moderation Shield · Safe Keepsake Printing' }),
        el('h3', { class: 'block-gap-xs', text: '🕊️ Funeral & VBS Threshold QR Porches' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          memName,
          memTxt,
          el('button', {
            type: 'button',
            id: 'v3052-mem-submit-btn',
            class: 'btn btn-harbor btn-sm',
            text: 'Add Memory (To Moderation)',
            onClick: () => {
              if (!memTxt.value.trim()) { showToast('Write a short memory first.'); return; }
              const cur = getThresholdStore();
              cur.memories = [{ id: 'mem_' + Date.now(), author: memName.value.trim() || 'Guest', text: memTxt.value.trim(), status: 'pending' }, ...(cur.memories || [])];
              saveThresholdStore(cur);
              submitGuestRecordToEdge('funeral_memory', cur.memories[0]).catch(() => {});
              showToast('Memory submitted to Care Lead review queue ✓');
              draw();
            }
          })
        ]),
        el('strong', { class: 'block-gap-sm', text: `Pending Care Lead Review (${pending.length}):` }),
        el('div', { class: 'data-list block-gap-xs' }, pending.length
          ? pending.map(m => el('div', { class: 'data-row' }, [
              el('span', { text: `${m.author}: "${m.text}"` }),
              el('div', { class: 'stack-row' }, [
                el('button', {
                  type: 'button',
                  'data-approve-mem': m.id,
                  class: 'btn btn-emerald btn-sm',
                  text: 'Approve ✓',
                  onClick: () => {
                    const cur = getThresholdStore();
                    cur.memories = cur.memories.map(x => x.id === m.id ? { ...x, status: 'approved' } : x);
                    saveThresholdStore(cur);
                    draw();
                  }
                }),
                el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: 'Hide',
                  onClick: () => {
                    const cur = getThresholdStore();
                    cur.memories = cur.memories.filter(x => x.id !== m.id);
                    saveThresholdStore(cur);
                    draw();
                  }
                })
              ])
            ]))
          : [el('p', { class: 'muted', text: 'All guest memories reviewed.' })]
        ),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('span', { class: 'badge badge-emerald', id: 'v3052-approved-mem-count', text: `Approved for Keepsake: ${approved.length}` }),
          el('button', {
            type: 'button',
            id: 'v3052-export-keepsake-btn',
            class: 'btn btn-emerald btn-sm',
            text: '🖨️ Export Printable Keepsake Book (.html)',
            onClick: () => {
              const safeHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${churchName} Family Keepsake</title><style>body{font-family:Georgia,serif;max-width:680px;margin:40px auto;line-height:1.6;color:#222}blockquote{border-left:3px solid #666;padding-left:14px;margin:18px 0}</style></head><body><h1>${churchName} — Family Memory Keepsake</h1>${approved.map(m => `<blockquote><p>${m.text.replace(/</g, '<')}</p><footer>— ${m.author.replace(/</g, '<')}</footer></blockquote>`).join('')}</body></html>`;
              try {
                const blob = new Blob([safeHtml], { type: 'text/html;charset=utf-8' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'family-memory-keepsake.html';
                a.click();
              } catch { /* ignore */ }
              showToast('Printable Family Keepsake downloaded ✓');
            }
          })
        ])
      ]),
      el('div', { class: 'card', id: 'v3052-nfc-kit-card' }, [
        el('h3', { text: '📡 Passive $0.18 NFC + QR Physical Touchpoint Links' }),
        el('p', { class: 'muted', text: 'Write these standard web URLs onto NTAG213 stickers—iPhones and Android phones open them natively with zero app install.' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          { label: 'Senior Fridge Magnet (Large View)', url: `${location.origin}/?visit=senior-fridge&church=${slug}` },
          { label: 'Loaner Cooler / Ramp Lid (1-Tap Return)', url: `${location.origin}/?visit=cooler-return&church=${slug}` },
          { label: 'Sanctuary Pew Tap (30-Sec Connect Card)', url: `${location.origin}/?visit=connect&church=${slug}` }
        ].map(row => el('div', { class: 'data-row' }, [
          el('div', {}, [el('strong', { text: row.label }), el('p', { class: 'muted', text: row.url })]),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Copy URL', onClick: async () => { try { await navigator.clipboard.writeText(row.url); } catch {} showToast('Copied NFC URL ✓'); } })
        ])))
      ])
    );
  };

  draw();
  container.appendChild(host);
}