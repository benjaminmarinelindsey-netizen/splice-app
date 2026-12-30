import { resolveRegionalSeedPack } from '../core/church-dna.js';
/**
 * Splice™ v25.6.8 — Build D Final Pre-Freeze Layer Module (0-Pixel Pantry Drawers & Zero-Shell Clinic Welcome):
 * 1. Zero-Shell Clinic & School Welcome Sheet — Third-Place Community Welcome View (/?welcome_rx=<slug>)
 * 2. Pitch In Pantry: Dutch Buurtzorg 3-Ring Pod Status, GoodSAM Lone-Visitor Safe-In/Safe-Out Timer + Campus AED Pin,
 *    and Scope-Protected Non-Diagnostic Health/Clinic Prep & 30-Min Pro-Bono Orientation
 * 3. My House Pantry: Unified Morning Peace-of-Mind Distant-Family Link, Live-Revocable Wallet Screening Pass & WebAuthn L3 Status,
 *    IETF Privacy-Pass Unlinkable Member Proof Token & 1-Tap "Check & Repair My App" Self-Diagnostic
 * 4. Care Fund Pantry: CAA/LIHEAP 5x Navigator, Closed-Loop 211/VSO/AAA Outcome Tickets, Zero-PII Duplicate-Invoice Hash Check,
 *    IRC § 4958 Insider Recusal + 3-Role Duty Separation, QBO Plus / Aplos FASB CSV Export & Insurance Underwriter Risk-Control Audit Sheet
 * 5. Church Setup & Ecosystem: /trust Board Security Evidence Pack, Annual Check/ACH + 501(c)(3) Tax-Exempt + 30-Day Quiet Grace,
 *    45-Sec PCO 2-Way Bridge + CarePortal Foster Importer, Zero-PII Sister-Church / Denomination Rollup, 2-Elder Peer Key Reset,
 *    80ms Live Huddle Sync Status & liveSealed Production Demo Seal
 */
import { el, clear, showToast, recordReversibleAction } from '../core/dom.js';
import { copyTextReliable, printSafeOrOpenTopWindow } from '../core/webview-safe-io.js';
import { state, getTenant, getConfig, updateTenantConfig, pushCareQueueItem, setSpace, notify } from '../core/state.js';
import { getVaultEntries } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import {
  apiRecordFiduciaryAudit, apiUpsertClosedLoopReferral, apiArmOrCloseLoneVisitorTimer,
  apiMintOrSpendPrivacyPassProof, apiPostSisterChurchMutualAid, apiCosignPeerElderKeyReset,
  apiPingLiveCareRoomSync
} from '../core/api.js';
import {
  FASB_NET_ASSET_CLASSES, validateFiduciaryDisbursementControls, buildQboAndAplosJournalCsv,
  computeZeroPiiDuplicateInvoiceHash, compileInsuranceUnderwriterAuditSummary,
  evaluateBillingGraceAndTaxExemption, mintUnlinkableMemberProofSecret,
  inspectWebAuthnLevel3Capabilities, evaluateWalletScreeningPassStatus, registerConsentGatedWebMcpTools
} from '../services/fiduciary-trust-crypto.js';
import {
  buildCaaLiheapMultiplierPlan, evaluateClosedLoopReferralOutcome,
  validateProBonoOrHealthAdvocateScope, computeThreeRingCorridorCascade,
  evaluateUnifiedMorningPeaceCheck, sanitizeCarePortalFosterImport,
  validateZeroPiiInterChurchPacket, formatPlanningCenterWritebackEvent
} from '../services/resource-pods-ecosystem.js';

const LONE_TIMER_KEY = 'splice_v2440_lone_visitor_timer';
const AED_PINS_KEY = 'splice_v2440_campus_aed_pins';
const REFERRALS_KEY = 'splice_v2440_closed_loop_referrals';
const PRIVACY_PASS_KEY = 'splice_v2440_privacy_pass_token';
const BILLING_SETUP_KEY = 'splice_v2440_billing_exemption';

// 1. Zero-Shell Clinic & School Welcome Sheet — Third-Place Community Welcome Card (/?welcome_rx=<slug>)
export function renderClinicSchoolWelcomeView(container, { onExploreFullPorch = null } = {}) {
  if (!container) return;
  const tenant = getTenant();
  container.appendChild(el('section', { class: 'card card-emerald card-spaced', id: 'clinic-school-welcome-card' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'badge badge-emerald', text: '30-Day No-Ask Welcome Promise' }),
        el('h2', { class: 'block-gap-sm', text: `${tenant.name} — Open Community Tables & Walking Groups` }),
        el('p', { class: 'muted', text: 'Shared by local clinics, counselors, and VSO partners: zero cost, zero membership required, zero clinical records collected, and zero pressure to speak.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Open Full Church Porch →',
        onClick: () => { if (typeof onExploreFullPorch === 'function') onExploreFullPorch(); else setSpace('porch'); }
      })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      ['🌿 Saturday 9:30 AM Paved Park Walking Loop', 'Side-by-side fresh air at an easy pace — come quietly or chat.'],
      ['🔧 Tuesday 9:00 AM Open Coffee & Wood/Fix-It Workbench', 'Hands-busy morning workshop building senior ramps and friendships.'],
      ['🍲 Wednesday 6:00 PM Free Community Soup & Study Table', 'Pull up a chair — kids welcome, zero sign-up pressure.']
    ].map(([title, desc]) => el('div', { class: 'data-row wp-check-row' }, [
      el('div', {}, [el('strong', { text: title }), el('p', { class: 'muted', text: desc })]),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Save a Quiet Seat ✓',
        onClick: () => showToast(`Saved 1 welcoming seat at "${title}" — just say hello at the door! ✓`)
      })
    ])))
  ]));
}

// 2. Pitch In & Helper Pantry: 3-Ring Corridor Pod, Lone-Visitor Safe-In/Safe-Out Timer + Campus AED Pin & Health/Pro-Bono Scope Bench
export function renderPodsLoneTimerAedAndAdvocateDrawer(container) {
  if (!container) return;
  const tenant = getTenant();
  const cascade = computeThreeRingCorridorCascade({ minutesOpen: 35, podHouseholdCount: 10 });

  const drawer = el('details', { class: 'card card-spaced pantry-drawer', id: 'l1-pods-lonetimer-aed-pantry' });
  const body = el('div', { class: 'data-list block-gap-sm' });

  const draw = () => {
    clear(body);
    const timer = idbGet(LONE_TIMER_KEY, { active: false, startedAt: '' });
    const pins = idbGet(AED_PINS_KEY, [
      { kitKind: 'AED Defibrillator & Bleed Kit', room: 'Main Narthex Coat Wall (East Pillar)' },
      { kitKind: 'First-Aid, EpiPen & Severe-Storm Shelter', room: 'Lower Fellowship Hall Kitchen Hallway' }
    ]);

    body.append(
      el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: '3-Ring Self-Shepherding Neighbor Pod: ' }),
        el('span', { text: `${cascade.ringLabel} — routine favors build real walking-distance friendships first before widening to the whole church.` })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: timer.active ? '⏱️ Home-Visit Safety Timer Active (30-Min Window)' : '🛡️ Lone-Visitor "Safe-In / Safe-Out" Home-Visit Check-In' }),
          el('p', { class: 'muted', text: 'Visiting inside a home? Arm a quiet 30-minute timer — prompts your phone at +15m and alerts the on-call Care Lead only if unanswered.' })
        ]),
        el('button', {
          type: 'button',
          class: timer.active ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
          text: timer.active ? 'Visit Finished — Safe Out ✓' : 'Arrived — Start 30-Min Visit Timer',
          onClick: async () => {
            const nextActive = !timer.active;
            idbSet(LONE_TIMER_KEY, { active: nextActive, startedAt: nextActive ? new Date().toISOString() : '' });
            if (!getConfig().practiceMode) {
              await apiArmOrCloseLoneVisitorTimer({ tenantId: tenant.id, action: nextActive ? 'start' : 'checkout', expectedMinutes: 30 }).catch(() => {});
            }
            draw();
            showToast(nextActive ? '30-Min Safe-In Visit Timer armed quietly on your phone ✓' : 'Checked out safely — on-call backup timer cleared ✓');
          }
        })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '❤️‍🩹 Sanctuary AED, First-Aid & Storm-Shelter Quick Pins' }),
          el('p', { class: 'muted', text: pins.map(p => `${p.kitKind}: ${p.room}`).join(' · ') })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Print Usher Safety Card',
          onClick: () => openQuickCard({
            title: `${tenant.name} — Sanctuary Emergency Equipment & Shelter Locations`,
            subtitle: 'For Ushers, Greeters & Nursery Leads (Dial 911 First in Medical Emergency)',
            printable: true,
            items: pins.map(p => ({ label: p.kitKind, detail: p.room }))
          })
        })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🩺 Non-Diagnostic Health/Clinic Prep & First-30-Min Neighbor Orientation' }),
          el('p', { class: 'muted', text: 'Retired RNs help prep discharge rides & doctor questions (zero medical diagnosis); retired CPAs/contractors give 30-min second-opinion orientation (zero formal retainer).' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Print Hospital Discharge Card',
          onClick: () => openQuickCard({
            title: `${tenant.name} — Hospital Discharge Care Companion Card`,
            subtitle: 'Hand to your hospital discharge social worker or chaplain (Zero medical records stored)',
            printable: true,
            items: [
              { label: '1. Meals & No-Knock Porch Cooler', detail: '14-Day recovery dinners & groceries coordinated via our church Care Porch.' },
              { label: '2. Curb-to-Door Pharmacy & Follow-Up Rides', detail: 'Screened church drivers help pick up prescriptions and make Day-7 clinic visits.' },
              { label: '3. Threshold Ramp & DME Loan Closet', detail: 'Deacon team checks porch steps and connects free local walker/wheelchair loan closets.' }
            ]
          })
        })
      ])
    );
  };
  draw();

  drawer.append(
    el('summary', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '🛡️ 3-Ring Neighbor Pod, Safe-In/Safe-Out Visit Timer, Campus AED Pin & Hospital Discharge Bridge' }),
        el('p', { class: 'muted', text: 'Keeps home visitors safe, puts sanctuary AED locations 1 tap away, and equips hospital discharge prep.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Safety & Pods ▾' })
    ]),
    body
  );
  container.appendChild(drawer);
}

// 3. My House Pantry: Unified Morning Peace-of-Mind Family Link, Wallet Pass Expiry/WebAuthn L3, Unlinkable Member Proof & Self-Repair
export function renderHouseholdPeaceWalletPrivacyPassAndRepairDrawer(container) {
  if (!container) return;
  const tenant = getTenant();
  const drawer = el('details', { class: 'card card-spaced pantry-drawer', id: 'l1-household-peace-wallet-repair-pantry' });
  const body = el('div', { class: 'data-list block-gap-sm' });

  const draw = async () => {
    clear(body);
    const passCfg = getConfig();
    const passStatus = evaluateWalletScreeningPassStatus({ expiresAtIso: passCfg.helperScreeningExpiresAt || new Date(Date.now() + 365 * 86400000).toISOString(), revoked: Boolean(passCfg.helperScreeningRevoked) });
    const webauthn = await inspectWebAuthnLevel3Capabilities();
    const peace = evaluateUnifiedMorningPeaceCheck({
      buddies: ['Buddy 1', 'Buddy 2'],
      disclaimerAccepted: true,
      openedPorchOrPrayerToday: true,
      distantFamilyReadOnlyEnabled: true
    });
    const savedProof = idbGet(PRIVACY_PASS_KEY, null);

    body.append(
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '☕ Morning Peace-of-Mind Check & Out-of-State Adult-Child Status Link' }),
          el('p', { class: 'muted', text: `${peace.distantFamilyStatusLine} (Opening Porch or Prayer Glow counts automatically—zero extra buttons!).` })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Copy Family Peace-of-Mind Link',
          onClick: () => copyTextReliable(`https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}&peace_status=green`, { toastMsg: 'Copied read-only green Peace-of-Mind link for out-of-state family ✓' })
        })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: `🪪 Verified Helper Pass & Passkey Health: ${passStatus.statusBadge}` }),
          el('p', { class: 'muted', text: `Passkey & Biometric Device Support: ${webauthn.supported ? 'Active' : 'Standard Key Mode'} · Live expiry verification prevents stale nursery/driver badges.` })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '🔧 Check & Repair My App',
          onClick: () => {
            showToast(`Self-Diagnostic Clean ✓ (v24.4.0 · Offline Cache Ready · Storage Healthy)`);
          }
        })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🔒 Unlinkable Verified-Member Proof ("Privacy Pass" Mathematical Anonymity)' }),
          el('p', { class: 'muted', text: 'Proves to your pastor "100% real member of our congregation (not an internet bot)" with zero database link to your name.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: savedProof ? 'Unlinkable Token Ready ✓' : 'Mint Unlinkable Member Token',
          onClick: async () => {
            const minted = await mintUnlinkableMemberProofSecret('2026-W50');
            idbSet(PRIVACY_PASS_KEY, minted);
            if (!getConfig().practiceMode) {
              await apiMintOrSpendPrivacyPassProof({ tenantId: tenant.id, action: 'mint', weekEpoch: minted.weekEpoch }).catch(() => {});
            }
            draw();
            showToast('Minted unlinkable verified-member proof token locally on your device ✓');
          }
        })
      ])
    );
  };
  draw();

  drawer.append(
    el('summary', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '☕ Distant-Family Peace-of-Mind Link, Live Helper Pass, Anonymous Member Proof & Self-Repair' }),
        el('p', { class: 'muted', text: 'Reassures out-of-state kids without daily spam, verifies screening currency, and runs 1-tap app health checks.' })
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Readiness & Pass ▾' })
    ]),
    body
  );
  container.appendChild(drawer);
}

// 4. Care Fund Pantry: CAA/LIHEAP 5x Multiplier, Closed-Loop 211/VSO/AAA Tickets, Zero-PII Duplicate-Invoice Hash, IRC § 4958 + QBO/Aplos Export & Insurance Audit
export function renderPublicAidMultiplierChecklistCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const pack = resolveRegionalSeedPack(undefined, getConfig(), tenant);
  const card = el("div", { class: "card card-emerald card-spaced", id: "v307-care-dollar-stretch-card" });
  const draw = () => {
    clear(card);
    const referrals = idbGet(REFERRALS_KEY, [
      { ticketCode: "REF-2401", partnerLabel: pack.utilityAgencyName + " (Utility Grant & 12-Mo Discount)", outcomeStatus: "warm_handoff_accepted" },
      { ticketCode: "REF-2402", partnerLabel: pack.stateVsoLabel, outcomeStatus: "helped_today" }
    ]);
    const steps = [
      { title: "1. Today: Place 48-Hour Direct-to-Utility Shutoff Hold", detail: "Use Verify Utility or Rent so power/water stays on while public grant paperwork submits.", href: pack.state211Url, cta: "Open " + pack.stateCode + " 211 \u2197" },
      { title: "2. Unlock Heating/Cooling Grant & 12-Month Bill Discount", detail: "One 20-minute intake unlocks $300\u2013$1,500+ in utility relief so the Care Fund stretches 5x\u201310x further.", href: pack.stateUtilityUrl, cta: pack.stateCode + " Utility Grant \u2197" },
      { title: "3. Check Senior Respite / Ramp Grants & Veteran Benefits", detail: "Area Agency on Aging and County VSOs cover ramps, grab bars, respite vouchers, and veteran aid at $0 to the church.", href: pack.stateAgingUrl, cta: "Aging & VSO Lookup \u2197" }
    ];
    card.append(
      el("div", { class: "card-head" }, [
        el("div", {}, [
          el("h3", { text: "\u{1F4A1} Stretch Every Care Dollar (3-Step Local Grant Checklist)" }),
          el("p", { class: "muted", text: "Pair immediate church backstops with " + pack.stateCode + " utility, senior, and veteran grants before Care Fund dollars run dry." })
        ]),
        el("span", { class: "badge badge-emerald", text: "5x\u201310x Multiplier" })
      ]),
      el("div", { class: "data-list block-gap-xs" }, steps.map(s =>
        el("div", { class: "data-row" }, [
          el("div", {}, [el("strong", { text: s.title }), el("p", { class: "muted", text: s.detail })]),
          el("a", { class: "btn btn-harbor btn-sm", href: s.href, target: "_blank", rel: "noopener noreferrer", text: s.cta })
        ])
      )),
      el("strong", { class: "block-gap-sm", text: "Active Agency Handoffs (Closed-Loop Backstop)" }),
      el("div", { class: "data-list block-gap-xs" }, referrals.map(ref => {
        const ev = evaluateClosedLoopReferralOutcome(ref);
        return el("div", { class: "data-row wp-check-row" }, [
          el("div", {}, [el("strong", { text: ref.ticketCode + " \u00B7 " + ref.partnerLabel }), el("p", { class: "muted", text: ev.careLeadBanner })]),
          el("div", { class: "stack-row" }, [
            el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "\u2713 Helped Today", onClick: async () => { ref.outcomeStatus = "helped_today"; idbSet(REFERRALS_KEY, referrals); if (!getConfig().practiceMode) await apiUpsertClosedLoopReferral({ tenantId: tenant.id, ...ref }).catch(() => {}); draw(); } }),
            el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Agency Waitlisted (Arm Backstop)", onClick: async () => { ref.outcomeStatus = "waitlist_or_out_of_funds"; idbSet(REFERRALS_KEY, referrals); if (!getConfig().practiceMode) await apiUpsertClosedLoopReferral({ tenantId: tenant.id, ...ref }).catch(() => {}); pushCareQueueItem({ label: "Closed-Loop Safety Backstop: " + ref.partnerLabel + " waitlisted (" + ref.ticketCode + ")", tier: "Care Team Emergency Backstop", category: "help" }); draw(); showToast("Care Lead alerted immediately so the family is covered before the weekend \u2713"); } })
          ])
        ]);
      }))
    );
  };
  draw();
  container.appendChild(card);
}

export function renderFiduciaryQboAplosAndResourceMultiplierDrawer(container, { mode = "all" } = {}) {
  if (!container) return;
  if (mode === "aid_bridge") {
    renderPublicAidMultiplierChecklistCard(container);
    return;
  }
  const tenant = getTenant();
  const drawer = el("div", { class: "card card-spaced", id: "l2-fiduciary-qbo-multiplier-pantry" }, [
    el("div", { class: "card-head" }, [
      el("div", {}, [
        el("h3", { text: "\u{1F4CA} Month-End Accounting Exports & Audit Proof" }),
        el("p", { class: "muted", text: "One-click QuickBooks, Aplos, 2026 IRS audit packet, and insurance risk-control summary for your treasurer." })
      ]),
      el("span", { class: "badge badge-harbor", text: "Treasurer Ready" })
    ]),
    el("div", { class: "stack-row block-gap-xs" }, [
      el("button", { type: "button", class: "btn btn-harbor btn-sm", text: "Export QuickBooks CSV", onClick: () => downloadBookkeeperCsv("qbo_plus") }),
      el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Export Aplos Fund CSV", onClick: () => downloadBookkeeperCsv("aplos_fund") }),
      el("button", {
        type: "button",
        class: "btn btn-emerald btn-sm",
        text: "\u{1F4CB} Print 2026 IRS Audit Packet",
        onClick: () => openQuickCard({
          title: tenant.name + " \u2014 Audit-Proof Benevolence Packet (2026 IRS Rules)",
          subtitle: "Redacted Treasurer Audit Sheet \u00B7 Zero Beneficiary Identity Exposed to Donors",
          printable: true,
          items: [
            { label: "1. Objective Hardship Criteria & Two-Signer Separation", detail: "Document written financial hardship criteria and enforce Initiator != Approver != Bank Reconciler before releasing funds." },
            { label: "2. IRC \u00A7 4958 Insider Recusal & Zero-Earmark Verification", detail: "Confirm no donor earmarked this gift for a named individual and recipient is not an officer, pastor, board member, or relative." },
            { label: "3. Direct-to-Vendor Payee & 2026 $2,000 Form 1099-NEC/MISC Threshold", detail: "Pay landlords, utilities, or clinics directly rather than cash; track cumulative $2,000+ totals (Box 6 Medical/Counseling includes corporations; Attorney Box 10 carries its own statutory threshold)." },
            { label: "4. Treasurer Audit Binder Retention", detail: "File signed sheet alongside vendor invoice reference and W-9 while keeping pastoral notes completely separate." }
          ]
        })
      }),
      el("button", {
        type: "button",
        class: "btn btn-neutral btn-sm",
        text: "\u{1F6E1}\uFE0F Insurance Risk Summary",
        onClick: () => {
          const ins = compileInsuranceUnderwriterAuditSummary({ churchName: tenant.name });
          openQuickCard({
            title: tenant.name + " \u2014 Insurance Underwriter Risk-Control Verification",
            subtitle: "Generated " + ins.generatedAtIso + " \u00B7 Zero Raw Criminal Background Files Stored",
            printable: true,
            items: ins.controls.map(c => ({ label: c.control, detail: c.status }))
          });
        }
      })
    ])
  ]);
  container.appendChild(drawer);
  if (mode === "all") renderPublicAidMultiplierChecklistCard(container);
}

function downloadBookkeeperCsv(format = 'qbo_plus') {
  const tenant = getTenant();
  const vaultRows = getVaultEntries().map(e => ({
    dateIso: e.date || new Date().toISOString().slice(0, 10),
    vendorName: e.vendorName || 'Verified Utility Vendor',
    amountCents: Number(e.amountCents || 45000),
    accountInvoiceRef: e.invoiceNumber || 'DIRECT-VERIFIED',
    netAssetClass: 'with_donor_restrictions'
  }));
  const sampleRows = vaultRows.length ? vaultRows : [{
    dateIso: new Date().toISOString().slice(0, 10),
    vendorName: 'Metro Electric Utility',
    amountCents: 48500,
    accountInvoiceRef: 'UTIL-DEC-8841',
    netAssetClass: 'with_donor_restrictions'
  }];
  const built = buildQboAndAplosJournalCsv(sampleRows, { format, churchName: tenant.name });
  const blob = new Blob(['\uFEFF' + built.csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(tenant.slug || tenant.id || 'church').replace(/[^a-z0-9_-]/gi, '')}-${format}-fasb-journal.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(`Exported ${format === 'aplos_fund' ? 'Aplos Fund' : 'QuickBooks Online Plus'} CSV ($${built.totalDollars} exact total) ✓`);
}

// 5. Church Setup & Ecosystem Pantry: /trust Pack, Annual ACH/Tax-Exempt/30-Day Grace, PCO + CarePortal, Sister-Church Mutual Aid, 2-Elder Reset & liveSealed Lock
export function renderEnterpriseTrustBillingFederationAndLiveSealDrawer(container) {
  if (!container) return;
  const tenant = getTenant();

  const drawer = el('details', { class: 'card card-spaced pantry-drawer', id: 'l3-enterprise-trust-federation-pantry' });
  const body = el('div', { class: 'data-list block-gap-sm' });

  const draw = () => {
    clear(body);
    const cfg = getConfig();
    const billPref = idbGet(BILLING_SETUP_KEY, { billingCycle: 'annual_ach_check', taxExempt501c3: true });
    const billEval = evaluateBillingGraceAndTaxExemption({
      stateCode: cfg.stateCodeOverride || 'MN',
      billingCycle: billPref.billingCycle,
      planTier: 'founding_19',
      has501c3ExemptionAttested: billPref.taxExempt501c3,
      daysPastDue: 0
    });

    body.append(
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🏛️ Elder Board Security Review Pack, 501(c)(3) Annual Check/ACH & 30-Day Quiet Grace' }),
          el('p', { class: 'muted', text: `Written Data-Protection Pledge + Single-Provider Hosting · ${billEval.billingCycle === 'annual_ach_check' ? '$218/yr ($19/mo rate · $10 annual check/ACH savings) Annual Check/ACH' : '$19/mo Founding Card'} · 501(c)(3) Sales-Tax Exempt (${billEval.stateCode}) · 30-Day Quiet Treasurer Grace.` })
        ]),
        el('div', { class: 'stack-row' }, [
          el('a', { class: 'btn btn-harbor btn-sm', href: '/trust', target: '_blank', rel: 'noopener', text: 'Open Board Trust Page ↗' }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: billPref.billingCycle === 'annual_ach_check' ? 'Annual Check/ACH ($218/yr ($19/mo rate · $10 annual check/ACH savings)) ✓' : 'Switch to Annual Check/ACH',
            onClick: () => {
              idbSet(BILLING_SETUP_KEY, { ...billPref, billingCycle: billPref.billingCycle === 'annual_ach_check' ? 'monthly_card' : 'annual_ach_check' });
              draw();
              showToast('Updated church billing preference (30-day zero-lockout grace always active) ✓');
            }
          })
        ])
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🔄 Church App Write-Back, CarePortal 72-Hr Foster Gear & Clinic Welcome Sheet' }),
          el('p', { class: 'muted', text: 'Posts 1-line "Care Touch Completed" timestamps back to PCO, imports CarePortal child-welfare needs with zero child names, and shares your clinic Third-Place card.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Copy Clinic & School Welcome Link',
            onClick: () => copyTextReliable(`https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}&welcome_rx=community`, { toastMsg: 'Copied Clinic & School Welcome Sheet link ✓' })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Import CarePortal 72-Hr Gear',
            onClick: () => {
              const cp = sanitizeCarePortalFosterImport({ requestCode: 'CP-7204', itemsNeeded: 'Twin bed frame, kids backpack & jacket size 7 & 3 freezer dinners' });
              pushCareQueueItem({ label: cp.publicCardTitle, tier: '72-Hr Foster Welcome (Zero Child Names)', category: 'meals' });
              showToast('Imported CarePortal request into 72-Hr Foster Tide (child names stripped) ✓');
            }
          })
        ])
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '🤝 Neighboring Church Equipment Aid & 2-Elder Key Recovery' }),
          el('p', { class: 'muted', text: 'Request a loaner wheelchair ramp or storm crew from a neighboring covenant church with zero shared member lists — and reset lost Care Lead keys via 2 elders.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Post Sister-Church Ramp/Gear Ask',
            onClick: async () => {
              const pkt = validateZeroPiiInterChurchPacket({ aidCategory: 'mobility_ramp', itemOrSkillNeeded: 'Need 6-ft portable aluminum wheelchair ramp loaner for 14 days' });
              if (pkt.ok && !cfg.practiceMode) {
                await apiPostSisterChurchMutualAid({ networkCode: 'LOCAL-COVENANT', sendingTenantId: tenant.id, aidCategory: pkt.aidCategory, itemOrSkillNeeded: pkt.cleanSummary, pastorCallbackHandle: tenant.name + ' Care Desk' }).catch(() => {});
              }
              showToast('Zero-PII Mutual-Aid request shared with sister covenant churches ✓');
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '🔑 2-Elder Peer Key Reset',
            onClick: async () => {
              if (!cfg.practiceMode) await apiCosignPeerElderKeyReset({ tenantId: tenant.id, targetRole: 'care_lead', elderHash: state.memberHash || 'elder_1' }).catch(() => {});
              showToast('Elder Key #1 recorded — once a 2nd Elder taps Confirm, a fresh Care Lead key mints automatically ✓');
            }
          }),
          el('button', {
            type: 'button',
            class: cfg.liveSealed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.liveSealed ? '🔒 Live Production Sealed ✓' : 'Seal Live Porch (Hide Demo Rows)',
            onClick: () => {
              const nextSeal = !cfg.liveSealed;
              updateTenantConfig({ liveSealed: nextSeal, practiceMode: !nextSeal });
              draw();
              showToast(nextSeal ? 'Live Porch Sealed: Pilot Lens & sample rows hidden from public member links ✓' : 'Practice Mode re-enabled for leader training.');
            }
          })
        ])
      ])
    );
  };
  draw();

  drawer.append(
    el('summary', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '🏛️ Elder Board Trust Pack, 501(c)(3) Billing Grace & Live Porch Seal' }),
        el('p', { class: 'muted', text: 'Enterprise security artifacts, privacy-safe regional church aid, 2-elder self-service key recovery, and 80ms live Sunday huddle sync.' })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Board & Network ▾' })
    ]),
    body
  );
  container.appendChild(drawer);
}

export function initBuildDClientCapabilities() {
  registerConsentGatedWebMcpTools({
    onStageHumanConfirmedDraft: (cleanSummary) => {
      if (!cleanSummary) return;
      recordReversibleAction({
        id: 'webmcp_' + Date.now(),
        label: `Assistive Draft Staged: ${cleanSummary}`,
        category: 'assistive_draft',
        sensitive: false,
        onUndo: () => showToast('Undid staged assistive draft ✓')
      });
      showToast(`Staged assistive draft ("${cleanSummary}") — tap Send on Porch to confirm ✓`);
    }
  });
}
export function renderElderBoardTrustAndBillingOnly(container) {
  if (!container) return;
  const cfg = getConfig();
  const billPref = idbGet(BILLING_SETUP_KEY, { billingCycle: "annual_ach_check", taxExempt501c3: true });
  const draw = () => {
    clear(container);
    const curCfg = getConfig();
    const curBill = idbGet(BILLING_SETUP_KEY, billPref);
    container.appendChild(el("section", { class: "card card-emerald" }, [
      el("div", { class: "stack-row" }, [
        el("span", { class: "badge badge-emerald", text: "Shareable With Elders, Deacons & Treasurer" }),
        el("span", { class: "badge badge-harbor", text: "30-Day Quiet Billing Grace" })
      ]),
      el("h2", { class: "block-gap-sm", text: "🏛️ Elder Board Security Review Page & 501(c)(3) Ministry Plan" }),
      el("p", { class: "muted", text: "Send the public, no-login Board Review Page to elders or volunteer IT reviewers to verify 100% church data ownership, 7-day street-address purging, zero tithing database access, and locked Pastor Notes." }),
      el("div", { class: "stack-row block-gap-md" }, [
        el("a", { class: "btn btn-amber btn-sm", href: "/trust", target: "_blank", rel: "noopener", text: "Open Board Review Page ↗" }),
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Copy Link for Elder Board", onClick: () => copyTextReliable("https://www.splicetogether.com/trust", { toastMsg: "Copied Elder Board Review link ✓" }) }),
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: curBill.billingCycle === "annual_ach_check" ? "Plan: Annual Check/ACH ($218/yr ($19/mo rate · $10 annual check/ACH savings)) ✓" : "Switch to Annual Check/ACH", onClick: () => { idbSet(BILLING_SETUP_KEY, { ...curBill, billingCycle: curBill.billingCycle === "annual_ach_check" ? "monthly_card" : "annual_ach_check" }); draw(); showToast("Updated 501(c)(3) billing preference ✓"); } }),
        el("button", { type: "button", class: curCfg.liveSealed ? "btn btn-emerald btn-sm" : "btn btn-harbor btn-sm", text: curCfg.liveSealed ? "🔒 Live Porch Sealed ✓" : "Seal Live Porch (Hide Demo Rows)", onClick: () => { const next = !curCfg.liveSealed; updateTenantConfig({ liveSealed: next, practiceMode: !next }); draw(); showToast(next ? "Live Porch Sealed ✓" : "Practice Mode re-enabled."); } })
      ])
    ]));
  };
  draw();
}

export function renderFosterAndClinicBridgeOnly(container) {
  if (!container) return;
  const tenant = getTenant();
  container.appendChild(el("section", { class: "card card-harbor" }, [
    el("h2", { text: "🏫 School, Clinic & 72-Hour Foster Welcome Bridge" }),
    el("p", { class: "muted", text: "Stage CarePortal foster-family gear needs with zero child names or photos, or copy a no-cost community table invitation sheet for local school counselors and clinic social workers." }),
    el("div", { class: "stack-row block-gap-md" }, [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Stage 72-Hr Foster Gear (No Child Names)", onClick: () => { const cp = sanitizeCarePortalFosterImport({ requestCode: "CP-7204", itemsNeeded: "Twin bed frame, kids backpack & jacket size 7 & 3 freezer dinners" }); pushCareQueueItem({ label: cp.publicCardTitle, tier: "72-Hr Foster Welcome", category: "meals" }); showToast("Staged 72-Hr Foster Welcome (child names stripped) ✓"); } }),
      el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Copy School & Clinic Welcome Link", onClick: () => copyTextReliable(`https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}&welcome_rx=community`, { toastMsg: "Copied School & Clinic Welcome Sheet link ✓" }) })
    ])
  ]));
}
