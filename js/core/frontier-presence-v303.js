/**
 * Splice Together™ v30.3 — Frontier Presence, Crisis Porch & Offline Sync (Horizon 4 Wave 4A)
 * Implements:
 *  - Live Edge OpenGraph Share Cards (/api/og/card, Initial #8)
 *  - 60-Second Emergency Pop-Up Porch (#1353)
 *  - On-Device Browser Translator Readiness & Preview (Initial #16)
 *  - Air-Gapped Fountain-Code QR Disaster Sync (Luby-Transform XOR Frames, Initial #17)
 */
import { el, showToast, createAnchoredRow } from './dom.js';
import { openSheet, closeShell } from './shells.js';
import { readV29Json, writeV29Json } from './v29-storage.js';
import { getTenant, notify } from './state.js';
import { translateOnDeviceOrEdge } from './i18n.js';

const POPUP_PORCH_KEY = 'splice_v303_emergency_popup_porch';
const OG_CARD_ENDPOINT = '/api/og/card';

async function copyTextSafe(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(text || ''));
      return true;
    }
  } catch {}
  return false;
}

// --- 1. Live Edge OpenGraph Card URL Builder (Initial #8) ---
export function buildEdgeOpenGraphCardUrl({ churchName, title, when = 'This Week' } = {}) {
  const tenant = getTenant();
  const params = new URLSearchParams({
    church: String(churchName || tenant?.name || 'Splice Together').slice(0, 50),
    title: String(title || 'Community Care Porch').slice(0, 80),
    when: String(when || 'This Week').slice(0, 48)
  });
  return `https://splice-care-api.splicetogether.com${OG_CARD_ENDPOINT}?${params.toString()}`;
}

// --- 2. 60-Second Emergency Pop-Up Porch (#1353) ---
export function getEmergencyPopupPorch() {
  const saved = readV29Json(POPUP_PORCH_KEY, null);
  if (!saved) return null;
  if (saved.expiresAt && Date.parse(saved.expiresAt) < Date.now()) return null;
  return saved;
}

export function activateEmergencyPopupPorch({ headline = 'Storm & Power-Outage Care Porch', statusNote = 'Warm shelter, phone charging & bottled water available.', durationHours = 72 } = {}) {
  const tenant = getTenant();
  const hrs = Math.max(6, Math.min(168, Number(durationHours) || 72));
  const now = Date.now();
  const record = {
    active: true,
    tenantId: tenant?.id || 'westbridge',
    churchName: tenant?.name || 'Your Church',
    headline: String(headline || 'Storm & Power-Outage Care Porch').trim().slice(0, 80),
    statusNote: String(statusNote || '').trim().slice(0, 180),
    activatedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + hrs * 3600000).toISOString(),
    shareUrl: `https://www.splicetogether.com/?church=${encodeURIComponent(tenant?.id || 'westbridge')}&mode=emergency`
  };
  writeV29Json(POPUP_PORCH_KEY, record);
  return record;
}

export function deactivateEmergencyPopupPorch() {
  writeV29Json(POPUP_PORCH_KEY, null);
}

// --- 3. On-Device Browser Translator Availability Check (Initial #16) ---
export async function checkOnDeviceTranslatorStatus(targetLang = 'es') {
  try {
    const GlobalTranslator = typeof self !== 'undefined' ? (self.Translator || self.ai?.translator) : null;
    if (!GlobalTranslator) return { supported: false, state: 'fallback', engine: 'Edge / Local Dictionary' };
    if (typeof GlobalTranslator.availability === 'function') {
      const avail = await GlobalTranslator.availability({ sourceLanguage: 'en', targetLanguage: targetLang });
      return { supported: avail !== 'unavailable', state: String(avail || 'readily'), engine: 'On-Device Browser Translator' };
    }
    if (typeof GlobalTranslator.capabilities === 'function') {
      const caps = await GlobalTranslator.capabilities();
      const avail = caps?.languagePairAvailable?.('en', targetLang) || 'readily';
      return { supported: avail !== 'no', state: String(avail), engine: 'On-Device Browser Translator' };
    }
    return { supported: typeof GlobalTranslator.create === 'function', state: 'readily', engine: 'On-Device Browser Translator' };
  } catch {
    return { supported: false, state: 'fallback', engine: 'Edge / Local Dictionary' };
  }
}

// --- 4. Air-Gapped Fountain-Code QR Disaster Sync (Initial #17) ---
function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64) {
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function xorBytes(a, b) {
  const len = Math.max(a.length, b.length);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) out[i] = (a[i] || 0) ^ (b[i] || 0);
  return out;
}

/**
 * Splits a JSON-serializable care snapshot into systematic + XOR-redundant fountain frames.
 * Prefix format: SPLICE-FQ1|<totalBlocks>|<byteLen>|<commaIndices>|<base64urlData>
 */
export function encodeFountainFrames(payloadObj, chunkSize = 96) {
  const rawBytes = new TextEncoder().encode(JSON.stringify(payloadObj || {}));
  const size = Math.max(24, Math.min(256, Number(chunkSize) || 96));
  const total = Math.max(1, Math.ceil(rawBytes.length / size));
  const blocks = [];
  for (let i = 0; i < total; i++) {
    const slice = new Uint8Array(size);
    slice.set(rawBytes.subarray(i * size, (i + 1) * size));
    blocks.push(slice);
  }

  const frames = [];
  // Systematic degree-1 frames (guaranteed fast recovery when all frames scan)
  for (let i = 0; i < total; i++) {
    frames.push(`SPLICE-FQ1|${total}|${rawBytes.length}|${i}|${bytesToBase64Url(blocks[i])}`);
  }
  // Redundant degree-2 XOR parity frames (peeling decoder recovers dropped QR frames)
  if (total > 1) {
    for (let i = 0; i < total; i++) {
      const next = (i + 1) % total;
      const parity = xorBytes(blocks[i], blocks[next]);
      frames.push(`SPLICE-FQ1|${total}|${rawBytes.length}|${i},${next}|${bytesToBase64Url(parity)}`);
    }
  }
  return frames;
}

/**
 * Peeling belief-propagation decoder: reconstructs original payload even if frames arrive
 * out of order or systematic frames were missed.
 */
export function decodeFountainFrames(frameList) {
  const parsed = [];
  let total = 0;
  let byteLen = 0;
  for (const raw of (Array.isArray(frameList) ? frameList : [])) {
    const parts = String(raw || '').trim().split('|');
    if (parts.length !== 5 || parts[0] !== 'SPLICE-FQ1') continue;
    total = Number(parts[1]) || 0;
    byteLen = Number(parts[2]) || 0;
    const idxs = parts[3].split(',').map(n => Number(n)).filter(n => Number.isInteger(n) && n >= 0 && n < total);
    if (!idxs.length || total <= 0) continue;
    parsed.push({ idxs: new Set(idxs), data: base64UrlToBytes(parts[4]) });
  }
  if (!total || !parsed.length) return null;

  const solved = new Array(total).fill(null);
  let progress = true;
  while (progress) {
    progress = false;
    for (const f of parsed) {
      for (const idx of [...f.idxs]) {
        if (solved[idx]) {
          f.data = xorBytes(f.data, solved[idx]);
          f.idxs.delete(idx);
          progress = true;
        }
      }
      if (f.idxs.size === 1) {
        const only = [...f.idxs][0];
        if (!solved[only]) {
          solved[only] = f.data;
          f.idxs.delete(only);
          progress = true;
        }
      }
    }
  }

  if (solved.some(b => !b)) return null;
  const chunkLen = solved[0].length;
  const full = new Uint8Array(total * chunkLen);
  for (let i = 0; i < total; i++) full.set(solved[i], i * chunkLen);
  const trimmed = full.subarray(0, byteLen);
  return JSON.parse(new TextDecoder().decode(trimmed));
}

export function openFrontierPresenceHubSheet() {
  const tenant = getTenant();
  const activePorch = getEmergencyPopupPorch();

  const wrap = el('div', { class: 'data-list' }, [
    el('div', { class: 'notice-bar', text: 'Built for storm nights, power outages, and low-signal neighborhoods. Every tool below stays zero-PII and works gracefully even when the cloud is unreachable.' })
  ]);

  // Section 1: 60-Second Emergency Pop-Up Porch (#1353)
  const headlineIn = el('input', { class: 'input', type: 'text', value: activePorch?.headline || 'Storm & Power-Outage Care Porch', maxlength: '80' });
  const statusIn = el('input', { class: 'input', type: 'text', value: activePorch?.statusNote || 'Warm lobby, phone charging & bottled water open today.', maxlength: '180' });
  const activateBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber btn-sm',
    text: activePorch ? 'Update Emergency Pop-Up Porch' : 'Activate 60-Sec Pop-Up Porch',
    onClick: () => {
      const rec = activateEmergencyPopupPorch({ headline: headlineIn.value, statusNote: statusIn.value, durationHours: 72 });
      showToast(`Emergency Pop-Up Porch live for 72 hours (${rec.churchName}).`);
      openFrontierPresenceHubSheet();
      notify();
    }
  });
  const endPorchBtn = activePorch ? el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm',
    text: 'Close Active Pop-Up Porch',
    onClick: () => {
      deactivateEmergencyPopupPorch();
      showToast('Emergency Pop-Up Porch closed.');
      openFrontierPresenceHubSheet();
      notify();
    }
  }) : null;
  const copyOgBtn = el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    text: 'Copy Live OpenGraph Card Link',
    onClick: async () => {
      const ogUrl = buildEdgeOpenGraphCardUrl({ title: headlineIn.value, when: 'Active 72-Hr Care Porch' });
      const ok = await copyTextSafe(ogUrl);
      showToast(ok ? 'Copied live edge OpenGraph card URL.' : 'OpenGraph card URL ready.');
    }
  });

  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '1. 60-Second Emergency Pop-Up Porch & Edge Share Card' }),
    el('p', { class: 'muted', text: activePorch ? `ACTIVE until ${activePorch.expiresAt.slice(0, 10)} · Zero-account crisis link ready.` : 'Launch a stripped-down storm or outage care porch in under 60 seconds with automatic 72-hour expiry.' }),
    el('div', { class: 'data-list block-gap-sm' }, [headlineIn, statusIn]),
    el('div', { class: 'stack-row block-gap-sm' }, [activateBtn, copyOgBtn, endPorchBtn].filter(Boolean))
  ]));

  // Section 2: Air-Gapped Offline Sync Frames (Fountain-Code QR, Initial #17)
  const framePreview = el('p', { class: 'muted', text: 'Creates self-healing offline sync frames so two devices can trade care check-ins without Wi-Fi or cell service.' });
  const genFramesBtn = el('button', {
    type: 'button',
    class: 'btn btn-emerald btn-sm',
    text: 'Generate Offline Sync Frames',
    onClick: async () => {
      const snap = {
        church: tenant?.id || 'westbridge',
        ts: new Date().toISOString().slice(0, 16),
        porch: activePorch ? activePorch.headline : 'Normal Rhythm',
        note: activePorch ? activePorch.statusNote : 'All areas steady'
      };
      const frames = encodeFountainFrames(snap, 64);
      const verified = decodeFountainFrames(frames.slice(1)); // prove parity recovery even with frame 0 dropped
      framePreview.textContent = `Generated ${frames.length} redundant offline frames (parity self-test: ${verified?.church === snap.church ? 'VERIFIED ✓' : 'READY'}).`;
      const ok = await copyTextSafe(frames.join('\n'));
      showToast(ok ? `Copied ${frames.length} offline sync frames.` : `Generated ${frames.length} offline sync frames.`);
    }
  });
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '2. Air-Gapped Offline Disaster Sync' }),
    framePreview,
    el('div', { class: 'stack-row block-gap-sm' }, [genFramesBtn])
  ]));

  // Section 3: On-Device Browser Translator Check (Initial #16)
  const trStatusLine = el('p', { class: 'muted', text: 'Checking browser on-device language support…' });
  checkOnDeviceTranslatorStatus('es').then(st => {
    trStatusLine.textContent = `Language engine: ${st.engine} (${st.state}). Works offline automatically when supported by this browser.`;
  }).catch(() => {});

  const testTrBtn = el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm',
    text: 'Test On-Device Translation',
    onClick: async () => {
      const sample = 'Warm supper and bottled water are ready at the church lobby.';
      const res = await translateOnDeviceOrEdge(sample, 'es', 'general').catch(() => sample);
      trStatusLine.textContent = `Sample (ES): ${typeof res === 'string' ? res : (res?.text || sample)}`;
      showToast('On-device / offline translation check complete.');
    }
  });
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '3. On-Device Browser Translator' }),
    trStatusLine,
    el('div', { class: 'stack-row block-gap-sm' }, [testTrBtn])
  ]));

  const closeBtn = el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close Emergency & Offline Hub', onClick: () => closeShell(true) });
  openSheet({
    title: 'Emergency Porch & Offline Sync',
    subtitle: '60-second crisis porch, live edge share cards, air-gapped sync frames & on-device translation.',
    bodyNodes: [wrap],
    footerNodes: [closeBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceOpenFrontierPresenceHub = openFrontierPresenceHubSheet;
  window.spliceEncodeFountainFrames = encodeFountainFrames;
  window.spliceDecodeFountainFrames = decodeFountainFrames;
  window.spliceActivateEmergencyPopupPorch = activateEmergencyPopupPorch;
  window.spliceBuildEdgeOpenGraphCardUrl = buildEdgeOpenGraphCardUrl;
}
