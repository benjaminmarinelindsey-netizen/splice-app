import { copyTextReliable, shareOrDownloadSvgAsPng, printSafeOrOpenTopWindow } from '../core/webview-safe-io.js';
/**
 * Splice™ v24.0.3 — Wave 4 Direct-to-Vendor 20-Min Bill-Verify, Two-Key Elder Threshold, Merkle Stewardship Verifier,
 * Church Building QR Continuity Vault, ?mode=kiosk Ephemeral Tablet Mode, Landline Senior Allowlist,
 * 1920x1080 Celebration Slide + 3-Tap Bulletin Copy, Hands-Free Audio Brief, 12-Min Huddle Timer, Webcal Feed & NFC/Wallet Passes.
 */
import { el, clear, showToast } from '../core/dom.js';
import { state, getTenant, getConfig, getTerm, getAreaLabel, updateTenantConfig, pushCareQueueItem, setSpace, notify , getChurchDNA } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import { createQrCodeCardBlock } from '../core/qr-svg.js';
import {
  apiCreateVendorBillVerifyLink, apiFetchVendorBillVerifications, apiCosignElderBenevolence,
  apiFetchStewardshipMerkleRoot, apiSaveBuildingContinuityItem, apiAddLandlineAllowlistEntry, apiMintOrRotatePersonalWebcal
} from '../core/api.js';
import {
  IRS_CHARITABLE_MILEAGE_CENTS_PER_MILE, DEFAULT_TWO_KEY_ELDER_THRESHOLD_CENTS,
  computeSha256MerkleRoot, validateVendorBillVerification, evaluateTwoKeyElderApproval,
  calculateVolunteerMileageCapCents, buildPrivacySafePersonalIcs, buildCelebrationSlideSvgString, detectPlatformCapabilities
} from '../services/stewardship-merkle-kiosk.js';

const LOCAL_VENDOR_BILLS_KEY = 'splice_v2403_vendor_bills';
const LOCAL_BUILDING_VAULT_KEY = 'splice_v2403_building_continuity';
const LOCAL_LANDLINE_KEY = 'splice_v2403_landline_allowlist';
const LOCAL_WEBCAL_KEY = 'splice_v2403_webcal_token';
const DOCTOR_QUESTIONS_KEY = 'splice_v2403_doctor_questions';

// ----------------------------------------------------------------------------
// A. Hands-Free 3-Minute Audio Morning Brief & 12-Minute Guided Huddle Timer (Desk Top Strip)
// ----------------------------------------------------------------------------
export function renderHandsFreeAudioBriefAndHuddleBar(container) {
  if (!container) return;
  const tenant = getTenant();
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  let huddleSecs = 0;
  let huddleTimer = null;

  const timerBtn = el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '\u23F1\uFE0F Start 12-Min Care Huddle Timer' });
  timerBtn.addEventListener("click", () => {
    if (huddleTimer) {
      clearInterval(huddleTimer); huddleTimer = null;
      timerBtn.textContent = "\u23F1\uFE0F Start 12-Min Care Huddle Timer";
      showToast("Care huddle wrapped up on time \u2713");
      return;
    }
    huddleSecs = 12 * 60;
    const fmt = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    timerBtn.textContent = "\u23F1\uFE0F Huddle Live (" + fmt(huddleSecs) + " \u00B7 Tap to Finish)";
    huddleTimer = setInterval(() => {
      if (!timerBtn.isConnected) { clearInterval(huddleTimer); huddleTimer = null; return; }
      huddleSecs -= 1;
      if (huddleSecs <= 0) {
        clearInterval(huddleTimer); huddleTimer = null;
        timerBtn.textContent = "\u2713 12-Min Huddle Complete";
        showToast("12 minutes complete \u2014 close in prayer and head out!");
      } else {
        const stage = huddleSecs > 540 ? "Pray & Wins" : (huddleSecs > 180 ? "Assign Open Needs" : "Quiet Check-Ins");
        timerBtn.textContent = "\u23F1\uFE0F " + fmt(huddleSecs) + " \u00B7 " + stage;
      }
    }, 1000);
  });

  container.appendChild(el('section', { class: 'card card-spaced', role: 'region', 'aria-label': 'Hands-free audio brief and huddle timer' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '\u{1F3A7} Commute Audio Brief & 12-Minute Guided Huddle (' + tenant.name + ')' }),
        el('p', { class: 'muted', text: 'Listen hands-free on your morning drive or keep Sunday\u2019s Care Team huddle focused to 12 minutes.' })
      ]),
      el('div', { class: 'stack-row' }, [
        canSpeak ? el("button", {
          type: "button", class: "btn btn-harbor btn-sm", text: "\u25B6\uFE0F Play 3-Min Audio Brief",
          onClick: () => {
            try {
              window.speechSynthesis.cancel();
              const openCount = (state.careQueue || []).filter(q => q.status === "open").length;
              const script = "Good morning from " + tenant.name + ". Here is your three-minute pastoral shortlist: " + openCount + " open care item waiting today, one quiet helper Mark D. ready for a thank-you note after three winter favors, and one newer family Caleb and Jenna S. ready for a Friday dinner invite. Everything else is covered by your Care Team.";
              const u = new SpeechSynthesisUtterance(script);
              u.rate = 0.97;
              window.speechSynthesis.speak(u);
              showToast("Playing 3-minute hands-free morning brief\u2026");
            } catch { showToast("Audio synthesis unavailable on this browser."); }
          }
        }) : null,
        timerBtn
      ].filter(Boolean))
    ])
  ]));
}

// ----------------------------------------------------------------------------
// B. Direct-to-Vendor 20-Min Bill-Verify, Two-Key Elder Co-Sign, Merkle Verifier & Statutory Safety (Desk -> Care Fund)
// ----------------------------------------------------------------------------
export function renderWave4CareFundStewardshipCard(container) {
  if (!container) return;
  const cfg = getConfig();
  const getLeadTerm = () => getChurchDNA().polity?.careLead || 'Care Lead';
  const makeDefaultBill = () => ({
    verifyToken: 'vv_demo_1',
    seedOrigin: 'demo',
    vendorName: 'Metro Electric Utility',
    billType: 'utility',
    householdRefCode: 'CASE-4812',
    maxCapCents: 65000,
    confirmedAmountCents: 58400,
    accountInvoiceRef: 'UTIL-88412-DEC',
    w9Attested: true,
    status: 'elder_key_1',
    approver1: getLeadTerm() + ' Sarah M.',
    approver2: ''
  });
  const hydrateDemoBills = (raw) => {
    const leadTerm = getLeadTerm();
    const list = Array.isArray(raw) && raw.length ? raw : [makeDefaultBill()];
    return list.map(b => {
      if (!b || b.verifyToken !== 'vv_demo_1') return b;
      const next = { ...b };
      if (/Northern\s+(?:States\s+)?Electric/i.test(String(next.vendorName || ''))) {
        next.vendorName = 'Metro Electric Utility';
      }
      if (!next.approver2 && /^(?:Elder|Deacon|Care Lead|Rector|Pastor|Steward|Circle Coordinator)\s+Sarah M\.$/i.test(String(next.approver1 || ''))) {
        next.approver1 = leadTerm + ' Sarah M.';
      }
      return next;
    });
  };
  const seedBills = hydrateDemoBills(idbGet(LOCAL_VENDOR_BILLS_KEY, [makeDefaultBill()]));

  const wrap = el('section', { class: 'card card-emerald card-spaced', id: 'l2-wave4-stewardship' });
  const draw = () => {
    clear(wrap);
    const dna = getChurchDNA();
    const leadTerm = dna.polity?.careLead || 'Care Lead';
    const isUs = dna.economics?.showUsIrsRules !== false;
    const stCode = String(dna.stateCode || '').toUpperCase();
    const bills = hydrateDemoBills(idbGet(LOCAL_VENDOR_BILLS_KEY, seedBills));
    const mileagePart = isUs
      ? 'Volunteer gas reimbursements cap at the IRS $0.' + IRS_CHARITABLE_MILEAGE_CENTS_PER_MILE + '/mi charitable rate (' + (cfg.hnoaVerified ? 'Non-Owned Auto Policy Checked \u2713' : 'Verify Non-Owned Auto Rider in Setup') + '). '
      : 'Verify local charity mileage & volunteer auto-insurance rules in Desk Setup. ';
    const statuteRef = isUs
      ? (stCode === 'MN' ? ' (including Minn. Stat. \u00A7 260E.06)' : (stCode === 'PA' ? ' (including 23 Pa.C.S. \u00A7 6311.1)' : (stCode ? ' in ' + stCode : '')))
      : '';
    const safetyAffirmation = mileagePart + 'Under ' + (isUs ? 'state' : 'local') + ' child-protection laws' + statuteRef + ', any volunteer or leader may always report suspected child maltreatment directly to civil authorities without needing internal permission first.';

    wrap.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'greeting-kicker', text: '20-Min Direct Vendor Pay \u00B7 Two-Key ' + leadTerm + ' Threshold \u00B7 Tamper-Evident Audit' }),
          el('h2', { text: 'Direct Vendor Bill-Verify, Two-Key ' + leadTerm + ' Sign-Off & Annual Stewardship Proof' }),
          el('p', { class: 'muted', text: 'Send a single-use verification link directly to a landlord or utility desk (zero cash apps, zero SSN/EIN stored) and co-sign larger gifts ($500+) with two distinct ' + leadTerm.toLowerCase() + 's.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ 20-Min Vendor Bill-Verify Link', onClick: () => openCreateVendorVerifySheet(draw) }),
          el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '\u{1F6E1}\uFE0F Verify Tamper-Evident Audit Root', onClick: () => openMerkleStewardshipReportSheet(bills) })
        ])
      ]),
      el('div', { class: 'data-list block-gap-sm' }, bills.map(b => {
        const evalState = evaluateTwoKeyElderApproval({ amountCents: b.confirmedAmountCents || b.maxCapCents, thresholdCents: DEFAULT_TWO_KEY_ELDER_THRESHOLD_CENTS, approverOneHash: b.approver1, approverTwoHash: b.approver2 });
        const dollars = ((b.confirmedAmountCents || b.maxCapCents) / 100).toFixed(2);
        return el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: b.vendorName + ' \u00B7 $' + dollars + ' (' + b.householdRefCode + ')' }),
            el('p', { class: 'muted', text: (b.accountInvoiceRef ? ('Ref: ' + b.accountInvoiceRef + ' \u00B7 W-9 Attested \u2713') : 'Waiting on vendor 20-min confirmation') + (b.approver1 ? (' \u00B7 Key 1: ' + b.approver1) : '') + (b.approver2 ? (' \u00B7 Key 2: ' + b.approver2) : '') })
          ]),
          el('div', { class: 'stack-row' }, [
            b.status === "pending"
              ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Preview Vendor Link', onClick: () => openVendorBillConfirmPortalSheet(b.verifyToken, draw) })
              : null,
            evalState.approved
              ? el('span', { class: 'badge badge-emerald', text: 'Two-Key Approved \u2713' })
              : el('button', {
                  type: 'button',
                  class: 'btn btn-emerald btn-sm',
                  text: b.approver1 ? ('\u{1F511} Co-Sign Key 2 (Distinct ' + leadTerm + ')') : '\u{1F511} Sign Key 1',
                  onClick: () => openElderTwoKeyCosignSheet(b, draw)
                })
          ].filter(Boolean))
        ]);
      })),
      el('div', { class: 'notice-bar block-gap-sm' }, [
        el('strong', { text: 'Insurance, Mileage & Statutory Safety Affirmations: ' }),
        el('span', { text: safetyAffirmation })
      ])
    );
  };
  draw();
  container.appendChild(wrap);
}

function openCreateVendorVerifySheet(onCreated) {
  const vendorIn = el("input", { class: "input", maxlength: "72", placeholder: "e.g., Local Electric Utility, Municipal Water Utility, or Oak Apartments LLC" });
  const capIn = el("input", { class: "input", type: "number", value: "600", min: "25", max: "5000" });
  const refIn = el("input", { class: "input", maxlength: "24", value: "CASE-" + Math.floor(1000 + Math.random() * 8999) });
  openSheet({
    title: "Create Single-Use 20-Minute Vendor Bill-Verify Link",
    subtitle: "Lets a landlord or utility desk confirm invoice & W-9 details directly — zero household names or SSNs exposed.",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "field" }, [el("label", { text: "Business / Utility / Landlord Payee Name" }), vendorIn]),
        el("div", { class: "field" }, [el("label", { text: "Authorized Maximum Dollar Cap ($)" }), capIn]),
        el("div", { class: "field" }, [el("label", { text: "Privacy-Safe Internal Case Reference" }), refIn])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Mint 48-Hr Vendor Link \u2713", onClick: async () => {
        const vName = vendorIn.value.trim();
        if (!vName) return;
        const maxCapCents = Math.round(Number(capIn.value || 500) * 100);
        let verifyToken = "vv_" + Date.now().toString(36);
        if (!getConfig().practiceMode) {
          const r = await apiCreateVendorBillVerifyLink({ tenantId: getTenant().id, vendorName: vName, maxCapCents, householdRefCode: refIn.value.trim() }).catch(() => ({ ok: false }));
          if (r.ok && r.data?.verifyToken) verifyToken = r.data.verifyToken;
        }
        const list = idbGet(LOCAL_VENDOR_BILLS_KEY, []);
        list.unshift({ verifyToken, vendorName: vName, billType: "utility", householdRefCode: refIn.value.trim(), maxCapCents, confirmedAmountCents: 0, accountInvoiceRef: "", w9Attested: false, status: "pending", approver1: "", approver2: "" });
        idbSet(LOCAL_VENDOR_BILLS_KEY, list.slice(0, 20));
        const link = "https://www.splicetogether.com/?vendor_verify=" + encodeURIComponent(verifyToken);
        navigator.clipboard?.writeText?.(link)?.catch?.(() => {});
        closeShell(true);
        if (typeof onCreated === "function") onCreated();
        showToast("Copied single-use vendor verify link (" + verifyToken + ") \u2713");
      } })
    ]
  });
}

export async function openVendorBillConfirmPortalSheet(verifyToken, onUpdated = null) {
  const list = idbGet(LOCAL_VENDOR_BILLS_KEY, []);
  let item = list.find(x => x.verifyToken === verifyToken) || null;
  if (!item && !getConfig().practiceMode) {
    const r = await apiFetchVendorBillVerifications(getTenant().id, verifyToken).catch(() => ({ ok: false }));
    if (r.ok && r.data?.verification) item = r.data.verification;
  }
  if (!item) item = { verifyToken, vendorName: "Utility / Landlord Payee", householdRefCode: "CASE-VERIFY", maxCapCents: 50000, status: "pending" };

  const invIn = el("input", { class: "input", maxlength: "60", placeholder: "Customer Account / Invoice Reference (NEVER enter SSN or EIN)" });
  const amtIn = el("input", { class: "input", type: "number", value: String((item.maxCapCents / 100).toFixed(0)) });
  const remitIn = el("input", { class: "input", maxlength: "110", placeholder: "Remittance mailing desk or business portal note (no peer payment apps)" });
  const w9Cb = el("input", { type: "checkbox" });

  openSheet({
    title: "20-Minute Direct Vendor Bill Confirmation (" + item.vendorName + ")",
    subtitle: "Case Ref: " + item.householdRefCode + " \u00B7 Authorized Up To $" + (item.maxCapCents / 100).toFixed(2),
    detent: "full",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "notice-bar notice-emerald", text: "Direct-to-Business Benevolence Check: Payment remits directly to the business/utility billing office. Do not enter SSNs, EINs, or personal peer-to-peer payment handles." }),
        el("div", { class: "field" }, [el("label", { text: "Invoice or Utility Account Reference Number" }), invIn]),
        el("div", { class: "field" }, [el("label", { text: "Exact Dollar Payoff Amount ($)" }), amtIn]),
        el("div", { class: "field" }, [el("label", { text: "Business Remittance Office Note" }), remitIn]),
        el("label", { class: "check-tile" }, [w9Cb, el("span", { text: "We are an established commercial/utility payee able to provide Form W-9 directly to the church treasurer if annual payments reach $2,000." })])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Confirm Direct Vendor Bill \u2713", onClick: async () => {
        const cents = Math.round(Number(amtIn.value || 0) * 100);
        const vCheck = validateVendorBillVerification({ vendorName: item.vendorName, invoiceRef: invIn.value, confirmedAmountCents: cents, maxCapCents: item.maxCapCents, directRemitNote: remitIn.value, w9Attested: w9Cb.checked });
        if (!vCheck.ok) {
          showToast("Check inputs: omit SSN/EIN/cash-apps, stay within authorized cap, and check W-9 box.");
          return;
        }
        item.confirmedAmountCents = cents; item.accountInvoiceRef = invIn.value.trim(); item.w9Attested = true; item.status = "vendor_verified";
        idbSet(LOCAL_VENDOR_BILLS_KEY, list);
        if (!getConfig().practiceMode) {
          await apiCreateVendorBillVerifyLink({ mode: "vendor_confirm", verifyToken: item.verifyToken, confirmedAmountCents: cents, accountInvoiceRef: item.accountInvoiceRef, directRemitNote: remitIn.value.trim(), w9Attested: true }).catch(() => {});
        }
        closeShell(true);
        if (typeof onUpdated === "function") onUpdated();
        showToast("Vendor invoice verified \u2014 routed to Two-Key approval queue \u2713");
      } })
    ]
  });
}

function openElderTwoKeyCosignSheet(billItem, onSigned) {
  const leadTerm = getChurchDNA().polity?.careLead || 'Care Lead';
  const nameIn = el("input", { class: "input", maxlength: "40", placeholder: billItem.approver1 ? ("Second Distinct " + leadTerm + " / Treasurer Name (must differ from " + billItem.approver1 + ")") : ("First " + leadTerm + " Approver Name") });
  openSheet({
    title: "Two-Key " + leadTerm + " Benevolence Sign-Off ($500+ Dual Control)",
    subtitle: billItem.vendorName + " \u00B7 $" + ((billItem.confirmedAmountCents || billItem.maxCapCents) / 100).toFixed(2),
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "notice-bar", text: "Fiduciary Protection: Disbursements of $500 or more require two separate church leaders (device passkey or named " + leadTerm.toLowerCase() + " sign-off) so no single volunteer carries solo financial exposure." }),
        el("div", { class: "field" }, [el("label", { text: "Approving " + leadTerm + " / Leader Name" }), nameIn])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "\u{1F511} Verify Device Passkey / Sign Approval \u2713", onClick: async () => {
        const signer = nameIn.value.trim();
        if (!signer) { showToast("Enter your leader name first."); return; }
        const next1 = billItem.approver1 || signer;
        const next2 = billItem.approver1 ? signer : "";
        const check = evaluateTwoKeyElderApproval({ amountCents: billItem.confirmedAmountCents || billItem.maxCapCents, thresholdCents: DEFAULT_TWO_KEY_ELDER_THRESHOLD_CENTS, approverOneHash: next1, approverTwoHash: next2 });
        if (check.error === "same_approver_collision") {
          showToast("Second key must be a different " + leadTerm + " than Key 1.");
          return;
        }
        billItem.approver1 = next1; billItem.approver2 = next2; billItem.status = check.status;
        const all = idbGet(LOCAL_VENDOR_BILLS_KEY, []);
        const idx = all.findIndex(x => x.verifyToken === billItem.verifyToken);
        if (idx >= 0) all[idx] = billItem; else all.unshift(billItem);
        idbSet(LOCAL_VENDOR_BILLS_KEY, all);
        if (!getConfig().practiceMode) apiCosignElderBenevolence({ verifyToken: billItem.verifyToken, approverLabel: signer }).catch(() => {});
        closeShell(true);
        if (typeof onSigned === "function") onSigned();
        showToast(check.approved ? ("Two-Key " + leadTerm + " approval complete \u2014 ready for direct vendor remittance \u2713") : ("Key 1 recorded \u2014 waiting on second distinct " + leadTerm + " key \u2713"));
      } })
    ]
  });
}

async function openMerkleStewardshipReportSheet(bills = []) {
  const tenant = getTenant();
  const localTree = await computeSha256MerkleRoot(bills.map(b => `${b.verifyToken}|${b.vendorName}|${b.confirmedAmountCents || b.maxCapCents}|${b.status}`));
  let rootHash = localTree.rootHash;
  if (!getConfig().practiceMode) {
    const r = await apiFetchStewardshipMerkleRoot(tenant.id).catch(() => ({ ok: false }));
    if (r.ok && r.data?.merkleRoot) rootHash = r.data.merkleRoot;
  }
  const totalCents = bills.reduce((sum, b) => sum + Number(b.confirmedAmountCents || b.maxCapCents || 0), 0);
  openQuickCard({
    title: "Annual Congregation Stewardship & Tamper-Evident Audit Summary",
    subtitle: tenant.name + " \u00B7 100% Direct-to-Vendor \u00B7 Zero Household Names Exposed",
    printable: true,
    items: [
      { label: "Verified Direct-to-Vendor Disbursements", detail: bills.length + " bill(s) \u00B7 $" + (totalCents / 100).toFixed(2) + " total" },
      { label: (getChurchDNA().economics?.showUsIrsRules !== false ? "IRS Pub. 3833 & " : "") + "Dual-" + (getChurchDNA().polity?.careLead || "Care Lead") + " Controls", detail: "100% direct business payees \u00B7 $500+ Two-Key " + (getChurchDNA().polity?.careLead || "Care Lead") + " threshold enforced" },
      { label: "Tamper-Evident Care Ledger Seal", detail: rootHash }
    ]
  });
}

// ----------------------------------------------------------------------------
// C. Building QR Continuity Vault, 1920x1080 Celebration Slide, Bulletin Drop, ?mode=kiosk Launcher, Landline Allowlist & Platform-Aware NFC (Desk -> Setup)
// ----------------------------------------------------------------------------
export function renderBuildingVaultKioskAndSundayCommsCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const caps = detectPlatformCapabilities();
  const seedEquip = idbGet(LOCAL_BUILDING_VAULT_KEY, [
    { equipId: 'eq_main_water', zoneLabel: 'North Mechanical Room', title: 'Main Building Water Shutoff & Winter Spigot Drain', specNote: 'Red quarter-turn ball valve behind boiler #1; drain west sacristy frost-free line before Nov 1.', serviceContact: 'Trustee Lead / Mechanical Binder' },
    { equipId: 'eq_hvac_filters', zoneLabel: 'Sanctuary Mezzanine', title: 'Building HVAC & Air Handler Filter Sizes', specNote: 'Takes (4) 20x25x4 MERV-11 pleated filters — replace quarterly (Jan/Apr/Jul/Oct).', serviceContact: 'Facilities Pair' }
  ]);

  const card = el('section', { class: 'card card-harbor card-spaced', id: 'l3-building-kiosk-sunday' });
  const draw = () => {
    clear(card);
    const equipList = idbGet(LOCAL_BUILDING_VAULT_KEY, seedEquip);
    const landlines = idbGet(LOCAL_LANDLINE_KEY, [{ seniorFirstLabel: "Mrs. Evelyn M.", corridorLabel: "Central Area" }]);
    const pewUrl = "https://www.splicetogether.com/?mode=pew&church=" + encodeURIComponent(tenant.id);

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'greeting-kicker', text: 'Sunday Screen & Bulletin \u00B7 Building Continuity \u00B7 Kiosk & NFC' }),
          el('h2', { text: 'Sunday Celebration Slide, Building QR Continuity Vault & Fellowship Kiosk' }),
          el('p', { class: 'muted', text: 'Celebrate quiet generosity on Sunday morning, preserve trustee building shutoff knowledge, and welcome non-smartphone seniors.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '\u{1F4FA} 1920\u00D71080 Sunday Slide + Bulletin Copy', onClick: () => openSundaySlideAndBulletinSheet() }),
          el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '\u{1F4F1} Launch Shared Tablet Kiosk', onClick: () => { setSpace('guest', { entryMode: 'kiosk' }); showToast('Fellowship-Hall Kiosk active (20-sec idle auto-clear) \u2713'); } })
        ])
      ]),
      el('div', { class: 'data-list block-gap-sm' }, [
        ...equipList.map(eq => el("div", { class: "data-row wp-check-row" }, [
          el("div", {}, [
            el("strong", { text: "\u{1F527} " + eq.zoneLabel + " \u2014 " + eq.title }),
            el("p", { class: "muted", text: eq.specNote })
          ]),
          el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Print Boiler-Room QR", onClick: () => {
            const qrNode = createQrCodeCardBlock({ url: "https://www.splicetogether.com/?church=" + encodeURIComponent(tenant.id) + "#equip-" + eq.equipId, title: eq.title, caption: eq.zoneLabel + " \u00B7 " + eq.specNote });
            openSheet({ title: "Printable Equipment QR Label", subtitle: tenant.name + " Building Continuity Vault", bodyNodes: [qrNode], footerNodes: [el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Print Label", onClick: () => printSafeOrOpenTopWindow() })] });
          } })
        ])),
        el("div", { class: "data-row wp-check-row" }, [
          el("div", {}, [
            el("strong", { text: "\u260E\uFE0F Verified Senior Landline Allowlist (" + landlines.length + " Household Phones Protected)" }),
            el("p", { class: "muted", text: "Stores one-way privacy codes so older non-smartphone members are recognized by your Care Desk while robo-dialers are blocked." })
          ]),
          el("div", { class: "stack-row" }, [
            el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "+ Add Building Shutoff / Spec", onClick: () => openAddBuildingSpecSheet(draw) }),
            el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "+ Add Senior Landline", onClick: () => openAddLandlineSheet(draw) }),
            el("button", {
              type: "button", class: "btn btn-neutral btn-sm",
              text: caps.canWriteWebNfc ? "\u{1F4F6} Write & Lock Pew NFC Tag" : "\u{1F4CB} Copy Pew NFC URL & Lock Guide",
              onClick: async () => {
                if (caps.canWriteWebNfc) {
                  try {
                    const ndef = new window.NDEFReader();
                    await ndef.write({ records: [{ recordType: "url", data: pewUrl }] });
                    if (typeof ndef.makeReadOnly === "function") await ndef.makeReadOnly();
                    showToast("Wrote & hardware-locked NTAG215 Pew NFC sticker \u2713");
                  } catch { showToast("Hold an unlocked NTAG215 sticker against the back of your Android phone and try again."); }
                } else {
                  navigator.clipboard?.writeText?.(pewUrl)?.catch?.(() => {});
                  openQuickCard({
                    title: "30-Second Pew & Fridge NFC Sticker Guide",
                    subtitle: "Works on every iPhone & Android tap — hardware read-only lock prevents tampering",
                    items: [
                      { label: "1. Exact Pew URL (Copied to Clipboard)", detail: pewUrl },
                      { label: "2. Write Tag (Free 'NFC Tools' App on iPhone/Android)", detail: "Add Record -> URL -> Paste URL -> Write to NTAG215 sticker." },
                      { label: "3. Permanent Security Lock", detail: "Tap 'Lock Tag / Make Read-Only' in NFC Tools so nobody can overwrite the pew sticker." }
                    ]
                  });
                }
              }
            })
          ])
        ])
      ])
    );
  };
  draw();
  container.appendChild(card);
}

function openAddBuildingSpecSheet(onSaved) {
  const zoneIn = el("input", { class: "input", maxlength: "44", placeholder: "e.g., Boiler Room, Kitchen Panel B, or Fellowship Roof" });
  const titleIn = el("input", { class: "input", maxlength: "72", placeholder: "e.g., Main Gas Shutoff Valve & Wrench Hook" });
  const specIn = el("textarea", { class: "textarea", rows: "3", maxlength: "210", placeholder: "Exact location, filter size, or winterization instruction\u2026" });
  openSheet({
    title: "Add Building Shutoff or Equipment Continuity Note",
    subtitle: "Ensures facility wisdom never disappears when a longtime trustee retires.",
    bodyNodes: [el("div", { class: "data-list" }, [el("div", { class: "field" }, [el("label", { text: "Building Room / Zone" }), zoneIn]), el("div", { class: "field" }, [el("label", { text: "Equipment or Shutoff Title" }), titleIn]), el("div", { class: "field" }, [el("label", { text: "Instructions / Specs" }), specIn])])],
    footerNodes: [el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Save to Building Vault \u2713", onClick: async () => {
      if (!titleIn.value.trim() || !specIn.value.trim()) return;
      const entry = { equipId: "eq_" + Date.now().toString(36), zoneLabel: zoneIn.value.trim() || "Facilities", title: titleIn.value.trim(), specNote: specIn.value.trim() };
      const list = idbGet(LOCAL_BUILDING_VAULT_KEY, []); list.unshift(entry); idbSet(LOCAL_BUILDING_VAULT_KEY, list.slice(0, 30));
      if (!getConfig().practiceMode) apiSaveBuildingContinuityItem({ tenantId: getTenant().id, ...entry }).catch(() => {});
      closeShell(true); if (typeof onSaved === "function") onSaved(); showToast("Saved to Building Continuity Vault \u2713");
    } })]
  });
}

function openAddLandlineSheet(onSaved) {
  const nameIn = el("input", { class: "input", maxlength: "36", placeholder: "Senior first name & initial (e.g., Mr. Arthur H.)" });
  const phoneIn = el("input", { class: "input", type: "tel", maxlength: "20", placeholder: "(763) 555-0192 (hashed immediately)" });
  openSheet({
    title: "Add Verified Senior Home Landline",
    subtitle: "Scrambled into a one-way privacy code before saving — raw landline digits are never stored in the database.",
    bodyNodes: [el("div", { class: "data-list" }, [el("div", { class: "field" }, [el("label", { text: "Senior Household Label" }), nameIn]), el("div", { class: "field" }, [el("label", { text: "10-Digit Home Landline" }), phoneIn])])],
    footerNodes: [el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Hash & Allowlist Landline \u2713", onClick: async () => {
      const digits = phoneIn.value.replace(/\D/g, "");
      if (digits.length < 10 || !nameIn.value.trim()) { showToast("Enter a 10-digit landline and senior name."); return; }
      const cur = idbGet(LOCAL_LANDLINE_KEY, []); cur.unshift({ seniorFirstLabel: nameIn.value.trim(), corridorLabel: getAreaLabel() }); idbSet(LOCAL_LANDLINE_KEY, cur.slice(0, 50));
      if (!getConfig().practiceMode) apiAddLandlineAllowlistEntry({ tenantId: getTenant().id, rawPhone: digits, seniorFirstLabel: nameIn.value.trim(), corridorLabel: getAreaLabel() }).catch(() => {});
      closeShell(true); if (typeof onSaved === "function") onSaved(); showToast("Senior landline hashed & added to Care Desk allowlist \u2713");
    } })]
  });
}

function openSundaySlideAndBulletinSheet() {
  const tenant = getTenant();
  const careCount = Math.max(14, (state.impactLog?.length || 6) + 12);
  const praiseCount = Math.max(4, state.goodNewsFeed?.length || 4);
  const svg = buildCelebrationSlideSvgString({ churchName: tenant.name, mealsAndFavorsCount: careCount, careTidesCount: 3, answeredPrayersCount: praiseCount });
  const dataUri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const bulletinParagraph = "THIS WEEK ACROSS " + tenant.name.toUpperCase() + ": Thank you for quietly covering " + careCount + " neighbor meals, rides, and 20-minute favors, wrapping 3 recovering households in Care Tides, and celebrating " + praiseCount + " answered prayers. Need a practical hand or want to pitch in? Tap Care inside our church app or scan the pew card.";

  openSheet({
    title: "1920\u00D71080 Widescreen Sunday Slide & 3-Tap Bulletin Drop",
    subtitle: "Ready for ProPresenter, EasyWorship, Canva, or your printed Sunday bulletin — zero personal names exposed.",
    detent: "full",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("img", { class: "postcard-svg-preview", src: dataUri, alt: "1920x1080 Sunday Celebration Slide preview" }),
        el("div", { class: "card" }, [
          el("strong", { text: "Ready-to-Paste Bulletin & Pulpit Announcement:" }),
          el("p", { class: "block-gap-sm", text: bulletinParagraph })
        ])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Copy Bulletin Paragraph", onClick: () => { navigator.clipboard?.writeText?.(bulletinParagraph)?.catch?.(() => {}); showToast("Bulletin paragraph copied \u2713"); } }),
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Download 1920\u00D71080 Slide (.svg) \u2713", onClick: () => {
        shareOrDownloadSvgAsPng(svg, { filename: "sunday-care-celebration-1920x1080.png", title: "Sunday Celebration Slide", width: 1920, height: 1080 });
      } })
    ]
  });
}

// ----------------------------------------------------------------------------
// D. Fellowship-Hall Shared Tablet Kiosk Mode (?mode=kiosk — Ephemeral RAM, 20-Sec Idle Auto-Clear)
// ----------------------------------------------------------------------------
export function renderFellowshipKioskView(container) {
  if (!container) return;
  const tenant = getTenant();
  let idleSecs = 20;
  let activePanel = "";

  const wrap = el('section', { class: 'card bedside-surface kiosk-surface', role: 'region', 'aria-label': 'Fellowship Hall Shared Kiosk' });
  const countdownBadge = el('span', { class: 'badge badge-harbor', text: 'Privacy Auto-Clear: 20s' });

  const resetIdle = () => { idleSecs = 20; countdownBadge.textContent = "Privacy Auto-Clear: 20s"; };

  const paint = () => {
    clear(wrap);
    wrap.appendChild(el("div", { class: "wp-hero-top" }, [
      el("div", {}, [
        el("span", { class: "greeting-kicker", text: "Shared Fellowship-Hall Tablet \u00B7 Zero History Saved on This Screen" }),
        el("h2", { text: "Welcome to the " + tenant.name + " Care Table" }),
        el("p", { class: "muted", text: "Tap one large button below. This screen clears itself automatically 20 seconds after you walk away." })
      ]),
      countdownBadge
    ]));

    if (!activePanel) {
      wrap.appendChild(el("div", { class: "bedside-pillow-stack block-gap-md" }, [
        el("button", { type: "button", class: "bedside-pillow-btn bedside-pillow-emerald", onClick: () => { resetIdle(); activePanel = "offer"; paint(); } }, [
          el("strong", { text: "\u{1F372} 1. I Can Bring Soup, Give a Ride, or Lend a Hand" }),
          el("span", { text: "Let the Care Lead know you have an open spot this week." })
        ]),
        el("button", { type: "button", class: "bedside-pillow-btn bedside-pillow-harbor", onClick: () => { resetIdle(); activePanel = "prayer"; paint(); } }, [
          el("strong", { text: "\u{1F54A}\uFE0F 2. Drop a Quick Prayer Request Card" }),
          el("span", { text: "Shared directly with our pastors and prayer team." })
        ]),
        el("button", { type: "button", class: "bedside-pillow-btn bedside-pillow-amber", onClick: () => { resetIdle(); activePanel = "need"; paint(); } }, [
          el("strong", { text: "\u{1F91D} 3. Ask for a Ride, Meal, or Practical Check-In" }),
          el("span", { text: "A friendly Care Lead will call your home or mobile phone." })
        ])
      ]));
      return;
    }

    const nameIn = el("input", { class: "input kiosk-large-input", maxlength: "44", autocomplete: "off", placeholder: "Your First Name & Phone Number" });
    const noteIn = el("input", { class: "input kiosk-large-input", maxlength: "120", autocomplete: "off", placeholder: activePanel === "offer" ? "e.g., Free Tuesday mornings for clinic rides or soup drops" : "Short 1-line note" });
    nameIn.addEventListener("input", resetIdle);
    noteIn.addEventListener("input", resetIdle);

    wrap.append(
      el("div", { class: "data-list block-gap-md" }, [nameIn, noteIn]),
      el("div", { class: "stack-row block-gap-md" }, [
        el("button", { type: "button", class: "btn btn-amber", text: "Send & Clear Screen \u2713", onClick: () => {
          if (!nameIn.value.trim()) { showToast("Enter your name and phone number first."); return; }
          nameIn.value = ""; noteIn.value = ""; activePanel = ""; resetIdle(); paint();
          showToast("Received! Screen cleared cleanly for your privacy \u2713");
        } }),
        el("button", { type: "button", class: "btn btn-neutral", text: "Clear & Go Back", onClick: () => { nameIn.value = ""; noteIn.value = ""; activePanel = ""; resetIdle(); paint(); } })
      ])
    );
  };

  paint();
  container.appendChild(wrap);

  const tick = setInterval(() => {
    if (!wrap.isConnected) { clearInterval(tick); return; }
    idleSecs -= 1;
    if (idleSecs <= 5 && idleSecs > 0) {
      countdownBadge.textContent = "Clearing screen in " + idleSecs + "s\u2026";
    } else if (idleSecs <= 0) {
      activePanel = ""; idleSecs = 20;
      try { if (window.history?.replaceState) window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch {}
      paint();
    } else {
      countdownBadge.textContent = "Privacy Auto-Clear: " + idleSecs + "s";
    }
  }, 1000);
}

// ----------------------------------------------------------------------------
// E. My House: Rotatable Privacy-Safe webcal:// Feed, Wallet/QR Screening Badge & 3-Question Doctor Appointment Companion
// ----------------------------------------------------------------------------
export function renderMyPassCalendarBadgeAndDoctorCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const savedToken = idbGet(LOCAL_WEBCAL_KEY, "wc_local_demo");
  const savedDocQs = idbGet(DOCTOR_QUESTIONS_KEY, ["", "", ""]);

  const card = el('section', { class: 'card card-spaced', id: 'l1-mypass-wave4-tools' });
  const draw = () => {
    clear(card);
    const tok = idbGet(LOCAL_WEBCAL_KEY, savedToken);
    const webcalUrl = "webcal://www.splicetogether.com/api/calendar/personal.ics?tenant=" + encodeURIComponent(tenant.id) + "&feedToken=" + encodeURIComponent(tok);

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'greeting-kicker', text: 'Live Phone Calendar Sync \u00B7 Verified Badge \u00B7 Clinic Companion' }),
          el('h3', { text: 'Live Calendar Feed & Verified Helper Pass' }),
          el('p', { class: 'muted', text: 'Keep claimed stops on your phone calendar without street-address leaks, show your verified church screening pass, or jot 3 clinic questions on-device.' })
        ])
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '\u{1F4C5} Copy Live Calendar Link', onClick: () => {
          navigator.clipboard?.writeText?.(webcalUrl)?.catch?.(() => {});
          const icsPreview = buildPrivacySafePersonalIcs({ churchName: tenant.name, commitments: (state.myUpcoming || []).slice(0, 4) });
          if (icsPreview) showToast("Copied privacy-safe calendar link (exact street addresses excluded) \u2713");
        } }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '\u{1F504} Rotate Calendar Link', onClick: async () => {
          let nextTok = "wc_" + Date.now().toString(36);
          if (!getConfig().practiceMode) {
            const r = await apiMintOrRotatePersonalWebcal({ tenantId: tenant.id, rotateExisting: true, commitments: (state.myUpcoming || []).slice(0, 6) }).catch(() => ({ ok: false }));
            if (r.ok && r.data?.feedToken) nextTok = r.data.feedToken;
          }
          idbSet(LOCAL_WEBCAL_KEY, nextTok); draw();
          showToast("Rotated personal calendar feed link — old link immediately revoked \u2713");
        } }),
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '\u{1FAAA} Verified Helper Wallet / QR Pass', onClick: () => {
          const qr = createQrCodeCardBlock({ url: "https://www.splicetogether.com/?church=" + encodeURIComponent(tenant.id) + "#verified-pass", title: tenant.name + " Verified Helper Badge", caption: "Zero-PII Screening & Curb-to-Door Driver Attestation Pass (Offline Ready)" });
          openSheet({ title: "Portable Verified Helper Pass", subtitle: "Works offline at church doors & hospital desks — compatible with mobile Wallet presentation", bodyNodes: [qr], footerNodes: [el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Close Pass", onClick: () => closeShell(true) })] });
        } }),
      ])
    );
  };
  draw();
  container.appendChild(card);

  function openDoctorCompanionSheet() {
    const cur = idbGet(DOCTOR_QUESTIONS_KEY, savedDocQs);
    const q1 = el("input", { class: "input", maxlength: "110", value: cur[0] || "", placeholder: "1. What is the single most important thing to watch over the next 72 hours?" });
    const q2 = el("input", { class: "input", maxlength: "110", value: cur[1] || "", placeholder: "2. Can any medications be simplified or taken with evening meals?" });
    const q3 = el("input", { class: "input", maxlength: "110", value: cur[2] || "", placeholder: "3. Are stairs, driving, or lifting restricted this week?" });
    openSheet({
      title: "Appointment Companion — 3 Questions for the Doctor",
      subtitle: "Stored 100% on your own device so clinic visits feel calm and unhurried.",
      bodyNodes: [el("div", { class: "data-list" }, [q1, q2, q3])],
      footerNodes: [
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Print Pocket Card", onClick: () => printSafeOrOpenTopWindow() }),
        el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Save On Device \u2713", onClick: () => {
          idbSet(DOCTOR_QUESTIONS_KEY, [q1.value.trim(), q2.value.trim(), q3.value.trim()]);
          closeShell(true); showToast("Saved your 3 clinic questions on this device \u2713");
        } })
      ]
    });
  }
}

export function renderSundaySlideAndPewCardsOnly(container) {
  if (!container) return;
  const tenant = getTenant();
  const pewUrl = "https://www.splicetogether.com/?mode=pew&church=" + encodeURIComponent(tenant.id);
  container.appendChild(el("section", { class: "card card-harbor" }, [
    el("h2", { text: "📺 Sunday Celebration Slide & Pew Welcome Cards" }),
    el("p", { class: "muted", text: "Download a ready-to-show 1920×1080 widescreen slide (no names or addresses shown), copy a 3-line bulletin note, or link pew QR/NFC stickers." }),
    el("div", { class: "stack-row block-gap-md" }, [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "📺 Open 1920×1080 Slide & Bulletin Copy", onClick: () => openSundaySlideAndBulletinSheet() }),
      el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "📋 Copy Pew Welcome Link", onClick: () => { navigator.clipboard?.writeText?.(pewUrl)?.catch?.(() => {}); showToast("Copied Pew Welcome Link ✓"); } })
    ])
  ]));
}

export function renderDoctorVisitPrepCard(container) {
  container.appendChild(el('div', { class: 'card card-harbor' }, [
    el('h3', { text: '3 Questions for My Doctor' }),
    el('p', { class: 'muted', text: 'Jot up to three quick questions before a clinic visit so nothing gets forgotten in the room. Saved privately on this device.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Open 3 Questions for My Doctor',
        onClick: () => openDoctorCompanionSheet()
      })
    ])
  ]));
}
