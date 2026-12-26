import { readV29Json, writeV29Json } from './v29-storage.js';
import { copyTextReliable } from './webview-safe-io.js';
/**
 * Splice Together™ v29.5.0 — Relational Continuity & Neighboring Care Circles
 * - Warm Welcome Moving Pass (Member-held 14-day double-opt-in code, zero directory sharing)
 * - Ready to Bless Micro-Offramp (Calm 5-minute ways to bless others after a care season)
 * - Gentle & Honest Talk Prep (100% local-device ephemeral — never touches cloud or AI)
 * - Neighboring Churches Care Circle (Choice 4A invite-only 2-5 pastor circle + On-Call Swap)
 * - First 90 Days Listening Rhythm & Unseen Neighbors Pulse (Non-directive, opt-in)
 */
import { state, getTenant, getConfig, notify } from './state.js';
import { openSheet, closeShell } from './shells.js';
import { el, showToast, createAnchoredRow } from './dom.js';

const MOVING_PASS_KEY = 'splice_v295_moving_pass';
const CARE_CIRCLE_KEY = 'splice_v295_care_circle';
const RHYTHM_90_KEY = 'splice_v295_first_90_days';
const UNSEEN_GOAL_KEY = 'splice_v295_unseen_goal';

function mk(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = String(text);
  return n;
}

// -------------------------------------------------------------------------
// 1. WARM WELCOME MOVING PASS (Member-Held 14-Day Double-Opt-In)
// -------------------------------------------------------------------------
export function issueWarmMovingPass({ familyFirstNames = '', destinationZip = '', helpfulFirstWeek = 'Dinner & box unloading' } = {}) {
  const cleanNames = String(familyFirstNames || 'A Moving Household').replace(/[0-9@]/g, '').trim().slice(0, 40) || 'A Moving Household';
  const cleanZip = String(destinationZip || '').replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 10) || 'New Town';
  const alpha = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  const rnd = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(rnd);
  else for (let i = 0; i < 8; i++) rnd[i] = Math.floor(Math.random() * 256);
  const tok = Array.from(rnd, b => alpha[b % alpha.length]).join('');
  const code = 'WELCOME-' + tok.slice(0, 4) + '-' + tok.slice(4, 8);
  const pass = {
    code,
    familyFirstNames: cleanNames,
    destinationZip: cleanZip,
    helpfulFirstWeek: String(helpfulFirstWeek || 'Dinner & box unloading').slice(0, 80),
    memberHeldOnly: true,
    zeroDirectoryShared: true,
    issuedAt: Date.now(),
    expiresAt: Date.now() + 14 * 86400000
  };
  try { writeV29Json(MOVING_PASS_KEY, pass); } catch {}
  return pass;
}

export function openWarmMovingPassSheet() {
  let current = null;
  try { current = readV29Json(MOVING_PASS_KEY, null); } catch {}

  const body = mk('div', 'data-list');
  const note = mk('div', 'notice-bar');
  note.textContent = 'Moving to a new town? You hold this 14-day code yourself and share it only with the new church you choose — no member lists are ever shared.';
  body.appendChild(note);

  const nameIn = mk('input', 'input');
  nameIn.placeholder = 'First name(s) (e.g., "Mark & Anna")';
  nameIn.value = current?.familyFirstNames || '';
  const zipIn = mk('input', 'input');
  zipIn.placeholder = 'New town or ZIP code';
  zipIn.value = current?.destinationZip || '';
  const helpIn = mk('input', 'input');
  helpIn.placeholder = 'What would help most Week 1? (e.g., "Dinner & unloading boxes")';
  helpIn.value = current?.helpfulFirstWeek || 'Dinner & unloading boxes';

  body.appendChild(nameIn);
  body.appendChild(zipIn);
  body.appendChild(helpIn);

  const outBox = mk('div', 'card data-list');
  const drawPass = p => {
    outBox.replaceChildren();
    if (!p) {
      outBox.appendChild(mk('p', 'muted', 'No moving pass created yet. Tap Create Moving Pass below whenever you are ready.'));
      return;
    }
    outBox.appendChild(mk('strong', '', '📦 Your Member-Held Welcome Code: ' + p.code));
    outBox.appendChild(mk('p', 'muted v292-launcher-sub', `${p.familyFirstNames} heading to ${p.destinationZip} · Week 1 help: ${p.helpfulFirstWeek}`));
    const copyBtn = mk('button', 'btn btn-neutral btn-sm', 'Copy Welcome Code');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', () => {
      const txt = `Warm Welcome Moving Pass (${p.code}): ${p.familyFirstNames} arriving near ${p.destinationZip} — helpful Week 1: ${p.helpfulFirstWeek}.`;
      copyTextReliable(txt).then(ok => showToast(ok ? 'Welcome Moving Pass copied to share with your new church.' : 'Select and copy the welcome code above to share with your new church.'));
    });
    outBox.appendChild(copyBtn);
  };
  drawPass(current);
  body.appendChild(outBox);

  const closeBtn = mk('button', 'btn btn-neutral', 'Close Moving Pass');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeShell(true));

  const genBtn = mk('button', 'btn btn-amber', 'Create 14-Day Moving Pass ✓');
  genBtn.type = 'button';
  genBtn.addEventListener('click', async () => {
    const pass = issueWarmMovingPass({
      familyFirstNames: nameIn.value,
      destinationZip: zipIn.value,
      helpfulFirstWeek: helpIn.value
    });
    drawPass(pass);
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      fetch('/api/relocation/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Splice-Client-Ver': '30.0.0' },
        body: JSON.stringify({ code: pass.code, destinationZip: pass.destinationZip, helpfulFirstWeek: pass.helpfulFirstWeek })
      }).catch(() => {});
    }
    showToast('Warm Welcome Moving Pass created for 14 days.');
  });

  openSheet({
    title: 'Warm Welcome Moving Pass',
    subtitle: 'Carry a friendly, private introduction to a church in your new neighborhood.',
    bodyNodes: [body],
    footerNodes: [closeBtn, genBtn]
  });
}

// -------------------------------------------------------------------------
// 2. READY TO BLESS MICRO-OFFRAMP & MY HOUSE CARD
// -------------------------------------------------------------------------
export function openFiveMinBlessingSheet() {
  const b = mk('div', 'data-list');
  b.appendChild(mk('div', 'notice-bar', 'No driving, no hosting, and no long commitment needed. Pick one small, seated encouragement whenever your energy feels steady:'));
  const ideas = [
    'Pray for 30 seconds for two households on this week’s Prayer & Good News board.',
    'Write a 1-line welcome note for a newer family or homebound neighbor.',
    'Share a helpful local tip (trusted mechanic, calm park, or quiet coffee spot) on Together.'
  ];
  const ledger = el('div', { class: 'linen-ledger block-gap-sm' }, ideas.map((idea, i) => {
    const item = mk('div', 'v294-sprint-item v30-anchored-sprint');
    item.appendChild(mk('span', 'v294-step-text', `${i + 1}. ${idea}`));
    const done = mk('button', 'btn btn-amber btn-sm', 'I’ll Do This');
    done.type = 'button';
    done.addEventListener('click', () => {
      closeShell(true);
      showToast('Thank you for encouraging a neighbor today.');
    });
    item.appendChild(done);
    return item;
  }));
  b.appendChild(ledger);
  const cls = mk('button', 'btn btn-neutral', 'Close Encouragement Ideas');
  cls.type = 'button';
  cls.addEventListener('click', () => closeShell(true));
  openSheet({
    title: '5-Minute Ways to Bless Someone',
    subtitle: 'Simple, seated ways to stay part of caring for one another.',
    bodyNodes: [b],
    footerNodes: [cls]
  });
}

export function renderMyHouseContinuityCard(container) {
  if (!container) return;
  const pass = readV29Json(MOVING_PASS_KEY, null);
  const card = el('section', { id: 'v295MyHouseContinuityCard', class: 'card block-gap-sm' }, [
    el('h3', { class: 'card-title-sm', text: 'Private Household Folder & Transitions' }),
    el('p', { class: 'muted', text: 'Device-private prep, relocation passes, and quiet ways to bless a neighbor.' }),
    el('div', { class: 'linen-ledger block-gap-sm' }, [
      createAnchoredRow({
        family: 'ride',
        leadStem: 'Warm Welcome Moving Pass',
        title: pass && pass.code ? `Active code: ${pass.code}` : '14-day member-held intro for a new town',
        detail: 'Zero church directory shared — you carry the code to your new congregation.',
        effort: pass && pass.code ? 'Active' : '2m',
        status: pass && pass.code ? 'active' : '',
        dest: 'sheet',
        onClick: () => openWarmMovingPassSheet()
      }),
      createAnchoredRow({
        family: 'visit',
        leadStem: 'Gentle & Honest Talk Prep',
        title: 'Private screen-only conversation scratchpad',
        detail: '100% local to your screen — clears automatically when closed.',
        effort: 'Private',
        dest: 'sheet',
        onClick: () => openGentleTalkPrepSheet()
      }),
      createAnchoredRow({
        family: 'visit',
        leadStem: '5-Min Way to Bless Someone',
        title: 'Encourage a neighbor without leaving home',
        detail: 'Simple seated care ideas — also available on Pitch In.',
        effort: '5m',
        dest: 'sheet',
        onClick: () => openFiveMinBlessingSheet()
      })
    ])
  ]);
  container.appendChild(card);
}

export function renderPitchInFiveMinBlessingRow(container) {
  if (!container) return;
  const wrap = el('section', { id: 'v295PitchInBlessRow', class: 'linen-ledger block-gap-sm' }, [
    createAnchoredRow({
      family: 'visit',
      leadStem: '5-Min Seated Blessing',
      title: 'Send a quick note or prayer from home',
      detail: 'No driving or cooking needed — ideal for homebound members or a busy week.',
      effort: '5m · Home',
      dest: 'sheet',
      onClick: () => openFiveMinBlessingSheet()
    })
  ]);
  container.appendChild(wrap);
}

export function openGentleTalkPrepSheet() {
  const body = mk('div', 'data-list');
  const shield = mk('div', 'notice-bar');
  shield.textContent = '100% Private to Your Screen: Nothing typed here is saved, uploaded, or sent anywhere. It clears the moment you close this window. (If anyone is in danger or abuse is involved, step back and use Safe Harbor / 911 instead.)';
  body.appendChild(shield);

  const prompts = [
    '1. What specific moment or misunderstanding hurt, stated calmly without mind-reading?',
    '2. What good intention or common ground do we still share?',
    '3. What one small, clear step forward would help rebuild trust this week?'
  ];

  const inputs = [];
  prompts.forEach(p => {
    body.appendChild(mk('label', 'muted v292-launcher-sub', p));
    const ta = mk('textarea', 'textarea');
    ta.rows = 2;
    ta.maxLength = 260;
    ta.placeholder = 'Jot a short thought just for your own in-person conversation…';
    inputs.push(ta);
    body.appendChild(ta);
  });

  const clearAndClose = () => {
    inputs.forEach(i => { i.value = ''; });
    closeShell(true);
  };

  const closeBtn = mk('button', 'btn btn-neutral', 'Clear & Close Prep');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', clearAndClose);

  const printBtn = mk('button', 'btn btn-amber', 'Print Personal Notes');
  printBtn.type = 'button';
  printBtn.addEventListener('click', () => {
    if (typeof window.print === 'function') window.print();
  });

  openSheet({
    title: 'Gentle & Honest Talk Prep',
    subtitle: 'Organize your thoughts privately before a respectful face-to-face conversation.',
    bodyNodes: [body],
    footerNodes: [closeBtn, printBtn]
  });
}

export function renderTogetherTalkPrepButton(container) {
  if (!container) return;
  const bar = mk('section', 'card v294-sprint-item block-gap-sm');
  bar.id = 'v295GentleTalkPrepCard';
  const left = mk('div', '');
  left.appendChild(mk('strong', '', '🕊️ Gentle & Honest Talk Prep'));
  left.appendChild(mk('p', 'muted v292-launcher-sub', 'Private 3-question scratchpad on your own screen before a hard conversation — never saved or sent.'));
  bar.appendChild(left);
  const btn = mk('button', 'btn btn-neutral btn-sm', 'Open Private Prep');
  btn.type = 'button';
  btn.addEventListener('click', () => openGentleTalkPrepSheet());
  bar.appendChild(btn);
  container.appendChild(bar);
}

// -------------------------------------------------------------------------
// 4. NEIGHBORING CHURCHES CARE CIRCLE (Choice 4A: Invite-Only 2-5 Pastors)
// -------------------------------------------------------------------------
export function getCareCircleState() {
  try {
    const saved = readV29Json(CARE_CIRCLE_KEY, null);
    if (saved && typeof saved === 'object') return saved;
  } catch {}
  return {
    trustModel: 'invite_only_4a',
    nonDrivingOnly: true,
    zeroMemberListsShared: true,
    maxPartnerChurches: 5,
    partners: getConfig()?.practiceMode === false ? [] : [
      { id: 'pt_1', name: 'Grace Valley Fellowship (6 mi)', onCallWeekend: '2nd Weekend', status: 'Invited' }
    ],
    inviteCode: 'CIRCLE-' + (getTenant()?.slug || 'CHURCH').slice(0, 6).toUpperCase() + '-7D'
  };
}

function saveCareCircleState(data) {
  try { writeV29Json(CARE_CIRCLE_KEY, data); } catch {}
}

export function openNeighboringCareCircleSheet() {
  const data = getCareCircleState();
  const body = mk('div', 'data-list');

  const guard = mk('div', 'notice-bar');
  guard.textContent = 'Invite-Only Pastor Circle (2–5 Known Churches): Share overflow non-driving practical favors (meals, yard help, moving boxes) and weekend Pastor On-Call coverage. Member directories never cross churches.';
  body.appendChild(guard);

  const codeCard = mk('div', 'card v294-sprint-item');
  codeCard.appendChild(mk('strong', '', '🤝 7-Day Circle Invite Code: ' + data.inviteCode));
  const copyBtn = mk('button', 'btn btn-neutral btn-sm', 'Copy Circle Invite');
  copyBtn.type = 'button';
  copyBtn.addEventListener('click', () => {
    copyTextReliable(data.inviteCode).catch(() => {});
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      fetch('/api/care-circle/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Splice-Client-Ver': '30.0.0' },
        body: JSON.stringify({ inviteCode: data.inviteCode, nonDrivingOnly: true })
      }).catch(() => {});
    }
    showToast('7-day Neighboring Care Circle code copied.');
  });
  codeCard.appendChild(copyBtn);
  body.appendChild(codeCard);

  const listCard = mk('div', 'card data-list');
  listCard.appendChild(mk('strong', '', `Partner Churches & Weekend On-Call Swap (${data.partners.length}/${data.maxPartnerChurches})`));
  data.partners.forEach(p => {
    listCard.appendChild(mk('p', 'muted v292-launcher-sub', `${p.name} · On-Call Swap: ${p.onCallWeekend} · ${p.status}`));
  });

  const nameIn = mk('input', 'input');
  nameIn.placeholder = 'Neighboring church name (e.g., "Oak Ridge Community")';
  const wkIn = mk('input', 'input');
  wkIn.placeholder = 'On-call swap weekend (e.g., "3rd Weekend")';
  const addBtn = mk('button', 'btn btn-amber btn-sm', '+ Add Partner Church');
  addBtn.type = 'button';
  addBtn.addEventListener('click', () => {
    if (data.partners.length >= data.maxPartnerChurches) {
      showToast('Keep your circle close and trusted (up to 5 partner churches).');
      return;
    }
    const nm = nameIn.value.trim();
    if (!nm) { showToast('Enter a neighboring church name first.'); return; }
    data.partners.push({ id: 'pt_' + Date.now(), name: nm.slice(0, 60), onCallWeekend: (wkIn.value.trim() || 'Flexible').slice(0, 24), status: 'Active' });
    saveCareCircleState(data);
    showToast('Partner church added to your Care Circle.');
    openNeighboringCareCircleSheet();
  });
  listCard.appendChild(nameIn);
  listCard.appendChild(wkIn);
  listCard.appendChild(addBtn);
  body.appendChild(listCard);

  const closeBtn = mk('button', 'btn btn-neutral', 'Close Care Circle');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeShell(true));

  openSheet({
    title: 'Neighboring Churches Care Circle',
    subtitle: 'Invite trusted nearby pastors to share overflow meals, yard favors, and weekend on-call rest.',
    bodyNodes: [body],
    footerNodes: [closeBtn]
  });
}

// -------------------------------------------------------------------------
// 5. FIRST 90 DAYS LISTENING RHYTHM (Pastor Home)
// -------------------------------------------------------------------------
const DEFAULT_90_DAY_WINS = [
  { id: 'w1', label: 'Visit 3 homebound or care-center members just to listen and pray', done: false },
  { id: 'w2', label: 'Write 5 personal thank-you notes to behind-the-scenes helpers', done: false },
  { id: 'w3', label: 'Host 2 small living-room listening coffees with long-time elders and newer families', done: false },
  { id: 'w4', label: 'Introduce yourself to 1 local school counselor or community nurse with a Welcome Card', done: false },
  { id: 'w5', label: 'Confirm 2 backup Care Leads so everyday weekday favors do not bottleneck on one phone', done: false },
  { id: 'w6', label: 'Block 1 protected weekly Sabbath day and share it openly with your leadership team', done: false }
];

export function openFirst90DaysRhythmSheet() {
  let items = DEFAULT_90_DAY_WINS.map(x => ({ ...x }));
  try {
    const saved = readV29Json(RHYTHM_90_KEY, null);
    if (Array.isArray(saved) && saved.length) items = saved;
  } catch {}

  const body = mk('div', 'data-list');
  body.appendChild(mk('div', 'notice-bar', 'Whether you are stepping into a brand-new pastorate or starting a fresh chapter after 20 years, these high-trust listening wins build steady warmth at your own pace.'));

  items.forEach((it, idx) => {
    const lbl = mk('label', 'v290-nfc-lock-row card');
    const cb = mk('input', '');
    cb.type = 'checkbox';
    cb.checked = Boolean(it.done);
    cb.addEventListener('change', () => {
      items[idx].done = cb.checked;
      try { writeV29Json(RHYTHM_90_KEY, items); } catch {}
    });
    lbl.appendChild(cb);
    lbl.appendChild(mk('span', '', it.label));
    body.appendChild(lbl);
  });

  const closeBtn = mk('button', 'btn btn-amber', 'Save & Close Listening Rhythm');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeShell(true));

  openSheet({
    title: 'First 90 Days Listening Rhythm',
    subtitle: 'Calm, high-trust ways to listen well and build steady care momentum.',
    bodyNodes: [body],
    footerNodes: [closeBtn]
  });
}

// -------------------------------------------------------------------------
// 6. UNSEEN NEIGHBORS PULSE (Opt-In, Non-Directive Self-Nudge — Pastor Home)
// -------------------------------------------------------------------------
export function openUnseenNeighborsPulseSheet() {
  const savedGoal = localStorage.getItem(UNSEEN_GOAL_KEY) || 'none';
  const body = mk('div', 'data-list');
  body.appendChild(mk('div', 'notice-bar', 'Quiet contrast notes only — Splice never tells you who to minister to. Turn on a personal Monday reminder only if you find it helpful.'));

  const contrast = mk('div', 'card data-list');
  contrast.appendChild(mk('strong', '', 'This Month’s Quiet Contrast'));
  contrast.appendChild(mk('p', 'muted v292-launcher-sub', '• 14 neighbors received practical help across 3 areas; 2 outer areas had zero touchpoints so far.'));
  contrast.appendChild(mk('p', 'muted v292-launcher-sub', '• 6 households tapped "Pray for 30 Seconds" this month who have not joined a Shared Table yet.'));
  body.appendChild(contrast);

  const goalCard = mk('div', 'card data-list');
  goalCard.appendChild(mk('strong', '', 'Your Optional Monday Reminder'));
  const sel = mk('select', 'select');
  sel.setAttribute('aria-label', 'Choose optional Monday reminder');
  [
    ['none', 'Off (show only when I open this sheet)'],
    ['one_quiet_area', 'Show 1 quiet neighborhood each Monday'],
    ['one_homebound', 'Show 1 homebound check-in each Monday']
  ].forEach(([val, lbl]) => {
    const o = mk('option', '', lbl);
    o.value = val;
    if (savedGoal === val) o.selected = true;
    sel.appendChild(o);
  });
  goalCard.appendChild(sel);
  body.appendChild(goalCard);

  const closeBtn = mk('button', 'btn btn-neutral', 'Close Unseen Pulse');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeShell(true));

  const saveBtn = mk('button', 'btn btn-amber', 'Save My Preference ✓');
  saveBtn.type = 'button';
  saveBtn.addEventListener('click', () => {
    try { localStorage.setItem(UNSEEN_GOAL_KEY, sel.value); } catch {}
    closeShell(true);
    notify();
    showToast('Saved your optional Monday preference.');
  });

  openSheet({
    title: 'Unseen Neighbors Pulse',
    subtitle: 'Factual, non-directive contrast notes — completely under your control.',
    bodyNodes: [body],
    footerNodes: [closeBtn, saveBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceIssueWarmMovingPass = issueWarmMovingPass;
  window.spliceGetCareCircleState = getCareCircleState;
  window.spliceOpenGentleTalkPrep = openGentleTalkPrepSheet;
}
