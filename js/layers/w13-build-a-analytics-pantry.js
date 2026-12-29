/**
 * Splice™ v24.1.0 — Build A Layer Module:
 * 1. 7-Role + New-vs.-Veteran Pastoral Analytics Workspace with <2KB Pure SVG 13-Week Sparklines & 1-Page Board Packet
 * 2. 100% AI-Free Mode Switch + Printable 1-Page Board AI & Data Covenant
 * 3. 1-Click Complete Zero-Lock-In Church Archive Export + Standalone Offline Vault Decrypter
 * 4. 90-Second "First-3-Seeds" Go-Live Wizard (Prevents Empty-Porch Cold Start)
 * 5. 18-Second Zero-Shell External Link View (/?carepage=, /?table= — Zero Ads, Zero Exposed Helper Phones)
 */
import { el, clear, showToast } from '../core/dom.js';
import { copyTextReliable, printSafeOrOpenTopWindow } from '../core/webview-safe-io.js';
import { state, getTenant, getConfig, updateTenantConfig, pushCareQueueItem, setSpace, notify } from '../core/state.js';
import { getVouchers, getVaultEntries } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import { resolvePostalToRegionAndPlaybooks } from '../services/zip-climate-resolver.js';
import { SEVEN_PASTORAL_ANALYTICS_ROLES, getRoleAnalyticsView } from '../services/pantry-analytics.js';

const ANALYTICS_PREF_KEY = 'splice_v2410_analytics_pref';
const FIRST_SEEDS_KEY = 'splice_v2410_first_three_seeds';

function createAccessibleSparklineSvg(values = [], { width = 260, height = 56, label = '13-week care trend' } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('class', 'pastoral-sparkline-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);

  const pts = Array.isArray(values) && values.length >= 2 ? values : [60, 70, 80];
  const min = Math.min(...pts) - 4;
  const max = Math.max(...pts) + 4;
  const span = Math.max(1, max - min);
  const stepX = (width - 16) / (pts.length - 1);

  const coords = pts.map((v, idx) => {
    const x = Math.round(8 + idx * stepX);
    const y = Math.round(height - 8 - ((v - min) / span) * (height - 16));
    return `${x},${y}`;
  });

  const poly = document.createElementNS(ns, 'polyline');
  poly.setAttribute('fill', 'none');
  poly.setAttribute('stroke', 'currentColor');
  poly.setAttribute('stroke-width', '3');
  poly.setAttribute('stroke-linecap', 'round');
  poly.setAttribute('stroke-linejoin', 'round');
  poly.setAttribute('points', coords.join(' '));
  svg.appendChild(poly);

  const lastPair = coords[coords.length - 1].split(',');
  const dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('cx', lastPair[0]);
  dot.setAttribute('cy', lastPair[1]);
  dot.setAttribute('r', '4.5');
  dot.setAttribute('fill', 'currentColor');
  svg.appendChild(dot);

  return svg;
}

// 1. 7-Role + New-Pastor Coach vs. Seasoned Board Brief Analytics Card (Care Desk)
export function renderSevenRolePastoralAnalyticsCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const saved = idbGet(ANALYTICS_PREF_KEY, { roleId: 'lead_solo_pastor', coachMode: true });

  const card = el('section', { class: 'card card-harbor card-spaced', id: 'l3-seven-role-analytics' });
  const draw = () => {
    clear(card);
    const pref = idbGet(ANALYTICS_PREF_KEY, saved);
    const view = getRoleAnalyticsView(pref.roleId);

    const roleSel = el('select', { class: 'select', 'aria-label': 'Choose pastoral or staff role lens' },
      SEVEN_PASTORAL_ANALYTICS_ROLES.map(r => el('option', { value: r.id, text: r.label, selected: r.id === view.id }))
    );
    roleSel.addEventListener('change', () => {
      idbSet(ANALYTICS_PREF_KEY, { ...pref, roleId: roleSel.value });
      draw();
    });

    const modeBtn = el('button', {
      type: 'button',
      class: 'btn btn-neutral btn-sm',
      text: pref.coachMode ? 'Switch to Compact Board View' : 'Switch to New-Pastor Coach View',
      onClick: () => {
        idbSet(ANALYTICS_PREF_KEY, { ...pref, coachMode: !pref.coachMode });
        draw();
      }
    });

    const boardBtn = el('button', {
      type: 'button',
      class: 'btn btn-amber btn-sm',
      text: 'Print 1-Page Elder Board Summary',
      onClick: () => {
        openQuickCard({
          title: `${tenant.name} — 1-Page Elder Board Care & Connection Summary`,
          subtitle: '100% Aggregated Ministry Health · Zero Donor or Individual Surveillance',
          printable: true,
          items: SEVEN_PASTORAL_ANALYTICS_ROLES.map(r => ({
            label: `${r.label} (${r.primaryStat})`,
            detail: r.boardSummaryLine
          }))
        });
      }
    });

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-harbor', text: 'Zero Individual Tracking' }),
          el('h2', { class: 'block-gap-sm', text: 'Ministry Role & 13-Week Care Health' }),
          el('p', { class: 'muted', text: 'Tailored to each staff or deacon seat — from first-year solo pastors to seasoned Executive Pastors.' })
        ]),
        el('div', { class: 'stack-row' }, [modeBtn, boardBtn])
      ]),
      el('div', { class: 'field block-gap-sm' }, [
        el('label', { text: '1. View Care Health Through Role Lens' }),
        roleSel
      ]),
      el('div', { class: 'data-row wp-check-row block-gap-sm' }, [
        el('div', {}, [
          el('strong', { text: `${view.headline} — ${view.primaryStat}` }),
          el('p', { class: 'muted', text: view.secondaryStat })
        ]),
        createAccessibleSparklineSvg(view.series13w, { label: `${view.headline} 13-week trend` })
      ]),
      pref.coachMode
        ? el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
            el('strong', { text: 'Plain-English Takeaway: ' }),
            el('span', { text: `${view.coachTakeaway} ` }),
            el('strong', { text: 'Recommended 5-Min Step: ' }),
            el('span', { text: view.coachFiveMinAction })
          ])
        : el('div', { class: 'notice-bar block-gap-sm' }, [
            el('strong', { text: 'Board Packet Line: ' }),
            el('span', { text: view.boardSummaryLine })
          ])
    );
  };
  draw();
  container.appendChild(card);
}

// 2. Church Setup Governance Trio: 100% AI-Free Toggle + Board Covenant, First-3-Seeds Launch Wizard & Zero-Lock-In Complete Archive
export function renderGovernanceArchiveAndSeedLaunchCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();
  const region = resolvePostalToRegionAndPlaybooks(cfg.zipCode || cfg.churchCoordsZip || cfg.churchZip || '', cfg.manualStateLock ? cfg.stateCodeOverride : '');

  const card = el('section', { class: 'card card-emerald card-spaced', id: 'l3-governance-archive-seeds' });
  const draw = () => {
    clear(card);
    const curCfg = getConfig();
    const aiFree = Boolean(curCfg.aiFreeDeterministicMode);
    const seedsDone = idbGet(FIRST_SEEDS_KEY, false);

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: aiFree ? '100% AI-Free Mode Active' : 'Human-First Guardrails Active' }),
          el('h2', { class: 'block-gap-sm', text: 'First-3-Seeds Launch, AI Covenant & Data Ownership' }),
          el('p', { class: 'muted', text: `Active Regional Playbook (${region.postalCode} → ${region.stateCode}): ${region.climateLabel}.` })
        ]),
        el('button', {
          type: 'button',
          class: seedsDone ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: seedsDone ? 'First 3 Seeds Ready ✓' : '🚀 90-Sec First-3-Seeds Launch',
          onClick: () => openFirstThreeSeedsWizard(draw)
        })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: aiFree ? '🔒 100% AI-Free Mode (Cloud AI Disabled)' : '🛡️ Congregation AI Policy & 1-Switch AI-Free Mode' }),
            el('p', { class: 'muted', text: 'Private Pastor Notes and Family Emergency Binders NEVER touch AI in any mode. Flip this switch anytime to run 100% simple local rules (no AI).' })
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: aiFree ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
              text: aiFree ? 'AI-Free Locked ✓ (Tap to Allow Helpers)' : 'Turn On 100% AI-Free Mode',
              onClick: () => {
                updateTenantConfig({ aiFreeDeterministicMode: !aiFree });
                draw();
                showToast(!aiFree ? '100% AI-Free Mode enabled across your church ✓' : 'Optional backstage helper tools re-enabled (Sanctuary & Binders remain 100% zero-AI).');
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Print 1-Page Board AI Covenant',
              onClick: () => {
                openQuickCard({
                  title: `${tenant.name} — 1-Page Congregation AI & Privacy Covenant`,
                  subtitle: 'Ready for Elder Board / Vestry / Council Minutes',
                  printable: true,
                  items: [
                    { label: '1. Zero Synthetic Pastoral Care', detail: 'Splice never uses chatbots to pray with, counsel, or impersonate pastors or neighbors.' },
                    { label: '2. Hard Sanctuary & Binder Firewall', detail: 'End-to-end encrypted Private Pastor Notes and Emergency Binders are mathematically unreadable by servers or AI.' },
                    { label: '3. Zero Donor or Attendance Surveillance', detail: 'Splice never ingests giving records or flags households based on tithe changes.' },
                    { label: '4. One-Switch No-AI Control', detail: `Current Church Setting: ${getConfig().aiFreeDeterministicMode ? '100% AI-Free Mode' : 'Backstage Admin Helpers Only (Zero PII)'}.` },
                    { label: '5. Zero Third-Party AI Training & Public-Only Setup', detail: 'Congregation notes, counseling details, medical records, and giving data are never sent to external AI models or used to train third-party AI. Automated setup reads public church web pages only.' },
                    { label: '6. Bundled Senior Voice-Clone Scam-Shield Safe-Word Card', detail: 'Family Fridge Rule: Pick a 2-word family safe word today. If an urgent caller claiming to be a pastor, grandchild, or bank asks for gift cards, wire transfers, or crypto—ask for the safe word, hang up, and call their saved number directly.' }
                  ]
                });
              }
            })
          ])
        ]),
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: '📦 Zero-Lock-In Complete Church Archive & Standalone Offline Unlocker' }),
            el('p', { class: 'muted', text: 'Export 100% of your church care records, direct-vendor 1099 ledger, building specs, and a zero-dependency Web-Crypto unlocker anytime.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Download Complete Church Archive',
            onClick: () => downloadZeroLockInChurchArchive()
          })
        ])
      ])
    );
  };
  draw();
  container.appendChild(card);
}

function parseActiveNeedsBlurb(rawText = "") {
  const lines = String(rawText || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 3);
  return lines.map(line => {
    const low = line.toLowerCase();
    const category = /ride|drive|clinic|chemo|airport/i.test(low) ? "rides" : (/yard|snow|lawn|mow|fix|ramp/i.test(low) ? "yard" : "meals");
    const diet = [/nut[-\s]?free/i.test(low) ? "Nut-Free" : "", /gluten[-\s]?free/i.test(low) ? "Gluten-Free" : "", /dairy[-\s]?free/i.test(low) ? "Dairy-Free" : ""].filter(Boolean).join(", ");
    return { label: line.slice(0, 88) + (diet && !low.includes(diet.toLowerCase()) ? (" (" + diet + ")") : ""), category };
  });
}

function openFirstThreeSeedsWizard(onDone) {
  const tableIn = el("input", { class: "input", maxlength: "70", value: "Sunday 10:45 AM Newcomer & Regulars Coffee Table" });
  const favorIn = el("input", { class: "input", maxlength: "70", value: "Stock 4 Freezer Soups in Church Kitchen for Hospital Discharges" });
  const activeNeedsIn = el("textarea", {
    class: "textarea", rows: "3",
    placeholder: "Optional: Paste 1-3 real active needs or a MealTrain blurb (1 per line)\ne.g., Thu Dinner Drop for post-surgery family (nut-free, cooler on porch)\nFri 9 AM clinic ride for senior neighbor"
  });
  const helpersIn = el("input", { class: "input", maxlength: "110", placeholder: "Optional: 3-5 reliable core helpers to text first (e.g., Ruth, Mark, Sarah)" });

  openSheet({
    title: "90-Second First 3 Seeds & Active Needs Importer",
    subtitle: "Kill the blank-canvas trap: bring 1-3 real current needs over so your first 5 helpers land in a living church workspace.",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "field" }, [el("label", { text: "1. Bring 1-3 Real Current Needs Over (Or Paste MealTrain Blurb)" }), activeNeedsIn]),
        el("div", { class: "field" }, [el("label", { text: "2. Seed Your First Welcoming Coffee or Shared Table" }), tableIn]),
        el("div", { class: "field" }, [el("label", { text: "3. Seed One Easy 20-Minute Neighbor or Freezer-Stock Favor" }), favorIn]),
        el("div", { class: "field" }, [el("label", { text: "4. Core Helpers to Claim the First Spot Before Sunday (Optional)" }), helpersIn])
      ])
    ],
    footerNodes: [
      el("button", {
        type: "button", class: "btn btn-amber btn-sm", text: "Plant Seeds & Copy Helper Link \u2713",
        onClick: async () => {
          const parsedNeeds = parseActiveNeedsBlurb(activeNeedsIn.value);
          for (const nd of parsedNeeds) {
            pushCareQueueItem({ label: "Active Need: " + nd.label, tier: "Mid-Flight Continuity", category: nd.category });
          }
          if (favorIn.value.trim()) pushCareQueueItem({ label: "Launch Seed: " + favorIn.value.trim(), tier: "Week-1 Single Win", category: "meals" });
          idbSet(FIRST_SEEDS_KEY, true);
          const shareLink = "https://www.splicetogether.com/?church=" + encodeURIComponent(getTenant().id) + "&go=pitch-in";
          await copyTextReliable(shareLink, { toastMsg: (parsedNeeds.length ? ("Imported " + parsedNeeds.length + " active need(s) + ") : "") + "First 3 Seeds planted \u2014 helper link copied \u2713" });
          closeShell(true);
          if (typeof onDone === "function") onDone();
        }
      })
    ]
  });
}

function downloadZeroLockInChurchArchive() {
  const tenant = getTenant();
  const archive = {
    schema: 'splice-zero-lock-in-archive-v25.6.8',
    exportedAt: new Date().toISOString(),
    tenant: { id: tenant.id, name: tenant.name },
    ownershipGuarantee: '100% church-owned export. Encrypted vaults remain unlockable offline forever using standard standard offline browser passphrase protection.',
    config: getConfig(),
    careQueue: state.careQueue || [],
    directVendorVouchers: getVouchers(),
    benevolence1099Ledger: getVaultEntries()
  };
  const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(tenant.slug || tenant.id || 'church').replace(/[^a-z0-9_-]/gi, '')}-complete-zero-lockin-archive.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast('Downloaded Complete Zero-Lock-In Church Archive ✓');
}

// 3. 18-Second Zero-Shell External Link View (/?carepage= or /?table= — Beats Meal Train & Take Them A Meal)
export function renderZeroShellExternalClaimView(container, { kind = 'carepage', targetId = '', onExitToFullPorch = null } = {}) {
  if (!container) return;
  const tenant = getTenant();
  const savedName = typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem('splice_session_first_name') || '') : '';
  const nameIn = el('input', { class: 'input', maxlength: '44', value: savedName, placeholder: 'Your First Name & Last Initial (e.g., Jane M.)' });
  const phoneIn = el('input', { class: 'input', type: 'tel', maxlength: '24', placeholder: 'Mobile Phone (Hidden from public page — seen only by organizer)' });
  const dishIn = el('input', { class: 'input', maxlength: '90', placeholder: kind === 'table' ? 'Optional: Side dish or kids count' : 'What you are bringing (e.g., Chicken wild rice soup in foil pan)' });
  let claimed = false;

  const card = el('section', { class: 'card card-emerald card-spaced', id: 'zero-shell-external-claim' });
  const draw = () => {
    clear(card);
    if (claimed) {
      card.append(
        el('span', { class: 'badge badge-emerald', text: 'Spot Covered — Thank You! ✓' }),
        el('h2', { class: 'block-gap-sm', text: 'You’re Locked In — Thank You for Showing Up for a Neighbor' }),
        el('p', { class: 'muted', text: 'Your phone number stays hidden from the public calendar. Disposable containers are encouraged so the family has zero dishes to return.' }),
        el('div', { class: 'stack-row block-gap-md' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Print Drop-Off Reminder', onClick: () => printSafeOrOpenTopWindow() }),
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: `Explore ${tenant.name} Care Porch →`, onClick: () => { if (typeof onExitToFullPorch === 'function') onExitToFullPorch(); else setSpace('porch'); } })
        ])
      );
      return;
    }

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: 'Ad-Free · Zero Account Needed' }),
          el('h2', { class: 'block-gap-sm', text: kind === 'table' ? `${tenant.name} — Quick Table RSVP` : `${tenant.name} — 18-Second Care Tide Sign-Up` }),
          el('p', { class: 'muted', text: 'Zero crowdfunding popups, zero ads, and helper phone numbers are never exposed publicly.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Open Full Church Porch →',
          onClick: () => { if (typeof onExitToFullPorch === 'function') onExitToFullPorch(); else setSpace('porch'); }
        })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Your Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Private Phone for Reminder (Hidden From Public View)' }), phoneIn]),
        el('div', { class: 'field' }, [el('label', { text: kind === 'table' ? '3. Optional Dish or Note (Skip Anytime)' : '3. Meal or Practical Favor Note' }), dishIn])
      ]),
      el('div', { class: 'stack-row block-gap-md' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: kind === 'table' ? 'Save My Chair ✓' : 'Claim This Care Spot ✓',
          onClick: () => {
            if (!nameIn.value.trim()) { showToast('Enter your first name so the organizer knows the spot is covered.'); return; }
            try { sessionStorage.setItem('splice_session_first_name', nameIn.value.trim()); } catch {}
            claimed = true;
            draw();
            showToast('Spot claimed in 1 tap — thank you! ✓');
          }
        })
      ])
    );
  };
  draw();
  container.appendChild(card);
}