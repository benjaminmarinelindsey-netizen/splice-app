/**
 * Splice Together™ v30.2 — Paper, Print, Review-Before-Sending & Landline Bridges (Horizon 3 Wave 3B)
 * Implements:
 *  - Avery 5160 (30-up) & Avery 5371 (10-up) Print Sheets (#29)
 *  - 6-Card Tabletop Pew Snaps (#30)
 *  - GOV.UK Review-Before-Sending Summary Card (#799)
 *  - TCPA-Compliant Landline Roster & Reply DONE Email Verb Bridge (#1223, #1354)
 */
import { el, showToast, createAnchoredRow } from './dom.js';
import { copyTextReliable } from './webview-safe-io.js';
import { openSheet, closeShell } from './shells.js';
import { readV29Json, writeV29Json } from './v29-storage.js';
import { getTenant, notify } from './state.js';

const LANDLINE_KEY = 'splice_v302_landline_households';
export const SUPPORTED_EMAIL_VERBS = Object.freeze(['DONE', 'COVERED', 'NEED BACKUP', 'UNABLE']);

export function parseReplyEmailVerb(rawText) {
  const txt = String(rawText || '').trim().toUpperCase();
  if (!txt) return null;
  if (/^(STOP|UNSUBSCRIBE|CANCEL|END|QUIT|OPT OUT)\b/.test(txt)) return 'STOP';
  if (/^(DONE|FINISHED|COMPLETED)\b/.test(txt)) return 'DONE';
  if (/^(COVERED|GOT IT|I WILL COVER)\b/.test(txt)) return 'COVERED';
  if (/^(NEED BACKUP|BACKUP|CANNOT MAKE IT|CANT MAKE IT)\b/.test(txt)) return 'NEED BACKUP';
  if (/^(UNABLE|PASS|SKIP)\b/.test(txt)) return 'UNABLE';
  return null;
}

/**
 * GOV.UK-style Review-Before-Sending Summary Card (#799)
 * Renders key/value rows with inline Change actions before final confirmation.
 */
export function renderReviewBeforeSendingCard({ heading = 'Review Before Saving', rows = [], confirmLabel = 'Confirm & Save Entry', onConfirm, onEditAll } = {}) {
  const list = el('dl', { class: 'v302-review-dl' }, rows.flatMap(r => [
    el('div', { class: 'v302-review-row' }, [
      el('dt', { class: 'v302-review-key', text: r.label }),
      el('dd', { class: 'v302-review-val', text: r.value || 'Not specified' }),
      typeof r.onChange === 'function'
        ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: `Change ${r.label}`, onClick: r.onChange })
        : null
    ].filter(Boolean))
  ]));

  return el('section', { class: 'v30-review-preview v302-review-card block-gap-sm', 'aria-label': heading }, [
    el('strong', { text: heading }),
    list,
    el('div', { class: 'stack-row block-gap-sm' }, [
      typeof onEditAll === 'function'
        ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Edit Details', onClick: onEditAll })
        : null,
      typeof onConfirm === 'function'
        ? el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: confirmLabel, onClick: onConfirm })
        : null
    ].filter(Boolean))
  ]);
}

function mountAndPrintTemplate(templateClass, nodes, toastLabel) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('v302PrintStage');
  if (existing) existing.remove();

  const stage = el('div', { id: 'v302PrintStage', class: `v302-print-stage ${templateClass}` }, nodes);
  document.body.appendChild(stage);
  document.body.classList.add('v302-printing');

  const cleanup = () => {
    document.body.classList.remove('v302-printing');
    stage.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  showToast(`Opening print preview for ${toastLabel}…`);
  try {
    window.print();
  } catch {
    cleanup();
    showToast('Print preview is unavailable in this browser view.');
  }
  setTimeout(cleanup, 60000);
}

export function printAvery5160Labels() {
  const tenant = getTenant();
  const churchName = tenant?.name || 'Your Church Care Porch';
  const slug = encodeURIComponent(tenant?.id || 'westbridge');
  const url = `splicetogether.com/?church=${slug}`;
  const cells = [];
  for (let i = 0; i < 30; i++) {
    cells.push(el('div', { class: 'v302-label-cell' }, [
      el('strong', { text: churchName }),
      el('span', { text: 'Need a hand or want to bless a neighbor?' }),
      el('span', { class: 'v302-label-url', text: url })
    ]));
  }
  mountAndPrintTemplate('v302-avery-5160', cells, 'Avery 5160 (30-up labels)');
}

export function printAvery5371PocketCards() {
  const tenant = getTenant();
  const churchName = tenant?.name || 'Your Church Care Porch';
  const slug = encodeURIComponent(tenant?.id || 'westbridge');
  const url = `https://www.splicetogether.com/?church=${slug}`;
  const cards = [];
  for (let i = 0; i < 10; i++) {
    cards.push(el('div', { class: 'v302-card-5371' }, [
      el('strong', { text: `${churchName} · Care Porch` }),
      el('p', { text: 'Meals, rides, prayer, or a quiet pastor call — no app download required.' }),
      el('span', { class: 'v302-label-url', text: url })
    ]));
  }
  mountAndPrintTemplate('v302-avery-5371', cards, 'Avery 5371 (10-up pocket cards)');
}

export function printSixCardPewSheet() {
  const tenant = getTenant();
  const churchName = tenant?.name || 'Your Church Care Porch';
  const slug = encodeURIComponent(tenant?.id || 'westbridge');
  const url = `splicetogether.com/?church=${slug}&mode=pew`;
  const cards = [];
  for (let i = 0; i < 6; i++) {
    cards.push(el('div', { class: 'v302-pew-card' }, [
      el('div', { class: 'v302-pew-eyebrow', text: churchName }),
      el('strong', { text: 'You Don’t Have to Carry a Heavy Week Alone' }),
      el('p', { text: 'Ask for a practical hand, share a prayer, or lend 20 minutes to a neighbor. No account or app download needed.' }),
      el('div', { class: 'v302-pew-footer', text: `Visit ${url} · Or call the church office landline` })
    ]));
  }
  mountAndPrintTemplate('v302-pew-6up', cards, '6-Card Tabletop Pew Sheet');
}

export function getLandlineHouseholds() {
  return readV29Json(LANDLINE_KEY, []);
}

export function saveLandlineHousehold({ householdLabel, preferredWindow = 'Weekday Mornings', verbalConsent = true } = {}) {
  const cleanLabel = String(householdLabel || '').trim().slice(0, 48);
  if (!cleanLabel) return null;
  const entry = {
    id: 'll_' + Date.now(),
    householdLabel: cleanLabel,
    preferredWindow: String(preferredWindow || 'Weekday Mornings').slice(0, 40),
    verbalConsent: Boolean(verbalConsent),
    tcpaStatus: verbalConsent ? 'verbal_opt_in' : 'paper_only',
    createdAt: new Date().toISOString()
  };
  const list = getLandlineHouseholds();
  list.unshift(entry);
  writeV29Json(LANDLINE_KEY, list.slice(0, 40));
  return entry;
}

export function openPaperAndLandlineKitSheet(draftReview = null) {
  const tenant = getTenant();
  const slug = tenant?.id || 'westbridge';
  const households = getLandlineHouseholds();

  const wrap = el('div', { class: 'data-list' }, [
    el('div', { class: 'notice-bar', text: 'Zero-app hospitality for seniors, flip-phone households, and printed pew racks. Never store street addresses or private phone numbers in shared notes.' })
  ]);

  // 1. Print Sheets (Avery 5160, Avery 5371, 6-Card Pew Snaps)
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '1. Ready-to-Print Care Sheets (US Letter)' }),
    el('p', { class: 'muted', text: 'Exact US Letter margins for standard church office stock — prints straight from your browser.' }),
    el('div', { class: 'linen-ledger block-gap-sm' }, [
      createAnchoredRow({
        family: 'home',
        leadStem: 'Avery 5160 Labels',
        title: '30-up Care Porch stickers (1" × 2.625")',
        detail: 'Great for meal-drop containers, welcome folders, and homebound mailers.',
        effort: '30-Up',
        dest: 'none',
        onClick: () => printAvery5160Labels()
      }),
      createAnchoredRow({
        family: 'visit',
        leadStem: 'Avery 5371 Pocket Cards',
        title: '10-up wallet & fridge cards (2" × 3.5")',
        detail: 'Hand one to hospital families, seniors, or first-time Sunday guests.',
        effort: '10-Up',
        dest: 'none',
        onClick: () => printAvery5371PocketCards()
      }),
      createAnchoredRow({
        family: 'prayer',
        leadStem: '6-Card Pew Snaps',
        title: '2×3 tabletop & chair-back cards',
        detail: 'Warm front-porch invite with landline reassurance and zero-app link.',
        effort: '6-Up',
        dest: 'none',
        onClick: () => printSixCardPewSheet()
      })
    ])
  ]));

  // 2. TCPA-Safe Landline Roster with GOV.UK Review-Before-Saving Step (#799, #1223)
  if (draftReview) {
    wrap.appendChild(renderReviewBeforeSendingCard({
      heading: 'Review Landline Household Before Saving',
      rows: [
        { label: 'Household', value: draftReview.householdLabel, onChange: () => openPaperAndLandlineKitSheet(null) },
        { label: 'Best Call Window', value: draftReview.preferredWindow, onChange: () => openPaperAndLandlineKitSheet(null) },
        { label: 'TCPA Permission', value: draftReview.verbalConsent ? 'Verbal call permission recorded' : 'Paper mail / in-person only', onChange: () => openPaperAndLandlineKitSheet(null) }
      ],
      confirmLabel: 'Confirm & Save Landline Household',
      onEditAll: () => openPaperAndLandlineKitSheet(null),
      onConfirm: () => {
        saveLandlineHousehold(draftReview);
        showToast(`Saved ${draftReview.householdLabel} to your landline care roster.`);
        openPaperAndLandlineKitSheet(null);
        notify();
      }
    }));
  } else {
    const llName = el('input', { class: 'input', type: 'text', placeholder: 'First name + neighborhood (e.g., Dorothy H. · Maple Area)', maxlength: '48' });
    const llWin = el('select', { class: 'input', 'aria-label': 'Best call window' }, [
      el('option', { value: 'Weekday Mornings (9am–12pm)', text: 'Weekday Mornings (9am–12pm)' }),
      el('option', { value: 'Weekday Afternoons (1pm–4pm)', text: 'Weekday Afternoons (1pm–4pm)' }),
      el('option', { value: 'Sunday After Service', text: 'Sunday After Service' })
    ]);
    const consentCb = el('input', { type: 'checkbox', checked: true });
    const reviewBtn = el('button', {
      type: 'button',
      class: 'btn btn-amber btn-sm',
      text: 'Review Before Saving',
      onClick: () => {
        const clean = String(llName.value || '').trim();
        if (!clean) { showToast('Enter a household name and area first.'); return; }
        openPaperAndLandlineKitSheet({
          householdLabel: clean,
          preferredWindow: llWin.value,
          verbalConsent: Boolean(consentCb.checked)
        });
      }
    });

    const llRows = households.slice(0, 4).map(h => createAnchoredRow({
      family: 'visit',
      leadStem: h.tcpaStatus === 'verbal_opt_in' ? 'Call OK' : 'Paper Only',
      title: h.householdLabel,
      detail: `Preferred window: ${h.preferredWindow}`,
      effort: 'Landline',
      status: 'active',
      dest: 'none'
    }));

    wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
      el('strong', { text: '2. TCPA-Safe Landline & Paper Roster' }),
      el('p', { class: 'muted', text: 'Keep seniors and flip-phone members connected without a smartphone. Every entry pauses for a review step before saving.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [llName, llWin]),
      el('label', { class: 'check-tile block-gap-sm' }, [consentCb, el('span', { text: 'Household gave verbal permission for Care Team landline check-ins' })]),
      el('div', { class: 'stack-row block-gap-sm' }, [reviewBtn]),
      llRows.length ? el('div', { class: 'linen-ledger block-gap-sm' }, llRows) : el('p', { class: 'muted', text: 'No landline-only households logged yet.' })
    ]));
  }

  // 3. Reply DONE Email-Verb Bridge (#1354)
  const replyEmail = `intake+${slug}@inbound.splicetogether.com`;
  const copyVerbsBtn = el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    text: 'Copy Reply-Verb Helper Note',
    onClick: async () => {
      const note = `No app needed — reply to ${replyEmail} with DONE once a meal or ride is dropped off, NEED BACKUP if plans change, or STOP to pause messages.`;
      const ok = await copyTextReliable(note);
      showToast(ok ? 'Copied Reply DONE helper instructions.' : 'Select and copy the email address shown.');
    }
  });
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: '3. Plain-Email “Reply DONE” Bridge' }),
    el('p', { class: 'muted', text: `Helpers who prefer email can reply directly to ${replyEmail} with DONE, COVERED, NEED BACKUP, or STOP — zero login required.` }),
    el('div', { class: 'stack-row block-gap-sm' }, [copyVerbsBtn])
  ]));

  const closeBtn = el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close Print & Landline Kit', onClick: () => closeShell(true) });
  openSheet({
    title: 'Print Kits & Landline Bridges',
    subtitle: 'Avery 5160/5371 stock, 6-card pew snaps, landline roster & Reply DONE email verbs.',
    bodyNodes: [wrap],
    footerNodes: [closeBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceOpenPaperAndLandlineKit = openPaperAndLandlineKitSheet;
  window.spliceParseReplyEmailVerb = parseReplyEmailVerb;
  window.spliceGetLandlineHouseholds = getLandlineHouseholds;
}
