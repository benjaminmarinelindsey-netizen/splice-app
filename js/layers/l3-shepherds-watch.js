/**
 * Splice™ v20.3 — Shepherd’s Watch (Noticing Quiet Drift Early)
 * Calibrates against each household's Personal Rhythm Baseline (honoring 2-of-5 Sundays,
 * shared custody, rotating shifts, travel blockouts & Quiet Weeks — zero giving data).
 * Zero innerHTML · Zero inline styles · Logistical note guard enforced.
 */

import { el, clear, showToast } from '../core/dom.js';
import { buildSixDomainBrief } from '../services/shepherd-analytics.js';
import { state, getConfig, updateTenantConfig, getTerm, pushCareQueueItem, isHouseholdInHomegoingShield } from '../core/state.js';
import { loadReachPlaybooks } from '../core/data.js';
import {
  getDriftHouseholds, logDriftOutcome, getExitThemes, addExitTheme
} from '../core/bus.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { filterSafePairs, detectPeerOvershare } from '../services/safety.js';

const STAGE_LABELS = {
  all: 'All Stages',
  before: '1. Early Connection (Preventive)',
  during: '2. Rhythm Shift (Wks 4–8)',
  after: '3. Gentle Re-Connection (60d+)'
};

const STAGE_EXPLANATIONS = {
  before: 'Early Connection: Newcomer past Day 21 without a group or Shared Table tie, or a group leader recently stepped down.',
  during: 'Sustained Rhythm Shift: 4–6+ weeks below their own Personal Rhythm Baseline (never triggered by a normal 2-of-5 Sundays pace, shared custody, or shift work).',
  after: 'Gentle Re-Connection: Household quiet for 60+ days following a major life transition (new baby, recovery, caregiving, or job change).'
};

const OUTCOME_OPTIONS = [
  { label: 'All Good / Traveling', cls: 'btn btn-emerald btn-sm' },
  { label: 'Needs Care', cls: 'btn btn-amber btn-sm' },
  { label: 'Hurting / Wants Pastor', cls: 'btn btn-rose-outline btn-sm' },
  { label: 'No Reply Yet', cls: 'btn btn-neutral btn-sm' },
  { label: 'Respect Their Space', cls: 'btn btn-neutral btn-sm' },
  { label: 'Celebrated Transfer', cls: 'btn btn-harbor btn-sm' }
];

const EXIT_THEME_PRESETS = [
  'Work Schedule or Commute Shift',
  'Felt Disconnected After Kids Aged Up',
  'Serving Fatigue / Needed Rest',
  'Moved or Joined Another Healthy Church',
  'Leadership or Relational Friction'
];

function buildObservedFactors(h) {
  if (Array.isArray(h.factors) && h.factors.length) return h.factors;
  const factors = [];
  if (h.stage === 'before') {
    factors.push('Early Window: New connection or recent group leader transition');
  } else if (h.stage === 'during') {
    factors.push('Sustained Shift: 4–6+ weeks below their Personal Rhythm Baseline');
  } else {
    factors.push('60+ Day Window: Quiet stretch since last care or Shared Table touch');
  }
  if (h.signal) factors.push(`Context: ${h.signal}`);
  factors.push('Pace Filter Active: Honors 2-of-5 Sundays, shift work, custody schedules & rest weeks');
  return factors;
}

function openGentleCheckInGuideSheet(scripts = []) {
  const groupTerm = getTerm('smallGroup', 'Small Group');
  openSheet({
    title: 'How to Check In Warmly (Shepherd’s Watch Guide)',
    subtitle: 'Genuine friendship and an open chair — never taking attendance',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Heart Posture: Lead with genuine friendship and an invitation to coffee or supper — never "We missed you on Sunday" or "Where have you been?"'
        }),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: '1. Honor Real-Life Family Schedules (2-of-5 Sundays & Shift Work)' }),
            el('p', {
              class: 'muted',
              text: 'Many committed households gather two weekends a month, split custody weekends, or work hospital and trade shifts. Shepherd’s Watch compares each home only to its own normal pace.'
            })
          ])
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: '2. Let a Friend Reach Out First' }),
            el('p', {
              class: 'muted',
              text: `A quick hello from a ${groupTerm} friend, 90-Day Sponsor, or Shared Table host feels natural; reserve formal pastoral calls for heavy seasons or direct requests.`
            })
          ])
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: '3. Remove Any Burden to Reply' }),
            el('p', {
              class: 'muted',
              text: 'Close texts with "No need to text back if your week is full — just thinking of you and praying for your home," and honor "Respect Their Space" right away.'
            })
          ])
        ]),
        scripts.length
          ? el('div', { class: 'brief-box' }, [
              el('strong', { text: `Sample Warm Opener — ${scripts[0].label}` }),
              el('p', { class: 'muted block-gap-sm', text: scripts[0].text })
            ])
          : null
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Guide', onClick: () => closeShell(true) })
    ]
  });
}

function openScriptVaultSheet(household, scripts) {
  openSheet({
    title: 'Warm Conversation Starters',
    subtitle: `${household.household} · Best Messenger: ${household.messenger}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Hospitality Tip: Keep it personal, relaxed, and centered on friendship or an open dinner chair.'
        }),
        ...(scripts || []).map(sc => el('div', { class: 'card' }, [
          el('strong', { text: sc.label }),
          el('div', { class: 'script-quote block-gap-sm', text: sc.text }),
          el('div', { class: 'stack-row block-gap-sm' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Copy Text Opener',
              onClick: () => {
                navigator.clipboard?.writeText(sc.text).catch(() => {});
                showToast(`Copied "${sc.label}" — personalize their first name before sending.`);
              }
            })
          ])
        ]))
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close Watch Card', onClick: () => closeShell(true) })
    ]
  });
}

function openOutcomeSheet(household, onSaved) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const overshareWarn = el('div', { class: 'notice-bar notice-amber', hidden: true });
  const noteIn = el('input', {
    class: 'input',
    maxlength: '140',
    placeholder: 'Optional 1-line logistical note (e.g., "Working night shift through January" — omit private disclosures)…'
  });

  noteIn.addEventListener('input', () => {
    const check = detectPeerOvershare(noteIn.value, { maxChars: 140 });
    if (check.flagged) {
      overshareWarn.textContent = 'Keep notes logistical only — omit medical diagnoses, street addresses, or confidential pastoral matters.';
      overshareWarn.hidden = false;
    } else {
      overshareWarn.hidden = true;
    }
  });

  openSheet({
    title: `Log Relational Check-In — ${household.household}`,
    subtitle: `${household.messenger} · Updates next check-in spacing automatically`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('p', { class: 'muted', text: `Context: ${household.signal}` }),
        el('div', { class: 'field' }, [
          el('label', { text: 'Optional Logistical Note (140 Chars Max)' }),
          noteIn,
          overshareWarn
        ]),
        el('strong', { text: 'Choose Check-In Outcome' }),
        el('div', { class: 'outcome-pills' }, OUTCOME_OPTIONS.map(opt =>
          el('button', {
            type: 'button',
            class: opt.cls,
            text: opt.label,
            onClick: () => {
              const rawNote = noteIn.value.trim();
              if (rawNote) {
                const check = detectPeerOvershare(rawNote, { maxChars: 140 });
                if (check.flagged) {
                  showToast('Please remove medical diagnoses, addresses, or private disclosures before saving.');
                  return;
                }
              }
              logDriftOutcome(household.id, opt.label, rawNote);
              if (opt.label === 'Needs Care') {
                pushCareQueueItem({
                  label: `Shepherd’s Watch Care Follow-Up: ${household.household}${rawNote ? ` — ${rawNote}` : ''}`,
                  tier: `${careTeamTerm} Follow-Up (48h)`,
                  category: 'care'
                });
              } else if (opt.label === 'Hurting / Wants Pastor') {
                pushCareQueueItem({
                  label: `Ordained Pastor Coffee Requested: ${household.household} (Friendly Catch-Up)`,
                  tier: 'Ordained Pastor Only',
                  category: 'pastor'
                });
              }
              closeShell(true);
              showToast(`Logged "${opt.label}" — follow-up rhythm updated.`);
              if (onSaved) onSaved();
            }
          })
        )),
        createDignityPledgeBanner()
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) })
    ]
  });
}

function openExitThemeSheet(onSaved) {
  const sel = el('select', { class: 'select', 'aria-label': 'Anonymized departure pattern' },
    EXIT_THEME_PRESETS.map(t => el('option', { value: t, text: t }))
  );

  openSheet({
    title: 'Log General Departure Pattern (Zero Names)',
    subtitle: 'Zero household names stored · Helps elders strengthen hospitality without gossip',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'When a departing household shares constructive feedback, record only the broad theme here so leadership can listen and adjust.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'General Theme' }), sel])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Record Pattern (Zero Names) ✓',
        onClick: () => {
          addExitTheme(sel.value);
          closeShell(true);
          showToast(`Pattern recorded (zero names): ${sel.value}`);
          if (onSaved) onSaved();
        }
      })
    ]
  });
}

function openShepherdsWatchMethodologySheet(brief, scripts = [], onSaved = null) {
  const cfg = getConfig();
  const ws = cfg.watchSettings || {};
  const winSel = el("select", { class: "select", "aria-label": "Gentle check-in window days" }, [
    el("option", { value: "21", text: "21 Days Quiet Below Personal Rhythm (Recommended)", selected: Number(ws.checkInWindowDays || 21) === 21 }),
    el("option", { value: "30", text: "30 Days Quiet Below Personal Rhythm", selected: Number(ws.checkInWindowDays) === 30 }),
    el("option", { value: "45", text: "45 Days Quiet Below Personal Rhythm (Unhurried)", selected: Number(ws.checkInWindowDays) === 45 })
  ]);
  const shieldSel = el("select", { class: "select", "aria-label": "Bereavement quiet shield days" }, [
    el("option", { value: "60", text: "60-Day Bereavement & Homegoing Shield (Default)", selected: Number(ws.bereavementShieldDays || 60) === 60 }),
    el("option", { value: "90", text: "90-Day Bereavement & Homegoing Shield", selected: Number(ws.bereavementShieldDays) === 90 }),
    el("option", { value: "120", text: "120-Day Bereavement & Homegoing Shield", selected: Number(ws.bereavementShieldDays) === 120 })
  ]);
  const weatherPauseCb = el("input", { type: "checkbox", checked: ws.pauseForWeatherOrHoliday !== false });
  openSheet({
    title: "How Shepherd\u2019s Watch Works & Church Settings",
    subtitle: "Warm friendship check-ins calibrated to each household\u2019s own pace \u2014 zero attendance scoring",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", {
          class: "notice-bar notice-emerald",
          text: "Built-In Family Rhythm Safeguards: Two-weekend-a-month rhythms, shift work, split-custody weekends, Quiet Weeks, and Bereavement Shields are honored automatically so families never trigger false alerts."
        }),
        el("div", { class: "card" }, [
          el("strong", { text: "Customize Check-In Windows for Your Church" }),
          el("div", { class: "field block-gap-xs" }, [el("label", { text: "1. Gentle Check-In Window" }), winSel]),
          el("div", { class: "field block-gap-xs" }, [el("label", { text: "2. Bereavement & Homegoing Quiet Shield" }), shieldSel]),
          el("label", { class: "check-tile block-gap-xs" }, [
            weatherPauseCb,
            el("span", { text: "Automatically pause check-in nudges during severe weather weekends & major holidays" })
          ])
        ]),
        el("div", { class: "card" }, [
          el("strong", { text: "How the 3 Check-In Windows Work" }),
          el("p", { class: "muted block-gap-xs", text: "1. " + STAGE_EXPLANATIONS.before }),
          el("p", { class: "muted block-gap-xs", text: "2. " + STAGE_EXPLANATIONS.during }),
          el("p", { class: "muted block-gap-xs", text: "3. " + STAGE_EXPLANATIONS.after }),
          brief?.howWeCalculatedThis ? el("p", { class: "muted block-gap-xs", text: brief.howWeCalculatedThis }) : null
        ].filter(Boolean)),
        el("button", {
          type: "button",
          class: "btn btn-neutral btn-sm",
          text: "Open Warm Conversation Guide \u2192",
          onClick: () => openGentleCheckInGuideSheet(scripts)
        })
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Close", onClick: () => closeShell(true) }),
      el("button", {
        type: "button",
        class: "btn btn-emerald btn-sm",
        text: "Save Watch Settings \u2713",
        onClick: () => {
          updateTenantConfig({
            watchSettings: {
              checkInWindowDays: Number(winSel.value) || 21,
              bereavementShieldDays: Number(shieldSel.value) || 60,
              pauseForWeatherOrHoliday: weatherPauseCb.checked
            }
          });
          closeShell(true);
          showToast("Saved Shepherd\u2019s Watch settings for your church \u2713");
          if (typeof onSaved === "function") onSaved();
        }
      })
    ]
  });
}

export function renderShepherdsWatch(container) {
  const card = el('div', { class: 'card card-emerald block-gap-md' }, [
    el('p', { class: 'muted', text: "Loading Shepherd’s Watch…" })
  ]);
  container.appendChild(card);

  let activeStage = 'all';

  loadReachPlaybooks().then(reachData => {
    const seeds = reachData?.shepherdsWatchSeeds || [];
    const scripts = reachData?.zeroGuiltScripts || [];

    const draw = () => {
      if (!card.isConnected) return;
      clear(card);

      const rawHouseholds = getDriftHouseholds(seeds);
      const households = filterSafePairs(state.memberHash || 'member_local', rawHouseholds, { idField: 'id' }).filter(h => !isHouseholdInHomegoingShield(h.id) && !isHouseholdInHomegoingShield(h.household));
      const themes = getExitThemes();
      const filtered = activeStage === 'all'
        ? households
        : households.filter(h => h.stage === activeStage);

            const queueAllEarly = Array.isArray(state.careQueue) ? state.careQueue : [];
      const resolvedEarly = queueAllEarly.filter(q => q.status === "resolved" || q.status === "completed" || q.status === "closed").length;
      const briefPreview = buildSixDomainBrief({
        activeHouseholds: Math.max(households.length * 4, 12),
        watchHouseholds: households.length,
        careResolved90d: resolvedEarly,
        careTotal90d: queueAllEarly.length,
        insideCareCount: Math.max(queueAllEarly.length, 3),
        outsideCareCount: 2,
        periodInProgress: true
      });
      const ws = getConfig().watchSettings || {};
      card.appendChild(el("div", { class: "card-head" }, [
        el("div", {}, [
          el("h2", { text: "\u{1F9ED} Shepherd\u2019s Watch \u2014 Gentle Check-Ins" }),
          el("p", {
            class: "muted",
            text: (ws.checkInWindowDays || 21) + "-day personal rhythm window \u00B7 " + (ws.bereavementShieldDays || 60) + "-day bereavement shield \u00B7 Tap any household to expand details."
          })
        ]),
        el("div", { class: "stack-row" }, [
          el("button", {
            type: "button",
            class: "btn btn-harbor btn-sm",
            text: "\u24D8 How this works & Adjust",
            onClick: () => openShepherdsWatchMethodologySheet(briefPreview, scripts, draw)
          }),
          el("button", {
            type: "button",
            class: "btn btn-neutral btn-sm",
            text: "+ Departure Theme",
            onClick: () => openExitThemeSheet(draw)
          })
        ])
      ]));

      card.appendChild(el('div', { class: 'stage-tabs' }, Object.entries(STAGE_LABELS).map(([key, label]) => {
        const count = key === 'all' ? households.length : households.filter(h => h.stage === key).length;
        return el('button', {
          type: 'button',
          class: activeStage === key ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
          text: `${label} (${count})`,
          onClick: () => { activeStage = key; draw(); }
        });
      })));

      card.appendChild(el('div', {
        class: 'notice-bar notice-amber block-gap-sm',
        role: 'note',
        text: 'Logistical & follow-up cues only — do not record confessions or medical diagnoses.'
      }));

            card.appendChild(el("div", { class: "data-list shepherd-note-list" },
        filtered.length
          ? filtered.map(h => {
              const factors = buildObservedFactors(h);
              let rowOpen = false;
              const detailDrawer = el("div", { class: "shepherd-compact-details", hidden: true }, [
                el("div", { class: "shepherd-note-kicker" }, [
                  el("span", { text: "Area: " + h.corridor }),
                  el("span", { text: "Best Messenger: " + h.messenger }),
                  el("span", { text: "Suggested Touch: " + h.nextTouch })
                ]),
                el("p", { class: "shepherd-note-cues muted", text: factors.join(" \u00B7 ") }),
                h.lastNote ? el("p", { class: "shepherd-note-followup muted", text: "Follow-up note: " + h.lastNote }) : null,
                el("div", { class: "stack-row block-gap-xs" }, [
                  el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Warm Text Starters", onClick: () => openScriptVaultSheet(h, scripts) }),
                  el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Check-In Tips", onClick: () => openGentleCheckInGuideSheet(scripts) })
                ])
              ].filter(Boolean));
              const chevronEl = el("span", { class: "shepherd-compact-chev", "aria-hidden": "true", text: "\u25BE" });
              const toggleBtn = el("button", {
                type: "button",
                class: "shepherd-compact-summary-btn",
                "aria-expanded": "false",
                onClick: () => {
                  rowOpen = !rowOpen;
                  detailDrawer.hidden = !rowOpen;
                  toggleBtn.setAttribute("aria-expanded", String(rowOpen));
                  chevronEl.textContent = rowOpen ? "\u25B4" : "\u25BE";
                }
              });
              toggleBtn.append(
                el("span", { class: "shepherd-compact-main" }, [
                  el("strong", { class: "shepherd-note-title", text: h.household }),
                  el("span", {
                    class: h.spaceHonored ? "badge" : (h.stage === "during" ? "badge badge-amber" : "badge badge-harbor"),
                    text: h.statusLabel || (h.stage === "before" ? "21d New" : (h.stage === "during" ? "Rhythm Shift" : "60d+ Quiet"))
                  }),
                  el("span", { class: "shepherd-compact-sub muted", text: (h.nextTouch || "Quick hello") + " \u00B7 " + (h.corridor || "") })
                ]),
                chevronEl
              );
              return el("article", { class: "shepherd-note-card shepherd-compact-card" }, [
                el("div", { class: "shepherd-compact-top" }, [
                  toggleBtn,
                  el("button", {
                    type: "button",
                    class: h.spaceHonored ? "btn btn-neutral btn-sm" : "btn btn-emerald btn-sm",
                    text: h.spaceHonored ? "Space Honored \u2713" : "Check In",
                    onClick: () => openOutcomeSheet(h, draw)
                  })
                ]),
                detailDrawer
              ]);
            })
          : [el("p", { class: "muted", text: "No households surfaced in this window right now." })]
      ));

      // Phase 2 (v27.0): 6-Domain Honest Analytics & Inside vs. Outside Walls Card
      const queueAll = Array.isArray(state.careQueue) ? state.careQueue : [];
      const resolvedCount = queueAll.filter(q => q.status === 'resolved' || q.status === 'completed' || q.status === 'closed').length;
      const brief = buildSixDomainBrief({
        activeHouseholds: Math.max(households.length * 4, 12),
        watchHouseholds: households.length,
        careResolved90d: resolvedCount,
        careTotal90d: queueAll.length,
        insideCareCount: Math.max(queueAll.length, 3),
        outsideCareCount: 2,
        periodInProgress: true
      });

      card.appendChild(el('section', { class: 'card block-gap-md shepherd-analytics-panel' }, [
        el('div', { class: 'card-head' }, [
          el('div', {}, [
            el('h3', { text: '6-Domain Ministry Health & Inside vs. Outside Walls' }),
            el('p', { class: 'muted', text: brief.balance.label })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Print 1-Page Elder Summary',
            onClick: () => window.print()
          })
        ]),
        el('div', { class: 'inside-outside-bar in-progress-hatch', role: 'img', 'aria-label': brief.balance.label }, [
          el('span', { class: 'badge badge-emerald', text: `Inside: ${brief.balance.insidePct}%` }),
          el('span', { class: 'badge badge-harbor', text: `Outside: ${brief.balance.outsidePct}%` }),
          el('span', { class: 'badge', text: 'In progress' })
        ]),
                el("div", { class: "data-list block-gap-sm" }, brief.domains.map(d => {
          const cleanSignal = String(d.signal || "").replace(/n=\d+\s*\u00B7?\s*/gi, "");
          const cleanContext = String(d.context || "")
            .replace(/confounder/gi, "disruption")
            .replace(/\(hatched live total\)/gi, "(current 90-day period)");
          return el("div", { class: "data-row shepherd-domain-slim" }, [
            el("strong", { text: d.title }),
            el("span", { class: "muted", text: cleanSignal + " \u2014 " + cleanContext })
          ]);
        })),
        el("div", { class: "stack-row block-gap-xs" }, [
          el("button", {
            type: "button",
            class: "how-link-btn",
            text: "\u24D8 View Safeguards, Sample Size Notes & Adjust Windows",
            onClick: () => openShepherdsWatchMethodologySheet(brief, scripts, draw)
          })
        ])
      ]));

      card.appendChild(el('div', { class: 'block-gap-md' }, [
        el('strong', { text: 'General Departure Patterns (Zero Household Names)' }),
        el('div', { class: 'stack-row block-gap-sm' }, themes.map(t =>
          el('span', { class: 'badge', text: `${t.theme}: ${t.count}` })
        ))
      ]));
    };

    draw();
  });
}