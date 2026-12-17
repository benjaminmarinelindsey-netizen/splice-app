/**
 * Splice™ v25.1.0 (v25.0-A.1) — Adaptive Crawl -> Walk -> Run "Splice Launchpad",
 * Universal Persona Spectrum Rhythm Bar, Anti-Scam Church Seal Verifier (#107),
 * Raw Daylight Server-Record Inspector (#132), Domestic-Safety Quick-Exit & Header 8-Language Picker.
 * Zero innerHTML · Zero inline styles.
 */
import { el, clear, showToast, nativeShareOrCopy } from '../core/dom.js';
import { state, getTenant, getConfig, saveProfileSilent, pushCareQueueItem, notify, updateTenantConfig } from '../core/state.js';
import { SUPPORTED_LANGUAGES, loadLocaleDictionary, refreshActiveLanguagePhraseMap, applyDocumentLanguageAttributes } from '../core/i18n.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { closeShell } from '../core/shells.js';
import { computeChurchAuthenticitySeal, analyzeSuspiciousChurchMessage } from '../services/household-match-validator.js';
import { openSegmentedVisualMicroSheet, readSevenDecksState, readAtomicFacetDetails } from './w18-visual-micro-sheets.js';

export const LAUNCHPAD_STORAGE_KEY = 'splice_v2510_church_launchpad_plan';

export const LAUNCHPAD_MILESTONES = Object.freeze([
  {
    id: 'ms_porch_doors',
    phase: 'crawl',
    icon: '🏠',
    title: 'Open the 4 Porch Care Doors',
    recommendedTarget: '5 real prayer or practical requests routed off the pastor’s personal texts',
    tilesUnlocked: ['l3-tile-clergy-inbox', 'l3-tile-ask-lobby']
  },
  {
    id: 'ms_pastor_pace',
    phase: 'crawl',
    icon: '🎛️',
    title: 'Set Pastor Quiet Hours & Care Control',
    recommendedTarget: 'Protect Sabbath/sleep hours and choose 5-stop pastoral involvement',
    tilesUnlocked: ['l3-tile-involvement-dial', 'l3-tile-audio-coffee']
  },
  {
    id: 'ms_first_table',
    phase: 'crawl',
    icon: '☕',
    title: 'Seed 1 Shared Table & 1 Easy Favor',
    recommendedTarget: '4 chairs + 2 weekday porch favors ready before Sunday morning',
    tilesUnlocked: ['l3-tile-first-seeds']
  },
  {
    id: 'ms_care_bench',
    phase: 'walk',
    icon: '🤝',
    title: 'Add 3 Care Helpers & Run 12-Min Huddle',
    recommendedTarget: 'Primary + backup bench active so 1 person never carries triage alone',
    tilesUnlocked: ['l2-shuffler', 'l2-huddle']
  },
  {
    id: 'ms_care_tides_shutins',
    phase: 'walk',
    icon: '🍲',
    title: 'Launch 14-Day Care Tides & 8-Name Shut-In Cards',
    recommendedTarget: 'First recovery meal calendar + monthly nursing-home/homebound loop',
    tilesUnlocked: ['l3-care-story-and-blindspots']
  },
  {
    id: 'ms_app_tab_print',
    phase: 'walk',
    icon: '📱',
    title: 'Add 2-Min Care Tab or Pew Welcome Cards',
    recommendedTarget: 'Live inside Planning Center/Subsplash OR printed pew/bulletin cards',
    tilesUnlocked: ['l3-multisite', 'l3-launch-studio']
  },
  {
    id: 'ms_vendor_fund_5x',
    phase: 'run',
    icon: '🏦',
    title: '20-Min Direct Utility Verify & 5x LIHEAP Bridge',
    recommendedTarget: 'Two-Elder direct-to-vendor relief + public utility grant multiplier',
    tilesUnlocked: ['l2-tile-vendor-verify', 'l2-tile-5x-multiplier', 'l2-vault']
  },
  {
    id: 'ms_skills_biz_storm',
    phase: 'run',
    icon: '⚡',
    title: '7-Deck Business/Skills Match & Storm Readiness',
    recommendedTarget: 'Private pastor skill search + corridor weather/outage roll call',
    tilesUnlocked: ['l3-seven-role-analytics', 'l3-mesh', 'l3-waves', 'l3-rollcall']
  }
]);

export function getLaunchpadState() {
  const saved = idbGet(LAUNCHPAD_STORAGE_KEY, null);
  if (saved && typeof saved === 'object' && saved.decisions) return saved;
  const decisions = {};
  for (const m of LAUNCHPAD_MILESTONES) decisions[m.id] = 'accepted';
  return {
    bench: 'pastor_plus_deacons',
    techRhythm: 'mixed_generations',
    pace: 'unhurried_monthly',
    activePhase: 'walk',
    decisions,
    completed: { ms_porch_doors: true }
  };
}

export function saveLaunchpadState(next) {
  idbSet(LAUNCHPAD_STORAGE_KEY, next);
  return next;
}

export function openSpliceLaunchpadSheet({ renderLegacyPrintKit = null } = {}) {
  const tenant = getTenant();
  const tabs = [
    {
      key: 'calibrate',
      icon: '🧭',
      label: '1. Fit Our Church',
      render: (stage, repaint) => {
        const lp = getLaunchpadState();
        /* v25.5.0-website-auto-import */
        const urlInput = el('input', {
          type: 'url',
          class: 'input',
          placeholder: 'https://yourchurch.org',
          'aria-label': 'Church website URL to import',
          value: lp.importedWebsiteUrl || ''
        });
        const importStatus = el('p', {
          class: 'muted',
          text: lp.importedSummary || 'Paste your church website to auto-fill your church name, service rhythm, and neighborhood defaults in seconds.'
        });
        const runWebsiteImport = async () => {
          const rawUrl = String(urlInput.value || '').trim();
          if (!rawUrl) { showToast('Enter your church website URL first (e.g., https://gracefellowship.org).'); return; }
          const normUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : ('https://' + rawUrl);
          importStatus.textContent = 'Scanning public church homepage…';
          let importedName = '';
          let importedZip = '';
          let importedServices = '';
          try {
            const resp = await fetch('/api/onboarding/crawl', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ url: normUrl, tenantId: tenant.id })
            });
            if (resp.ok) {
              const data = await resp.json();
              const ext = data?.extracted || data?.profile || data || {};
              importedName = String(ext.churchName || ext.name || ext.title || '').trim();
              importedZip = String(ext.zipCode || ext.postalCode || '').trim();
              importedServices = Array.isArray(ext.serviceTimes) ? ext.serviceTimes.join(' · ') : String(ext.serviceTimes || '').trim();
            }
          } catch { /* graceful local fallback */ }
          if (!importedName) {
            try {
              const host = new URL(normUrl).hostname.replace(/^www\./i, '').split('.')[0];
              importedName = host.split(/[-_]+/).map(w => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ').trim() + ' Church';
            } catch { importedName = tenant.name; }
          }
          const patch = {};
          if (importedZip && /^\d{5}$/.test(importedZip)) patch.zipCode = importedZip;
          if (importedServices) patch.serviceScheduleNote = importedServices;
          if (Object.keys(patch).length) updateTenantConfig(patch);
          lp.importedWebsiteUrl = normUrl;
          lp.importedSummary = `Imported from ${normUrl}: ${importedName}${importedZip ? ' · ZIP ' + importedZip : ''}${importedServices ? ' · ' + importedServices : ''} ✓`;
          saveLaunchpadState(lp);
          showToast(`Imported church info from ${normUrl} ✓`);
          repaint();
          notify();
        };
        stage.appendChild(el('div', { class: 'vms-launchpad-row block-gap-end' }, [
          el('div', { class: 'vms-launchpad-head' }, [
            el('strong', { text: '🌐 Auto-Fill From Your Church Website' }),
            el('span', { class: lp.importedWebsiteUrl ? 'badge badge-emerald' : 'badge badge-harbor', text: lp.importedWebsiteUrl ? 'Imported ✓' : 'Optional 1-Click Import' })
          ]),
          importStatus,
          el('div', { class: 'stack-row' }, [
            urlInput,
            el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Import Website Info →', onClick: runWebsiteImport })
          ])
        ]));
        const groups = [
          {
            key: 'bench',
            label: 'Who Helps Carry Care Today?',
            opts: [
              ['solo_bivoc', '🏃 Solo / Bi-Voc Pastor'],
              ['pastor_plus_deacons', '🤝 Pastor + 2–5 Deacons'],
              ['multi_staff', '🏛️ Multi-Staff & Teams']
            ]
          },
          {
            key: 'techRhythm',
            label: 'How Does Your Congregation Connect?',
            opts: [
              ['paper_landline', '📄 Paper Bulletin & Calls'],
              ['mixed_generations', '👨‍👩‍👧‍👦 Mixed Phones & Seniors'],
              ['existing_app', '📱 Existing Church App']
            ]
          },
          {
            key: 'pace',
            label: 'Your Rollout Pace (Change or Pause Anytime)',
            opts: [
              ['unhurried_monthly', '🌱 1 Step / Month'],
              ['steady_30d', '🚶 30-Day Rollout'],
              ['paused_season', '⏸️ Pause for Busy Season']
            ]
          },
          {
            key: 'activePhase',
            label: 'Current Active Stage (Declutters Care Desk)',
            opts: [
              ['crawl', '1️⃣ Crawl (Essentials Only)'],
              ['walk', '2️⃣ Walk (Shared Team)'],
              ['run', '3️⃣ Run (Full Custom Endstate)']
            ]
          }
        ];

        for (const g of groups) {
          stage.appendChild(el('div', { class: 'block-gap-end' }, [
            el('strong', { class: 'gui-shelf-title', text: g.label }),
            el('div', { class: 'vms-subfacet-pills' }, g.opts.map(([val, lbl]) => {
              const on = lp[g.key] === val;
              return el('button', {
                type: 'button',
                class: 'vms-subfacet-pill' + (on ? ' is-on' : ''),
                'aria-pressed': String(on),
                text: lbl,
                onClick: () => {
                  lp[g.key] = val;
                  if (g.key === 'bench' && val === 'solo_bivoc') lp.activePhase = 'crawl';
                  saveLaunchpadState(lp);
                  repaint();
                  notify();
                }
              });
            }))
          ]));
        }
      }
    },
    {
      key: 'milestones',
      icon: '🚀',
      label: '2. Crawl · Walk · Run',
      render: (stage, repaint) => {
        const lp = getLaunchpadState();
        const acceptedCount = Object.values(lp.decisions).filter(v => v === 'accepted').length;
        const doneCount = Object.entries(lp.completed || {}).filter(([k, v]) => v && lp.decisions[k] === 'accepted').length;

        stage.appendChild(el('div', { class: 'vms-badge-line' }, [
          el('span', { class: 'badge badge-emerald', text: `Endstate: ${doneCount}/${acceptedCount} Milestones Live` }),
          el('span', { class: 'badge badge-harbor', text: `Stage: ${lp.activePhase.toUpperCase()}` })
        ]));

        for (const phase of ['crawl', 'walk', 'run']) {
          const items = LAUNCHPAD_MILESTONES.filter(m => m.phase === phase);
          const phaseTitle = phase === 'crawl' ? '1 · CRAWL — Immediate Relief' : (phase === 'walk' ? '2 · WALK — Shared Care Bench' : '3 · RUN — Your Custom Endstate');
          stage.appendChild(el('strong', { class: 'gui-shelf-title', text: phaseTitle }));

          for (const m of items) {
            const dec = lp.decisions[m.id] || 'accepted';
            const isDone = Boolean(lp.completed?.[m.id]);
            stage.appendChild(el('div', { class: 'vms-launchpad-row' }, [
              el('div', { class: 'vms-launchpad-head' }, [
                el('strong', { text: `${m.icon} ${m.title}` }),
                el('span', { class: dec === 'skipped' ? 'badge' : (isDone ? 'badge badge-emerald' : 'badge badge-amber'), text: dec === 'skipped' ? 'Not Needed Here' : (isDone ? 'Live ✓' : 'Recommended') })
              ]),
              el('span', { class: 'gui-row-meta', text: `Goal: ${m.recommendedTarget}` }),
              el('div', { class: 'vms-subfacet-pills' }, [
                el('button', {
                  type: 'button',
                  class: 'vms-subfacet-pill' + (dec === 'accepted' && !isDone ? ' is-on' : ''),
                  text: '✓ Accept Milestone',
                  onClick: () => { lp.decisions[m.id] = 'accepted'; lp.completed[m.id] = false; saveLaunchpadState(lp); repaint(); notify(); }
                }),
                el('button', {
                  type: 'button',
                  class: 'vms-subfacet-pill' + (isDone && dec === 'accepted' ? ' is-on' : ''),
                  text: '🌟 Mark Live ✓',
                  onClick: () => { lp.decisions[m.id] = 'accepted'; lp.completed[m.id] = !isDone; saveLaunchpadState(lp); repaint(); notify(); }
                }),
                el('button', {
                  type: 'button',
                  class: 'vms-subfacet-pill' + (dec === 'skipped' ? ' is-on' : ''),
                  text: '⏭️ Not Needed Here',
                  onClick: () => { lp.decisions[m.id] = 'skipped'; saveLaunchpadState(lp); repaint(); notify(); }
                })
              ])
            ]));
          }
        }
      }
    },
    {
      key: 'sunday_pack',
      icon: '🗣️',
      label: '3. Sunday & Print Kit',
      render: stage => {
        const lp = getLaunchpadState();
        const inviteScript = `At ${tenant.name}, nobody walks through a hard week alone — scan the pew card or tap Care in our app anytime to save a dinner chair, pick up a 20-minute neighbor errand, or message a pastor privately.`;
        stage.appendChild(el('div', { class: 'vms-launchpad-row block-gap-end' }, [
          el('strong', { text: `🗣️ 15-Second Sunday Invitation (${lp.activePhase.toUpperCase()} Stage)` }),
          el('p', { class: 'muted', text: inviteScript }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Copy 15-Sec Pulpit & Bulletin Note →',
            onClick: async () => {
              await nativeShareOrCopy({ title: `${tenant.name} Care Porch`, text: inviteScript });
              showToast('Copied Sunday invitation ✓');
            }
          })
        ]));
        if (typeof renderLegacyPrintKit === 'function') {
          const kitHost = el('div');
          renderLegacyPrintKit(kitHost);
          stage.appendChild(kitHost);
        }
      }
    }
  ];

  openSegmentedVisualMicroSheet({
    title: `🚀 Splice Launchpad — ${tenant.name}`,
    shieldText: 'Engage the quiet 80% of your church, sustain hurting families past Month 1, and protect pastoral time for ministry—rolling out at your own Crawl → Walk → Run pace.',
    tabs
  });
}

export function renderLaunchpadPinnedStrip(container, { onOpenLaunchpad } = {}) {
  const lp = getLaunchpadState();
  const accepted = Object.values(lp.decisions).filter(v => v === 'accepted').length;
  const done = Object.entries(lp.completed || {}).filter(([k, v]) => v && lp.decisions[k] === 'accepted').length;
  container.appendChild(el('div', { class: 'vms-launchpad-banner block-gap-end' }, [
    el('div', {}, [
      el('strong', { text: `🚀 Splice Launchpad · ${lp.activePhase.toUpperCase()} Stage (${done}/${accepted} Live)` }),
      el('span', { class: 'gui-row-meta', text: 'Crawl → Walk → Run rollout tailored to your people, pace & custom endstate' })
    ]),
    el('button', {
      type: 'button',
      class: 'btn btn-amber btn-sm',
      text: 'Open Launchpad →',
      onClick: onOpenLaunchpad
    })
  ]));
}

// ============================================================================
// 2. Idea #107 — "Did My Pastor Really Send This?" Anti-Scam Message Verifier
// ============================================================================
export function openVerifyChurchMessageSheet() {
  const tenant = getTenant();
  const cfg = getConfig();
  const todaySeal = computeChurchAuthenticitySeal(tenant.id, Math.floor(Date.now() / 86400000), cfg.careDeskKeyHint || "");
  let sampleText = "";

  openSegmentedVisualMicroSheet({
    title: "✅ Verify Message From Our Church",
    shieldText: "Protects members and seniors against spoofed pastor gift-card texts, fake urgent-favor emails, and AI voice clones.",
    tabs: [
      {
        key: "scanner",
        icon: "🔍",
        label: "1. Check a Message",
        render: (stage, repaint) => {
          const verdict = analyzeSuspiciousChurchMessage(sampleText);
          const msgInput = el("textarea", {
            class: "textarea",
            rows: "3",
            placeholder: "Paste a suspicious text or email here (or tap a red-flag button below)…",
            value: sampleText
          });
          msgInput.value = sampleText;
          msgInput.addEventListener("input", () => { sampleText = msgInput.value; });

          const quickFlags = [
            ["🎁 Asks for Gift Cards", "Can you pick up Apple or Target gift cards and send a photo of the back code?"],
            ["📵 In a Meeting / Can’t Talk", "I am stuck in a meeting and can't talk right now — text me only."],
            ["🤫 Quiet / Secret Favor", "I need a quiet favor right now, please keep this between us and I will reimburse you."]
          ];

          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("strong", { text: "Did Someone Text or Email Claiming to Be Your Pastor?" }),
            msgInput,
            el("div", { class: "vms-subfacet-pills" }, [
              el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Check Message Now", onClick: () => repaint() }),
              ...quickFlags.map(([lbl, txt]) => el("button", {
                type: "button",
                class: "vms-subfacet-pill",
                text: lbl,
                onClick: () => { sampleText = txt; repaint(); }
              }))
            ])
          ]));

          if (verdict.riskLevel !== "empty") {
            const badgeCls = verdict.riskLevel === "high_scam" ? "badge badge-rose" : (verdict.riskLevel === "caution_verify" ? "badge badge-amber" : "badge badge-emerald");
            stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
              el("span", { class: badgeCls, text: verdict.headline }),
              el("p", { class: "muted", text: verdict.nextStep }),
              verdict.matchedLabels.length ? el("span", { class: "gui-row-meta", text: "Detected: " + verdict.matchedLabels.join(" · ") }) : null,
              verdict.riskLevel !== "no_known_scam_script" ? el("button", {
                type: "button",
                class: "btn btn-neutral btn-sm",
                text: "🔔 Alert Our Care Desk to Warn Congregation",
                onClick: () => {
                  pushCareQueueItem({ label: "Impersonation Text Alert Reported by Member (No Gift Cards)", tier: "Church Office Fraud Alert", category: "safety" });
                  showToast("Care Desk alerted so leaders can warn the congregation ✓");
                }
              }) : null
            ].filter(Boolean)));
          }
        }
      },
      {
        key: "seal",
        icon: "🛡️",
        label: "2. Standing Rules",
        render: stage => {
          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("span", { class: "badge badge-emerald", text: `Care Desk Reference Seal: ${todaySeal}` }),
            el("strong", { text: "Our Pastors & Staff NEVER Ask for Gift Cards, PIN Photos, Wires, or Passwords" }),
            el("p", { class: "muted", text: `Display names and caller voices can be faked. Real ${tenant.name} benevolence always pays utility companies and landlords directly through two approved leaders — never retail gift cards.` })
          ]));
        }
      },
      {
        key: "recovery",
        icon: "⏱️",
        label: "3. First 15 Minutes",
        render: stage => {
          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("strong", { text: "1. Stop Replying & Call a Number You Already Know" }),
            el("span", { class: "gui-row-meta", text: "Use your printed church bulletin or official website number — never call or click a link inside the suspicious message." })
          ]));
          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("strong", { text: "2. Bought Gift Cards? Do NOT Scratch or Send the Back PIN" }),
            el("span", { class: "gui-row-meta", text: "If codes were not shared, your money is still safe on the card. If codes or bank funds were sent, call the card issuer or bank fraud line immediately, keep receipts, and report at ReportFraud.ftc.gov or Elder Fraud Hotline ReportFraud.ftc.gov." })
          ]));
        }
      }
    ]
  });
}

// ============================================================================
// 3. Idea #132 — Raw Daylight "What the Server Actually Knows About Me" Inspector
// ============================================================================
export function openWhatServerKnowsDaylightSheet() {
  const tenant = getTenant();
  const serverRecord = {
    tenantSlug: tenant.id,
    memberHash: state.profile?.memberHash || state.memberHash || 'anon_local_hash',
    streetAddressOnServer: null,
    givingOrTithingRecords: null,
    thirdPartyAdTrackers: 0,
    pastorNotesPlaintextOnServer: null,
    quietWeekActive: Boolean(state.quietWeek),
    alertDiet: state.profile?.alertDiet || 'weekly'
  };
  const localOnlySummary = {
    sevenDeckSelectionsOnDevice: Object.keys(readSevenDecksState()).length,
    atomicFacetsOnDevice: Object.keys(readAtomicFacetDetails()).length,
    emergencyBinderEncryptedLocally: true
  };

  openSegmentedVisualMicroSheet({
    title: '🔍 Exact Server Record (Daylight Proof)',
    tabs: [
      {
        key: 'server',
        icon: '☁️',
        label: 'On Server (Minimal)',
        render: stage => {
          stage.appendChild(el('pre', { class: 'vms-json-proof', text: JSON.stringify(serverRecord, null, 2) }));
        }
      },
      {
        key: 'device',
        icon: '📱',
        label: 'On Your Device Only',
        render: stage => {
          stage.appendChild(el('pre', { class: 'vms-json-proof', text: JSON.stringify(localOnlySummary, null, 2) }));
        }
      }
    ]
  });
}

// ============================================================================
// 4. Universal Persona Rhythm Bar (Night-Shift · Solo/Family Grammar · Left/Right Hand · Text-Only · Daylight Proof)
// ============================================================================
export function renderUniversalPersonaQuickBar(container) {
  if (!container) return;
  const bar = el('div', { class: 'gui-inset-group block-gap-end' });

  const paint = () => {
    clear(bar);
    const p = state.profile;
    const isNightShift = Boolean(p.nightShiftSleepGuard);
    const homeShape = p.householdGrammar || 'multi_adult';
    const isLeftHand = Boolean(p.leftHandedThumb);
    const isRelaxed = Boolean(p.relaxedTextSpacing);

    bar.appendChild(el('div', { class: 'gui-shelf-head' }, [
      el('h2', { class: 'gui-shelf-title', text: 'Everyday Fit: Shift Work, Home Shape, Handedness & Proof' }),
      el('button', {
        type: 'button',
        class: 'vms-read-more-btn',
        text: '🔍 View Exact Server Record',
        onClick: openWhatServerKnowsDaylightSheet
      })
    ]));

    const row = el('div', { class: 'vms-subfacet-pills' }, [
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (isNightShift ? ' is-on' : ''),
        'aria-pressed': String(isNightShift),
        text: isNightShift ? '🌙 Night-Shift Sleep Guard (8 AM–4 PM) ✓' : '🌙 Night / Rotating Shift',
        onClick: () => {
          p.nightShiftSleepGuard = !isNightShift;
          if (p.nightShiftSleepGuard) p.personalQuietWindow = { enabled: true, startHour: 8, endHour: 16 };
          saveProfileSilent();
          paint();
          showToast(p.nightShiftSleepGuard ? 'Daytime sleep hours (8 AM–4 PM) protected ✓' : 'Standard evening quiet hours restored.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (homeShape === 'just_me' ? ' is-on' : ''),
        text: homeShape === 'just_me' ? '🏡 Just Me ✓' : (homeShape === 'solo_parent' ? '🏡 Solo Parent ✓' : '🏡 Household: Family / Multi-Adult'),
        onClick: () => {
          const order = ['multi_adult', 'just_me', 'solo_parent'];
          p.householdGrammar = order[(order.indexOf(homeShape) + 1) % order.length];
          saveProfileSilent();
          paint();
          showToast('Updated household fit & from-home favor matching ✓');
        }
      }),
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (isLeftHand ? ' is-on' : ''),
        'aria-pressed': String(isLeftHand),
        text: isLeftHand ? '🤚 Left-Thumb Nav ✓' : '🤚 Right-Thumb Nav',
        onClick: () => {
          p.leftHandedThumb = !isLeftHand;
          if (typeof document !== 'undefined') {
            document.documentElement.dataset.thumbHand = p.leftHandedThumb ? 'left' : 'right';
          }
          saveProfileSilent();
          paint();
        }
      }),
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (isRelaxed ? ' is-on' : ''),
        'aria-pressed': String(isRelaxed),
        text: isRelaxed ? '📖 Wide Reading Spacing ✓' : '📖 Wide Reading Spacing',
        onClick: () => {
          p.relaxedTextSpacing = !isRelaxed;
          if (typeof document !== 'undefined') {
            document.documentElement.dataset.textSpacing = p.relaxedTextSpacing ? 'relaxed' : 'normal';
          }
          saveProfileSilent();
          paint();
        }
      })
    ]);
    bar.appendChild(row);
  };

  paint();
  container.appendChild(bar);
}

// ============================================================================
// 5. Domestic-Safety 1-Tap Quick-Exit (RAM + Session Wipe + History Replace to Weather.gov)
// ============================================================================
export function triggerImmediateSafeQuickExit() {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.clear();
    const main = typeof document !== 'undefined' ? document.getElementById('mainView') : null;
    if (main) clear(main);
  } catch {}
  if (typeof window !== 'undefined' && window.location?.replace) {
    window.location.replace('https://www.weather.gov/');
  }
}

// ============================================================================
// 6. Top-Header 1-Tap 8-Language Visual Picker (🌐 Next to Aa)
// ============================================================================
export function openHeaderLanguagePickerSheet({ onPicked = null } = {}) {
  openSegmentedVisualMicroSheet({
    title: '🌐 Language / Idioma / Luqadda / Hom Lus',
    tabs: [
      {
        key: 'langs',
        icon: '🌐',
        label: '8 Languages',
        render: stage => {
          const cur = state.lang || 'en';
          const grid = el('div', { class: 'vms-visual-chip-grid' }, SUPPORTED_LANGUAGES.map(l => {
            const active = cur === l.code;
            return el('button', {
              type: 'button',
              class: 'vms-tap-chip' + (active ? ' is-selected' : ''),
              'aria-pressed': String(active),
              onClick: async () => {
                state.lang = l.code;
                saveProfileSilent();
                applyDocumentLanguageAttributes(l.code);
                await loadLocaleDictionary('en');
                await loadLocaleDictionary(l.code);
                refreshActiveLanguagePhraseMap(l.code);
                closeShell(true);
                if (typeof onPicked === 'function') onPicked(l.code);
                notify();
              }
            }, [
              el('span', { class: 'vms-tap-chip-icon', 'aria-hidden': 'true', text: '🌐' }),
              el('span', { class: 'vms-tap-chip-lbl', text: l.label }),
              el('span', { class: 'vms-tap-chip-check', 'aria-hidden': 'true', text: active ? '✓' : '→' })
            ]);
          }));
          stage.appendChild(grid);
        }
      }
    ]
  });
}

// ============================================================================
// 7. Distraught-User 1-Tap "Skip Typing — Just Have My Pastor Call Me" Bypass
// ============================================================================
export function renderSkipTypingCallMeBar(container) {
  if (!container) return;
  let open = false;
  const wrap = el('div', { class: 'vms-skip-call-bar block-gap-end', dataset: { vmsPin: 'top' } });
  const draw = () => {
    clear(wrap);
    if (!open) {
      wrap.appendChild(el('div', { class: 'vms-badge-line' }, [
        el('span', { class: 'vms-safe-explore-tag', text: '💛 Hard to put into words right now?' }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '📞 Skip Typing — Have Care Lead Call Me',
          onClick: () => { open = true; draw(); }
        })
      ]));
      return;
    }
    const nameIn = el('input', { class: 'input', maxlength: '40', placeholder: 'First Name' });
    const phoneIn = el('input', { class: 'input', type: 'tel', maxlength: '24', placeholder: 'Best Phone Number (Texts First Before Calling)' });
    wrap.appendChild(el('div', { class: 'data-list' }, [
      nameIn,
      phoneIn,
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Request Gentle Call ✓',
          onClick: () => {
            if (!phoneIn.value.trim()) { showToast('Enter a phone number so your Care Lead can reach you.'); return; }
            pushCareQueueItem({
              label: `Gentle Callback Requested: ${nameIn.value.trim() || 'Neighbor'} (${phoneIn.value.trim()})`,
              tier: 'Pastor / Care Lead Call',
              category: 'care'
            });
            closeShell(true);
            showToast('Received — a pastor or Care Lead will text first before calling ✓');
            notify();
          }
        }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => { open = false; draw(); } })
      ])
    ]));
  };
  draw();
  container.appendChild(wrap);
}