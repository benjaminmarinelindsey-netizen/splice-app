/**
 * Splice™ v26.0 — Phase 0 Ergonomic Chrome Primitives (js/core/phase0-chrome.js)
 * - Pinned 3-Lane Section Strip (multi-lane spaces only; omitted on Porch & My House hubs)
 * - 44px Single-Row Today Pill (Tier-1 urgent items only; overlay sheet for +N waiting)
 * - Bottom Active Stop Bar (thumb-zone dock above #mobileDock + Porch Dignity Cue)
 * Zero innerHTML · Zero inline styles · Zero recipient photo inputs.
 */
import { el, showToast } from './dom.js';
import { state, notify, setLayer, setTab, getAuthorizedHats } from './state.js';
import { idbGet, idbSet } from './storage-idb.js';
import { openSheet, closeShell, showUndoToast } from './shells.js';

const CLAIMED_STOPS_KEY = 'splice_v223_claimed_stops';

export function deriveTier1UrgentItems() {
  const items = [];
  const queue = Array.isArray(state.careQueue) ? state.careQueue : [];
  for (const q of queue) {
    if (!q || (q.status !== 'open' && q.status !== 'triage_hold')) continue;
    const isUrgent = q.urgent === true ||
      /crisis|storm|urgent|90-min|same-day|tonight|safety/i.test(`${q.tier || ''} ${q.category || ''} ${q.label || ''}`);
    if (isUrgent) {
      items.push({
        id: q.id || `tier1-${items.length}`,
        label: q.label || 'Time-sensitive care request',
        meta: q.tier || 'Needs attention soon',
        actionLabel: 'Review Now',
        onAction: () => openTodayItemReviewSheet(q)
      });
    }
  }
  return items;
}


function openTodayItemReviewSheet(q) {
  if (!q) return;
  const hats = typeof getAuthorizedHats === 'function' ? getAuthorizedHats() : [];
  const canOpenDesk = hats.includes('l2') || hats.includes('l3');
  const waitMins = Number(q.waitingMins || 0);
  const privacyLine = (q.isProxy && q.proxyConsented === false)
    ? 'Quiet Check-In Only: A friend reached out privately. Have a pastor or Care Lead check in gently without mentioning who tipped you off.'
    : 'Private to the Care Team. Keep household details confidential.';

  const bodyNodes = [
    el('div', { class: 'data-list' }, [
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-amber', text: q.tier || 'Care Team Check-In' }),
        el('span', { class: 'badge badge-harbor', text: waitMins > 0 ? `Waiting ${waitMins} min` : 'Just arrived' }),
        el('span', { class: 'badge', text: `Status: ${q.status || 'open'}` })
      ]),
      el('div', { class: 'notice-bar notice-amber', text: privacyLine }),
      el('p', {
        class: 'muted',
        text: 'Choose the right next step below. Updating status here immediately updates the Care Queue.'
      }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Take This Check-In (Mark Reviewing)',
          onClick: () => {
            q.status = 'claimed';
            q.assignedTo = 'Care Lead';
            closeShell(true);
            showToast(`Assigned to you: ${q.label || 'Care check-in'} ✓`);
            if (typeof notify === 'function') notify();
          }
        }),
        canOpenDesk ? el('button', {
          type: 'button',
          class: 'btn btn-neutral',
          text: 'Open Full Care Desk Queue →',
          onClick: () => {
            closeShell(true);
            if (typeof setLayer === 'function') setLayer('l2', 'queue');
            if (typeof setTab === 'function') setTab('queue');
          }
        }) : null,
        el('button', {
          type: 'button',
          class: 'btn btn-emerald',
          text: 'Mark Checked In & Clear ✓',
          onClick: () => {
            q.status = 'closed';
            closeShell(true);
            showToast(`Marked checked in & cleared: ${q.label || 'Care check-in'} ✓`);
            if (typeof notify === 'function') notify();
          }
        })
      ].filter(Boolean))
    ])
  ];

  openSheet({
    title: q.label || 'Care Check-In Review',
    subtitle: 'Private Care Team triage & next-step actions.',
    bodyNodes,
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

export function deriveActiveHelperStop() {
  try {
    const claimed = idbGet(CLAIMED_STOPS_KEY, {}) || {};
    for (const [stopId, rec] of Object.entries(claimed)) {
      if (rec && rec.status === 'claimed') {
        return {
          id: stopId,
          title: rec.title || rec.label || 'Active Care Drop-Off',
          windowLabel: rec.windowLabel || rec.when || 'Active 2-hour window',
          areaLabel: rec.areaLabel || rec.corridor || 'Church service area',
          directionsUrl: rec.directionsUrl || ''
        };
      }
    }
  } catch { /* ignore storage errors */ }
  return null;
}

/**
 * Multi-lane Pinned Section Strip (Pitch In, Together, Care Desk, Leader Desk).
 * Never call on hub spaces (Porch, My House).
 */
export function renderPinnedSectionStrip(container, {
  lanes = [],
  activeKey = '',
  onSelect,
  ariaLabel = 'Section navigation'
} = {}) {
  if (!container || !lanes.length) return null;
  const nav = el('nav', {
    class: 'pinned-section-strip sticky-edge-feather',
    'aria-label': ariaLabel
  }, [
    el('div', { class: 'pinned-strip-row', role: 'tablist' }, lanes.map(lane => {
      const isActive = lane.key === activeKey;
      const countNum = Number(lane.count || 0);
      return el('button', {
        type: 'button',
        role: 'tab',
        'aria-selected': String(isActive),
        class: isActive ? 'btn btn-amber btn-sm pinned-lane-btn is-active' : 'btn btn-neutral btn-sm pinned-lane-btn',
        onClick: () => {
          if (typeof onSelect === 'function') onSelect(lane.key);
        }
      }, [
        el('span', { text: lane.label }),
        countNum > 0
          ? el('span', { class: 'badge pinned-lane-count', text: lane.countSuffix ? `${countNum} ${lane.countSuffix}` : String(countNum) })
          : null
      ].filter(Boolean));
    }))
  ]);
  container.appendChild(nav);
  return nav;
}

/**
 * Single-row 44px Today Pill for Tier-1 urgent items only.
 * Collapses completely when 0 Tier-1 items are active.
 */
export function renderTodayPillIfNeeded(container, {
  items = deriveTier1UrgentItems(),
  spaceLabel = 'Today'
} = {}) {
  if (!container || !Array.isArray(items) || !items.length) return null;
  const top = items[0];
  const overflowCount = items.length - 1;

  const openOverflowTray = () => {
    openSheet({
      title: `Needs Attention Right Now (${items.length})`,
      subtitle: `${spaceLabel} · Time-sensitive items (under 90 minutes or safety)`,
      bodyNodes: [
        el('div', { class: 'data-list' }, items.map(it =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: it.label }),
              el('p', { class: 'muted', text: it.meta })
            ]),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: it.actionLabel || 'Open Item',
              onClick: () => {
                closeShell(true);
                if (typeof it.onAction === 'function') it.onAction();
              }
            })
          ])
        ))
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close Tray', onClick: () => closeShell(true) })
      ]
    });
  };

  const pill = el('div', { class: 'today-pill block-gap-sm', role: 'region', 'aria-label': 'Urgent today alert' }, [
    el('span', { class: 'today-pill-text', text: top.label }),
    el('div', { class: 'today-pill-actions' }, [
      overflowCount > 0
        ? el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm today-pill-btn',
            text: `+${overflowCount} waiting`,
            onClick: openOverflowTray
          })
        : el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm today-pill-btn',
            text: top.actionLabel || 'Open Alert',
            onClick: () => {
              if (typeof top.onAction === 'function') top.onAction();
            }
          })
    ])
  ]);
  container.appendChild(pill);
  return pill;
}

/**
 * Docks or clears the slim Bottom Active Stop Bar above #mobileDock.
 * Includes the 3-line Porch Dignity Cue and zero recipient/home photo inputs.
 */
export function syncActiveStopBar(stopOverride = undefined) {
  if (typeof document === 'undefined' || !document.body) return null;
  const existing = document.getElementById('activeStopBar');
  const activeStop = stopOverride !== undefined ? stopOverride : deriveActiveHelperStop();

  if (!activeStop) {
    if (existing) existing.remove();
    document.documentElement.classList.remove('has-active-stop');
    return null;
  }

  const markDroppedOff = () => {
    const prevMap = idbGet(CLAIMED_STOPS_KEY, {}) || {};
    const prior = prevMap[activeStop.id] ? { ...prevMap[activeStop.id] } : null;
    const nextMap = { ...prevMap };
    if (nextMap[activeStop.id]) {
      nextMap[activeStop.id] = {
        ...nextMap[activeStop.id],
        status: 'completed',
        completedAt: new Date().toISOString()
      };
      idbSet(CLAIMED_STOPS_KEY, nextMap);
    }
    syncActiveStopBar(null);
    notify();
    showUndoToast(`Marked "${activeStop.title}" dropped off.`, () => {
      if (prior) {
        const restoreMap = { ...(idbGet(CLAIMED_STOPS_KEY, {}) || {}), [activeStop.id]: prior };
        idbSet(CLAIMED_STOPS_KEY, restoreMap);
        syncActiveStopBar();
        notify();
      }
    });
  };

  const openDignityCueSheet = () => {
    openSheet({
      title: `Active Stop: ${activeStop.title}`,
      subtitle: `${activeStop.windowLabel} · ${activeStop.areaLabel}`,
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar notice-emerald', text: 'Porch Dignity Cue (No Photos of Homes or Recipients)' }),
          el('div', { class: 'data-row' }, [el('span', { text: '1. Follow no-knock or porch-cooler preferences closely.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '2. Pack items neatly like a gift for a close friend.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '3. Offer warmth and a quick smile — skip unsolicited advice.' })])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Mark Dropped Off', onClick: () => { closeShell(true); markDroppedOff(); } }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close Cue', onClick: () => closeShell(true) })
      ]
    });
  };

  const bar = el('aside', {
    id: 'activeStopBar',
    class: 'active-stop-bar',
    role: 'region',
    'aria-label': 'Active delivery or ride stop'
  }, [
    el('div', { class: 'active-stop-copy' }, [
      el('strong', { text: activeStop.title }),
      el('small', { class: 'muted', text: `${activeStop.windowLabel} · Porch cue: pack like a gift, honor no-knock` })
    ]),
    el('div', { class: 'active-stop-actions' }, [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Porch Cue', onClick: openDignityCueSheet }),
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Dropped Off', onClick: markDroppedOff })
    ])
  ]);

  if (existing) existing.replaceWith(bar);
  else document.body.appendChild(bar);
  document.documentElement.classList.add('has-active-stop');
  return bar;
}
/**
 * Splice™ v27.0 — "Remind Me to Check In" .ics Generator with VALARM (Gate 107)
 * Avoids unreliable background setTimeout promises; hands off cleanly to device calendar.
 */
export function buildRemindMeToCheckInIcs({
  title = 'Remind Me to Check In — Church Neighbor',
  description = 'Warm coffee or quick porch hello (no pressure to reply).',
  startIso = new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  leadMinutes = 30
} = {}) {
  const fmt = iso => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const start = fmt(startIso);
  const end = fmt(new Date(new Date(startIso).getTime() + 30 * 60000).toISOString());
  const uid = `splice-checkin-${Date.now()}@splicetogether.com`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IHS Ventures LLC//Splice Care//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${String(title).replace(/[\r\n]/g, ' ')}`,
    `DESCRIPTION:${String(description).replace(/[\r\n]/g, ' ')}`,
    'BEGIN:VALARM',
    `TRIGGER:-PT${Math.max(5, Number(leadMinutes) || 30)}M`,
    'ACTION:DISPLAY',
    'DESCRIPTION:Remind Me to Check In',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

/**
 * Splice™ v27.0 — "Bring Someone With You" Share Helper (Gate 107)
 * Uses native navigator.share() when available, falling back to OS-aware sms: URI.
 */
export async function shareInviteWithFriend({
  title = 'Bring Someone With You',
  text = 'I am pitching in with our church family this week — want to come along?',
  url = typeof location !== 'undefined' ? location.href : 'https://www.splicetogether.com/'
} = {}) {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return { ok: true, method: 'native_share' };
    } catch { /* fall through to sms fallback */ }
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const sep = /iPhone|iPad|iPod/i.test(ua) ? '&' : '?';
  const smsHref = `sms:${sep}body=${encodeURIComponent(`${text} ${url}`)}`;
  if (typeof window !== 'undefined') window.open(smsHref, '_self');
  return { ok: true, method: 'sms_fallback', href: smsHref };
}

/**
 * Splice™ v27.0 — #fragment Token Scrub & Offline HMAC Nursery Pickup Verification (Gate 124)
 */
export function scrubUrlFragmentToken() {
  if (typeof window === 'undefined' || !window.location) return '';
  const rawFragment = String(window.location.hash || '').replace(/^#/, '').trim();
  if (rawFragment && typeof window.history?.replaceState === 'function') {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  return rawFragment;
}

export async function verifyOfflineNurseryHmacToken({ payload = '', signatureHex = '', secret = '' } = {}) {
  if (!payload || !signatureHex || !secret || !globalThis.crypto?.subtle) return false;
  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await globalThis.crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const expected = [...new Uint8Array(sigBuf)].map(b => b.toString(16).padStart(2, '0')).join('');
  return expected.length === signatureHex.length && expected === signatureHex.toLowerCase();
}
