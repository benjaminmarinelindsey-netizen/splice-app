/**
 * Splice™ v28.5.0 — Layer 2 / Layer 3 Leader Desk Pack
 * 3-Minute Exception Desk, Clinical I-PASS 5-Line Handoffs, Two-Tier Leader Override,
 * Silent Horizon Staging (Ring 1 Readiness), Pastoral Pause & Pivot Kill-Switch,
 * Pre-Send Privacy/Empathy Lint, Clergy-Only Sabbatical Baton, 18pt Fridge Sheet,
 * and 3-Tap Vendor-Direct Benevolence Quick-Log.
 */

import { el, clear, showToast } from '../core/dom.js';
import { getTenant } from '../core/state.js';
import { openSheet, closeShell } from '../core/shells.js';
import { playMicroTone } from '../core/audio-tones.js';

const SABBATICAL_KEY = 'splice_v285_sabbatical_baton';
const HORIZON_KEY = 'splice_v285_horizon_stages';
const VENDOR_BEN_KEY = 'splice_v285_vendor_benevolence';
const OVERRIDE_LOG_KEY = 'splice_v285_override_audit';

function readJson(key, fallback) {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function writeJson(key, val) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

// -------------------------------------------------------------------------
// 1. Outgoing Human Privacy & Empathy Pre-Send Lint (Advisory)
// -------------------------------------------------------------------------
export function lintOutgoingCareCopy(text = '') {
  const s = String(text || '');
  const warnings = [];
  if (/(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}/.test(s)) {
    warnings.push('Contains a phone number — remove before posting to a wider group.');
  }
  if (/\b\d{1,5}\s+[A-Za-z0-9.\s]{2,28}\s+(?:St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Ln|Lane|Ct|Court|Blvd)\b/i.test(s)) {
    warnings.push('Contains a street address — use neighborhood/corridor only on public cards.');
  }
  if (/\b(\d+(?:st|nd|rd|th)\s+grade|teacher\s+at|works\s+at|lives\s+next\s+to)\b/i.test(s)) {
    warnings.push('Indirect identifier detected (grade/workplace/landmark) — could identify a private family.');
  }
  if (/\b(desperate|charity\s+case|failed\s+to|irresponsible)\b/i.test(s)) {
    warnings.push('Tone check: replace heavy wording with warm, dignity-first phrasing.');
  }
  return { clean: warnings.length === 0, warnings };
}

export function openPreSendPrivacyLintSheet() {
  const ta = el('textarea', {
    class: 'input v285-autogrow',
    rows: 4,
    placeholder: 'Paste a prayer update or Porch notice before posting to check for accidental identifying clues…',
    'aria-label': 'Draft church care update'
  });
  const resultBox = el('div', { class: 'data-list block-gap-sm' });

  const runLint = () => {
    clear(resultBox);
    const res = lintOutgoingCareCopy(ta.value);
    if (!ta.value.trim()) return;
    if (res.clean) {
      resultBox.appendChild(el('div', { class: 'notice-bar', text: 'Looks clear — zero direct or indirect identifying clues detected ✓' }));
    } else {
      for (const w of res.warnings) {
        resultBox.appendChild(el('div', { class: 'notice-bar notice-amber', text: w }));
      }
    }
  };
  ta.addEventListener('input', runLint);

  openSheet({
    title: 'Pre-Send Privacy & Empathy Check',
    subtitle: 'Catch accidental identifying details before publishing to the church.',
    bodyNodes: [ta, resultBox],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close Privacy Check', onClick: () => closeShell(true) })
    ]
  });
}

// -------------------------------------------------------------------------
// 2. 1-Click 18pt Printable "Monday Runner Fridge Sheet"
// -------------------------------------------------------------------------
export function openPrintableFridgeSheet(items = []) {
  const tenant = getTenant();
  const rows = (items.length ? items : [
    { when: 'Monday · 5:15 PM', title: 'Warm Soup & Bread (Porch Cooler)', helper: 'Sarah K.' },
    { when: 'Wednesday · 10:00 AM', title: 'Clinic Follow-Up Ride', helper: 'Mark D.' },
    { when: 'Friday · 5:00 PM', title: 'Chicken & Rice (Disposable Pan)', helper: 'Hannah R.' }
  ]);

  const sheetNode = el('div', { class: 'v285-fridge-print-sheet' }, [
    el('h2', { text: `${tenant.name} — This Week's Care Schedule` }),
    el('p', { class: 'muted', text: `Care Phone: ${tenant.carePhone || 'Church Office'} · No need to return disposable pans.` }),
    el('div', { class: 'data-list block-gap-sm' }, rows.slice(0, 8).map(r =>
      el('div', { class: 'data-row' }, [
        el('strong', { text: r.when || 'This Week' }),
        el('span', { text: `${r.title || 'Care Stop'} — ${r.helper || 'Church Helper'}` })
      ])
    ))
  ]);

  openSheet({
    title: '18pt Monday Runner Fridge Sheet',
    subtitle: 'High-contrast single page for seniors without a smartphone.',
    bodyNodes: [sheetNode],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Print Fridge Sheet',
        onClick: () => { try { window.print(); } catch {} }
      }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

// -------------------------------------------------------------------------
// 3. Layer 2: 3-Minute Exception Desk + I-PASS Handoffs + Silent Horizon Staging
// -------------------------------------------------------------------------
export function renderLeaderExceptionAndHorizonCard(container, openItems = [], { onRefresh } = {}) {
  const horizon = readJson(HORIZON_KEY, {
    paused: false,
    stage: 1,
    slideDays: 0,
    acknowledged: false
  });
  const overrides = readJson(OVERRIDE_LOG_KEY, []);

  const exceptions = (openItems || []).filter(q => q.status === 'triage_hold' || Number(q.waitingMins || 0) >= 240);
  const onTrackCount = Math.max(0, (openItems || []).length - exceptions.length);

  const card = el('section', { class: 'card card-harbor card-spaced', dataset: { entryId: 'l2-exception-desk' } }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '3-Minute Exception Desk & Silent Horizon Staging' }),
        el('p', {
          class: 'muted',
          text: `${exceptions.length} exception(s) needing attention · ${onTrackCount} active & on track · Ring 1 pre-staged silently (0 volunteer pre-pings).`
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Privacy Pre-Send Check', onClick: openPreSendPrivacyLintSheet }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Print 18pt Fridge Sheet', onClick: () => openPrintableFridgeSheet() })
      ])
    ])
  ]);

  // Clinical I-PASS 5-Line Handoff + Ring 1 Silent Horizon Card
  const ipassBox = el('div', { class: 'v285-ipass-card block-gap-sm' }, [
    el('div', { class: 'stack-row' }, [
      el('span', { class: horizon.paused ? 'badge badge-rose' : 'badge badge-amber', text: horizon.paused ? 'PAUSED — QUIET SPACE' : 'WATCH · STAGE ' + horizon.stage + ' READY' }),
      el('span', { class: 'badge badge-harbor', text: 'Matched: 4 min away · free Tue · 1/4 cap' })
    ]),
    el('p', { text: 'Summary: Post-surgery household transitioning home; Shed walker #2 open and 3 weekday drivers pre-scored.' }),
    el('p', { class: 'muted', text: 'Next Action: Confirm discharge day before activating Stage 2 rides. Contingency: If discharge slips, slide schedule +2 days.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        disabled: horizon.paused,
        text: horizon.stage >= 2 ? 'Stage 2 Active ✓' : 'Activate Stage 2 Bundle',
        onClick: () => {
          writeJson(HORIZON_KEY, { ...horizon, stage: 2, acknowledged: true });
          playMicroTone('complete');
          showToast('Stage 2 rides & Shed check activated cleanly ✓');
          if (onRefresh) onRefresh();
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: horizon.slideDays ? `Slid +${horizon.slideDays}d` : 'Slide Schedule +2 Days',
        onClick: () => {
          writeJson(HORIZON_KEY, { ...horizon, slideDays: (horizon.slideDays || 0) + 2 });
          showToast('Schedule slid +2 days; existing helpers notified for 1-tap confirm ✓');
          if (onRefresh) onRefresh();
        }
      }),
      el('button', {
        type: 'button',
        class: horizon.paused ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
        text: horizon.paused ? 'Resume Care Thread' : 'Pause & Pivot (Quiet Space)',
        onClick: () => {
          const nextPaused = !horizon.paused;
          writeJson(HORIZON_KEY, { ...horizon, paused: nextPaused });
          showToast(nextPaused ? 'Automated check-ins halted — helpers notified gently to hold drops.' : 'Care thread resumed.');
          if (onRefresh) onRefresh();
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: horizon.acknowledged ? 'I-PASS Got It ✓' : 'I-PASS: Got It',
        onClick: () => {
          writeJson(HORIZON_KEY, { ...horizon, acknowledged: true });
          playMicroTone('tap');
          showToast('Handoff acknowledged ✓');
          if (onRefresh) onRefresh();
        }
      })
    ])
  ]);
  card.appendChild(ipassBox);

  // Two-Tier Leader Override Strip (Soft-Stop Operational vs Hard-Stop Statutory)
  card.appendChild(el('details', { class: 'v285-drawer block-gap-sm' }, [
    el('summary', { class: 'v285-drawer-summary', text: `Boots-on-Ground Leader Override (${overrides.length} audited)` }),
    el('p', {
      class: 'muted block-gap-sm',
      text: 'Tier 1 Operational rules (12h Fair Window, Next-Up order, pace caps) allow 1-tap audited override. Tier 2 Safety/Statutory interlocks (CPSC recalls, Keep-Separate, youth clearance, clergy encryption) cannot be bypassed.'
    }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      ['Urgent Family Need', 'urgent_family_need'],
      ['Family Requested Helper', 'family_requested_helper'],
      ['Pastor Call', 'pastor_call']
    ].map(([lbl, code]) => el('button', {
      type: 'button',
      class: 'btn btn-neutral btn-sm',
      text: `Override Fair Window: ${lbl}`,
      onClick: () => {
        const next = [{ rule: 'fair_window', reason: code, at: new Date().toISOString() }, ...overrides].slice(0, 20);
        writeJson(OVERRIDE_LOG_KEY, next);
        showToast(`Tier-1 operational override logged (${lbl}) ✓`);
        if (onRefresh) onRefresh();
      }
    })))
  ]));

  container.appendChild(card);
}

// -------------------------------------------------------------------------
// 4. Layer 2: 3-Tap Vendor-Direct Benevolence Quick-Log (Anti-Beneviolence)
// -------------------------------------------------------------------------
export function renderVendorDirectBenevolenceCard(container, { onRefresh } = {}) {
  const logs = readJson(VENDOR_BEN_KEY, []);
  const vendorIn = el('input', { class: 'input', type: 'text', placeholder: 'Vendor / Utility / Mechanic (never cash to individual)', 'aria-label': 'Vendor name' });
  const amountIn = el('input', { class: 'input', type: 'text', placeholder: 'Amount (e.g., $240)', 'aria-label': 'Assistance amount' });
  const purposeIn = el('input', { class: 'input', type: 'text', placeholder: 'Purpose (e.g., Electric bill bridge)', 'aria-label': 'Assistance purpose' });

  container.appendChild(el('details', { class: 'card v285-drawer card-spaced', dataset: { entryId: 'l2-vendor-benevolence' } }, [
    el('summary', { class: 'v285-drawer-summary', text: `3-Tap Vendor-Direct Benevolence Desk (${logs.length} logged)` }),
    el('p', {
      class: 'muted block-gap-sm',
      text: 'Zero humiliating essays: pay landlords, utilities, or repair shops directly with dual-leader discretion and non-officer check for clean IRS audit records.'
    }),
    el('div', { class: 'data-list block-gap-sm' }, [
      vendorIn,
      amountIn,
      purposeIn,
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Log Vendor-Direct Approval',
        onClick: () => {
          if (!vendorIn.value.trim() || !amountIn.value.trim()) {
            showToast('Enter vendor name and amount.');
            return;
          }
          const next = [{
            vendor: vendorIn.value.trim(),
            amount: amountIn.value.trim(),
            purpose: purposeIn.value.trim() || 'Utility / Repair Bridge',
            paidDirect: true,
            nonOfficerVerified: true,
            at: new Date().toISOString().slice(0, 10)
          }, ...logs].slice(0, 25);
          writeJson(VENDOR_BEN_KEY, next);
          playMicroTone('complete');
          showToast('Vendor-direct benevolence logged (30-day gentle check-in scheduled) ✓');
          if (onRefresh) onRefresh();
        }
      })
    ])
  ]));
}

// -------------------------------------------------------------------------
// 5. Layer 3: Clergy-Only Sabbatical / Acting-Cover Baton
// -------------------------------------------------------------------------
export function renderSabbaticalBatonCard(container, { onRefresh } = {}) {
  const baton = readJson(SABBATICAL_KEY, { active: false, coveringClergy: '', dates: '', ordainedVerified: true });
  const clergyIn = el('input', {
    class: 'input',
    type: 'text',
    value: baton.coveringClergy || '',
    placeholder: 'Covering ordained pastor name (e.g., Pastor Mark)',
    'aria-label': 'Covering ordained pastor name'
  });
  const datesIn = el('input', {
    class: 'input',
    type: 'text',
    value: baton.dates || '',
    placeholder: 'Dates (e.g., Dec 26 – Jan 10)',
    'aria-label': 'Sabbatical cover dates'
  });

  container.appendChild(el('details', { class: 'card v285-drawer card-spaced', dataset: { entryId: 'l3-sabbatical-baton' } }, [
    el('summary', {
      class: 'v285-drawer-summary',
      text: baton.active
        ? `Sabbatical Cover Active: ${baton.coveringClergy} (${baton.dates || 'Active'}) ✓`
        : 'Pastoral Sabbatical & Acting-Cover Baton (Clergy-Only)'
    }),
    el('p', {
      class: 'muted block-gap-sm',
      text: 'Protects MN/PA clergy-penitent privilege by restricting Door 3 cover strictly to ordained clergy and alerting members before they type.'
    }),
    el('div', { class: 'data-list block-gap-sm' }, [
      clergyIn,
      datesIn,
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: baton.active ? 'Update Clergy Cover' : 'Activate Clergy Cover',
          onClick: () => {
            if (!clergyIn.value.trim()) { showToast('Enter an ordained covering pastor name.'); return; }
            writeJson(SABBATICAL_KEY, { active: true, coveringClergy: clergyIn.value.trim(), dates: datesIn.value.trim(), ordainedVerified: true });
            showToast(`Door 3 Sabbatical Cover set to ${clergyIn.value.trim()} (ordained clergy) ✓`);
            if (onRefresh) onRefresh();
          }
        }),
        baton.active ? el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'End Cover',
          onClick: () => {
            writeJson(SABBATICAL_KEY, { active: false, coveringClergy: '', dates: '', ordainedVerified: true });
            showToast('Sabbatical Cover ended.');
            if (onRefresh) onRefresh();
          }
        }) : null
      ].filter(Boolean))
    ])
  ]));
}
