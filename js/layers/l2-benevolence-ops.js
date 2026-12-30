import { resolveRegionalSeedPack } from '../core/church-dna.js';
import { getBenevolenceGuardrails, saveBenevolenceGuardrails } from '../core/bus.js';
import { renderFiduciaryQboAplosAndResourceMultiplierDrawer } from './w16-build-d-enterprise-freeze.js';
import { renderStandaloneScreeningGuardCard } from './w5-desk-safeguards.js';
/**
 * Splice™ v20.2 — Layer 2 Care Fund Stewardship, 2026 IRS Benevolence Vault,
 * Accountable $50 Micro-Blessings, 30/60/90-Day Bridge-Not-Crutch Rebuild Plans,
 * Dynamic 50-State Volunteer Screening & Continuity Vault (Step 2C-3)
 * Zero innerHTML · Zero inline styles · Zero SSN/TIN/Bank PII stored.
 */

import { el, clear, showToast } from '../core/dom.js';
import { apiLogMicroBlessingReceipt } from '../core/api.js';
import {
  state, getTenant, getConfig, getTerm, getActiveStateCode,
  pushCareQueueItem, addAuditEntry, notify
} from '../core/state.js';
import {
  getVouchers, getVaultEntries, recordBenevolenceVaultEntry,
  getCombined2026VendorTotals, normalizeUnitAddress,
  getBenevolenceBudgetCap, setBenevolenceBudgetCap,
  IRS_2026_W9_UNIVERSAL_FLOOR_CENTS
} from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import { makeHowLinkBtn } from './l3-field-manual.js';
import {
  filterSafePairs, formatChurchVerifiedBadge, detectPeerOvershare
} from '../services/safety.js';

const SCREENING_KEY = 'splice_v194_screening_radar';
const STAFFING_KEY = 'splice_v194_staffing_mins';
const SAFETY_CONT_KEY = 'splice_v194_safety_continuity';
const MICRO_BLESSING_KEY = 'splice_v202_micro_blessings';
const REBUILD_PLANS_KEY = 'splice_v202_bridge_rebuild_plans';

const W9_HEADSUP_2026_CENTS = 150000; // $1,500 YTD heads-up before $2,000 federal 1099-NEC/MISC
const MAX_MICRO_BLESSING_CENTS = 5000; // $50.00 single-receipt accountable ceiling
const MONTHLY_MICRO_CAP_CENTS = 15000; // $150.00 rolling 30-day per-volunteer ceiling
const ACCOUNTABLE_RECEIPT_MAX_DAYS = 60; // Treas. Reg. § 1.62-2(g)(2)(i) 60-day safe harbor

const PROHIBITED_MICRO_ITEMS_RE =
  /\b(cash|gift\s*card|visa\s*card|mastercard|amex|prepaid\s*card|venmo|zelle|cash\s*app|paypal|alcohol|beer|wine|liquor|tobacco|cigarette|vape|lottery)\b/i;

const US_STATE_CODES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
  'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
  'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'
];

let statePackCache = null;
async function loadStateCompliancePack() {
  if (statePackCache) return statePackCache;
  try {
    const res = await fetch('/data/state_compliance_packs.json');
    if (res.ok) statePackCache = await res.json();
  } catch { /* fallback below */ }
  return statePackCache;
}

function getJurisdictionSync(code) {
  const clean = String(code || getActiveStateCode() || 'MN').toUpperCase();
  const j = statePackCache?.jurisdictions?.[clean];
  return j ? { code: clean, ...j } : {
    code: clean,
    name: clean,
    childHotline: 'Contact County Child Protection or Childhelp 1-800-422-4453',
    adultHotline: 'Eldercare Locator / APS 1-800-677-1116',
    youthScreening: {
      templateId: 'standard_8pt',
      renewalMonths: 36,
      summary: 'Standard youth protection check: national criminal & sex offender search, multi-state history, state child protection check, and Two-Adult rule.'
    },
    tax1099: {
      stateThreshold: 2000,
      directFile: false,
      note: '2026 federal 1099-NEC/MISC threshold is $2,000 (Attorney Box 10 & strict-state floor).'
    }
  };
}

const DEFAULT_SCREENINGS = [
  { id: 'sc_1', memberHash: 'sc_sarah', name: 'Sarah M.', lane: 'Kids / Youth & Care Team', status: 'Cleared', verifiedAt: '2025-08-15', expiresAt: '2027-08-15', termEnds: '2027-05-01', roleTerm: '2-Yr Term', stateChecklist: 'Church-Verified ✓' },
  { id: 'sc_2', memberHash: 'sc_mark', name: 'Mark D.', lane: 'Care Helper & Youth Buddy', status: 'Expiring Soon', verifiedAt: '2025-01-12', expiresAt: '2027-01-12', termEnds: '2027-01-31', roleTerm: '1-Yr Term', stateChecklist: 'Renewal Due' },
  { id: 'sc_3', memberHash: 'sc_david', name: 'David R.', lane: 'Vetted Church Driver (MVR)', status: 'Cleared', verifiedAt: '2025-04-20', expiresAt: '2027-04-20', termEnds: '2027-06-01', roleTerm: '2-Yr Term', stateChecklist: 'MVR Verified ✓' },
  { id: 'sc_4', memberHash: 'sc_hannah', name: 'Hannah K.', lane: 'Nursery & Caregiver Respite', status: 'Renewal Needed', verifiedAt: '2024-11-30', expiresAt: '2026-11-30', termEnds: '2026-12-31', roleTerm: 'Term Check-In', stateChecklist: 'Pending Renewal' }
];

const DEFAULT_STAFFING = [
  { id: 'ms_1', ministry: 'Nursery & Preschool (Two-Adult Rule)', required: 4, scheduled: 4, note: 'Strict Two-Adult minimum enforced.' },
  { id: 'ms_2', ministry: 'Sunday Care Desk & Welcome', required: 2, scheduled: 2, note: 'Covers Lobby Kiosk & Walk In With Me.' },
  { id: 'ms_3', ministry: 'Safety & Medical Watch Team', required: 3, scheduled: 2, note: '1 backup usher/AED runner needed for late service.' }
];

const DEFAULT_CONTINUITY = {
  pastoralSabbathDay: 'Friday (Protected — Auto-Routes Non-Emergencies)',
  sabbaticalBackupLead: 'Pastor Jeremiah & Senior Elder Bench',
  sabbathShieldOn: true,
  lastVaultBackupDate: '2026-11-28',
  safetyRadioChannel: 'Channel 2 · Medical / Door Lead'
};

const DEFAULT_REBUILD_PLANS = [
  {
    id: 'rbp_1',
    householdLabel: 'SW Area Household — Seasonal Utility & Shift-Change Bridge',
    stage: 2, // 1 = Days 1-30 Stabilize, 2 = Days 31-60 Margin & Ally, 3 = Days 61-90 Steady Ground
    step30: 'Direct utility payment + County Energy Assistance (211) application submitted',
    step60: 'Paired with Budget & Utility Equal-Pay Mentor (1 coffee check-in)',
    step90: 'Confirm seasonal utility stability & extend low-pressure Shared Table welcome',
    updatedAt: '2026-12-01'
  }
];

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

// ===== 1. ACCOUNTABLE $50 MICRO-BLESSING RECEIPT VALIDATOR & REIMBURSEMENT SHEET =====
export function validateMicroBlessingReimbursement(payload = {}, existingEntries = []) {
  const volunteerName = String(payload.volunteerName || '').trim();
  const approverName = String(payload.approverName || '').trim();
  const merchantName = String(payload.merchantName || '').trim();
  const itemsSummary = String(payload.itemsSummary || '').trim();
  const purchaseDate = String(payload.purchaseDate || '').trim();
  const amountNum = Number(payload.amountDollars);
  const amountCents = Number.isFinite(amountNum) ? Math.round(amountNum * 100) : 0;

  if (payload.isEmployeeOrStaff || payload.isOfficerOrBoard) {
    return {
      ok: false,
      reason: 'staff_or_officer_blocked',
      message: 'Assistance for church staff (IRC § 102(c)) or officers/board (§ 4958) cannot use Micro-Blessing reimbursements.'
    };
  }
  if (!volunteerName || !approverName) {
    return {
      ok: false,
      reason: 'missing_names',
      message: 'Enter both the volunteer submitting the receipt and the approving Care Lead / Treasurer.'
    };
  }
  if (volunteerName.toLowerCase() === approverName.toLowerCase()) {
    return {
      ok: false,
      reason: 'self_approval_blocked',
      message: 'Two-person accountability: a different Care Lead or Treasurer must approve your receipt.'
    };
  }
  if (!merchantName || merchantName.length < 2) {
    return {
      ok: false,
      reason: 'missing_merchant',
      message: 'Enter the store or pharmacy name printed on the itemized receipt.'
    };
  }
  if (amountCents < 100 || amountCents > MAX_MICRO_BLESSING_CENTS) {
    return {
      ok: false,
      reason: 'exceeds_50_cap',
      message: 'Micro-Blessing reimbursements must be between $1.00 and $50.00 — use a Direct-to-Vendor Voucher above $50.'
    };
  }
  if (PROHIBITED_MICRO_ITEMS_RE.test(`${merchantName} ${itemsSummary}`)) {
    return {
      ok: false,
      reason: 'prohibited_cash_equivalent',
      message: 'IRS Accountable Plan rules prohibit cash, gift cards, payment apps, or restricted items — reimburse tangible goods only.'
    };
  }
  if (!payload.itemizedReceiptConfirmed) {
    return {
      ok: false,
      reason: 'missing_itemized_receipt',
      message: 'Confirm that an itemized store receipt (showing items & date) was provided to the Treasurer.'
    };
  }

  const parsedTs = purchaseDate ? Date.parse(`${purchaseDate}T12:00:00`) : NaN;
  if (!Number.isFinite(parsedTs)) {
    return {
      ok: false,
      reason: 'invalid_date',
      message: 'Select the purchase date printed on the store receipt.'
    };
  }
  const ageDays = (Date.now() - parsedTs) / 86400000;
  if (ageDays < -1.5 || ageDays > ACCOUNTABLE_RECEIPT_MAX_DAYS) {
    return {
      ok: false,
      reason: 'receipt_over_60_days',
      message: 'IRS Accountable Plan safe harbor (Treas. Reg. § 1.62-2) requires receipts within 60 days of purchase.'
    };
  }

  const overshare = detectPeerOvershare(itemsSummary, { maxChars: 120 });
  if (overshare.flagged) {
    return {
      ok: false,
      reason: 'pii_in_summary',
      message: 'Keep the item summary to tangible goods only (e.g., "Soup, diapers & household supplies") — omit home addresses or medical diagnoses.'
    };
  }

  const thirtyDaysAgo = Date.now() - 30 * 86400000;
  const recentVolunteerCents = (existingEntries || [])
    .filter(e =>
      String(e.volunteerName || '').toLowerCase() === volunteerName.toLowerCase() &&
      Number(e.createdTs || 0) >= thirtyDaysAgo
    )
    .reduce((sum, e) => sum + (Number(e.amountCents) || 0), 0);

  if (recentVolunteerCents + amountCents > MONTHLY_MICRO_CAP_CENTS) {
    return {
      ok: false,
      reason: 'monthly_cap_exceeded',
      message: `${volunteerName} has reached the $150.00 rolling 30-day Micro-Blessing limit — issue a Direct-to-Vendor Voucher instead.`
    };
  }

  return {
    ok: true,
    record: {
      id: `MB-${Date.now().toString(36).toUpperCase()}`,
      createdTs: Date.now(),
      date: purchaseDate,
      volunteerName: volunteerName.slice(0, 48),
      approverName: approverName.slice(0, 48),
      merchantName: merchantName.slice(0, 64),
      itemsSummary: overshare.cleanText || 'Emergency Porch Goods',
      householdLabel: String(payload.householdLabel || 'Area Neighbor').trim().slice(0, 48),
      receiptRef: String(payload.receiptRef || 'Itemized Receipt On File').trim().slice(0, 48),
      amountCents,
      payeeState: String(payload.payeeState || getActiveStateCode()).toUpperCase()
    }
  };
}

function openMicroBlessingReimbursementSheet(onSaved) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const todayIso = new Date().toISOString().slice(0, 10);

  const volIn = el('input', { class: 'input', maxlength: '48', placeholder: 'Volunteer who purchased the item(s) (e.g., Rachel M.)' });
  const appIn = el('input', { class: 'input', maxlength: '48', placeholder: 'Approving Care Lead or Treasurer (must be a different person)' });
  const merchIn = el('input', { class: 'input', maxlength: '64', placeholder: 'Store or Pharmacy name on receipt (e.g., ' + resolveRegionalSeedPack(undefined, getConfig(), getTenant()).groceryVendor + ' or Pharmacy)' });
  const dateIn = el('input', { class: 'input', type: 'date', value: todayIso, 'aria-label': 'Receipt purchase date' });
  const amtIn = el('input', { class: 'input', type: 'number', min: '1', max: '50', step: '0.01', placeholder: 'Exact receipt total up to $50.00 (e.g., 28.45)' });
  const itemsIn = el('input', { class: 'input', maxlength: '110', placeholder: 'Tangible items only (e.g., Pediatric fever reducer, soup & bread — zero cash/gift cards)' });
  const houseIn = el('input', { class: 'input', maxlength: '48', placeholder: 'General area reference only (e.g., Northside Newborn Household)' });
  const refIn = el('input', { class: 'input', maxlength: '48', placeholder: 'Treasurer folder / receipt # (e.g., Envelope #124)' });

  const itemizedCb = el('input', { type: 'checkbox' });
  const empOfficerCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Log Up-to-$50 Neighbor Supply Receipt',
    subtitle: 'Tax-free volunteer reimbursement under IRS Accountable Plan rules (Treas. Reg. § 1.62-2)',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Accountable Plan Guardrails: Capped at $50.00 per itemized receipt ($150/month per volunteer) within 60 days of purchase. Tangible store goods only — never cash, gift cards, or Visa prepaid cards.'
        }),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Volunteer Reimbursed' }), volIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Approving Leader / Treasurer' }), appIn])
        ]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Store / Merchant Name' }), merchIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Receipt Date (Within 60 Days)' }), dateIn])
        ]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Exact Amount ($1.00–$50.00)' }), amtIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Treasurer Receipt Reference' }), refIn])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Tangible Goods Purchased (Zero Medical Diagnoses)' }), itemsIn]),
        el('div', { class: 'field' }, [el('label', { text: 'General Area Reference' }), houseIn]),
        el('label', { class: 'check-tile' }, [
          itemizedCb,
          el('span', { text: 'Itemized Store Receipt Verified: Original or clear photo of the itemized store receipt (no gift cards, alcohol, or cash back) is filed with the Treasurer.' })
        ]),
        el('label', { class: 'check-tile' }, [
          empOfficerCb,
          el('span', { text: 'Check ONLY if recipient household is church staff or an officer/elder (blocks staff/officer payouts per IRS rules).' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Approve & Log Receipt ✓',
        onClick: () => {
          const existing = idbGet(MICRO_BLESSING_KEY, []);
          const check = validateMicroBlessingReimbursement({
            volunteerName: volIn.value,
            approverName: appIn.value,
            merchantName: merchIn.value,
            purchaseDate: dateIn.value,
            amountDollars: amtIn.value,
            itemsSummary: itemsIn.value,
            householdLabel: houseIn.value,
            receiptRef: refIn.value,
            itemizedReceiptConfirmed: itemizedCb.checked,
            isEmployeeOrStaff: empOfficerCb.checked,
            isOfficerOrBoard: empOfficerCb.checked
          }, existing);

          if (!check.ok) {
            showToast(check.message);
            return;
          }
          const next = [check.record, ...existing].slice(0, 120);
          idbSet(MICRO_BLESSING_KEY, next);
          if (!getConfig().practiceMode) {
            apiLogMicroBlessingReceipt({
              tenantId: getTenant().id,
              volunteerName: volIn.value,
              approverName: appIn.value,
              merchantName: merchIn.value,
              purchaseDate: dateIn.value,
              amountDollars: amtIn.value,
              itemsSummary: itemsIn.value,
              householdLabel: houseIn.value,
              receiptRef: refIn.value,
              payeeState: getActiveStateCode(),
              itemizedReceiptConfirmed: itemizedCb.checked
            }).catch(() => {});
          }
          addAuditEntry(
            careTeamTerm,
            `Logged Accountable Micro-Blessing ${check.record.id} ($${(check.record.amountCents / 100).toFixed(2)} at ${check.record.merchantName})`
          );
          closeShell(true);
          showToast(`Neighbor receipt ${check.record.id} logged ($${(check.record.amountCents / 100).toFixed(2)} — exempt accountable reimbursement).`);
          if (onSaved) onSaved();
          notify();
        }
      })
    ]
  });
}

// ===== 2. 30/60/90-DAY "BRIDGE, NOT CRUTCH" HOUSEHOLD REBUILD PLAN =====
export function openBridgeRebuildPlanSheet(onSaved) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const houseIn = el('input', {
    class: 'input',
    maxlength: '70',
    placeholder: 'Area & general bridge label only (e.g., East Area Family — Auto & Utility Bridge)'
  });
  const s30In = el('input', {
    class: 'input',
    maxlength: '130',
    value: 'Direct-to-vendor bridge paid + 211 / Energy Assistance / Hospital 501(r) relief checked',
    placeholder: 'Days 1–30 stabilization step'
  });
  const s60In = el('input', {
    class: 'input',
    maxlength: '130',
    value: 'Optional coffee check-in with a Budget, Career, or Ask-a-Pro Mentor',
    placeholder: 'Days 31–60 practical next step'
  });
  const s90In = el('input', {
    class: 'input',
    maxlength: '130',
    value: '60/90-day stability check-in + warm Shared Table or Life-Stage Circle invitation',
    placeholder: 'Days 61–90 steady-ground step'
  });

  openSheet({
    title: 'Start a 30/60/90-Day Household Rebuild Plan ("Bridge, Not Crutch")',
    subtitle: 'Pairs repeat financial bridges with practical allies and 211 multipliers — zero bank data stored',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Grace-First Anti-Coercion Rule: Emergency food, warmth, and safety relief is never conditioned on worship attendance or group sign-ups. This 30/60/90-day plan is a supportive partnership so families gain lasting margin rather than facing next month’s bill alone.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Area / Private Household Label (Zero Street Address or SSN)' }), houseIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Days 1–30 · Immediate Stabilization & Community Multipliers' }), s30In]),
        el('div', { class: 'field' }, [el('label', { text: 'Days 31–60 · Practical Next Step & Peer Encourager' }), s60In]),
        el('div', { class: 'field' }, [el('label', { text: 'Days 61–90 · Steady Ground & Belonging' }), s90In])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Save 30/60/90 Rebuild Plan ✓',
        onClick: () => {
          const label = houseIn.value.trim();
          if (!label) {
            showToast('Enter a general area/household reference first.');
            return;
          }
          const check = detectPeerOvershare(`${label} ${s30In.value} ${s60In.value} ${s90In.value}`, { maxChars: 420 });
          if (check.reasons.includes('street_address')) {
            showToast('Omit street addresses from Rebuild Plan summaries — use general area labels only.');
            return;
          }
          const plans = idbGet(REBUILD_PLANS_KEY, DEFAULT_REBUILD_PLANS);
          const next = [
            {
              id: `rbp_${Date.now()}`,
              householdLabel: label,
              stage: 1,
              step30: s30In.value.trim() || 'Immediate direct-to-vendor stabilization',
              step60: s60In.value.trim() || 'Practical mentor ally check-in',
              step90: s90In.value.trim() || '90-day stability & Shared Table welcome',
              updatedAt: new Date().toISOString().slice(0, 10)
            },
            ...plans
          ].slice(0, 40);
          idbSet(REBUILD_PLANS_KEY, next);
          addAuditEntry(careTeamTerm, `Started 30/60/90-Day Rebuild Plan for ${label}`);
          closeShell(true);
          showToast('30/60/90-Day Household Rebuild Plan saved.');
          if (onSaved) onSaved();
          notify();
        }
      })
    ]
  });
}

// ===== 3. F-071: ONE-WAY ACCOUNTING BATCH EXPORTS (2026 $2,000 IRS RULES + Box 6 ($2,000/$2,100) Guard. Separate $600 Box 10 Attorney Guard + IRIS) =====
export function exportAccountingBatchCsv(preset = 'iris') {
  const tenant = getTenant();
  const entries = getVaultEntries();
  const vouchers = getVouchers();
  const microBlessings = idbGet(MICRO_BLESSING_KEY, []);
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const formForItem = (vendorType, paymentMethod, paidToPropertyManager = false) => {
    if (vendorType === 'micro_blessing') return 'Exempt Accountable Plan Reimbursement (<= $50 Itemized Receipt · Treas. Reg. 1.62-2)';
    if (paymentMethod === 'card_1099k') return '1099-K Processor ($20k & 200 txns — Exclude from NEC)';
    if (vendorType === 'landlord_rent' && paidToPropertyManager) return 'Exempt (Paid to Property Manager / Real Estate Agent)';
    if (vendorType === 'attorney_gross') return '1099-MISC Box 10 (Attorney >= $600 Lock)';
    if (vendorType === 'medical_provider') return '1099-MISC Box 6 (Medical & Counseling >= $2,000 Federal — Includes Corps)';
    if (vendorType === 'landlord_rent') return '1099-MISC Box 1 (Rent >= $2,000 Federal)';
    if (vendorType === 'auto_service' || vendorType === 'motel_lodging') return '1099-NEC Box 1a (>= $2,000 Federal)';
    if (vendorType === 'camp_scholarship') return 'Direct Youth Camp / Ministry Scholarship (Exempt)';
    return 'Goods / Exempt Direct Aid';
  };

  const unified = [
    ...entries.map(e => {
      const pState = String(e.payeeState || getActiveStateCode()).toUpperCase();
      const j = getJurisdictionSync(pState);
      return {
        date: e.date,
        ref: e.id,
        vendor: e.vendorName,
        payeeStreet: e.payeeStreet || '',
        payeeCity: e.payeeCity || '',
        payeeState: pState,
        payeeZip: e.payeeZip || '',
        stateRule: `${pState} $${j.tax1099?.stateThreshold || 2000}${j.tax1099?.directFile ? ' (Direct State File)' : ''}`,
        category: e.vendorType,
        method: e.paymentMethod === 'card_1099k' ? 'Card/Processor (1099-K)' : 'Check/ACH',
        irsForm: e.irsForm || formForItem(e.vendorType, e.paymentMethod, e.paidToPropertyManager),
        amount: (e.amountCents / 100).toFixed(2),
        w9: e.w9OnFile ? 'YES' : 'CHECK',
        approvers: `${e.approver1} & ${e.approver2}`,
        recusal: e.recusedLeader || 'None',
        memo: e.verifiedHardship
      };
    }),
    ...vouchers.map(v => {
      const pState = String(v.payeeState || getActiveStateCode()).toUpperCase();
      const j = getJurisdictionSync(pState);
      return {
        date: v.createdAt,
        ref: v.code,
        vendor: v.vendorName,
        payeeStreet: '',
        payeeCity: '',
        payeeState: pState,
        payeeZip: '',
        stateRule: `${pState} $${j.tax1099?.stateThreshold || 2000}${j.tax1099?.directFile ? ' (Direct State File)' : ''}`,
        category: v.vendorType,
        method: v.paymentMethod === 'card_1099k' ? 'Card/Processor (1099-K)' : 'Check/ACH',
        irsForm: formForItem(v.vendorType, v.paymentMethod, v.paidToPropertyManager),
        amount: (v.amountCents / 100).toFixed(2),
        w9: v.w9OnFile ? 'YES' : 'CHECK',
        approvers: `${v.approver1} & ${v.approver2}`,
        recusal: 'Verified Closed-Loop',
        memo: `Closed-Loop Voucher (${v.householdLabel})`
      };
    }),
    ...microBlessings.map(mb => {
      const pState = String(mb.payeeState || getActiveStateCode()).toUpperCase();
      return {
        date: mb.date,
        ref: mb.id,
        vendor: `${mb.volunteerName} (Receipt: ${mb.merchantName})`,
        payeeStreet: '',
        payeeCity: '',
        payeeState: pState,
        payeeZip: '',
        stateRule: 'Accountable Plan Exempt (<= $50 Itemized)',
        category: 'micro_blessing',
        method: 'Accountable Reimbursement',
        irsForm: formForItem('micro_blessing', 'check_ach', false),
        amount: (mb.amountCents / 100).toFixed(2),
        w9: 'EXEMPT',
        approvers: `${mb.volunteerName} (Submitted) / ${mb.approverName} (Approved)`,
        recusal: mb.receiptRef || 'Itemized Receipt Verified',
        memo: `Micro-Blessing Goods: ${mb.itemsSummary} (${mb.householdLabel})`
      };
    })
  ];

  let headers;
  let rows;
  let suffix;

  if (preset === 'qbo') {
    suffix = 'quickbooks-online-journal';
    headers = ['Date', 'RefNumber', 'Vendor', 'PayeeStreet', 'PayeeCity', 'PayeeState', 'PayeeZip', 'ExpenseAccount', 'Class', 'AmountUSD', 'PaymentMethod', 'IRS_1099_Status', 'StateRule_2026', 'Approvers', 'Memo_ZeroRecipientPII'];
    rows = unified.map(u => [u.date, u.ref, u.vendor, u.payeeStreet, u.payeeCity, u.payeeState, u.payeeZip, 'Benevolence Assistance Expense', 'Benevolence', u.amount, u.method, u.irsForm, u.stateRule, u.approvers, u.memo]);
  } else if (preset === 'aplos') {
    suffix = 'aplos-fund-accounting';
    headers = ['Date', 'Reference', 'Payee', 'PayeeStreet', 'PayeeCity', 'PayeeState', 'PayeeZip', 'Fund', 'Account', 'AmountUSD', 'PaymentMethod', 'IRS_1099_Status', 'StateRule_2026', 'Memo_ZeroRecipientPII'];
    rows = unified.map(u => [u.date, u.ref, u.vendor, u.payeeStreet, u.payeeCity, u.payeeState, u.payeeZip, 'Benevolence Fund', '5200 - Benevolence Relief', u.amount, u.method, u.irsForm, u.stateRule, `${u.memo} (${u.approvers})`]);
  } else if (preset === 'realm') {
    suffix = 'realm-powerchurch-batch';
    headers = ['PostDate', 'BatchRef', 'VendorName', 'PayeeStreet', 'PayeeCity', 'PayeeState', 'PayeeZip', 'FundCode', 'ExpenseCode', 'DebitUSD', 'Method', 'IRS_1099_Flag', 'StateRule_2026', 'Description'];
    rows = unified.map(u => [u.date, u.ref, u.vendor, u.payeeStreet, u.payeeCity, u.payeeState, u.payeeZip, '02-BENEVOLENCE', '5410-DIRECT-AID', u.amount, u.method, u.irsForm, u.stateRule, u.memo]);
  } else {
    suffix = '2026-benevolence-iris-cpa';
    headers = ['TaxYear', 'FilingChannel', 'DueDate_2027', 'Date', 'PayeeVendor', 'PayeeStreet', 'PayeeCity', 'PayeeState', 'PayeeZip', 'StateRule_2026', 'Category', 'PaymentMethod', 'IRS_Form_Box_2026', 'AmountUSD', 'W9OnFile', 'DualApprovers', 'RecusalNote', 'CharitablePurpose'];
    rows = unified.map(u => [
      '2026',
      'IRS IRIS ($2,000 federal 2026 / $2,100 federal 2027 1099-NEC & 1099-MISC incl. Box 6 Medical/Counseling (no corporate exemption). Separate $600 Box 10 Attorney W-9 guard; 10+ combined W-2/1099 e-file mandatory)',
      u.category === 'landlord_rent' || u.category === 'medical_provider' ? '2027-02-01 Recipient / 2027-03-31 IRIS' : '2027-02-01 (NEC Hard Deadline)',
      u.date,
      u.vendor,
      u.payeeStreet,
      u.payeeCity,
      u.payeeState,
      u.payeeZip,
      u.stateRule,
      u.category,
      u.method,
      u.irsForm,
      u.amount,
      u.w9,
      u.approvers,
      u.recusal,
      u.memo
    ]);
  }

  const csv = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${tenant.slug || 'church'}-${suffix}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast(`Exported ${suffix}.csv (split 2026 IRS address columns · zero member SSNs or giving records).`);
}

export function exportBenevolenceCpaCsv() {
  exportAccountingBatchCsv('iris');
}

// ===== 4. IRS PUB 1771 ($250+ UNREIMBURSED VOLUNTEER EXPENSE ACKNOWLEDGMENT LETTER) =====
function openPub1771VolunteerLetterSheet() {
  const tenant = getTenant();
  const volNameIn = el('input', { class: 'input', placeholder: 'Volunteer full name' });
  const serviceIn = el('input', { class: 'input', placeholder: 'e.g., Storm relief travel, church pantry transport, or youth camp volunteer' });
  const datesIn = el('input', { class: 'input', placeholder: 'e.g., Nov 12–15, 2026' });

  openSheet({
    title: 'IRS Pub 1771 Volunteer Service Acknowledgment ($250+)',
    subtitle: 'Contemporaneous written acknowledgment for volunteers deducting >= $250 in unreimbursed out-of-pocket expenses',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Per IRS Publication 1771, the church confirms the nature of the volunteer service and that no goods or services were provided in return (the church does not verify or state the dollar value of the volunteer’s personal receipts).'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Volunteer Name' }), volNameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Description of Volunteer Services Provided' }), serviceIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Service Date(s)' }), datesIn]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: `${tenant.name} — Written Volunteer Acknowledgment (IRS Pub 1771)` }),
          el('p', {
            class: 'muted block-gap-sm',
            text: `This letter confirms that the above-named individual performed charitable volunteer services for ${tenant.name} (a 501(c)(3) religious organization). No goods or services were provided by the church in exchange for these volunteer services other than intangible religious benefits. The volunteer is responsible for retaining their own original receipts.`
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print Pub 1771 Letter', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Letter', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 5. RECORD DIRECT-TO-VENDOR BENEVOLENCE DISBURSEMENT =====
function openRecordBenevolenceSheet(onSaved) {
  const defaultState = getActiveStateCode();
  const vendorIn = el('input', { class: 'input', placeholder: 'Vendor / Landlord / Counseling Clinic / Utility Payee Name' });
  const typeSel = el('select', { class: 'select', 'aria-label': 'Disbursement type' }, [
    el('option', { value: 'landlord_rent', text: 'Direct Rent to Individual Landlord (1099-MISC Box 1 · $2,000 Federal)' }),
    el('option', { value: 'auto_service', text: 'Auto / Home Repair Service (1099-NEC Box 1a · $2,000 Federal)' }),
    el('option', { value: 'motel_lodging', text: 'Commercial Motel Emergency Lodging (1099-NEC Box 1a · $2,000 Federal)' }),
    el('option', { value: 'medical_provider', text: 'Medical, Dental or Counseling Clinic Direct Pay (1099-MISC Box 6 · $2,000 Federal — Includes Corps; Collect W-9 Early)' }),
    el('option', { value: 'attorney_gross', text: 'Attorney / Legal Aid Gross Proceeds (1099-MISC Box 10 · $600 Lock)' }),
    el('option', { value: 'camp_scholarship', text: 'Need-Based Youth Camp / Retreat Scholarship (Direct to Camp)' }),
    el('option', { value: 'utility_direct', text: 'Utility Company Direct Pay (Exempt Corp)' }),
    el('option', { value: 'grocery_goods', text: 'Grocery / Pharmacy Goods (No 1099 Required)' })
  ]);
  const methodSel = el('select', { class: 'select', 'aria-label': 'Payment method' }, [
    el('option', { value: 'check_ach', text: 'Church Check / ACH / Direct Transfer (1099-NEC/MISC Tracked)' }),
    el('option', { value: 'card_1099k', text: 'Church Credit Card / Processor (1099-K $20k & 200 txns — Exclude from NEC)' })
  ]);
  const payeeStateSel = el('select', { class: 'select', 'aria-label': 'Payee state for 1099 check' },
    US_STATE_CODES.map(code => el('option', { value: code, text: code, selected: code === defaultState }))
  );
  const stateRuleBanner = el('div', { class: 'notice-bar' });
  const box6GuardBanner = el('div', {
    class: 'notice-bar notice-amber',
    hidden: true,
    text: '2026\u20132027 Box 6 Medical & Counseling Rule ($2,000 in 2026 / $2,100 in 2027 Federal \u2014 No Corporate Exemption): Incorporated clinics and counseling centers are NOT exempt from Box 6 reporting. Collect Form W-9 upfront (and check strict-state thresholds) while omitting patient diagnoses.'
  });

  const propMgrCb = el('input', { type: 'checkbox' });
  const propMgrRow = el('label', { class: 'check-tile' }, [
    propMgrCb,
    el('span', { text: 'Paid to a Real Estate Agent or Property Manager (Exempt from church 1099-MISC Box 1 reporting)' })
  ]);

  const updateStateRule = () => {
    const j = getJurisdictionSync(payeeStateSel.value);
    const tInfo = j.tax1099 || {};
    stateRuleBanner.textContent = `Payee State (${j.code}): 2026 Federal 1099-NEC/MISC threshold is $2,000 (W-9 heads-up at $1,500 YTD) · ${j.code} state threshold $${tInfo.stateThreshold || 2000}${tInfo.directFile ? ' · Direct state filing may apply' : ''}. ${tInfo.note || ''}`;

  if (stateRuleBanner && !stateRuleBanner.parentNode?.querySelector('#v3050-two-channel-gate')) {
    const gateCb = document.createElement('input');
    gateCb.type = 'checkbox';
    gateCb.id = 'v3050-two-channel-gate';
    const gateLbl = document.createElement('label');
    gateLbl.className = 'notice-bar notice-amber block-gap-xs';
    gateLbl.append(gateCb, document.createTextNode(' Two-Channel Fraud Check: Confirmed vendor or landlord payment details by direct callback (never solely by email or text).'));
    stateRuleBanner.insertAdjacentElement('afterend', gateLbl);
  }
    propMgrRow.hidden = typeSel.value !== 'landlord_rent';
    if (typeSel.value !== 'landlord_rent') propMgrCb.checked = false;
    box6GuardBanner.hidden = typeSel.value !== 'medical_provider';
  };
  payeeStateSel.addEventListener('change', updateStateRule);
  typeSel.addEventListener('change', updateStateRule);
  updateStateRule();

  const amtIn = el('input', { class: 'input', type: 'number', min: '10', step: '5', placeholder: 'Dollar amount (e.g., 350)' });
  const streetIn = el('input', { class: 'input', placeholder: 'Payee/Unit street (never enter SSNs or TINs here)' });
  const unitIn = el('input', { class: 'input', placeholder: 'Apt / Unit #' });
  const cityIn = el('input', { class: 'input', placeholder: 'City' });
  const zipIn = el('input', { class: 'input', placeholder: 'ZIP' });
  const dupNotice = el('div', { class: 'notice-bar notice-amber', hidden: true });
  const purposeIn = el('input', { class: 'input', placeholder: 'Verified charitable need (e.g., Utility shutoff prevention or Counseling scholarship — zero diagnoses)' });
  const app1In = el('input', { class: 'input', placeholder: 'Approver 1 (Required — distinct name)' });
  const app2In = el('input', { class: 'input', placeholder: 'Approver 2 (Required — different leader)' });
  const recusalIn = el('input', { class: 'input', placeholder: 'Optional recusal log (e.g., Deacon X recused — relative)' });
  const empCb = el('input', { type: 'checkbox' });
  const officerCb = el('input', { type: 'checkbox' });
  const dualCb = el('input', { type: 'checkbox' });
  const w9Cb = el('input', { type: 'checkbox' });
  const startRebuildCb = el('input', { type: 'checkbox' });

  const checkUnitDup = () => {
    const key = normalizeUnitAddress(streetIn.value, unitIn.value);
    if (!key) { dupNotice.hidden = true; return; }
    const hits = getVaultEntries().filter(e => e.unitKey === key);
    if (hits.length) {
      dupNotice.hidden = false;
      dupNotice.textContent = `Unit-Aware Repeat Bridge Check: ${hits.length} prior disbursement(s) logged for unit "${key}" (most recent ${hits[0].date}). Consider checking "Start 30/60/90-Day Rebuild Plan" below alongside pastoral review.`;
    } else {
      dupNotice.hidden = true;
    }
  };
  streetIn.addEventListener('input', checkUnitDup);
  unitIn.addEventListener('input', checkUnitDup);

  openSheet({
    title: 'Record Direct-to-Vendor Benevolence Disbursement',
    subtitle: '2026/2027 IRS $2,000\u2013$2,100 Threshold + $600 Box 10 Attorney Guard \u00B7 Zero SSN/TIN/Bank PII Stored',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Zero Breach-Trigger PII Lock: Store W-9 status ("On File ✓") and your accounting reference ID only — never enter SSNs, EINs, driver’s licenses, or bank/routing numbers into Splice.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Payee / Vendor Name' }), vendorIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Category & 2026 IRS Form Mapping' }), typeSel]),
        box6GuardBanner,
        propMgrRow,
        el('div', { class: 'stack-row' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Payment Method' }), methodSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Payee State' }), payeeStateSel])
        ]),
        stateRuleBanner,
        el('div', { class: 'field' }, [el('label', { text: 'Amount ($ USD)' }), amtIn]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Split Address Fields (2026 IRS CSV Format + Unit Repeat Check)' }),
          el('div', { class: 'stack-row' }, [streetIn, unitIn]),
          el('div', { class: 'stack-row block-gap-sm' }, [cityIn, zipIn])
        ]),
        dupNotice,
        el('div', { class: 'field' }, [el('label', { text: 'Verified Charitable Purpose (Omit Medical Diagnoses)' }), purposeIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Two Distinct Leader Approvers' }), el('div', { class: 'stack-row' }, [app1In, app2In])]),
        el('div', { class: 'field' }, [el('label', { text: 'Conflict-of-Interest Recusal (If Applicable)' }), recusalIn]),
        el('label', { class: 'check-tile' }, [empCb, el('span', { text: 'Recipient is a paid church employee/staff member (IRC § 102(c) W-2 Tax Block)' })]),
        el('label', { class: 'check-tile' }, [officerCb, el('span', { text: 'Recipient is a church officer, elder, or board member (IRC § 4958 Excess-Benefit Block)' })]),
        el('label', { class: 'check-tile' }, [dualCb, el('span', { text: 'Two unrelated Care Team/Elder leaders verified need and approved direct payment.' })]),
        el('label', { class: 'check-tile' }, [w9Cb, el('span', { text: 'Form W-9 on file (Collect upfront for Box 6 Medical/Counseling toward $2,000/$2,100 federal; also required for Box 10 Attorney proceeds & strict states)' })]),
        el('label', { class: 'check-tile' }, [startRebuildCb, el('span', { text: 'Also open a 30/60/90-Day "Bridge, Not Crutch" Rebuild Plan for follow-up support.' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Log Vault Entry ✓',
        onClick: () => {
          const res = recordBenevolenceVaultEntry({
            vendorName: vendorIn.value,
            vendorType: typeSel.value,
            paymentMethod: methodSel.value,
            payeeState: payeeStateSel.value,
            paidToPropertyManager: propMgrCb.checked,
            amountDollars: amtIn.value,
            street: streetIn.value,
            unit: unitIn.value,
            city: cityIn.value,
            zip: zipIn.value,
            approver1: app1In.value,
            approver2: app2In.value,
            recusedLeader: recusalIn.value,
            verifiedHardship: purposeIn.value,
            isEmployeeOrStaff: empCb.checked,
            isOfficerOrBoard: officerCb.checked,
            dualApproved: dualCb.checked,
            w9OnFile: w9Cb.checked
          });
          if (!res.ok) { showToast(res.message); return; }
          closeShell(true);
          showToast(res.softWarn ? `Logged ✓ ${res.softWarn}` : `Vault entry saved for ${res.record.vendorName}.`);
          if (onSaved) onSaved();
          if (startRebuildCb.checked) {
            openBridgeRebuildPlanSheet(onSaved);
          }
        }
      })
    ]
  });
}
// ===== 6. RENDER 2026 IRS BENEVOLENCE VAULT, MICRO-BLESSINGS & 30/60/90 REBUILD PLANS =====
export function renderBenevolenceVault(container) {
    const openBenevolenceGuardrailsSheet = onSaved => {
    const activeJ = getJurisdictionSync(getActiveStateCode());
    const gr = getBenevolenceGuardrails();
    const w9In = el("input", { class: "input", type: "number", min: "100", max: "1900", step: "50", value: String(gr.earlyW9ThresholdDollars) });
    const dualIn = el("input", { class: "input", type: "number", min: "0", max: "500", step: "25", value: String(gr.dualApprovalMinDollars) });
    const microIn = el("input", { class: "input", type: "number", min: "10", max: "50", step: "5", value: String(gr.microReceiptMaxDollars) });
    const noteIn = el("textarea", {
      class: "textarea", rows: "3", maxlength: "280",
      placeholder: "Optional standing church precautions (e.g., Checks payable to utility/landlord only; max $500/quarter per household without board vote)..."
    });
    noteIn.value = gr.customPrecautions || "";
    openSheet({
      title: "2026 IRS, " + activeJ.code + " & Church Guardrails",
      subtitle: "Statutory baseline locked for safety \u00B7 Tighten thresholds or add church precautions anytime",
      bodyNodes: [
        el("div", { class: "data-list" }, [
          el("div", {
            class: "notice-bar notice-harbor",
            text: "Statutory Baseline (Verified Dec 2026 \u00B7 Confirm mid-year updates with your CPA): Federal 1099-NEC & 1099-MISC reporting lock is $2,000/yr (" + activeJ.code + " threshold: $" + (activeJ.tax1099?.stateThreshold || 2000).toLocaleString() + "). Box 6 Medical/Counseling ($2,000/$2,100 federal, includes corporations) & Box 10 Attorney proceeds require W-9s; 1099-K card payments, property-manager rent, and <=$50 itemized Accountable Plan receipts stay exempt."
          }),
          el("div", { class: "card" }, [
            el("strong", { text: "Customizable Church Precautions (Within Statutory Safety Floor)" }),
            el("div", { class: "cols-2 card-grid block-gap-xs" }, [
              el("div", { class: "field" }, [el("label", { text: "Early W-9 Prompt At ($100\u2013$1,900)" }), w9In]),
              el("div", { class: "field" }, [el("label", { text: "Dual-Approval Floor ($0\u2013$500)" }), dualIn])
            ]),
            el("div", { class: "field block-gap-xs" }, [el("label", { text: "Neighbor Supply Receipt Max ($10\u2013$50 Cap)" }), microIn]),
            el("div", { class: "field block-gap-xs" }, [el("label", { text: "Standing Board / Treasurer Precautions" }), noteIn])
          ])
        ])
      ],
      footerNodes: [
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Close", onClick: () => closeShell(true) }),
        el("button", {
          type: "button",
          class: "btn btn-emerald btn-sm",
          text: "Save Church Guardrails \u2713",
          onClick: () => {
            saveBenevolenceGuardrails({
              earlyW9ThresholdDollars: w9In.value,
              dualApprovalMinDollars: dualIn.value,
              microReceiptMaxDollars: microIn.value,
              customPrecautions: noteIn.value
            });
            closeShell(true);
            showToast("Saved custom church benevolence guardrails \u2713");
            if (typeof onSaved === "function") onSaved();
          }
        })
      ]
    });
  };
  renderFiduciaryQboAplosAndResourceMultiplierDrawer(container, { mode: "treasurer" });
  const card = el('div', { id: 'l2-vault', class: 'card card-emerald card-spaced' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const entries = getVaultEntries();
    const microBlessings = idbGet(MICRO_BLESSING_KEY, []);
    const rebuildPlans = idbGet(REBUILD_PLANS_KEY, DEFAULT_REBUILD_PLANS.map(p => ({ ...p })));
    const vendorTotals = getCombined2026VendorTotals();

    // Flag Box 6 Medical/Counseling ($2,000/$2,100 federal, includes corporations) & Box 10 Attorney W-9s
    const box6Or10Vendors = new Map();
    for (const e of entries) {
      if ((e.vendorType === 'medical_provider' || e.vendorType === 'attorney_gross') && e.paymentMethod !== 'card_1099k') {
        const key = String(e.vendorName || '').trim().toLowerCase();
        if (!key) continue;
        const cur = box6Or10Vendors.get(key) || { vendorName: e.vendorName, cents: 0, w9OnFile: Boolean(e.w9OnFile) };
        cur.cents += Number(e.amountCents) || 0;
        cur.w9OnFile = cur.w9OnFile || Boolean(e.w9OnFile);
        box6Or10Vendors.set(key, cur);
      }
    }
    const box6Or10NeedsW9 = [...box6Or10Vendors.values()].filter(
      v => v.cents >= IRS_2026_W9_UNIVERSAL_FLOOR_CENTS && !v.w9OnFile
    );

    const w9HeadsUp = vendorTotals.filter(v => v.reportableCents >= W9_HEADSUP_2026_CENTS && !v.w9OnFile);
    const w9StateFloor = vendorTotals.filter(
      v => v.reportableCents >= IRS_2026_W9_UNIVERSAL_FLOOR_CENTS &&
           v.reportableCents < W9_HEADSUP_2026_CENTS &&
           !v.w9OnFile
    );

    const capObj = getBenevolenceBudgetCap();
    const activeJ = getJurisdictionSync(getActiveStateCode());
    const monthPrefix = new Date().toISOString().slice(0, 7);
    const monthVaultCents = entries
      .filter(e => String(e.date || '').startsWith(monthPrefix))
      .reduce((sum, e) => sum + (Number(e.amountCents) || 0), 0);
    const monthMicroCents = microBlessings
      .filter(m => String(m.date || '').startsWith(monthPrefix))
      .reduce((sum, m) => sum + (Number(m.amountCents) || 0), 0);
    const monthTotalDollars = Math.round((monthVaultCents + monthMicroCents) / 100);

    const exportSel = el('select', { class: 'select', 'aria-label': 'Accounting export format' }, [
      el('option', { value: 'iris', text: '2026 IRS IRIS CPA CSV (Split Address Columns)' }),
      el('option', { value: 'qbo', text: 'QuickBooks Online (Class: Benevolence)' }),
      el('option', { value: 'aplos', text: 'Aplos Fund Accounting' }),
      el('option', { value: 'realm', text: 'Realm / PowerChurch Batch' })
    ]);

    const capIn = el('input', {
      class: 'input',
      type: 'number',
      min: '0',
      step: '100',
      value: String(capObj.monthlyCapDollars),
      'aria-label': 'Treasurer monthly benevolence ceiling'
    });

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Direct Bill Help, Up-to-$50 Neighbor Receipts & Next-Step Plans' }),
        el('p', {
          class: 'muted',
          text: `Campus State: ${activeJ.code} · 2026 Federal $2,000 1099-NEC/MISC threshold (Attorney Box 10 & strict states) · 10+ combined W-2/1099 returns require IRS IRIS e-filing.`
        })
      ]),
      el('div', { class: 'stack-row' }, [
        makeHowLinkBtn('fm_vouchers', 'IRS Rules'),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '+ $50 Neighbor Receipt',
          onClick: () => openMicroBlessingReimbursementSheet(draw)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: '+ 30/60/90 Rebuild Plan',
          onClick: () => openBridgeRebuildPlanSheet(draw)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Pub 1771 Letter',
          onClick: openPub1771VolunteerLetterSheet
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: '+ Log Disbursement',
          onClick: () => openRecordBenevolenceSheet(draw)
        })
      ])
    ]));

        const gr = getBenevolenceGuardrails();
    const stateFloorDollars = Number(activeJ.tax1099?.stateThreshold || 2000);
    const effectiveEarlyW9Cents = Math.min(stateFloorDollars, gr.earlyW9ThresholdDollars) * 100;
    const customEarlyW9Vendors = vendorTotals.filter(v => v.reportableCents >= effectiveEarlyW9Cents && !v.w9OnFile);

    card.appendChild(el("div", { class: "stack-row block-gap-sm" }, [
      el("button", {
        type: "button",
        class: "chip-btn chip-compact",
        text: "\u24D8 2026 IRS, " + activeJ.code + " & Church Guardrails (W-9 Alert @ $" + Math.round(effectiveEarlyW9Cents / 100).toLocaleString() + " \u00B7 Edit)",
        onClick: () => openBenevolenceGuardrailsSheet(draw)
      })
    ]));
    if (gr.customPrecautions) {
      card.appendChild(el("div", {
        class: "notice-bar notice-emerald block-gap-xs",
        text: "\u{1F4CC} Church Policy (Updated " + gr.updatedAt + "): " + gr.customPrecautions
      }));
    }
    if (box6Or10NeedsW9.length) {
      card.appendChild(el("div", {
        class: "notice-bar notice-rose block-gap-sm",
        text: "Box 10 Attorney ($600 Lock) & Medical/Counseling W-9 Check: Collect Form W-9 from " + box6Or10NeedsW9.map(w => w.vendorName + " ($" + (w.cents / 100).toFixed(0) + ")").join(", ") + " before issuing additional check/ACH payments."
      }));
    } else if (customEarlyW9Vendors.length) {
      card.appendChild(el("div", {
        class: "notice-bar notice-amber block-gap-sm",
        text: "Early W-9 Check ($" + Math.round(effectiveEarlyW9Cents / 100).toLocaleString() + "+ YTD in " + activeJ.code + "): Request Form W-9 from " + customEarlyW9Vendors.map(w => w.vendorName + " ($" + (w.reportableCents / 100).toFixed(0) + ")").join(", ") + " before reaching the $2,000 federal lock."
      }));
    }

    card.appendChild(el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', {
          text: `Treasurer Monthly Ceiling: $${capObj.monthlyCapDollars.toLocaleString()} ($${monthTotalDollars.toLocaleString()} logged this month)`
        }),
        el('p', {
          class: 'muted',
          text: `Set manually by Treasurer (${capObj.updatedAt}) so leaders see monthly runway without linking the church bank account.`
        })
      ]),
      el('div', { class: 'stack-row' }, [
        capIn,
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Update Cap',
          onClick: () => {
            setBenevolenceBudgetCap(capIn.value);
            showToast('Monthly Benevolence Ceiling updated.');
            draw();
          }
        })
      ])
    ]));

    card.appendChild(el('div', { class: 'stack-row block-gap-sm' }, [
      exportSel,
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Export One-Way Accounting CSV',
        onClick: () => exportAccountingBatchCsv(exportSel.value)
      })
    ]));

    // Direct-to-Vendor Disbursement Ledger
    card.appendChild(el('strong', { class: 'block-gap-md', text: 'Recent Direct-to-Vendor Disbursements' }));
    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, entries.slice(0, 6).map(e =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${e.date} · $${(e.amountCents / 100).toFixed(2)} — ${e.vendorName} (${e.payeeState || activeJ.code})` }),
          el('p', {
            class: 'muted',
            text: `${e.irsForm} · Approved: ${e.approver1} & ${e.approver2}${e.recusedLeader ? ` · Recusal: ${e.recusedLeader}` : ''} · ${e.verifiedHardship}`
          })
        ]),
        el('span', {
          class: e.w9OnFile ? 'badge badge-emerald' : 'badge badge-amber',
          text: e.w9OnFile ? 'W-9 On File ✓' : 'Track W-9'
        })
      ])
    )));

    // Accountable $50 Micro-Blessing Reimbursements
    card.appendChild(el('div', { class: 'card-head block-gap-md' }, [
      el('strong', { text: `Reimbursable Up-to-$50 Neighbor Receipts (${microBlessings.length})` }),
      el('span', { class: 'badge badge-emerald', text: 'Treas. Reg. § 1.62-2 Exempt' })
    ]));
    card.appendChild(el('div', { class: 'data-list block-gap-sm' },
      microBlessings.length
        ? microBlessings.slice(0, 4).map(mb =>
            el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: `${mb.date} · $${(mb.amountCents / 100).toFixed(2)} at ${mb.merchantName} (${mb.id})` }),
                el('p', {
                  class: 'muted',
                  text: `Goods: ${mb.itemsSummary} · Reimbursed: ${mb.volunteerName} · Approved: ${mb.approverName} · ${mb.receiptRef}`
                })
              ]),
              el('span', { class: 'badge badge-emerald', text: 'Receipt Verified ✓' })
            ])
          )
        : [el('p', { class: 'muted', text: 'No Neighbor Receipt receipts logged this month — use "+ $50 Neighbor Receipt" when a helper buys emergency soup, diapers, or pharmacy basics with an itemized receipt.' })]
    ));

    // 30/60/90-Day "Bridge, Not Crutch" Household Rebuild Plans
    const stageLabels = {
      1: { badge: 'Days 1–30: Stabilize', cls: 'badge badge-amber', nextBtn: 'Advance to Days 31–60 →' },
      2: { badge: 'Days 31–60: Margin & Ally', cls: 'badge badge-harbor', nextBtn: 'Advance to Days 61–90 →' },
      3: { badge: 'Days 61–90: Steady Ground ✓', cls: 'badge badge-emerald', nextBtn: 'Completed ✓ (Reset)' }
    };

    card.appendChild(el('div', { class: 'card-head block-gap-md' }, [
      el('strong', { text: `30/60/90-Day "Bridge, Not Crutch" Household Rebuild Plans (${rebuildPlans.length})` }),
      el('span', { class: 'badge badge-harbor', text: 'Dignity & Steady Ground' })
    ]));
    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, rebuildPlans.slice(0, 4).map(plan => {
      const stg = Number(plan.stage) || 1;
      const meta = stageLabels[stg] || stageLabels[1];
      return el('div', { class: 'brief-box' }, [
        el('div', { class: 'stack-row' }, [
          el('strong', { text: plan.householdLabel }),
          el('span', { class: meta.cls, text: meta.badge })
        ]),
        el('p', { class: 'muted block-gap-sm', text: `30d: ${plan.step30} · 60d: ${plan.step60} · 90d: ${plan.step90}` }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: stg >= 3 ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: meta.nextBtn,
            onClick: () => {
              plan.stage = stg >= 3 ? 1 : stg + 1;
              plan.updatedAt = new Date().toISOString().slice(0, 10);
              idbSet(REBUILD_PLANS_KEY, rebuildPlans);
              showToast(`Updated Rebuild Plan stage for ${plan.householdLabel}.`);
              draw();
            }
          })
        ])
      ]);
    })));
  };

  loadStateCompliancePack().then(draw);
  draw();
}

// ===== 7. FCRA 2-STEP ADVERSE-ACTION CHECKLIST SHEET =====
function openFcraAdverseActionSheet(volunteerName, onComplete) {
  const step1Cb = el('input', { type: 'checkbox' });
  const step2Cb = el('input', { type: 'checkbox' });
  const step3Cb = el('input', { type: 'checkbox' });

  openSheet({
    title: `2-Step Fair Screening Review Checklist \u2014 ${volunteerName}`,
    subtitle: 'Federal compliance required before declining or restricting any volunteer based on a consumer screening report',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-rose',
          text: 'Never upload raw background check files into Splice. Complete all 3 fair-screening steps through your screening provider before recording a Restricted status:'
        }),
        el('label', { class: 'check-tile' }, [step1Cb, el('span', { text: '1. Prior Written Disclosure & Authorization: Confirmed standalone written disclosure & signed volunteer authorization were obtained beforehand.' })]),
        el('label', { class: 'check-tile' }, [step2Cb, el('span', { text: '2. Pre-Adverse Action Notice + 5-Business-Day Wait: Sent Pre-Adverse Notice, copy of the report, and federal Summary of Consumer Rights, and waited >= 5 business days for dispute.' })]),
        el('label', { class: 'check-tile' }, [step3Cb, el('span', { text: '3. Final Adverse Action Notice: Issued Final Adverse Action Notice with screening agency contact details and dispute rights.' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose',
        text: 'Confirm Fair-Screening Steps & Restrict Role \u2713',
        onClick: () => {
          if (!step1Cb.checked || !step2Cb.checked || !step3Cb.checked) {
            showToast('Complete all 3 fair-screening steps before recording a restriction.');
            return;
          }
          closeShell(true);
          if (onComplete) onComplete();
        }
      })
    ]
  });
}

// ===== 8. PLANNED END-OF-TERM CHECK-IN & REST SEASON SHEET =====
function openOfferTermRestSheet(row, allRows, onUpdated) {
  const tenant = getTenant();
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const noteIn = el('input', {
    class: 'input',
    maxlength: '130',
    value: `Thank you for serving faithfully on ${row.lane}! As your term wraps up, would you like to renew or enjoy a planned rest season?`
  });

  openSheet({
    title: `End-of-Term Check-In & Planned Rest Option — ${row.name}`,
    subtitle: `${row.lane} · ${row.roleTerm} ends ${row.termEnds}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Sustainable Serving Culture: Defined service terms with clear rest seasons protect families from burnout and make room for new helpers.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Personal Thank-You & Check-In Note' }), noteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Send Check-In Note',
        onClick: () => {
          row.termCheckSentAt = new Date().toISOString().slice(0, 10);
          saveJson(SCREENING_KEY, allRows);
          addAuditEntry(careTeamTerm, `Sent end-of-term check-in to ${row.name}`);
          closeShell(true);
          showToast(`Sent warm end-of-term check-in to ${row.name} (${tenant.name}).`);
          if (onUpdated) onUpdated();
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Move to Planned Rest Season ✓',
        onClick: () => {
          row.status = 'On Rest Season';
          row.stateChecklist = 'Resting (Planned Break)';
          saveJson(SCREENING_KEY, allRows);
          addAuditEntry(careTeamTerm, `${row.name} stepped into a planned rest season from ${row.lane}`);
          closeShell(true);
          showToast(`${row.name} moved to a Planned Rest Season — thank you for serving faithfully!`);
          if (onUpdated) onUpdated();
        }
      })
    ]
  });
}

// ===== 9. F-072: DYNAMIC [STATE] VOLUNTEER SAFETY & SCREENING, STAFFING FLOORS & SERVICE TERMS =====
export function renderScreeningExpiryRadar(container) {
  renderStandaloneScreeningGuardCard(container);
  const card = el('div', { id: 'l2-screening', class: 'card card-harbor card-spaced' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const tenant = getTenant();
    const rawRows = loadJson(SCREENING_KEY, DEFAULT_SCREENINGS.map(s => ({ ...s })));
    const rows = filterSafePairs(state.memberHash || 'member_local', rawRows, { idField: 'memberHash' });
    const mins = loadJson(STAFFING_KEY, DEFAULT_STAFFING.map(m => ({ ...m })));
    const activeJ = getJurisdictionSync(getActiveStateCode());
    const ys = activeJ.youthScreening || {};

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: `${activeJ.name} Volunteer Safety & Screening` }),
        el('p', {
          class: 'muted',
          text: 'Tracks Church-Verified screening dates and defined service terms only — zero raw background reports, SSNs, or screening files are ever stored in Splice.'
        })
      ]),
      el('span', { class: 'badge badge-emerald', text: `${ys.renewalMonths || 36}-Mo Renewal Cycle` })
    ]));

    card.appendChild(el('div', {
      class: 'notice-bar block-gap-sm',
      text: `${activeJ.name} Youth & Vulnerable-Adult Safety Baseline: ${ys.summary || 'National criminal and sex offender search, multi-state address check, state protection registry check, and Two-Adult visibility rule.'} Screening verification and supervision remain the local church’s responsibility.`
    }));

    card.appendChild(el('strong', { class: 'block-gap-sm', text: 'Church-Verified Clearances & Defined Service Terms' }));
    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, rows.map(r => {
      const isCleared = r.status === 'Cleared';
      const isResting = r.status === 'On Rest Season';
      const cls = isCleared
        ? 'badge badge-emerald'
        : (isResting ? 'badge badge-harbor' : (r.status === 'Expiring Soon' ? 'badge badge-amber' : 'badge badge-rose'));
      const verifiedBadge = formatChurchVerifiedBadge(
        { backgroundChecked: isCleared, verifiedAt: r.verifiedAt || '2026-01-01', expiresAt: r.expiresAt },
        tenant.name
      );

      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${r.name} — ${r.lane}` }),
          el('p', {
            class: 'muted',
            text: isCleared
              ? `${verifiedBadge.label} · ${verifiedBadge.detail} · ${r.roleTerm} Ends: ${r.termEnds}`
              : `Status: ${r.status} · Screening Date: ${r.expiresAt} · ${r.roleTerm} Ends: ${r.termEnds}`
          })
        ]),
        el('div', { class: 'stack-row' }, [
          el('span', { class: cls, text: isCleared ? 'Church-Verified ✓' : r.status }),
          !isCleared
            ? el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: isResting ? 'Return & Verify ✓' : 'Mark Renewed ✓',
                onClick: () => {
                  const nextExp = new Date();
                  nextExp.setMonth(nextExp.getMonth() + (ys.renewalMonths || 36));
                  r.status = 'Cleared';
                  r.verifiedAt = new Date().toISOString().slice(0, 10);
                  r.expiresAt = nextExp.toISOString().slice(0, 10);
                  r.stateChecklist = 'Church-Verified ✓';
                  saveJson(SCREENING_KEY, rawRows);
                  showToast(`Updated ${r.name} to Church-Verified (${ys.renewalMonths || 36}-mo renewal date saved — zero raw report uploaded).`);
                  draw();
                }
              })
            : el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: r.termCheckSentAt ? 'Check-In Sent ✓' : 'Offer Term Rest',
                onClick: () => openOfferTermRestSheet(r, rawRows, draw)
              }),
          el('button', {
            type: 'button',
            class: 'btn btn-rose-outline btn-sm',
            text: 'Screening Hold',
            onClick: () => openFcraAdverseActionSheet(r.name, () => {
              r.status = 'Restricted (2-Step Notice Logged)';
              saveJson(SCREENING_KEY, rawRows);
              showToast(`2-step fair-screening notice verified & ${r.name} restricted from youth/vulnerable roles.`);
              draw();
            })
          })
        ])
      ]);
    })));

    card.appendChild(el('strong', { class: 'block-gap-md', text: 'Ministry Staffing Minimums (Two-Adult Safety Floor)' }));
    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, mins.map(m => {
      const ok = m.scheduled >= m.required;
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${m.ministry}: ${m.scheduled} / ${m.required} Church-Verified` }),
          el('p', { class: 'muted', text: m.note })
        ]),
        el('div', { class: 'stack-row' }, [
          el('span', { class: ok ? 'badge badge-emerald' : 'badge badge-rose', text: ok ? 'Safe Minimum Met ✓' : 'Below Safety Floor' }),
          !ok
            ? el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: 'Ping Screened Sub',
                onClick: () => {
                  m.scheduled += 1;
                  saveJson(STAFFING_KEY, mins);
                  pushCareQueueItem({ label: `Staffing Floor Backup Confirmed: ${m.ministry}`, tier: 'Safety / Care Lead', category: 'care' });
                  showToast(`Backup confirmed for ${m.ministry} — safety floor met.`);
                  draw();
                }
              })
            : null
        ].filter(Boolean))
      ]);
    })));
  };

  loadStateCompliancePack().then(draw);
  draw();
}

// ===== 10. F-075: 1-TAP SAFETY & MEDICAL COMPANION + SEPARATED LEADERSHIP CONTINUITY (v30.7.0) =====
function getResolvedSafetyContinuity() {
  const tenant = getTenant();
  const cfg = getConfig();
  const pack = resolveRegionalSeedPack(undefined, cfg, tenant);
  const raw = loadJson(SAFETY_CONT_KEY, {}) || {};
  const backupLead = (!raw.sabbaticalBackupLead || (raw.sabbaticalBackupLead.includes("Pastor Jeremiah") && !pack.isBuiltInMnDemo))
    ? pack.sabbaticalBench
    : raw.sabbaticalBackupLead;
  const rawKeys = (state.teamKeys || []).filter(k => k.status === "Active").map(k => k.name);
  const usesDefaultDemoKeys = rawKeys.includes("Pastor Eli") && !pack.isBuiltInMnDemo;
  const activeLeaderList = usesDefaultDemoKeys
    ? [raw.primaryLeaderName || pack.primaryLeader, backupLead]
    : (rawKeys.length ? rawKeys : pack.activeRosterNames);
  return {
    pastoralSabbathDay: raw.pastoralSabbathDay || "Friday (Protected \u2014 Auto-Routes Non-Emergencies)",
    sabbaticalBackupLead: backupLead,
    primaryLeaderName: raw.primaryLeaderName || cfg.primaryLeaderName || pack.primaryLeader,
    sabbathShieldOn: raw.sabbathShieldOn !== false,
    lastVaultBackupDate: raw.lastVaultBackupDate || "2026-12-01",
    safetyRadioChannel: raw.safetyRadioChannel || "Channel 2 \u00B7 Medical / Lobby Lead",
    aedLocation: raw.aedLocation || "Main Lobby Welcome Wall & Kids Check-In Desk",
    weatherShelterArea: raw.weatherShelterArea || "Lower-Level Interior Hallway / Restrooms",
    activeLeaderList
  };
}

export function openSafetyCampusSettingsSheet(onSaved = null) {
  const cont = getResolvedSafetyContinuity();
  const radioIn = el("input", { class: "input", maxlength: "80", value: cont.safetyRadioChannel, placeholder: "e.g., Channel 2 ? Medical / Door Lead" });
  const aedIn = el("input", { class: "input", maxlength: "100", value: cont.aedLocation, placeholder: "e.g., Main Sanctuary North Wall by Ushers Desk" });
  const shelterIn = el("input", { class: "input", maxlength: "100", value: cont.weatherShelterArea, placeholder: "e.g., Basement Fellowship Hallway" });
  const primaryIn = el("input", { class: "input", maxlength: "60", value: cont.primaryLeaderName, placeholder: "Lead Pastor / Primary On-Call" });
  const backupIn = el("input", { class: "input", maxlength: "80", value: cont.sabbaticalBackupLead, placeholder: "On-Call Care Lead & Board Bench" });
  const sabbathIn = el("input", { class: "input", maxlength: "70", value: cont.pastoralSabbathDay, placeholder: "e.g., Friday (Protected ? Auto-Routes Non-Emergencies)" });
  openSheet({
    title: "Customize Campus Safety, AED & Leadership Backup",
    subtitle: "Updates 1-Tap Emergency Safety Card, Sabbath Shield, and 3-Card Continuity Backup immediately",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "field" }, [el("label", { text: "1. AED & First-Aid Kit Location(s)" }), aedIn]),
        el("div", { class: "field" }, [el("label", { text: "2. Severe Weather / Tornado Interior Shelter" }), shelterIn]),
        el("div", { class: "field" }, [el("label", { text: "3. Safety / Medical Radio Channel or Lead Contact" }), radioIn]),
        el("div", { class: "cols-2 card-grid" }, [
          el("div", { class: "field" }, [el("label", { text: "Primary Pastor / Shepherd" }), primaryIn]),
          el("div", { class: "field" }, [el("label", { text: "Sabbath / Sabbatical Backup Lead" }), backupIn])
        ]),
        el("div", { class: "field" }, [el("label", { text: "Protected Weekly Rest / Sabbath Window" }), sabbathIn])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Cancel", onClick: () => closeShell(true) }),
      el("button", {
        type: "button",
        class: "btn btn-emerald btn-sm",
        text: "Save Campus Safety & Leaders \u2713",
        onClick: () => {
          const prev = loadJson(SAFETY_CONT_KEY, {}) || {};
          saveJson(SAFETY_CONT_KEY, {
            ...prev,
            safetyRadioChannel: radioIn.value.trim() || cont.safetyRadioChannel,
            aedLocation: aedIn.value.trim() || cont.aedLocation,
            weatherShelterArea: shelterIn.value.trim() || cont.weatherShelterArea,
            primaryLeaderName: primaryIn.value.trim() || cont.primaryLeaderName,
            sabbaticalBackupLead: backupIn.value.trim() || cont.sabbaticalBackupLead,
            pastoralSabbathDay: sabbathIn.value.trim() || cont.pastoralSabbathDay
          });
          closeShell(true);
          showToast("Saved campus AED, comms & backup leaders \u2713");
          if (typeof onSaved === "function") onSaved();
        }
      })
    ]
  });
}

export function openChurchSafetyCompanionCard() {
  const tenant = getTenant();
  const cont = getResolvedSafetyContinuity();
  const activeJ = getJurisdictionSync(getActiveStateCode());
  openQuickCard({
    title: tenant.name + " \u2014 Emergency Safety & Medical Card",
    subtitle: "Comms: " + cont.safetyRadioChannel + " \u00B7 AED: " + cont.aedLocation,
    printable: true,
    wakeLock: true,
    items: [
      { label: "1. Medical Emergency / Collapse (Call 911 First)", detail: "AED Location: " + cont.aedLocation + ". Station 1 greeter at front curb to wave in EMS, bring AED + first-aid kit, clear aisle calmly." },
      { label: "2. Severe Weather / Shelter-in-Place", detail: "Shelter Area: " + cont.weatherShelterArea + ". Guide kids rooms with Two-Adult rosters to interior shelter and verify headcount." },
      { label: "3. Distressed Visitor (2-Person Calm Response)", detail: "Radio " + cont.safetyRadioChannel + ". Never respond solo; offer a quiet lobby seat and water; dial 911 immediately if any threat or weapon appears." },
      { label: "4. Missing Child (Code Calm)", detail: "Station 1 volunteer at every exterior door immediately, check classrooms/restrooms first, alert parents & call 911 within 3 minutes if unlocated." },
      /* R5-W3-SAFETY-STORM */
      { label: "5. " + activeJ.code + " Direct Statutory Reporting Lines", detail: "Child: " + activeJ.childHotline + " \u00B7 Vulnerable Adult: " + activeJ.adultHotline + " \u00B7 911 / 988 (logging in Splice never replaces direct reporting)." },
      { label: "6. Extended Outage & Storm Response", detail: "If power or cell service fails, tap Storm & Outage Hub below for pre-staged outage checklists, radio schedules, and FEMA volunteer hour logging." }
    ]
  });
  if (typeof document !== "undefined") {
    const footer = document.querySelector("#shellRoot .shell-footer");
    if (footer && !footer.querySelector("#r5SafetyStormHubBtn")) {
      footer.prepend(el("button", {
        type: "button",
        id: "r5SafetyStormHubBtn",
        class: "btn btn-amber btn-sm",
        text: "\u26C8\uFE0F Storm & Outage Hub",
        onClick: () => document.dispatchEvent(new CustomEvent("splice:open-storm-outage-hub"))
      }));
    }
  }
}

export function renderLeadershipContinuityCard(container) {
  if (!container) return;
  const card = el("div", { class: "card card-harbor card-spaced", id: "v307-leadership-continuity-card" });
  container.appendChild(card);
  const draw = () => {
    clear(card);
    const cont = getResolvedSafetyContinuity();
    const tenant = getTenant();
    const cfg = getConfig();
    const activeJ = getJurisdictionSync(getActiveStateCode());
    card.append(
      el("div", { class: "card-head" }, [
        el("div", {}, [
          el("h3", { text: "Pastoral Sabbath Shield & 3-Card Continuity Vault" }),
          el("p", { class: "muted", text: cont.pastoralSabbathDay + " \u00B7 Backup: " + cont.sabbaticalBackupLead })
        ]),
        el("div", { class: "stack-row" }, [
          el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "\u270F\uFE0F Edit Leaders", onClick: () => openSafetyCampusSettingsSheet(draw) }),
          el("button", {
            type: "button",
            class: cont.sabbathShieldOn ? "btn btn-emerald btn-sm" : "btn btn-neutral btn-sm",
            text: cont.sabbathShieldOn ? "Sabbath Protected \u2713" : "Turn On Shield",
            onClick: () => {
              const prev = loadJson(SAFETY_CONT_KEY, {}) || {};
              saveJson(SAFETY_CONT_KEY, { ...prev, sabbathShieldOn: !cont.sabbathShieldOn });
              showToast(!cont.sabbathShieldOn ? "Pastoral Sabbath Shield ON \u2713" : "Pastoral Sabbath Shield paused.");
              draw();
            }
          })
        ])
      ]),
      el("div", { class: "data-row block-gap-xs" }, [
        el("div", {}, [
          el("strong", { text: "3-Card Offline Continuity Vault Backup" }),
          el("p", { class: "muted", text: "Last Print Backup: " + cont.lastVaultBackupDate + " \u00B7 Active Leaders: " + cont.activeLeaderList.join(", ") })
        ]),
        el("button", {
          type: "button",
          class: "btn btn-harbor btn-sm",
          text: "Open 3-Card Vault",
          onClick: () => {
            const prev = loadJson(SAFETY_CONT_KEY, {}) || {};
            const today = new Date().toISOString().slice(0, 10);
            saveJson(SAFETY_CONT_KEY, { ...prev, lastVaultBackupDate: today });
            openQuickCard({
              title: tenant.name + " \u2014 3-Card Continuity Vault Backup",
              subtitle: "Print 3 sealed copies (Lead Pastor, Board Chair, Church Safe) \u2014 Zero member secrets inside",
              printable: true,
              wakeLock: true,
              items: [
                { label: "Card 1 \u00B7 Key Roles & On-Call Rotation", detail: "Active Leaders: " + cont.activeLeaderList.join(", ") + " \u00B7 Sabbatical Backup: " + cont.sabbaticalBackupLead + "." },
                { label: "Card 2 \u00B7 Civic Hub & State Lifeline Directory", detail: "Care Desk: " + tenant.carePhone + " \u00B7 911 / 988 / 211 \u00B7 Child (" + activeJ.childHotline + ") \u00B7 Adult (" + activeJ.adultHotline + ")." },
                { label: "Card 3 \u00B7 Technical & Domain Recovery", detail: "Domain: www.splicetogether.com \u00B7 Practice Mode: " + (cfg.practiceMode ? "ON" : "OFF") + " \u00B7 Dual-Leader authority required to rotate Clergy Lock." }
              ]
            });
            draw();
          }
        })
      ])
    );
  };
  draw();
}

export function renderSafetyAndContinuity(container, { includeContinuity = false } = {}) {
  const card = el("div", { id: "l2-safety-team", class: "card card-rose card-spaced" });
  container.appendChild(card);
  const draw = () => {
    clear(card);
    const cont = getResolvedSafetyContinuity();
    const activeJ = getJurisdictionSync(getActiveStateCode());
    card.append(
      el("div", { class: "card-head" }, [
        el("div", {}, [
          el("h2", { text: "\u{1FA7A} Emergency Safety & Medical Team Companion" }),
          el("p", { class: "muted", text: "Comms: " + cont.safetyRadioChannel + " \u00B7 AED: " + cont.aedLocation + " \u00B7 Shelter: " + cont.weatherShelterArea })
        ]),
        el("div", { class: "stack-row" }, [
          el("button", { type: "button", class: "btn btn-rose btn-sm", text: "\u{1FA7A} Open Live Safety Card", onClick: () => openChurchSafetyCompanionCard() }),
          el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "\u2699\uFE0F Edit AED & Comms", onClick: () => openSafetyCampusSettingsSheet(draw) })
        ])
      ]),
      el("div", { class: "stack-row block-gap-xs" }, [
        el("a", { class: "btn btn-rose-outline btn-sm", href: "tel:911", text: "Call 911 Emergency" }),
        el("a", { class: "btn btn-harbor btn-sm", href: "tel:988", text: "Call 988 Crisis Line" })
      ]),
      el("details", { class: "schematic-collapse block-gap-sm" }, [
        el("summary", { class: "schematic-summary", text: activeJ.code + " Direct Child & Adult Protection Hotlines" }),
        el("div", { class: "notice-bar notice-rose block-gap-xs", text: "Child Protection (" + activeJ.childHotline + ") \u00B7 Adult Protection (" + activeJ.adultHotline + ") \u00B7 911 / 988. Logging inside Splice never replaces or delays direct statutory reporting." })
      ])
    );
  };
  loadStateCompliancePack().then(draw);
  draw();
  if (includeContinuity) renderLeadershipContinuityCard(container);
}
// Sunday-First Staffing Summary: surfaces core Sunday team shortages before weekday requests
export function getSundayStaffingGapSummary() {
  const list = Array.isArray(DEFAULT_STAFFING) ? DEFAULT_STAFFING : [];
  let openSlots = 0;
  const shortTeams = [];
  for (const row of list) {
    const req = Number(row.required || 0);
    const sch = Number(row.scheduled || 0);
    if (sch < req) {
      const gap = req - sch;
      openSlots += gap;
      shortTeams.push({ ministry: row.ministry, scheduled: sch, required: req, gap, note: row.note || '' });
    }
  }
  return { openSlots, shortTeams, totalTeams: list.length };
}

/**
 * Splice™ v27.0 — Local Shops Helping Out · IRS Pub. 526/1771 & FCRA Boundary (Gate 112)
 */
export const LOCAL_SHOPS_HELPING_OUT_POLICY = Object.freeze({
  title: 'Local Shops Helping Out',
  irsBoundary: 'Per IRS Pub. 526 and Pub. 1771, donated services and volunteer time are never tax-deductible; only itemized out-of-pocket supplies and charitable mileage (14¢/mi statutory cap) qualify.',
  fcraBoundary: 'Zero Social Security Numbers or consumer background-check reports are ever stored inside Splice.'
});
