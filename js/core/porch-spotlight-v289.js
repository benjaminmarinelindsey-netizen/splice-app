/**
 * Splice Together™ v28.9.0 — 2-Slot Dynamic Porch Arbiter & Pastor's Front-Porch Spotlight
 */
import { state, getTenant, getConfig } from './state.js';
import { getCorrectedNow, isSteadyScreenMode, showUndoPill } from './resilience-v289.js';

function storageKey(prefix) {
  return prefix + '_' + (state.tenantId || 'default');
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

function safeHref(url) {
  const s = String(url || '').trim();
  return /^https?:\/\//i.test(s) ? s : '';
}

function computeExpiry(durationKey) {
  const now = getCorrectedNow();
  if (durationKey === '24h') return now + 24 * 60 * 60 * 1000;
  if (durationKey === 'sunday') {
    const d = new Date(now);
    const daysUntilSun = (7 - d.getDay()) % 7;
    d.setDate(d.getDate() + (daysUntilSun === 0 && d.getHours() >= 20 ? 7 : daysUntilSun));
    d.setHours(21, 0, 0, 0);
    return d.getTime();
  }
  return now + 7 * 24 * 60 * 60 * 1000;
}

export function getActiveSpotlights() {
  const now = getCorrectedNow();
  const list = readJson(storageKey('splice_v289_spotlights'), []);
  const live = Array.isArray(list) ? list.filter(item => item && Number(item.expiresAt) > now) : [];
  if (live.length !== list.length) writeJson(storageKey('splice_v289_spotlights'), live);
  return live;
}

export function saveSpotlights(list) {
  writeJson(storageKey('splice_v289_spotlights'), Array.isArray(list) ? list : []);
}

function getAckMap() {
  return readJson(storageKey('splice_v289_spotlight_ack'), {});
}

function ackSpotlight(id) {
  const ack = getAckMap();
  if (!ack[id]) {
    ack[id] = getCorrectedNow();
    writeJson(storageKey('splice_v289_spotlight_ack'), ack);
    const list = getActiveSpotlights();
    const hit = list.find(x => x.id === id);
    if (hit) {
      hit.gotItCount = (Number(hit.gotItCount) || 0) + 1;
      saveSpotlights(list);
    }
  }
}

function isWeekendServiceWindow() {
  const d = new Date(getCorrectedNow());
  const day = d.getDay();
  const hr = d.getHours();
  return (day === 6 && hr >= 16) || (day === 0 && hr < 13);
}

function mk(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

function formatExpiryLabel(expiresAt) {
  const diffHr = Math.max(1, Math.round((Number(expiresAt) - getCorrectedNow()) / 3600000));
  if (diffHr < 24) return 'Expires in ~' + diffHr + 'h';
  const days = Math.max(1, Math.round(diffHr / 24));
  return 'Expires in ~' + days + 'd';
}

export function renderPorchSlotA(container, { onOpenMyHouse, onOpenCommitment } = {}) {
  if (!container) return;
  const active = getActiveSpotlights();
  const safety = active.find(x => x.tier === 'safety');

  if (safety) {
    const bar = mk('div', 'v289-slot-a v289-slot-safety');
    bar.setAttribute('role', 'alert');
    const copy = mk('div', 'v289-slot-copy');
    copy.appendChild(mk('strong', '', '⚠️ ' + safety.title));
    if (safety.body) copy.appendChild(mk('span', 'muted', ' — ' + safety.body));
    bar.appendChild(copy);

    if (safety.actionType === 'url' && safeHref(safety.actionUrl)) {
      const a = mk('a', 'btn btn-amber btn-sm', safety.actionLabel || 'Details →');
      a.href = safeHref(safety.actionUrl);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      bar.appendChild(a);
    }
    container.appendChild(bar);
    return;
  }

  const upcoming = (state.myUpcoming || []).find(u => u && u.status === 'active' && Number(u.daysOut) <= 2);
  if (upcoming) {
    const bar = mk('div', 'v289-slot-a');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Upcoming care commitment');
    const copy = mk('div', 'v289-slot-copy');
    copy.appendChild(mk('strong', '', '📅 Coming Up: ' + (upcoming.title || upcoming.label || 'Scheduled Care Stop')));
    if (upcoming.when) copy.appendChild(mk('span', 'muted', ' · ' + upcoming.when));
    bar.appendChild(copy);

    const btn = mk('button', 'btn btn-neutral btn-sm', 'Details →');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      if (typeof onOpenCommitment === 'function') onOpenCommitment(upcoming);
      else if (typeof onOpenMyHouse === 'function') onOpenMyHouse(upcoming);
    });
    bar.appendChild(btn);
    container.appendChild(bar);
  }
}

export function renderPorchSlotB(container, { openNeeds = [], onJumpPitchIn, onJumpTogether, onRerender } = {}) {
  if (!container) return;
  const steady = isSteadyScreenMode();
  const ack = getAckMap();
  const spotlights = getActiveSpotlights().filter(x => x.tier !== 'safety' && !ack[x.id]);
  const tenant = getTenant();
  const cfg = getConfig();

  if (spotlights.length > 0) {
    const primary = spotlights[0];
    const extra = spotlights.slice(1);
    const card = mk('section', 'card v289-slot-b v289-spotlight-card');
    card.setAttribute('aria-label', 'Church Front-Porch Spotlight');

    const head = mk('div', 'v289-spot-head');
    head.appendChild(mk('span', 'badge badge-amber', '📣 From ' + (tenant?.name || 'Your Church')));
    head.appendChild(mk('span', 'muted v289-spot-exp', formatExpiryLabel(primary.expiresAt)));
    card.appendChild(head);

    card.appendChild(mk('h3', 'v289-spot-title', primary.title));
    if (primary.body) card.appendChild(mk('p', 'v289-spot-body', primary.body));

    const actions = mk('div', 'v289-spot-actions');
    if (primary.actionType === 'pitchin' && typeof onJumpPitchIn === 'function') {
      const act = mk('button', 'btn btn-amber btn-sm', primary.actionLabel || 'See How to Pitch In →');
      act.type = 'button';
      act.addEventListener('click', () => onJumpPitchIn());
      actions.appendChild(act);
    } else if (primary.actionType === 'together' && typeof onJumpTogether === 'function') {
      const act = mk('button', 'btn btn-amber btn-sm', primary.actionLabel || 'Open Together →');
      act.type = 'button';
      act.addEventListener('click', () => onJumpTogether());
      actions.appendChild(act);
    } else if (primary.actionType === 'url' && safeHref(primary.actionUrl)) {
      const act = mk('a', 'btn btn-amber btn-sm', primary.actionLabel || 'Open Link →');
      act.href = safeHref(primary.actionUrl);
      act.target = '_blank';
      act.rel = 'noopener noreferrer';
      actions.appendChild(act);
    }

    const gotIt = mk('button', 'btn btn-neutral btn-sm', 'Got It ✓');
    gotIt.type = 'button';
    gotIt.addEventListener('click', () => {
      ackSpotlight(primary.id);
      if (typeof onRerender === 'function') onRerender();
    });
    actions.appendChild(gotIt);
    card.appendChild(actions);

    if (extra.length > 0) {
      const det = document.createElement('details');
      det.className = 'v289-spot-overflow';
      det.appendChild(mk('summary', '', 'Also this week (' + extra.length + ' more)'));
      for (const item of extra) {
        const row = mk('div', 'v289-spot-overflow-row');
        row.appendChild(mk('strong', '', item.title));
        if (item.body) row.appendChild(mk('span', 'muted', ' — ' + item.body));
        det.appendChild(row);
      }
      card.appendChild(det);
    }

    container.appendChild(card);
  } else if (!steady) {
    const firstOpen = (openNeeds || []).find(nd => nd && nd.status !== 'claimed' && nd.status !== 'completed');
    if (isWeekendServiceWindow()) {
      const card = mk('section', 'card v289-slot-b');
      card.appendChild(mk('span', 'badge badge-harbor', '⛪ This Sunday'));
      card.appendChild(mk('h3', 'v289-spot-title', (tenant?.name || 'Your Church') + ' Worship & Gathering'));
      card.appendChild(mk('p', 'muted v289-spot-body', cfg.serviceTimes || 'Check Together for Sunday rhythms, rides, and welcome tables.'));
      if (typeof onJumpTogether === 'function') {
        const btn = mk('button', 'btn btn-neutral btn-sm', 'View Sunday & Together →');
        btn.type = 'button';
        btn.addEventListener('click', () => onJumpTogether());
        card.appendChild(btn);
      }
      container.appendChild(card);
    } else if (firstOpen && typeof onJumpPitchIn === 'function') {
      const card = mk('section', 'card v289-slot-b');
      const head = mk('div', 'v289-spot-head');
      head.appendChild(mk('span', 'badge badge-emerald', '🤝 15-Min Neighbor Bridge'));
      if (firstOpen.when) head.appendChild(mk('span', 'muted v289-spot-exp', firstOpen.when));
      card.appendChild(head);
      card.appendChild(mk('h3', 'v289-spot-title', firstOpen.title || firstOpen.label || 'A neighbor nearby could use a quick hand'));
      const btn = mk('button', 'btn btn-neutral btn-sm', 'Take a Look in Pitch In →');
      btn.type = 'button';
      btn.addEventListener('click', () => onJumpPitchIn());
      card.appendChild(btn);
      container.appendChild(card);
    }
  }

  if (!steady && typeof onJumpTogether === 'function') {
    const echo = mk('button', 'v289-warmth-echo');
    echo.type = 'button';
    echo.textContent = '💛 Neighbors are showing up this week · Read a thank-you →';
    echo.addEventListener('click', () => onJumpTogether());
    container.appendChild(echo);
  }
}

export function renderLeaderSpotlightPublisher(container, { onChanged } = {}) {
  if (!container) return;
  const active = getActiveSpotlights();
  const card = mk('section', 'card v289-publisher-card block-gap-md');
  card.setAttribute('aria-label', 'Front-Porch Spotlight Publisher');

  const head = mk('div', 'card-head');
  const headText = mk('div', '');
  headText.appendChild(mk('h3', '', '📣 Front-Porch Spotlight'));
  headText.appendChild(mk('p', 'muted', 'Highlight 1 timely church message, event, or safety alert on the Porch with automatic expiry.'));
  head.appendChild(headText);
  card.appendChild(head);

  if (active.length > 0) {
    const listWrap = mk('div', 'data-list block-gap-sm');
    for (const item of active) {
      const row = mk('div', 'data-row v289-pub-row');
      const info = mk('div', '');
      info.appendChild(mk('strong', '', (item.tier === 'safety' ? '⚠️ ' : '📣 ') + item.title));
      const meta = (item.audience || 'Whole Church') + ' · ' + formatExpiryLabel(item.expiresAt) + ' · ' + (Number(item.gotItCount) || 0) + ' tapped Got It';
      info.appendChild(mk('div', 'muted', meta));
      row.appendChild(info);

      const rm = mk('button', 'btn btn-neutral btn-sm', 'Remove');
      rm.type = 'button';
      rm.addEventListener('click', () => {
        const prev = getActiveSpotlights();
        saveSpotlights(prev.filter(x => x.id !== item.id));
        if (typeof onChanged === 'function') onChanged();
        showUndoPill({
          message: 'Spotlight removed from Porch.',
          onUndo: () => {
            saveSpotlights(prev);
            if (typeof onChanged === 'function') onChanged();
          }
        });
      });
      row.appendChild(rm);
      listWrap.appendChild(row);
    }
    card.appendChild(listWrap);
  }

  const det = document.createElement('details');
  det.className = 'v289-pub-composer';
  det.appendChild(mk('summary', 'btn btn-amber btn-sm', '+ Publish to Front Porch'));

  const form = mk('form', 'v289-pub-form');
  const titleIn = mk('input', 'input');
  titleIn.type = 'text';
  titleIn.maxLength = 90;
  titleIn.required = true;
  titleIn.placeholder = 'Headline (e.g., Sunday Snow Schedule or Easter Meal Prep)';

  const bodyIn = mk('textarea', 'textarea');
  bodyIn.rows = 2;
  bodyIn.maxLength = 220;
  bodyIn.placeholder = 'Short 1–2 sentence detail neighbors should know...';

  const tierSel = mk('select', 'input');
  [
    ['spotlight', 'Front-Porch Spotlight (Below 4 Doors)'],
    ['safety', 'Urgent Safety / Weather Alert (Above 4 Doors)']
  ].forEach(([v, l]) => {
    const o = mk('option', '', l);
    o.value = v;
    tierSel.appendChild(o);
  });

  const durSel = mk('select', 'input');
  [
    ['sunday', 'Auto-Expire: Through Sunday'],
    ['24h', 'Auto-Expire: 24 Hours'],
    ['7d', 'Auto-Expire: 7 Days']
  ].forEach(([v, l]) => {
    const o = mk('option', '', l);
    o.value = v;
    durSel.appendChild(o);
  });

  const actSel = mk('select', 'input');
  [
    ['none', '1-Tap Action: None (Info Only)'],
    ['pitchin', '1-Tap Action: Jump to Pitch In'],
    ['together', '1-Tap Action: Jump to Together'],
    ['url', '1-Tap Action: Custom https:// Link']
  ].forEach(([v, l]) => {
    const o = mk('option', '', l);
    o.value = v;
    actSel.appendChild(o);
  });

  const urlIn = mk('input', 'input');
  urlIn.type = 'url';
  urlIn.placeholder = 'https://yourchurch.org/... (optional)';
  urlIn.hidden = true;
  actSel.addEventListener('change', () => { urlIn.hidden = actSel.value !== 'url'; });

  const submitBtn = mk('button', 'btn btn-amber', 'Publish to Porch Now');
  submitBtn.type = 'submit';

  form.appendChild(titleIn);
  form.appendChild(bodyIn);
  const rowSelects = mk('div', 'v289-pub-grid');
  rowSelects.appendChild(tierSel);
  rowSelects.appendChild(durSel);
  rowSelects.appendChild(actSel);
  form.appendChild(rowSelects);
  form.appendChild(urlIn);
  form.appendChild(submitBtn);

  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const title = titleIn.value.trim();
    if (!title) return;
    const prev = getActiveSpotlights();
    const nextItem = {
      id: 'spot_' + Date.now(),
      title,
      body: bodyIn.value.trim(),
      tier: tierSel.value,
      audience: 'Whole Church',
      actionType: actSel.value,
      actionUrl: actSel.value === 'url' ? safeHref(urlIn.value) : '',
      expiresAt: computeExpiry(durSel.value),
      gotItCount: 0,
      createdAt: getCorrectedNow()
    };
    saveSpotlights([nextItem, ...prev]);
    if (typeof onChanged === 'function') onChanged();
    showUndoPill({
      message: 'Published to Front Porch (' + formatExpiryLabel(nextItem.expiresAt) + ').',
      onUndo: () => {
        saveSpotlights(prev);
        if (typeof onChanged === 'function') onChanged();
      }
    });
  });

  det.appendChild(form);
  card.appendChild(det);
  container.appendChild(card);
}
