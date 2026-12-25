import { copyTextReliable } from './webview-safe-io.js';
/**
 * Splice Together™ v29.3.0 — Universal Interop Hub & App Connections
 * - Choice 1A: Zero-COGS BYO-Voicemail webhook + mandatory pre-beep consent script
 * - Choice 2A: Sidecar vs. Standalone Care-OS mode switch
 * - Choice 3A: Stateless MCP (Read-Only + Stage-Draft-Only) + RFC 9728 metadata
 * - Open 40-line JSON Connector Manifest for any ChMS or denominational app
 */
import { state, getTenant, getConfig, notify } from './state.js';
import { openSheet, closeShell } from './shells.js';
import { showToast } from './dom.js';
import { silentDignitySplit } from './zero-form-ai-v292.js';

const INTEROP_DRAFTS_KEY = 'splice_v293_interop_drafts';
const SAFE_HARBOR_RE = /\b(safe\s*harbor|domestic\s*(violence|abuse)|abusive|hit\s*me|hurt\s*myself|suicide|self[- ]?harm|clergy\s*private|private\s*pastor|restraining\s*order)\b/i;

export const INTEROP_PRESETS = Object.freeze([
  { id: 'planning_center', label: 'Planning Center (Church Center)', titleKey: 'attributes.name', noteKey: 'attributes.notes', areaKey: 'attributes.campus' },
  { id: 'breeze_tithely', label: 'Breeze / Tithely', titleKey: 'subject', noteKey: 'details', areaKey: 'campus' },
  { id: 'rock_rms', label: 'Rock RMS', titleKey: 'Title', noteKey: 'Summary', areaKey: 'CampusName' },
  { id: 'realm', label: 'Realm (ACS)', titleKey: 'title', noteKey: 'description', areaKey: 'groupName' },
  { id: 'chmeetings', label: 'ChMeetings / ChurchTrac', titleKey: 'event_title', noteKey: 'message', areaKey: 'neighborhood' },
  { id: 'pushpay_ccb', label: 'Pushpay / CCB / Subsplash', titleKey: 'requestTitle', noteKey: 'requestBody', areaKey: 'campus' },
  { id: 'denominational_custom', label: 'Custom Denominational / Zapier / Make / n8n', titleKey: 'title', noteKey: 'body', areaKey: 'area' }
]);

function mk(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = String(text);
  return n;
}

function readPath(obj, dotPath) {
  if (!obj || typeof obj !== 'object' || !dotPath) return '';
  return dotPath.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj) ?? '';
}

export function normalizeWebhookPayload(payload = {}, presetId = 'denominational_custom') {
  const preset = INTEROP_PRESETS.find(p => p.id === presetId) || INTEROP_PRESETS[INTEROP_PRESETS.length - 1];
  const rawTitle = String(readPath(payload, preset.titleKey) || payload.title || payload.subject || 'Church Care Note').trim();
  const rawBody = String(readPath(payload, preset.noteKey) || payload.body || payload.text || payload.message || '').trim();
  const rawArea = String(readPath(payload, preset.areaKey) || payload.area || payload.campus || 'Local Area').trim();
  const combined = (rawTitle + ' ' + rawBody).trim();

  if (SAFE_HARBOR_RE.test(combined)) {
    return {
      ok: true,
      blockedSafeHarbor: true,
      draft: null,
      reason: 'Sensitive or safety items stay strictly human and cannot be auto-ingested via webhooks.'
    };
  }

  const scrubbedTitle = silentDignitySplit(rawTitle).publicSummary.slice(0, 80) || 'Church Care Note';
  const scrubbedBody = silentDignitySplit(rawBody).publicSummary.slice(0, 220);

  return {
    ok: true,
    blockedSafeHarbor: false,
    draft: {
      id: 'iop_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      source: preset.id,
      sourceLabel: preset.label,
      title: scrubbedTitle,
      publicSummary: scrubbedBody || scrubbedTitle,
      area: rawArea.slice(0, 48),
      stagedAt: Date.now(),
      requiresHumanApproval: true
    }
  };
}

export function buildOpenConnectorManifest(churchSlug = 'westbridge', presetId = 'denominational_custom') {
  const slug = String(churchSlug || 'westbridge').replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'westbridge';
  const preset = INTEROP_PRESETS.find(p => p.id === presetId) || INTEROP_PRESETS[INTEROP_PRESETS.length - 1];
  return {
    schema: 'splice.connector.v1',
    version: '29.3.0',
    tenantSlug: slug,
    preset: preset.id,
    inboundEndpoints: {
      webhook: `https://splice-care-api.splicetogether.com/api/ingest/webhook?church=${slug}`,
      email: `intake+${slug}@inbound.splicetogether.com`,
      voicemailByo: `https://splice-care-api.splicetogether.com/api/ingest/voicemail?church=${slug}`,
      mcpStateless: 'https://splice-care-api.splicetogether.com/api/mcp',
      mcpProtectedResource: 'https://www.splicetogether.com/.well-known/oauth-protected-resource'
    },
    fieldMap: {
      title: preset.titleKey,
      body: preset.noteKey,
      area: preset.areaKey
    },
    guardrails: {
      stageDraftOnly: true,
      scrubPiiAndHealth: true,
      blockSafeHarborAndPastorNotes: true,
      voicemailRequiresPreBeepConsent: true
    }
  };
}

export function stageInteropDraftLocal(draft) {
  if (!draft || !draft.title) return false;
  let prev = [];
  try { prev = JSON.parse(localStorage.getItem(INTEROP_DRAFTS_KEY) || '[]'); } catch { prev = []; }
  const next = [draft, ...(Array.isArray(prev) ? prev : [])].slice(0, 12);
  try { localStorage.setItem(INTEROP_DRAFTS_KEY, JSON.stringify(next)); } catch {}
  return true;
}

function copyText(text, msg) {
  copyTextReliable(text).then(ok => showToast(ok ? msg : "Could not auto-copy in this browser — select and copy the text above."));
}

export function openInteropHubSheet() {
  const tenant = getTenant();
  const cfg = getConfig();
  const slug = tenant?.slug || state.tenantId || 'westbridge';

  const body = mk('div', 'data-list v293-interop-body');

  // 1. Sidecar vs Standalone Care-OS Mode (Choice 2A)
  const modeCard = mk('div', 'card v293-interop-card');
  modeCard.appendChild(mk('strong', '', '1. Coexistence Mode (No Duplication)'));
  modeCard.appendChild(mk('p', 'muted v292-launcher-sub', 'Run beside your current church software, or turn on the Standalone Church Directory if your church has none.'));
  const modeRow = mk('div', 'wp-chip-grid block-gap-sm');
  const curMode = cfg.chmsMode === 'standalone' ? 'standalone' : 'sidecar';

  const makeModeBtn = (id, label) => {
    const b = mk('button', 'chip-btn chip-compact' + (curMode === id ? ' is-active' : ''), label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(curMode === id));
    b.addEventListener('click', () => {
      cfg.chmsMode = id;
      notify();
      showToast(id === 'standalone' ? 'Standalone Church Directory enabled (no giving or child check-in records stored).' : 'Companion mode active alongside your church app.');
      openInteropHubSheet();
    });
    return b;
  };
  modeRow.appendChild(makeModeBtn('sidecar', '🤝 Companion Mode (With Existing Church App)'));
  modeRow.appendChild(makeModeBtn('standalone', '🏠 Standalone (No Church Software)'));
  modeCard.appendChild(modeRow);
  body.appendChild(modeCard);

  // 2. Universal 99% Interop Endpoints (Email, Webhook, BYO-Voicemail, Stateless MCP 3A)
  const epCard = mk('div', 'card v293-interop-card');
  epCard.appendChild(mk('strong', '', '2. Connect Church Apps & Email Forms'));
  epCard.appendChild(mk('p', 'muted v292-launcher-sub', 'Forward forms from any church or denominational app. Everything lands as a human-reviewed Care Desk draft.'));

  const presetSel = mk('select', 'select');
  presetSel.setAttribute('aria-label', 'Choose church app preset');
  INTEROP_PRESETS.forEach(p => {
    const opt = mk('option', '', p.label);
    opt.value = p.id;
    if ((cfg.interopWebhookPreset || 'denominational_custom') === p.id) opt.selected = true;
    presetSel.appendChild(opt);
  });
  presetSel.addEventListener('change', () => {
    cfg.interopWebhookPreset = presetSel.value;
    notify();
  });
  epCard.appendChild(presetSel);

  const emailAddr = `intake+${slug}@inbound.splicetogether.com`;
  const webhookUrl = `https://splice-care-api.splicetogether.com/api/ingest/webhook?church=${slug}`;
  const voicemailUrl = `https://splice-care-api.splicetogether.com/api/ingest/voicemail?church=${slug}`;
  const mcpUrl = 'https://splice-care-api.splicetogether.com/api/mcp';

  const btnGrid = mk('div', 'wp-chip-grid block-gap-sm');
  const addCopyBtn = (label, val, toastMsg) => {
    const b = mk('button', 'btn btn-neutral btn-sm', label);
    b.type = 'button';
    b.addEventListener('click', () => copyText(val, toastMsg));
    btnGrid.appendChild(b);
  };
  addCopyBtn('✉️ Copy Intake Email', emailAddr, 'Copied catch-all intake email address.');
  addCopyBtn('🔗 Copy Webhook URL', webhookUrl, 'Copied signed webhook intake URL.');
  addCopyBtn('☎️ Copy Voicemail Webhook', voicemailUrl, 'Copied BYO-Voicemail webhook URL.');
  addCopyBtn('🤖 Copy Read/Stage Tool URL', mcpUrl, 'Copied stateless read/stage connector URL.');
  epCard.appendChild(btnGrid);

  const manifestBtn = mk('button', 'btn btn-amber btn-sm block-gap-sm', 'Copy Open JSON Connector Blueprint');
  manifestBtn.type = 'button';
  manifestBtn.addEventListener('click', () => {
    const manifest = buildOpenConnectorManifest(slug, presetSel.value);
    copyText(JSON.stringify(manifest, null, 2), 'Copied 40-line JSON connector blueprint for IT / Zapier / Make / n8n.');
  });
  epCard.appendChild(manifestBtn);
  body.appendChild(epCard);

  // 3. Mandatory Pre-Beep Consent Greeting for BYO-Voicemail (Choice 1A)
  const vmCard = mk('div', 'notice-bar');
  vmCard.textContent = 'Voicemail & All-Party Transcription Notice (Required at 0:00 — Press 0 Opt-Out): "You have reached our Care Line. Messages are transcribed automatically so a Care Lead can follow up. Stay on the line after the tone to consent, or press 2 for the church office."';
  body.appendChild(vmCard);

  const closeBtn = mk('button', 'btn btn-neutral', 'Close App Connections');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => closeShell(true));

  openSheet({
    title: 'App Connections & Coexistence',
    subtitle: 'Connect any church app, email form, or phone line without duplicating your database.',
    bodyNodes: [body],
    footerNodes: [closeBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceNormalizeWebhookPayload = normalizeWebhookPayload;
  window.spliceBuildOpenConnectorManifest = buildOpenConnectorManifest;
  window.spliceOpenInteropHub = openInteropHubSheet;
}
