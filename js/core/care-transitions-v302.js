/**
 * Splice Together™ v30.2 — Care Transitions & Dignity Core (Horizon 3 Wave 3A)
 * Implements:
 *  - Closed-Loop CARE-PASS Handoffs (#798)
 *  - 48-Hr Hospital Landing Strip + Day-16 Second-Wind Check (#39, #800-#801)
 *  - T-6 Rescue Bench & Freezer-Capacity Gating (#13, #15)
 *  - Deceased-Member Dignity Guard (#1361)
 * Strictly tenant-scoped via v29-storage.js; zero medical notes or street addresses.
 */
import { el, showToast, createAnchoredRow } from './dom.js';
import { openSheet, closeShell } from './shells.js';
import { readV29Json, writeV29Json } from './v29-storage.js';
import { notify } from './state.js';

const PASSES_KEY = 'splice_v302_care_passes';
const LANDINGS_KEY = 'splice_v302_hospital_landings';
const RESCUE_KEY = 'splice_v302_rescue_bench';
const DIGNITY_KEY = 'splice_v302_dignity_guards';

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function randomCarePassCode() {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < 8; i++) out += CROCKFORD[bytes[i] % CROCKFORD.length];
  return `CARE-${out.slice(0, 4)}-${out.slice(4, 8)}`;
}

function defaultRescueState() {
  return {
    freezerCapPerWeek: 2,
    autoRouteToCards: true,
    standbyHelpers: []
  };
}

export function getCareTransitionsState() {
  return {
    passes: readV29Json(PASSES_KEY, []),
    landings: readV29Json(LANDINGS_KEY, []),
    rescue: { ...defaultRescueState(), ...(readV29Json(RESCUE_KEY, {}) || {}) },
    dignityGuards: readV29Json(DIGNITY_KEY, [])
  };
}

export function createClosedLoopCarePass({ householdLabel, fromRole = 'Pastor', toRole = 'Care Lead', focus = '48-Hr Return Home' } = {}) {
  const cleanLabel = String(householdLabel || '').trim().slice(0, 48);
  if (!cleanLabel) return null;
  const entry = {
    code: randomCarePassCode(),
    householdLabel: cleanLabel,
    fromRole: String(fromRole || 'Pastor').slice(0, 28),
    toRole: String(toRole || 'Care Lead').slice(0, 28),
    focus: String(focus || '48-Hr Return Home').slice(0, 60),
    status: 'open',
    createdAt: new Date().toISOString(),
    acceptedAt: null
  };
  const list = readV29Json(PASSES_KEY, []);
  list.unshift(entry);
  writeV29Json(PASSES_KEY, list.slice(0, 25));
  return entry;
}

export function acceptCarePass(code) {
  const list = readV29Json(PASSES_KEY, []);
  const hit = list.find(p => p.code === code);
  if (!hit) return false;
  hit.status = 'accepted';
  hit.acceptedAt = new Date().toISOString();
  writeV29Json(PASSES_KEY, list);
  return true;
}

export function createHospitalLandingStrip({ householdLabel, dischargeDateIso = '' } = {}) {
  const cleanLabel = String(householdLabel || '').trim().slice(0, 48);
  if (!cleanLabel) return null;
  const startMs = dischargeDateIso ? Date.parse(dischargeDateIso) : Date.now();
  const baseMs = Number.isFinite(startMs) ? startMs : Date.now();
  const day16Iso = new Date(baseMs + 16 * 86400000).toISOString().slice(0, 10);
  const entry = {
    id: 'land_' + Date.now(),
    householdLabel: cleanLabel,
    dischargeDate: new Date(baseMs).toISOString().slice(0, 10),
    day16CheckDate: day16Iso,
    porchDropOnly: true,
    quietHoursArmed: true,
    day16Checked: false,
    createdAt: new Date().toISOString()
  };
  const list = readV29Json(LANDINGS_KEY, []);
  list.unshift(entry);
  writeV29Json(LANDINGS_KEY, list.slice(0, 20));
  return entry;
}

export function armDeceasedMemberDignityGuard({ householdLabel, firstYearCheck = true } = {}) {
  const cleanLabel = String(householdLabel || '').trim().slice(0, 48);
  if (!cleanLabel) return null;
  const oneYearDate = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
  const entry = {
    id: 'dig_' + Date.now(),
    householdLabel: cleanLabel,
    silencedAutomations: ['birthdays', 'anniversaries', 'serving_rotas', 'auto_reminders'],
    firstYearTenderDate: firstYearCheck ? oneYearDate : null,
    armedAt: new Date().toISOString()
  };
  const list = readV29Json(DIGNITY_KEY, []);
  list.unshift(entry);
  writeV29Json(DIGNITY_KEY, list.slice(0, 30));
  return entry;
}

export function openCareTransitionsHubSheet(initialSection = 'overview') {
  const st = getCareTransitionsState();

  const wrap = el('div', { class: 'data-list' }, [
    el('div', { class: 'notice-bar', text: 'Hospitality logistics only — never enter street addresses, room numbers, or clinical notes. Every shield and handoff stays scoped to this church.' })
  ]);

  // 1. Closed-Loop CARE-PASS Handoffs (#798)
  const passIn = el('input', { class: 'input', type: 'text', placeholder: 'Household first name + area (e.g., Miller Family · Oak Area)', maxlength: '48' });
  const passBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber btn-sm',
    text: 'Issue Closed-Loop CARE-PASS',
    onClick: () => {
      const created = createClosedLoopCarePass({ householdLabel: passIn.value });
      if (!created) { showToast('Enter a household first name and area first.'); return; }
      showToast(`CARE-PASS ${created.code} issued — awaiting Care Lead acceptance.`);
      openCareTransitionsHubSheet('passes');
      notify();
    }
  });
  const passRows = st.passes.slice(0, 4).map(p => createAnchoredRow({
    family: 'visit',
    leadStem: p.code,
    title: p.householdLabel,
    detail: `${p.fromRole} → ${p.toRole} · ${p.focus}`,
    effort: p.status === 'accepted' ? 'Closed ✓' : 'Accept',
    status: p.status === 'accepted' ? 'active' : 'urgent',
    dest: 'none',
    onClick: () => {
      if (p.status !== 'accepted') {
        acceptCarePass(p.code);
        showToast(`Closed loop on ${p.code} — ${p.householdLabel} is covered.`);
        openCareTransitionsHubSheet('passes');
        notify();
      }
    }
  }));
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '1. Closed-Loop CARE-PASS Handoffs' }),
    el('p', { class: 'muted', text: 'Track warm handoffs between pastors and Care Leads until someone explicitly taps Accept.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [passIn, passBtn]),
    passRows.length ? el('div', { class: 'linen-ledger block-gap-sm' }, passRows) : el('p', { class: 'muted', text: 'No open handoffs right now.' })
  ]));

  // 2. 48-Hr Hospital Landing Strip + Day-16 Second-Wind Check (#39, #800-#801)
  const landIn = el('input', { class: 'input', type: 'text', placeholder: 'Returning household (e.g., Sandra K. · North Side)', maxlength: '48' });
  const landBtn = el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    text: 'Start 48-Hr Strip + Day-16 Check',
    onClick: () => {
      const created = createHospitalLandingStrip({ householdLabel: landIn.value });
      if (!created) { showToast('Enter a household first name and area first.'); return; }
      showToast(`48-hr landing strip armed; Day-16 Second-Wind check set for ${created.day16CheckDate}.`);
      openCareTransitionsHubSheet('landing');
      notify();
    }
  });
  const landRows = st.landings.slice(0, 4).map(ld => createAnchoredRow({
    family: 'meal',
    leadStem: ld.day16Checked ? 'Day-16 Done' : '48-Hr Strip',
    title: ld.householdLabel,
    detail: `Porch-drop only · Day-16 Second-Wind check: ${ld.day16CheckDate}`,
    effort: ld.day16Checked ? 'Checked ✓' : 'Day-16',
    status: ld.day16Checked ? 'active' : '',
    dest: 'none',
    onClick: () => {
      const all = readV29Json(LANDINGS_KEY, []);
      const hit = all.find(x => x.id === ld.id);
      if (hit) {
        hit.day16Checked = !hit.day16Checked;
        writeV29Json(LANDINGS_KEY, all);
        showToast(hit.day16Checked ? 'Day-16 Second-Wind check completed.' : 'Day-16 check reopened.');
        openCareTransitionsHubSheet('landing');
      }
    }
  }));
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '2. 48-Hr Hospital Landing Strip & Day-16 Second-Wind' }),
    el('p', { class: 'muted', text: 'Protects the first 48 hours home with quiet porch drops and schedules a Day-16 check when initial meals fade.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [landIn, landBtn]),
    landRows.length ? el('div', { class: 'linen-ledger block-gap-sm' }, landRows) : el('p', { class: 'muted', text: 'No active hospital return strips.' })
  ]));

  // 3. T-6 Rescue Bench & Freezer-Capacity Gating (#13, #15)
  const rescueIn = el('input', { class: 'input', type: 'text', placeholder: 'Standby neighbor name (e.g., Mark D. · Meals/Rides)', maxlength: '48' });
  const rescueBtn = el('button', {
    type: 'button',
    class: 'btn btn-emerald btn-sm',
    text: 'Add to T-6 Bench',
    onClick: () => {
      const name = String(rescueIn.value || '').trim().slice(0, 48);
      if (!name) { showToast('Enter a standby neighbor name first.'); return; }
      const next = { ...st.rescue, standbyHelpers: [{ name, addedAt: new Date().toISOString() }, ...(st.rescue.standbyHelpers || [])].slice(0, 12) };
      writeV29Json(RESCUE_KEY, next);
      showToast(`${name} added to the 6-hour standby rescue bench.`);
      openCareTransitionsHubSheet('rescue');
    }
  });
  const capBtn = el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm',
    text: `Freezer Cap: ${st.rescue.freezerCapPerWeek}/wk → Cards`,
    onClick: () => {
      const nextCap = st.rescue.freezerCapPerWeek >= 4 ? 1 : st.rescue.freezerCapPerWeek + 1;
      writeV29Json(RESCUE_KEY, { ...st.rescue, freezerCapPerWeek: nextCap });
      showToast(`Freezer cap set to ${nextCap} meals/week before routing to grocery/takeout cards.`);
      openCareTransitionsHubSheet('rescue');
    }
  });
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '3. T-6 Rescue Bench & Freezer-Capacity Gating' }),
    el('p', { class: 'muted', text: `Standby helpers (${(st.rescue.standbyHelpers || []).length}) cover last-minute 6-hour cancellations; overflow freezer meals auto-route to grocery cards.` }),
    el('div', { class: 'stack-row block-gap-sm' }, [rescueIn, rescueBtn, capBtn])
  ]));

  // 4. Deceased-Member Dignity Guard (#1361)
  const digIn = el('input', { class: 'input', type: 'text', placeholder: 'Bereaved household (e.g., Eleanor W. Household)', maxlength: '48' });
  const digBtn = el('button', {
    type: 'button',
    class: 'btn btn-rose-outline btn-sm',
    text: 'Arm Dignity Guard',
    onClick: () => {
      const created = armDeceasedMemberDignityGuard({ householdLabel: digIn.value, firstYearCheck: true });
      if (!created) { showToast('Enter a household name first.'); return; }
      showToast(`Dignity Guard armed for ${created.householdLabel} — all automated prompts silenced.`);
      openCareTransitionsHubSheet('dignity');
      notify();
    }
  });
  const digRows = st.dignityGuards.slice(0, 4).map(dg => createAnchoredRow({
    family: 'prayer',
    leadStem: 'Dignity Shield',
    title: dg.householdLabel,
    detail: `Automated birthdays, rotas & reminders silenced · 1-Yr tender check: ${dg.firstYearTenderDate || 'None'}`,
    effort: 'Protected',
    status: 'active',
    dest: 'none'
  }));
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '4. Deceased-Member Dignity Guard' }),
    el('p', { class: 'muted', text: 'Immediately silences automated birthday, anniversary, and serving-rota prompts so a grieving household never receives an awkward message.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [digIn, digBtn]),
    digRows.length ? el('div', { class: 'linen-ledger block-gap-sm' }, digRows) : el('p', { class: 'muted', text: 'No active dignity guards logged.' })
  ]));

  const closeBtn = el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close Transitions Hub', onClick: () => closeShell(true) });
  openSheet({
    title: 'Hospital & Grief Transitions',
    subtitle: 'Closed-loop handoffs, 48-hour landing strips, T-6 rescue bench & household dignity shields.',
    bodyNodes: [wrap],
    footerNodes: [closeBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceGetCareTransitionsState = getCareTransitionsState;
  window.spliceCreateCarePass = createClosedLoopCarePass;
  window.spliceArmDignityGuard = armDeceasedMemberDignityGuard;
  window.spliceOpenCareTransitionsHub = openCareTransitionsHubSheet;
}
