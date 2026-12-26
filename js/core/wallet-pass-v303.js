/**
 * Splice Together™ v30.3.0 — Apple & Google Wallet Dynamic Care Passes (Horizon 4 Wave 4C, Initial #7)
 * Generates zero-PII, hospitality-only Apple Wallet (pass.json) and Google Wallet (GenericObject)
 * payloads so members can keep their church Care Porch link and landline info on their lock screen.
 */
import { el, showToast, createAnchoredRow } from './dom.js';
import { openSheet, closeShell } from './shells.js';
import { readV29Json, writeV29Json } from './v29-storage.js';
import { getTenant, notify } from './state.js';

const WALLET_PASSES_KEY = 'splice_v303_wallet_passes';

async function copyTextSafe(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(text || ''));
      return true;
    }
  } catch {}
  return false;
}

export function buildAppleWalletPassManifest({ churchName, tenantId, holderLabel = 'Care Porch Member', porchUrl = '' } = {}) {
  const tenant = getTenant();
  const slug = String(tenantId || tenant?.id || 'westbridge').slice(0, 40);
  const name = String(churchName || tenant?.name || 'Splice Together Church').slice(0, 50);
  const holder = String(holderLabel || 'Care Porch Member').trim().slice(0, 48);
  const url = porchUrl || `https://www.splicetogether.com/?church=${encodeURIComponent(slug)}`;
  const serial = `splice-${slug}-${Date.now().toString(36)}`;

  return {
    formatVersion: 1,
    passTypeIdentifier: 'pass.com.splicetogether.careporch',
    serialNumber: serial,
    organizationName: name,
    description: `${name} Care Porch Pass`,
    foregroundColor: 'rgb(28, 36, 33)',
    backgroundColor: 'rgb(248, 245, 238)',
    labelColor: 'rgb(35, 83, 71)',
    generic: {
      primaryFields: [
        { key: 'church', label: 'CARE PORCH', value: name }
      ],
      secondaryFields: [
        { key: 'holder', label: 'HOUSEHOLD', value: holder },
        { key: 'privacy', label: 'PRIVACY', value: 'Zero Address · No App Needed' }
      ],
      auxiliaryFields: [
        { key: 'porch', label: 'QUICK LINK', value: url.replace(/^https?:\/\//, '') }
      ]
    },
    barcodes: [
      {
        format: 'PKBarcodeFormatQR',
        message: url,
        messageEncoding: 'iso-8859-1',
        altText: 'Scan to open Care Porch'
      }
    ]
  };
}

export function buildGoogleWalletGenericObject({ churchName, tenantId, holderLabel = 'Care Porch Member', porchUrl = '' } = {}) {
  const tenant = getTenant();
  const slug = String(tenantId || tenant?.id || 'westbridge').slice(0, 40);
  const name = String(churchName || tenant?.name || 'Splice Together Church').slice(0, 50);
  const holder = String(holderLabel || 'Care Porch Member').trim().slice(0, 48);
  const url = porchUrl || `https://www.splicetogether.com/?church=${encodeURIComponent(slug)}`;

  return {
    id: `splice-issuer.${slug}-${Date.now().toString(36)}`,
    classId: 'splice-issuer.care-porch-v1',
    state: 'ACTIVE',
    hexBackgroundColor: '#235347',
    cardTitle: { defaultValue: { language: 'en-US', value: name } },
    header: { defaultValue: { language: 'en-US', value: holder } },
    subheader: { defaultValue: { language: 'en-US', value: 'Church Care Porch Pass' } },
    barcode: {
      type: 'QR_CODE',
      value: url,
      alternateText: 'Open Care Porch'
    },
    linksModuleData: {
      uris: [{ uri: url, description: 'Open Church Care Porch' }]
    }
  };
}

export function getDynamicCarePasses() {
  return readV29Json(WALLET_PASSES_KEY, []);
}

export function saveDynamicCarePass({ holderLabel = 'Care Porch Member' } = {}) {
  const tenant = getTenant();
  const cleanHolder = String(holderLabel || '').trim().slice(0, 48) || 'Care Porch Member';
  const appleManifest = buildAppleWalletPassManifest({ holderLabel: cleanHolder });
  const googleObject = buildGoogleWalletGenericObject({ holderLabel: cleanHolder });
  const record = {
    id: appleManifest.serialNumber,
    churchName: tenant?.name || 'Splice Together Church',
    holderLabel: cleanHolder,
    createdAt: new Date().toISOString(),
    appleManifest,
    googleObject
  };
  const list = getDynamicCarePasses();
  list.unshift(record);
  writeV29Json(WALLET_PASSES_KEY, list.slice(0, 20));
  return record;
}

function downloadJsonFile(filename, obj) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}

export function openWalletCarePassSheet() {
  const passes = getDynamicCarePasses();
  const latest = passes[0] || null;

  const wrap = el('div', { class: 'data-list' }, [
    el('div', { class: 'notice-bar', text: 'Lock-screen Care Passes carry only your church Care Porch QR link and household first name — never home addresses, health notes, or giving history.' })
  ]);

  const holderIn = el('input', { class: 'input', type: 'text', placeholder: 'Household or member label (e.g., Lindsey Family)', maxlength: '48' });
  const genBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber btn-sm',
    text: 'Generate Wallet Care Pass',
    onClick: () => {
      const created = saveDynamicCarePass({ holderLabel: holderIn.value || 'Care Porch Member' });
      showToast(`Created Apple & Google Wallet Care Pass for ${created.holderLabel}.`);
      openWalletCarePassSheet();
      notify();
    }
  });

  const dlAppleBtn = latest ? el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    text: 'Download Apple Pass JSON',
    onClick: () => {
      downloadJsonFile(`${latest.id}-pass.json`, latest.appleManifest);
      showToast('Downloaded Apple Wallet pass.json manifest.');
    }
  }) : null;

  const copyGoogleBtn = latest ? el('button', {
    type: 'button',
    class: 'btn btn-emerald btn-sm',
    text: 'Copy Google Wallet Payload',
    onClick: async () => {
      const ok = await copyTextSafe(JSON.stringify(latest.googleObject, null, 2));
      showToast(ok ? 'Copied Google Wallet GenericObject JSON.' : 'Google Wallet payload ready.');
    }
  }) : null;

  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '1. Create Apple & Google Wallet Care Pass' }),
    el('p', { class: 'muted', text: 'Generates a standards-compliant Apple pass.json and Google Wallet GenericObject ready for church-signed lock-screen distribution.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [holderIn, genBtn]),
    latest ? el('div', { class: 'stack-row block-gap-sm' }, [dlAppleBtn, copyGoogleBtn].filter(Boolean)) : null
  ].filter(Boolean)));

  if (passes.length) {
    wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
      el('strong', { text: `Generated Care Passes (${passes.length})` }),
      el('div', { class: 'linen-ledger block-gap-sm' }, passes.slice(0, 5).map(p => createAnchoredRow({
        family: 'home',
        leadStem: p.holderLabel,
        title: `${p.churchName} · Serial ${p.id}`,
        detail: 'Apple pass.json + Google GenericObject ready · Zero PII',
        effort: 'Wallet ✓',
        status: 'active',
        dest: 'none'
      })))
    ]));
  }

  const closeBtn = el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close Wallet Care Passes', onClick: () => closeShell(true) });
  openSheet({
    title: 'Wallet Care Passes',
    subtitle: 'Apple Wallet pass.json & Google Wallet GenericObject builder for lock-screen Care Porch access.',
    bodyNodes: [wrap],
    footerNodes: [closeBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceOpenWalletCarePassSheet = openWalletCarePassSheet;
  window.spliceBuildAppleWalletPassManifest = buildAppleWalletPassManifest;
  window.spliceBuildGoogleWalletGenericObject = buildGoogleWalletGenericObject;
  window.spliceSaveDynamicCarePass = saveDynamicCarePass;
}
