/**
 * Splice Together™ v29.2.0 — Zero-Form Care & Quiet Fair-Match
 * - Single-Sentence Multi-Intent Unfolding (Editable Human-Approved Drafts)
 * - Silent Dignity Auto-Splitter (Scrubs phones, emails, addresses & medical details)
 * - Quiet Fair-Match Highlight (Honors skills, pace, Heavy Week & Quiet Week)
 * - No-Overreach AI-Offline Gate (Deterministic offline engine + Safe Harbor wall)
 */
import { state } from './state.js';
import { openSheet, closeShell } from './shells.js';
import { showToast } from './dom.js';
import { showUndoPill } from './resilience-v289.js';

const UNFOLD_DRAFTS_KEY = 'splice_v292_unfolded_drafts';

const SAFE_HARBOR_RE = /\b(safe\s*harbor|domestic\s*(violence|abuse)|abusive|hit\s*me|hurt\s*myself|suicide|self[- ]?harm|clergy\s*private|private\s*pastor|restraining\s*order)\b/i;
const MEDICAL_DETAIL_RE = /\b(cancer|chemo(?:therapy)?|radiation|biopsy|tumor|miscarriage|pregnan(?:t|cy)|postpartum|depression|anxiety|bipolar|ptsd|autism|adhd|dementia|alzheimer(?:s)?|addiction|rehab|psychiatric|mental\s+health|therapy|counseling|diabetes|dialysis|stroke|seizure|asthma|hospice|hospitalized|icu|er\s+visit|diagnosis|diagnosed|prescription|medication|fracture|knee\s+surgery|heart\s+surgery|hip\s+replacement|surgery)\b/gi;
const DAY_HINT_RE = /\b(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|this\s+week|next\s+week)\b/i;

function mk(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = String(text);
  return n;
}

export function silentDignitySplit(rawText) {
  const original = String(rawText || '').trim();
  const publicSummary = original
    .replace(/\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g, '[hidden]')
    .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[phone hidden]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email hidden]')
    .replace(/\b\d{2,5}\s+[A-Za-z0-9.'-]+\s+(?:St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Ln|Lane|Blvd|Ct|Court|Way|Pl|Place)\b/gi, '[address hidden]')
    .replace(MEDICAL_DETAIL_RE, 'health recovery')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { publicSummary, privateCareLeadNote: original };
}

export function unfoldSentenceDeterministic(rawSentence) {
  const text = String(rawSentence || '').trim();
  if (!text) {
    return { ok: false, safeHarborBoundary: false, source: 'deterministic_offline', drafts: [] };
  }

  // Hard No-Overreach Gate: never draft or call AI on Safe Harbor / crisis / clergy-private inputs
  if (SAFE_HARBOR_RE.test(text)) {
    return {
      ok: true,
      safeHarborBoundary: true,
      source: 'no_overreach_guard',
      drafts: [],
      guidance: 'This sounds private or urgent. Splice keeps sensitive and safety situations completely human—please open Private Pastor Talk or Urgent Crisis Guides directly.'
    };
  }

  const { publicSummary, privateCareLeadNote } = silentDignitySplit(text);
  const dayMatch = text.match(DAY_HINT_RE);
  const whenHint = dayMatch ? dayMatch[0].replace(/^\w/, c => c.toUpperCase()) : 'This Week';

  const drafts = [];
  const addDraft = (category, badge, title) => {
    drafts.push({
      id: 'unf_' + category + '_' + Date.now() + '_' + drafts.length,
      category,
      badge,
      title,
      when: whenHint,
      publicSummary: publicSummary || title,
      privateCareLeadNote
    });
  };

  if (/\b(meal|meals|dinner|dinners|lunch|food|grocer|groceries|supper|cook|lasagna|soup)\b/i.test(text)) {
    addDraft('meals', '🍲 Meal Drop-Off', 'Warm meal porch drop-off');
  }
  if (/\b(ride|rides|drive|pt|physical\s*therapy|appointment|doctor|clinic|airport|car|pick\s*up)\b/i.test(text)) {
    addDraft('rides', '🚗 Neighbor Ride', 'Ride to appointment');
  }
  if (/\b(snow|shovel|mow|lawn|yard|leaf|leaves|gutter|repair|fix|move|furniture|handyman)\b/i.test(text)) {
    addDraft('home', '🧰 Home & Yard', 'Practical home or yard hand');
  }
  if (/\b(kid|kids|child|children|babysit|watch\s+the|school\s+run|carpool)\b/i.test(text)) {
    addDraft('family', '💛 Family Hand', 'Short-window family help');
  }
  if (/\b(pray|prayer|prayers|healing|peace)\b/i.test(text)) {
    addDraft('prayer', '🕯️ Prayer Request', 'Pray with our household');
  }

  if (!drafts.length) {
    addDraft('practical', '🤝 Neighbor Care', 'Practical neighbor hand');
  }

  return {
    ok: true,
    safeHarborBoundary: false,
    source: 'deterministic_offline',
    drafts
  };
}

export async function unfoldSentenceHybrid(rawSentence) {
  const local = unfoldSentenceDeterministic(rawSentence);
  if (!local.ok || local.safeHarborBoundary) return local;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return local;

  const { publicSummary } = silentDignitySplit(rawSentence);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;
  try {
    const resp = await fetch('/api/ai/unfold-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Splice-Client-Ver': '29.2.1' },
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({ scrubbedText: publicSummary })
    });
    if (timer) clearTimeout(timer);
    if (!resp.ok) return local;
    const data = await resp.json().catch(() => null);
    if (data && data.safeHarborBoundary) {
      return { ...local, safeHarborBoundary: true, drafts: [], source: 'no_overreach_guard', guidance: data.guidance || local.guidance };
    }
    if (data && Array.isArray(data.drafts) && data.drafts.length) {
      const merged = data.drafts.slice(0, 4).map((d, idx) => ({
        id: 'unf_edge_' + Date.now() + '_' + idx,
        category: String(d.category || local.drafts[idx]?.category || 'practical').slice(0, 24),
        badge: String(d.badge || local.drafts[idx]?.badge || '🤝 Neighbor Care').slice(0, 32),
        title: String(d.title || local.drafts[idx]?.title || 'Practical neighbor hand').slice(0, 80),
        when: String(d.when || local.drafts[idx]?.when || 'This Week').slice(0, 40),
        publicSummary: silentDignitySplit(d.publicSummary || publicSummary).publicSummary,
        privateCareLeadNote: String(rawSentence || '').trim()
      }));
      return { ok: true, safeHarborBoundary: false, source: data.source || 'edge_assisted', drafts: merged };
    }
  } catch {
    if (timer) clearTimeout(timer);
  }
  return local;
}

// =========================================================================
// QUIET FAIR-MATCH (SoSTA) — Honors Skills, Margin & Rest Weeks
// =========================================================================
export function computeSostaFairMatch(openNeeds = [], profile = {}, quietWeek = false) {
  let energyDepleted = false;
  try {
    const led = JSON.parse(localStorage.getItem('splice_v285_energy_ledger') || 'null');
    if (led && (led.mode === 'rest' || led.level === 'low' || Number(led.remaining) <= 0)) energyDepleted = true;
  } catch {}
  const feeling = String(profile?.howThisWeekFeels || 'steady');
  if (quietWeek || energyDepleted || feeling === 'heavy_week' || feeling === 'quiet_checkin') {
    return {
      paused: true,
      reason: 'Your week is set to rest — no extra favors nudged right now.',
      matches: []
    };
  }

  const skills = [...(Array.isArray(profile?.skills) ? profile.skills : []), ...(Array.isArray(profile?.shedItems) ? profile.shedItems : [])]
    .map(s => String(s || '').toLowerCase());
  const area = String(profile?.area || profile?.neighborhood || '').toLowerCase();
  const isBusy = feeling === 'thin_margin';

  const candidates = (Array.isArray(openNeeds) ? openNeeds : []).filter(n => n && n.status !== 'claimed' && n.status !== 'completed');
  const scored = candidates.map(item => {
    let fit = 0;
    const reasons = [];
    const blob = (String(item.title || '') + ' ' + String(item.category || '') + ' ' + String(item.notes || '')).toLowerCase();

    if (skills.some(sk => sk.length >= 3 && blob.includes(sk))) {
      fit += 3;
      reasons.push('Matches your skills');
    }
    if (area && String(item.area || '').toLowerCase().includes(area)) {
      fit += 2;
      reasons.push('Near your neighborhood');
    }
    if (isBusy && (item.quick15 || /15|quick|porch|drop/i.test(blob))) {
      fit += 2;
      reasons.push('Quick 15-min window');
    } else if (!isBusy) {
      fit += 1;
    }

    return {
      item,
      fit,
      fitReason: reasons.length ? reasons.join(' · ') : 'Gentle fit for your open pace'
    };
  });

  scored.sort((a, b) => b.fit - a.fit);
  const top = scored.filter(s => s.fit >= 1).slice(0, 2);
  return { paused: false, reason: '', matches: top };
}

export function openZeroFormUnfoldSheet(initialText = '') {
  const body = mk('div', 'data-list v292-unfold-body');
  const intro = mk('div', 'notice-bar');
  intro.textContent = 'Type one plain sentence. By unfolding, you consent to local drafting—Splice hides phones, addresses, and health details from the neighbor board.';
  body.appendChild(intro);

  const input = mk('textarea', 'textarea');
  input.id = 'v292SentenceInput';
  input.rows = 3;
  input.maxLength = 320;
  input.placeholder = 'Example: "Recovery week starting Thursday — could use 2 dinners and a ride to PT Tuesday."';
  input.value = String(initialText || '');
  body.appendChild(input);

  const unfoldBtn = mk('button', 'btn btn-neutral btn-sm', '✨ Unfold Into Editable Drafts');
  unfoldBtn.type = 'button';
  body.appendChild(unfoldBtn);

  const resultsHost = mk('div', 'data-list v292-drafts-host');
  body.appendChild(resultsHost);

  let activeDrafts = [];

  const renderDrafts = res => {
    resultsHost.replaceChildren();
    if (res.safeHarborBoundary) {
      activeDrafts = [];
      const wall = mk('div', 'notice-bar');
      wall.textContent = res.guidance;
      resultsHost.appendChild(wall);
      return;
    }
    activeDrafts = (res.drafts || []).map(d => ({ ...d, selected: true }));
    if (!activeDrafts.length) {
      resultsHost.appendChild(mk('p', 'muted', 'Type a short sentence above and tap Unfold to preview editable care drafts.'));
      return;
    }

    activeDrafts.forEach(d => {
      const card = mk('div', 'card v292-draft-card');
      const top = mk('label', 'v292-draft-check');
      const cb = mk('input', '');
      cb.type = 'checkbox';
      cb.checked = true;
      cb.addEventListener('change', () => { d.selected = cb.checked; });
      top.appendChild(cb);
      top.appendChild(mk('span', 'badge badge-amber', d.badge));
      top.appendChild(mk('span', 'muted', d.when));
      card.appendChild(top);

      const titleIn = mk('input', 'input');
      titleIn.type = 'text';
      titleIn.value = d.title;
      titleIn.addEventListener('input', () => { d.title = titleIn.value.trim(); });
      card.appendChild(titleIn);

      const pubPrev = mk('p', 'muted v292-pub-preview', 'Neighbors see: ' + d.publicSummary);
      card.appendChild(pubPrev);
      resultsHost.appendChild(card);
    });
  };

  unfoldBtn.addEventListener('click', async () => {
    const val = input.value.trim();
    if (!val) {
      showToast('Share a quick sentence first.');
      return;
    }
    unfoldBtn.disabled = true;
    unfoldBtn.textContent = 'Unfolding…';
    const res = await unfoldSentenceHybrid(val);
    unfoldBtn.disabled = false;
    unfoldBtn.textContent = '✨ Unfold Into Editable Drafts';
    renderDrafts(res);
  });

  const cancelBtn = mk('button', 'btn btn-neutral', 'Cancel');
  cancelBtn.type = 'button';
  cancelBtn.addEventListener('click', () => closeShell(true));

  const approveBtn = mk('button', 'btn btn-amber', 'Approve & Stage Selected ✓');
  approveBtn.type = 'button';
  approveBtn.addEventListener('click', () => {
    const chosen = activeDrafts.filter(d => d.selected && d.title);
    if (!chosen.length) {
      showToast('Tap Unfold first so you can review and approve your drafts.');
      return;
    }
    let prev = [];
    try { prev = JSON.parse(localStorage.getItem(UNFOLD_DRAFTS_KEY) || '[]'); } catch { prev = []; }
    const stamped = chosen.map(d => ({ ...d, stagedAt: Date.now() }));
    try { localStorage.setItem(UNFOLD_DRAFTS_KEY, JSON.stringify([...stamped, ...prev])); } catch {}
    closeShell(true);
    showUndoPill({
      message: `Staged ${chosen.length} dignity-checked care draft(s).`,
      onUndo: () => {
        try { localStorage.setItem(UNFOLD_DRAFTS_KEY, JSON.stringify(prev)); } catch {}
        showToast('Staged drafts removed.');
      }
    });
  });

  openSheet({
    title: 'Turn One Sentence Into Care Steps',
    subtitle: 'Nothing posts automatically — review and edit every draft first.',
    bodyNodes: [body],
    footerNodes: [cancelBtn, approveBtn]
  });

  if (initialText) unfoldBtn.click();
}

export function renderZeroFormUnfoldCard(container) {
  if (!container) return;
  const card = mk('section', 'card v292-unfold-launcher block-gap-sm');
  card.id = 'v292ZeroFormUnfoldCard';
  card.setAttribute('aria-label', 'Turn one sentence into care steps');

  const row = mk('div', 'v292-launcher-row');
  const txt = mk('div', '');
  txt.appendChild(mk('strong', '', '✨ Turn One Sentence Into Care Steps'));
  txt.appendChild(mk('p', 'muted v292-launcher-sub', 'Need meals, a ride, and prayer at once? Say it once—review every draft before it posts.'));
  row.appendChild(txt);

  const btn = mk('button', 'btn btn-neutral btn-sm', 'Unfold a Sentence →');
  btn.type = 'button';
  btn.addEventListener('click', () => openZeroFormUnfoldSheet());
  row.appendChild(btn);

  card.appendChild(row);
  container.appendChild(card);
}

export function renderSostaFairMatchStrip(container, { openNeeds = [] } = {}) {
  if (!container) return;
  const res = computeSostaFairMatch(openNeeds, state.profile || {}, Boolean(state.quietWeek));

  const card = mk('section', 'card v292-fairmatch-strip block-gap-sm');
  card.id = 'v292FairMatchStrip';
  card.setAttribute('aria-label', 'Gentle fit favors for your pace');

  if (res.paused) {
    card.appendChild(mk('span', 'badge badge-emerald', '💛 Rest Pace Protected'));
    card.appendChild(mk('p', 'muted v292-launcher-sub', res.reason));
    container.appendChild(card);
    return;
  }

  if (!res.matches.length) return;

  card.appendChild(mk('strong', '', '💛 Gentle Fit for Your Week'));
  const list = mk('div', 'v292-fit-list');
  res.matches.forEach(m => {
    const row = mk('div', 'v292-fit-item');
    row.appendChild(mk('span', 'v292-fit-title', String(m.item.title || 'Neighbor Favor')));
    row.appendChild(mk('span', 'badge badge-amber', m.fitReason));
    list.appendChild(row);
  });
  card.appendChild(list);
  container.appendChild(card);
}

if (typeof window !== 'undefined') {
  window.spliceUnfoldIntentOffline = unfoldSentenceDeterministic;
  window.spliceComputeFairMatch = computeSostaFairMatch;
  window.spliceOpenZeroFormUnfold = openZeroFormUnfoldSheet;
}
