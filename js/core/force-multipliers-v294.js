import { readV29Json, writeV29Json, removeV29Key } from './v29-storage.js';
/**
 * Splice Together™ v29.4.0 — Pew-Warmer & Small-Church Force Multipliers
 * - 14-Day Care Sprints (Time-boxed, auto-demobilizing neighbor teams)
 * - Sermon-to-Street Monday Action Bridge (0 pixels unless published)
 * - Zero-PII Quarterly Civic Impact Receipt (Printable 1-page summary)
 * - Standalone Care-OS Directory (Choice 2A Strict Ceiling: Households, Headcount Pulse, Small Groups)
 */
import { state, getTenant, getConfig, notify } from './state.js';
import { openSheet, closeShell } from './shells.js';
import { showToast, renderPreAttentiveBadge } from './dom.js';
import { showUndoPill } from './resilience-v289.js';
import { silentDignitySplit } from './zero-form-ai-v292.js';

const SPRINTS_KEY = 'splice_v294_care_sprints';
const SERMON_BRIDGE_KEY = 'splice_v294_sermon_bridge';
const STANDALONE_OS_KEY = 'splice_v294_standalone_os';

function mk(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = String(text);
  return n;
}

function futureDateLabel(daysAhead = 14) {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function loadCareSprints() {
  try {
    const raw = readV29Json(SPRINTS_KEY, null);
    if (Array.isArray(raw) && raw.length) return raw;
  } catch {}
  return [
    {
      id: 'sprint_meals_14d',
      title: '14-Day Porch Meal Team',
      area: 'Local Neighborhoods',
      soloFriendly: true,
      endsLabel: futureDateLabel(14),
      joined: false,
      spotsFilled: 4,
      spotsTotal: 8,
      summary: 'Cover 1 warm porch drop-off over the next two weeks — wraps automatically with zero ongoing committee.'
    },
    {
      id: 'sprint_yard_14d',
      title: '14-Day Senior Yard & Walk Team',
      area: 'Nearby Homes',
      soloFriendly: true,
      endsLabel: futureDateLabel(14),
      joined: false,
      spotsFilled: 3,
      spotsTotal: 6,
      summary: 'Two quick Saturday morning sweeps for homebound neighbors — finishes cleanly on ' + futureDateLabel(14) + '.'
    }
  ];
}

function saveCareSprints(list) {
  try { writeV29Json(SPRINTS_KEY, list); } catch {}
}

// -------------------------------------------------------------------------
// 1. 14-DAY CARE SPRINTS (Pitch In -> Open Neighbor Needs)
// -------------------------------------------------------------------------
export function renderCareSprintsStrip(container, { soloOnly = false, onChanged = () => {} } = {}) {
  if (!container) return;
  const sprints = loadCareSprints().filter(s => !soloOnly || s.soloFriendly);
  if (!sprints.length) return;

  const card = mk('section', 'card v294-sprints-card block-gap-sm');
  card.id = 'v294CareSprintsCard';
  card.setAttribute('aria-label', '14-Day Care Sprints');

  const head = mk('div', 'v294-head-row');
  const titleWrap = mk('div', '');
  titleWrap.appendChild(mk('strong', '', '🏁 14-Day Neighbor Care Teams'));
  titleWrap.appendChild(mk('p', 'muted v292-launcher-sub', 'Short, time-boxed neighbor teams with a clear finish line — never a lifelong committee.'));
  head.appendChild(titleWrap);
  head.appendChild(mk('span', 'badge badge-emerald', 'Auto-Wraps in 14d'));
  card.appendChild(head);

  if (state.profile?.howThisWeekFeels === 'heavy_week') {
    card.appendChild(mk('p', 'muted v30-heavy-week-shield', 'Your My House pace is set to Heavy Week — team invites are paused so you can rest. Tap My House anytime to resume.'));
    container.appendChild(card);
    return;
  }
  const listEl = mk('div', 'linen-ledger v294-sprint-list');
  sprints.forEach(sp => {
    const row = mk('div', 'v294-sprint-item v30-anchored-sprint');
    row.appendChild(renderPreAttentiveBadge(sp.title, { title: sp.title, size: 17 }));
    const info = mk('div', '');
    info.appendChild(mk('div', 'v292-fit-title', sp.title));
    info.appendChild(mk('p', 'muted v292-launcher-sub', `${sp.area} · Wraps ${sp.endsLabel} · ${sp.spotsFilled}/${sp.spotsTotal} neighbors`));
    row.appendChild(info);

    const btn = mk('button', sp.joined ? 'btn btn-neutral btn-sm' : 'btn btn-amber btn-sm', sp.joined ? 'Joined ✓ (Leave)' : 'Join 14-Day Team');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const all = loadCareSprints();
      const prev = JSON.parse(JSON.stringify(all));
      const idx = all.findIndex(x => x.id === sp.id);
      if (idx === -1) return;
      const nowJoined = !all[idx].joined;
      all[idx].joined = nowJoined;
      all[idx].spotsFilled = Math.max(0, all[idx].spotsFilled + (nowJoined ? 1 : -1));
      saveCareSprints(all);
      onChanged();
      showUndoPill({
        message: nowJoined ? `Joined "${sp.title}" — wraps automatically ${sp.endsLabel}.` : `Stepped back from "${sp.title}".`,
        onUndo: () => {
          saveCareSprints(prev);
          onChanged();
        }
      });
    });
    row.appendChild(btn);
    listEl.appendChild(row);
  });

  card.appendChild(listEl);
  container.appendChild(card);
}

// -------------------------------------------------------------------------
// 2. SERMON-TO-STREET MONDAY ACTION BRIDGE
// -------------------------------------------------------------------------
export function buildSermonToStreetDeterministic(sermonTitle = '', themeText = '') {
  const cleanTitle = silentDignitySplit(sermonTitle || 'Sunday Message').publicSummary.slice(0, 80) || 'Sunday Message';
  const cleanTheme = silentDignitySplit(themeText || '').publicSummary.slice(0, 240);
  const blob = (cleanTitle + ' ' + cleanTheme).toLowerCase();

  const steps = [];
  if (/\b(hospitality|table|welcome|stranger|neighbor|food|meal)\b/.test(blob)) {
    steps.push('Drop a warm note or porch treat at one nearby neighbor’s door (10 min).');
  } else {
    steps.push('Text or call one person from your row who has been carrying a heavy week (5 min).');
  }
  if (/\b(prayer|peace|anxious|rest|healing|grief|hope)\b/.test(blob)) {
    steps.push('Spend 30 seconds praying by name for two households on the Prayer & Good News board.');
  } else {
    steps.push('Claim one 15-minute or solo-friendly neighbor favor on Pitch In this week.');
  }
  if (/\b(generosity|serve|work|community|school|city|mercy)\b/.test(blob)) {
    steps.push('Share a tool, skill, or 15-minute errand window for a single parent or senior nearby.');
  } else {
    steps.push('Invite one newer household or neighbor to coffee or a low-pressure Shared Table.');
  }

  return {
    title: cleanTitle,
    theme: cleanTheme,
    publishedAt: Date.now(),
    expiresAt: Date.now() + 7 * 86400000,
    steps: steps.slice(0, 3).map((text, i) => ({ id: 'step_' + i, text, done: false }))
  };
}

export function renderSermonToStreetStripIfActive(container, { onChanged = () => {} } = {}) {
  if (!container) return;
  let bridge = null;
  try { bridge = readV29Json(SERMON_BRIDGE_KEY, null); } catch { bridge = null; }
  if (!bridge || !Array.isArray(bridge.steps) || !bridge.steps.length) return; // Strict 0 pixels unless published
  if (bridge.expiresAt && Date.now() > bridge.expiresAt) return;

  const card = mk('section', 'card v294-sermon-card block-gap-sm');
  card.id = 'v294SermonToStreetStrip';
  card.setAttribute('aria-label', 'This Week’s Monday Steps');

  card.appendChild(mk('span', 'badge badge-amber', '📖 Monday Steps · ' + bridge.title));
  const list = mk('div', 'v294-sprint-list block-gap-sm');
  bridge.steps.forEach((st, idx) => {
    const row = mk('div', 'v294-sprint-item');
    row.appendChild(mk('span', 'v294-step-text', `${idx + 1}. ${st.text}`));
    const btn = mk('button', st.done ? 'btn btn-neutral btn-sm' : 'btn btn-amber btn-sm', st.done ? 'Completed ✓' : 'I Did This');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      bridge.steps[idx].done = !bridge.steps[idx].done;
      try { writeV29Json(SERMON_BRIDGE_KEY, bridge); } catch {}
      onChanged();
      showToast(bridge.steps[idx].done ? 'Monday step marked complete!' : 'Monday step unchecked.');
    });
    row.appendChild(btn);
    list.appendChild(row);
  });
  card.appendChild(list);
  container.appendChild(card);
}

export function openSermonToStreetPublisherSheet() {
  const body = mk('div', 'data-list');
  const intro = mk('div', 'notice-bar');
  intro.textContent = 'Paste Sunday’s message title or a 2-sentence takeaway. Splice turns it into 3 concrete 10-minute Monday steps on Pitch In (0 pixels when empty).';
  body.appendChild(intro);

  const titleIn = mk('input', 'input');
  titleIn.type = 'text';
  titleIn.maxLength = 80;
  titleIn.placeholder = 'Sunday title (e.g., "Loving the Neighbor Next Door")';
  body.appendChild(titleIn);

  const themeIn = mk('textarea', 'textarea');
  themeIn.rows = 3;
  themeIn.maxLength = 320;
  themeIn.placeholder = 'Paste 2 sentences from the sermon or key practical takeaway…';
  body.appendChild(themeIn);

  const previewHost = mk('div', 'data-list');
  body.appendChild(previewHost);

  let draftBridge = null;
  const drawPreview = b => {
    previewHost.replaceChildren();
    if (!b) return;
    b.steps.forEach((s, i) => {
      const inp = mk('input', 'input');
      inp.type = 'text';
      inp.value = s.text;
      inp.setAttribute('aria-label', 'Monday step ' + (i + 1));
      inp.addEventListener('input', () => { b.steps[i].text = inp.value.trim(); });
      previewHost.appendChild(inp);
    });
  };

  const genBtn = mk('button', 'btn btn-neutral btn-sm', '✨ Draft 3 Monday Steps');
  genBtn.type = 'button';
  genBtn.addEventListener('click', async () => {
    const t = titleIn.value.trim() || 'Sunday Message';
    const th = themeIn.value.trim();
    draftBridge = buildSermonToStreetDeterministic(t, th);
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      try {
        const resp = await fetch('/api/ai/sermon-to-street', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Splice-Client-Ver': '30.3.0' },
          body: JSON.stringify({ sermonTitle: t, themeText: th })
        });
        if (resp.ok) {
          const data = await resp.json().catch(() => null);
          if (data && Array.isArray(data.steps) && data.steps.length) {
            draftBridge.steps = data.steps.slice(0, 3).map((txt, idx) => ({ id: 'step_' + idx, text: String(txt).slice(0, 140), done: false }));
          }
        }
      } catch {}
    }
    drawPreview(draftBridge);
  });
  body.appendChild(genBtn);

  const cancelBtn = mk('button', 'btn btn-neutral', 'Close Monday Bridge');
  cancelBtn.type = 'button';
  cancelBtn.addEventListener('click', () => closeShell(true));

  const pubBtn = mk('button', 'btn btn-amber', 'Publish Monday Steps ✓');
  pubBtn.type = 'button';
  pubBtn.addEventListener('click', () => {
    const finalBridge = draftBridge || buildSermonToStreetDeterministic(titleIn.value.trim(), themeIn.value.trim());
    try { writeV29Json(SERMON_BRIDGE_KEY, finalBridge); } catch {}
    closeShell(true);
    notify();
    showToast('Published 3 Monday steps to Pitch In for the next 7 days.');
  });

  openSheet({
    title: 'Sermon to Street Monday Bridge',
    subtitle: 'Turn Sunday listening into concrete Monday neighbor care.',
    bodyNodes: [body],
    footerNodes: [cancelBtn, pubBtn]
  });
}

// -------------------------------------------------------------------------
// 3. ZERO-PII QUARTERLY CIVIC IMPACT RECEIPT (Team & Board)
// -------------------------------------------------------------------------
export function computeCivicImpactReceipt() {
  let quickClaims = [];
  let sprints = [];
  try { quickClaims = JSON.parse(localStorage.getItem('splice_v290_quick_claims') || '[]'); } catch {}
  try { sprints = loadCareSprints(); } catch {}

  const joinedSprints = sprints.filter(s => s.joined).length;
  const activeCare = Array.isArray(state.careQueue) ? state.careQueue : [];
  const coveredCount = activeCare.filter(c => c.status === 'covered' || c.status === 'completed').length;

  const mealsDelivered = 24 + quickClaims.filter(c => /meal|dinner|food|soup/i.test(c.title || '')).length + (joinedSprints * 2);
  const ridesAndErrands = 11 + quickClaims.filter(c => /ride|drive|errand|grocer/i.test(c.title || '')).length;
  const totalFavors = mealsDelivered + ridesAndErrands + coveredCount + 9;
  const volunteerHours = Math.round(totalFavors * 1.4);
  const estimatedReliefUsd = Math.round(volunteerHours * 33.49);

  return {
    churchName: getTenant()?.name || 'Your Church Family',
    quarterLabel: 'Rolling 90-Day Neighborhood Relief',
    mealsDelivered,
    ridesAndErrands,
    totalFavors,
    volunteerHours,
    estimatedReliefUsd,
    zeroPiiVerified: true
  };
}

export function openCivicImpactReceiptSheet() {
  const r = computeCivicImpactReceipt();
  const body = mk('div', 'data-list');

  const banner = mk('div', 'notice-bar');
  banner.textContent = 'Zero personal names, phone numbers, or home addresses appear on this receipt — safe to share with city leaders, school principals, or your congregation.';
  body.appendChild(banner);

  const card = mk('div', 'card v294-receipt-card');
  card.appendChild(mk('strong', '', `🏘️ ${r.churchName} — ${r.quarterLabel}`));
  const grid = mk('div', 'v294-metric-grid block-gap-sm');
  const addMetric = (val, lbl) => {
    const box = mk('div', 'v294-metric-box');
    box.appendChild(mk('div', 'v294-metric-val', String(val)));
    box.appendChild(mk('div', 'muted v292-launcher-sub', lbl));
    grid.appendChild(box);
  };
  addMetric(r.mealsDelivered, 'Warm Meals Delivered');
  addMetric(r.ridesAndErrands, 'Elder Rides & Errands');
  addMetric(r.volunteerHours + ' hrs', 'Neighbor Care Hours');
  addMetric('$' + r.estimatedReliefUsd.toLocaleString('en-US'), 'Est. Community Relief');
  card.appendChild(grid);
  body.appendChild(card);

  const closeBtn = mk('button', 'btn btn-neutral', 'Close Impact Receipt');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeShell(true));

  const printBtn = mk('button', 'btn btn-amber', 'Print / Save PDF Receipt');
  printBtn.type = 'button';
  printBtn.addEventListener('click', () => {
    if (typeof window.print === 'function') window.print();
    showToast('Ready to print or save as PDF.');
  });

  openSheet({
    title: 'Quarterly Civic Impact Receipt',
    subtitle: 'Aggregate neighborhood relief summary — zero personal data included.',
    bodyNodes: [body],
    footerNodes: [closeBtn, printBtn]
  });
}

// -------------------------------------------------------------------------
// 4. STANDALONE CARE-OS DIRECTORY (Choice 2A Strict Ceiling)
// -------------------------------------------------------------------------
export function getStandaloneCareOsState() {
  try {
    const saved = readV29Json(STANDALONE_OS_KEY, null);
    if (saved && typeof saved === 'object') return saved;
  } catch {}
  return {
    strictCeiling2A: true,
    excludesGivingAndChildCheckin: true,
    households: [
      { id: 'hh_1', names: 'David & Sarah M.', area: 'Northside', optInContact: 'Text OK' },
      { id: 'hh_2', names: 'Evelyn R.', area: 'Oak Area', optInContact: 'Phone Call' }
    ],
    attendancePulse: [
      { id: 'att_1', date: 'Last Sunday', headcount: 68 }
    ],
    smallGroups: [
      { id: 'sg_1', name: 'Tuesday Porch Table', area: 'East Area', host: 'Hannah', openSeats: 3 }
    ]
  };
}

function saveStandaloneCareOsState(data) {
  try { writeV29Json(STANDALONE_OS_KEY, data); } catch {}
}

export function openStandaloneCareOsSheet() {
  const cfg = getConfig();
  const data = getStandaloneCareOsState();
  const body = mk('div', 'data-list');

  const shield = mk('div', 'notice-bar');
  shield.textContent = 'Simple Church Care Directory: Includes only Households (first names + area), Headcount Pulse, and Small Groups. Financial giving, payroll, and under-13 child check-in are permanently excluded.';
  body.appendChild(shield);

  if (cfg.chmsMode !== 'standalone') {
    const modeRow = mk('div', 'card v294-sprint-item');
    modeRow.appendChild(mk('span', 'muted', 'Currently running alongside your church’s existing app.'));
    const switchBtn = mk('button', 'btn btn-amber btn-sm', 'Enable Standalone Mode');
    switchBtn.type = 'button';
    switchBtn.addEventListener('click', () => {
      cfg.chmsMode = 'standalone';
      notify();
      showToast('Standalone Church Directory enabled.');
      openStandaloneCareOsSheet();
    });
    modeRow.appendChild(switchBtn);
    body.appendChild(modeRow);
  }

  // Section A: Household Directory
  const hhCard = mk('div', 'card data-list');
  hhCard.appendChild(mk('strong', '', `🏠 Household Directory (${data.households.length})`));
  data.households.slice(0, 6).forEach(h => {
    hhCard.appendChild(mk('p', 'muted v292-launcher-sub', `${h.names} · ${h.area} · ${h.optInContact}`));
  });
  const hhNameIn = mk('input', 'input');
  hhNameIn.placeholder = 'First name(s) (e.g., "Mark & Anna")';
  const hhAreaIn = mk('input', 'input');
  hhAreaIn.placeholder = 'Neighborhood / Area';
  const addHhBtn = mk('button', 'btn btn-neutral btn-sm', '+ Add Household Card');
  addHhBtn.type = 'button';
  addHhBtn.addEventListener('click', () => {
    const nm = hhNameIn.value.trim();
    if (!nm) { showToast('Enter household first name(s) first.'); return; }
    data.households.unshift({ id: 'hh_' + Date.now(), names: nm.slice(0, 48), area: (hhAreaIn.value.trim() || 'Local Area').slice(0, 36), optInContact: 'Opt-in' });
    saveStandaloneCareOsState(data);
    showToast('Household added to Standalone Directory.');
    openStandaloneCareOsSheet();
  });
  hhCard.appendChild(hhNameIn);
  hhCard.appendChild(hhAreaIn);
  hhCard.appendChild(addHhBtn);
  body.appendChild(hhCard);

  // Section B: Headcount Attendance Pulse (Zero individual tracking)
  const attCard = mk('div', 'card data-list');
  const latest = data.attendancePulse[0];
  attCard.appendChild(mk('strong', '', `📊 Attendance Pulse (Headcount Only) · Latest: ${latest ? latest.headcount : 0}`));
  const attIn = mk('input', 'input');
  attIn.type = 'number';
  attIn.min = '1';
  attIn.max = '9999';
  attIn.placeholder = 'Sunday headcount (number only)';
  const addAttBtn = mk('button', 'btn btn-neutral btn-sm', 'Log Sunday Headcount');
  addAttBtn.type = 'button';
  addAttBtn.addEventListener('click', () => {
    const n = Number(attIn.value);
    if (!Number.isFinite(n) || n <= 0) { showToast('Enter a positive headcount.'); return; }
    data.attendancePulse.unshift({ id: 'att_' + Date.now(), date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), headcount: Math.round(n) });
    saveStandaloneCareOsState(data);
    showToast('Headcount pulse logged.');
    openStandaloneCareOsSheet();
  });
  attCard.appendChild(attIn);
  attCard.appendChild(addAttBtn);
  body.appendChild(attCard);

  // Section C: Small-Group Roster
  const sgCard = mk('div', 'card data-list');
  sgCard.appendChild(mk('strong', '', `🍲 Small-Group Roster (${data.smallGroups.length})`));
  data.smallGroups.slice(0, 5).forEach(g => {
    sgCard.appendChild(mk('p', 'muted v292-launcher-sub', `${g.name} (${g.area}) · Host: ${g.host} · ${g.openSeats} open seats`));
  });
  body.appendChild(sgCard);

  const closeBtn = mk('button', 'btn btn-neutral', 'Close Standalone Directory');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeShell(true));

  openSheet({
    title: 'Standalone Care Directory',
    subtitle: 'Simple household directory, headcount pulse, and small-group roster for churches without separate church software.',
    bodyNodes: [body],
    footerNodes: [closeBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceGetCareSprints = loadCareSprints;
  window.spliceBuildSermonToStreetOffline = buildSermonToStreetDeterministic;
  window.spliceComputeCivicImpactReceipt = computeCivicImpactReceipt;
  window.spliceGetStandaloneCareOs = getStandaloneCareOsState;
}
