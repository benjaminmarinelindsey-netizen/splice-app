/**
 * Splice Together™ v29.0.0 — Zero-Wall Reach
 * - Physical NFC Fridge & Pew Tag Studio (Web NFC + Read-Only Lock)
 * - OS Share-Sheet Intake (/?share_target=1 with privacy scrubbing)
 * - 2-Tap Group-Chat Claim Links (Zero-Mutation GET + instant .ics)
 * - Car & Lock-Screen Media Session Controls
 */
import { state, getTenant, getConfig } from './state.js';
import { openSheet, closeShell } from './shells.js';
import { showToast, nativeShareOrCopy } from './dom.js';
import { showUndoPill } from './resilience-v289.js';

function mk(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = String(text);
  return n;
}

function b64UrlEncode(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlDecode(str) {
  try {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const bin = atob(String(str || '').replace(/-/g, '+').replace(/_/g, '/') + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function scrubPrivateIdentifiers(rawText) {
  return String(rawText || '')
    .replace(/\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g, '[redacted]')
    .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[phone hidden]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email hidden]')
    .trim();
}

// =========================================================================
// A. MEDIA SESSION API — Lock-Screen & Car-Bluetooth Audio Brief Controls
// =========================================================================
export function bindMediaSessionAudioBrief({ title = 'Splice Care Brief', artist = '', onPause, onResume, onStop } = {}) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return false;
  try {
    const tenant = getTenant();
    if (typeof window.MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: String(title).slice(0, 80),
        artist: String(artist || tenant?.name || 'Splice Together™').slice(0, 60),
        album: 'Hands-Free Care Brief',
        artwork: [
          { src: '/assets/icon-v202-icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/assets/icon-v202-icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      });
    }
    navigator.mediaSession.playbackState = 'playing';
    const setHandler = (act, fn) => {
      try { navigator.mediaSession.setActionHandler(act, fn || null); } catch {}
    };
    setHandler('pause', () => {
      try { if (typeof onPause === 'function') onPause(); else window.speechSynthesis?.pause(); } catch {}
      navigator.mediaSession.playbackState = 'paused';
    });
    setHandler('play', () => {
      try { if (typeof onResume === 'function') onResume(); else window.speechSynthesis?.resume(); } catch {}
      navigator.mediaSession.playbackState = 'playing';
    });
    setHandler('stop', () => {
      try { if (typeof onStop === 'function') onStop(); else window.speechSynthesis?.cancel(); } catch {}
      navigator.mediaSession.playbackState = 'none';
    });
    return true;
  } catch {
    return false;
  }
}

if (typeof window !== 'undefined') {
  window.spliceBindMediaSession = bindMediaSessionAudioBrief;
}

// =========================================================================
// B. 2-TAP GROUP-CHAT CLAIM LINKS (Zero-Mutation GET + Instant .ics)
// =========================================================================
export function buildGroupChatClaimUrl(item = {}) {
  const tenant = getTenant();
  const payload = {
    id: String(item.id || 'favor_' + Date.now()).slice(0, 48),
    title: String(item.title || item.label || 'Practical Neighbor Favor').slice(0, 80),
    when: String(item.window_label || item.when || 'This Week').slice(0, 48),
    area: String(item.area || 'Nearby Neighborhood').slice(0, 40),
    church: String(tenant?.name || 'Your Church').slice(0, 50)
  };
  const token = b64UrlEncode(payload);
  const origin = location.origin.startsWith('http') ? location.origin : 'https://www.splicetogether.com';
  return origin + '/?church=' + encodeURIComponent(state.tenantId || 'westbridge') + '&claim_favor=' + encodeURIComponent(token);
}

export async function shareGroupChatClaimLink(item = {}) {
  const url = buildGroupChatClaimUrl(item);
  const title = String(item.title || item.label || 'Neighbor Favor');
  const when = String(item.window_label || item.when || 'This Week');
  const text = `Can someone cover this quick favor? "${title}" (${when}) — tap to claim in 2 taps (no login required):`;
  await nativeShareOrCopy({ title: '2-Tap Neighbor Favor Link', text, url });
  showToast('2-Tap Group-Chat Claim Link ready to paste ✓');
}

function downloadFavorIcs(payload) {
  const dt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pad = n => String(n).padStart(2, '0');
  const stamp = dt.getUTCFullYear() + pad(dt.getUTCMonth() + 1) + pad(dt.getUTCDate()) + 'T170000Z';
  const endStamp = dt.getUTCFullYear() + pad(dt.getUTCMonth() + 1) + pad(dt.getUTCDate()) + 'T180000Z';
  const clean = s => String(s || '').replace(/[\r\n,;]+/g, ' ').trim();
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Splice Together//Neighbor Care//EN',
    'BEGIN:VEVENT',
    'UID:' + clean(payload.id) + '@splicetogether.com',
    'DTSTAMP:' + stamp,
    'DTSTART:' + stamp,
    'DTEND:' + endStamp,
    'SUMMARY:' + clean(payload.title) + ' (' + clean(payload.church) + ')',
    'DESCRIPTION:Claimed via Splice Together 2-Tap Link. Window: ' + clean(payload.when) + '. Area: ' + clean(payload.area),
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'splice-neighbor-favor.ics';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 400);
}

// Strict Zero-Mutation GET: opening this sheet NEVER writes to storage until explicit button click.
export function openTwoTapClaimSheet(encodedToken) {
  const payload = b64UrlDecode(encodedToken);
  if (!payload || !payload.title) {
    showToast('That group-chat link looks incomplete — open Pitch In to see open favors.');
    return;
  }

  const body = mk('div', 'data-list v290-claim-body');
  const notice = mk('div', 'notice-bar');
  notice.textContent = 'Zero-login 2-tap handoff · Nothing is claimed until you tap Confirm below.';
  body.appendChild(notice);

  const summary = mk('div', 'card v290-claim-card');
  summary.appendChild(mk('span', 'badge badge-amber', payload.church || 'Church Neighbor Care'));
  summary.appendChild(mk('h3', 'v289-spot-title', payload.title));
  summary.appendChild(mk('p', 'muted', 'Window: ' + (payload.when || 'This Week') + ' · Area: ' + (payload.area || 'Nearby')));
  body.appendChild(summary);

  const nameIn = mk('input', 'input');
  nameIn.type = 'text';
  nameIn.maxLength = 40;
  nameIn.placeholder = 'Your first name (so the Care Lead knows who stepped up)';
  body.appendChild(nameIn);

  const requiresDriving = Boolean(payload.drv || /\b(ride|drive|driver|airport|clinic|doctor|pt|carpool)\b/i.test(payload.title || ''));
  const outdoor = Boolean(payload.out || /\b(snow|shovel|ladder|roof|gutter|yard|lawn|mow|tree)\b/i.test(payload.title || ''));
  const allergyNote = String(payload.alg || '').trim() || (/\b(meal|dinner|food|soup|lasagna|lunch)\b/i.test(payload.title || '') ? 'Label ingredients & common allergens on porch drop-off.' : '');

  let drvCheck = null;
  let outCheck = null;
  let algCheck = null;
  if (requiresDriving) {
    const lbl = mk('label', 'v290-nfc-lock-row');
    drvCheck = mk('input', '');
    drvCheck.type = 'checkbox';
    lbl.appendChild(drvCheck);
    lbl.appendChild(mk('span', '', 'I have a valid driver’s license and current auto insurance (driving favors are personal neighbor-to-neighbor help).'));
    body.appendChild(lbl);
  }
  if (outdoor) {
    const lbl = mk('label', 'v290-nfc-lock-row');
    outCheck = mk('input', '');
    outCheck.type = 'checkbox';
    lbl.appendChild(outCheck);
    lbl.appendChild(mk('span', '', 'I will stay within safe ground-level limits (no ladders/roofs without proper gear).'));
    body.appendChild(lbl);
  }
  if (allergyNote) {
    const lbl = mk('label', 'v290-nfc-lock-row');
    algCheck = mk('input', '');
    algCheck.type = 'checkbox';
    lbl.appendChild(algCheck);
    lbl.appendChild(mk('span', '', 'Allergy check: ' + allergyNote));
    body.appendChild(lbl);
  }

  const cancelBtn = mk('button', 'btn btn-neutral', 'Not This Time');
  cancelBtn.type = 'button';
  cancelBtn.addEventListener('click', () => closeShell(true));

  const confirmBtn = mk('button', 'btn btn-amber', 'Yes, I Can Cover This ✓');
  confirmBtn.type = 'button';
  confirmBtn.addEventListener('click', () => {
    if (drvCheck && !drvCheck.checked) { showToast('Please confirm license & auto insurance for a driving favor.'); return; }
    if (outCheck && !outCheck.checked) { showToast('Please confirm ground-level outdoor safety first.'); return; }
    if (algCheck && !algCheck.checked) { showToast('Please confirm the meal allergy label check first.'); return; }
    const helperName = nameIn.value.trim() || 'A Neighbor';
    const key = 'splice_v290_quick_claims';
    let prev = [];
    try { prev = JSON.parse(localStorage.getItem(key) || '[]'); } catch { prev = []; }
    const next = [{ ...payload, helperName, claimedAt: Date.now() }, ...prev.filter(x => x.id !== payload.id)];
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}

    closeShell(true);

    // Closed-Loop Next-Step Receipt Sheet with 1-tap .ics download
    const doneBody = mk('div', 'data-list');
    const okBar = mk('div', 'notice-bar');
    okBar.textContent = `Thank you, ${helperName}! You covered "${payload.title}" (${payload.when}).`;
    doneBody.appendChild(okBar);

    const icsBtn = mk('button', 'btn btn-amber', '📅 Add to My Calendar (.ics)');
    icsBtn.type = 'button';
    icsBtn.addEventListener('click', () => {
      downloadFavorIcs(payload);
      showToast('Calendar invite (.ics) downloaded ✓');
    });

    const closeDone = mk('button', 'btn btn-neutral', 'Done');
    closeDone.type = 'button';
    closeDone.addEventListener('click', () => closeShell(true));

    openSheet({
      title: 'Covered — Thank You!',
      subtitle: 'Save this stop to your calendar so you have the window handy.',
      bodyNodes: [doneBody],
      footerNodes: [closeDone, icsBtn]
    });

    showUndoPill({
      message: 'Favor claimed: ' + payload.title,
      onUndo: () => {
        try { localStorage.setItem(key, JSON.stringify(prev)); } catch {}
        showToast('Claim released — slot is open again.');
      }
    });
  });

  openSheet({
    title: '2-Tap Neighbor Favor',
    subtitle: 'Review the window below and tap once to cover it.',
    bodyNodes: [body],
    footerNodes: [cancelBtn, confirmBtn]
  });
}

// =========================================================================
// C. OS SHARE-SHEET INTAKE (/?share_target=1) — Privacy-Scrubbed Draft
// =========================================================================
export function openShareTargetIntakeSheet({ title = '', text = '', url = '' } = {}) {
  const combinedRaw = [title, text, url].filter(Boolean).join(' — ').trim();
  const scrubbed = scrubPrivateIdentifiers(combinedRaw);

  const body = mk('div', 'data-list v290-share-body');
  const note = mk('div', 'notice-bar');
  note.textContent = 'Phone numbers and emails were automatically hidden from the neighbor-visible draft. Review before saving.';
  body.appendChild(note);

  const pubLbl = mk('label', 'v290-field-lbl', 'Neighbors See (Privacy-Scrubbed Draft)');
  const pubIn = mk('textarea', 'textarea');
  pubIn.id = 'v290SharePublicDraft';
  pubIn.rows = 3;
  pubIn.value = scrubbed || 'Neighbor needs practical care this week';
  body.appendChild(pubLbl);
  body.appendChild(pubIn);

  const privLbl = mk('label', 'v290-field-lbl', 'Care Lead Only (Original Shared Context)');
  const privIn = mk('textarea', 'textarea');
  privIn.id = 'v290SharePrivateNote';
  privIn.rows = 2;
  privIn.value = combinedRaw;
  body.appendChild(privLbl);
  body.appendChild(privIn);

  const cancelBtn = mk('button', 'btn btn-neutral', 'Discard');
  cancelBtn.type = 'button';
  cancelBtn.addEventListener('click', () => closeShell(true));

  const stageBtn = mk('button', 'btn btn-amber', 'Stage in Care Queue ✓');
  stageBtn.type = 'button';
  stageBtn.addEventListener('click', () => {
    const key = 'splice_v290_shared_drafts';
    let prev = [];
    try { prev = JSON.parse(localStorage.getItem(key) || '[]'); } catch { prev = []; }
    const draft = {
      id: 'share_' + Date.now(),
      publicSummary: pubIn.value.trim(),
      privateContext: privIn.value.trim(),
      stagedAt: Date.now()
    };
    try { localStorage.setItem(key, JSON.stringify([draft, ...prev])); } catch {}
    closeShell(true);
    showUndoPill({
      message: 'Shared message staged in Care Queue.',
      onUndo: () => {
        try { localStorage.setItem(key, JSON.stringify(prev)); } catch {}
        showToast('Staged draft removed.');
      }
    });
  });

  openSheet({
    title: 'Shared Into Splice',
    subtitle: 'Turn a shared text or note into a dignity-safe Care Queue draft.',
    bodyNodes: [body],
    footerNodes: [cancelBtn, stageBtn]
  });
}

// =========================================================================
// D. PHYSICAL NFC FRIDGE & PEW TAG STUDIO (Web NFC + makeReadOnly Lock)
// =========================================================================
export function renderNfcTagStudioCard(container) {
  if (!container) return;
  const tenantId = state.tenantId || 'westbridge';
  const origin = location.origin.startsWith('http') ? location.origin : 'https://www.splicetogether.com';

  const PRESETS = [
    { id: 'fridge', label: '🧲 Homebound Fridge Magnet (1-Tap Help)', path: `/?church=${encodeURIComponent(tenantId)}&door=help&source=fridge_nfc`, lockDefault: false },
    { id: 'pew', label: '⛪ Sunday Pew Welcome Sticker (15-Sec Card)', path: `/?church=${encodeURIComponent(tenantId)}&layer=guest&source=pew_nfc`, lockDefault: true },
    { id: 'pitchin', label: '🤝 Lobby Pitch In Board Tag', path: `/?church=${encodeURIComponent(tenantId)}&go=pitch-in&source=lobby_nfc`, lockDefault: true },
    { id: 'kiosk', label: '📱 Fellowship Hall Kiosk Tag', path: `/?church=${encodeURIComponent(tenantId)}&kiosk=1&source=hall_nfc`, lockDefault: true }
  ];

  const card = mk('section', 'card v290-nfc-card block-gap-md');
  card.setAttribute('aria-label', 'Physical NFC Fridge and Pew Tag Studio');

  const head = mk('div', 'card-head');
  const headText = mk('div', '');
  headText.appendChild(mk('h3', '', '📡 NFC Fridge & Pew Tag Studio'));
  headText.appendChild(mk('p', 'muted', 'Program $0.20 NDEF stickers so homebound seniors or Sunday guests can tap their phone and open Splice with zero typing.'));
  head.appendChild(headText);
  card.appendChild(head);

  const sel = mk('select', 'input');
  PRESETS.forEach(p => {
    const o = mk('option', '', p.label);
    o.value = p.id;
    sel.appendChild(o);
  });

  const urlBox = mk('div', 'v290-nfc-url');
  const lockRow = mk('label', 'v290-nfc-lock-row');
  const lockCb = mk('input', '');
  lockCb.type = 'checkbox';
  const lockSpan = mk('span', '', '🔒 Lock sticker read-only after writing (prevents public pew tampering)');
  lockRow.appendChild(lockCb);
  lockRow.appendChild(lockSpan);

  const syncPreset = () => {
    const p = PRESETS.find(x => x.id === sel.value) || PRESETS[0];
    urlBox.textContent = origin + p.path;
    lockCb.checked = p.lockDefault;
  };
  sel.addEventListener('change', syncPreset);
  syncPreset();

  const statusLine = mk('p', 'muted v290-nfc-status', '');
  const actions = mk('div', 'v289-spot-actions');

  const hasWebNfc = typeof window !== 'undefined' && 'NDEFReader' in window;
  if (hasWebNfc) {
    const writeBtn = mk('button', 'btn btn-amber btn-sm', '📡 Tap Sticker to Program Now');
    writeBtn.type = 'button';
    writeBtn.addEventListener('click', async () => {
      const targetUrl = urlBox.textContent;
      statusLine.textContent = 'Hold the back of your Android phone against the blank NFC sticker…';
      try {
        const ndef = new window.NDEFReader();
        await ndef.write({ records: [{ recordType: 'url', data: targetUrl }] });
        if (lockCb.checked && typeof ndef.makeReadOnly === 'function') {
          await ndef.makeReadOnly();
          statusLine.textContent = '✓ Programmed & permanently locked read-only!';
        } else {
          statusLine.textContent = '✓ NFC sticker programmed cleanly!';
        }
        showToast('NFC sticker programmed ✓');
      } catch (err) {
        statusLine.textContent = 'NFC write cancelled or unsupported on this tag (' + (err?.message || 'try again') + ').';
      }
    });
    actions.appendChild(writeBtn);
  } else {
    statusLine.textContent = 'Direct browser NFC writing works on Chrome for Android. On iPhone/Desktop, copy the link below into any free NFC writer app or QR sheet.';
  }

  const copyBtn = mk('button', 'btn btn-neutral btn-sm', '📋 Copy Tag URL');
  copyBtn.type = 'button';
  copyBtn.addEventListener('click', async () => {
    await nativeShareOrCopy({ title: 'Splice NFC Tag URL', text: 'Program onto NDEF sticker:', url: urlBox.textContent });
    showToast('NFC Tag URL copied ✓');
  });
  actions.appendChild(copyBtn);

  card.appendChild(sel);
  card.appendChild(urlBox);
  card.appendChild(lockRow);
  card.appendChild(actions);
  card.appendChild(statusLine);
  container.appendChild(card);
}
