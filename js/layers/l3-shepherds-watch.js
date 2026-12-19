/**
 * Splice™ v20.3 — Shepherd’s Watch (Noticing Quiet Drift Early)
 * Calibrates against each household's Personal Rhythm Baseline (honoring 2-of-5 Sundays,
 * shared custody, rotating shifts, travel blockouts & Quiet Weeks — zero giving data).
 * Zero innerHTML · Zero inline styles · Logistical note guard enforced.
 */

import { el, clear, showToast } from '../core/dom.js';
import { buildSixDomainBrief } from '../services/shepherd-analytics.js';
import { state, getTerm, pushCareQueueItem, isHouseholdInHomegoingShield } from '../core/state.js';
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

      card.appendChild(el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: "🧭 Shepherd’s Watch — Catching Quiet Drift Before the Back Door Closes" }),
          el('p', {
            class: 'muted',
            text: 'Notices quiet stepping back in weeks—not 6 to 12 months later—so a friend can send a warm coffee invite while relationships are still close (honors 2-of-5 Sundays, shift work & rest weeks).'
          })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'how-link-btn',
            text: 'How to Check In Warmly',
            onClick: () => openGentleCheckInGuideSheet(scripts)
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '+ Log Departure Pattern',
            onClick: () => openExitThemeSheet(draw)
          })
        ])
      ]));

      const guideDetails = el('details', { class: 'schematic-collapse' }, [
        el('summary', { class: 'schematic-summary', text: 'How Shepherd’s Watch Respects Family Rhythms & Rest' }),
        el('div', { class: 'data-list block-gap-sm' }, [
          el('div', { class: 'data-row' }, [el('span', { text: `1. Early Connection: ${STAGE_EXPLANATIONS.before}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: `2. Rhythm Shift: ${STAGE_EXPLANATIONS.during}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: `3. Gentle Re-Connection: ${STAGE_EXPLANATIONS.after}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Built-In Schedule Filter: 2-of-5 Sundays, rotating shifts, shared custody weekends, travel dates, and rest weeks never trigger false alerts.' })])
        ])
      ]);
      card.appendChild(guideDetails);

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

      card.appendChild(el('div', { class: 'data-list shepherd-note-list' },
        filtered.length
          ? filtered.map(h => {
              const factors = buildObservedFactors(h);
              const noteBody = el('div', { class: 'shepherd-note-body measure-prose' }, [
                el('p', { class: 'shepherd-note-cues', text: factors.join(' · ') }),
                h.lastNote ? el('p', { class: 'shepherd-note-followup muted', text: `Logistical follow-up: ${h.lastNote}` }) : null
              ].filter(Boolean));
              const needsExpand = factors.join(' · ').length > 130 || (h.lastNote && h.lastNote.length > 90);
              let expanded = false;
              if (needsExpand) noteBody.classList.add('is-clamped');
              const expandBtn = needsExpand
                ? el('button', {
                    type: 'button',
                    class: 'how-link-btn shepherd-expand-btn',
                    text: 'Show full note',
                    onClick: () => {
                      expanded = !expanded;
                      noteBody.classList.toggle('is-clamped', !expanded);
                      expandBtn.textContent = expanded ? 'Hide full note' : 'Show full note';
                    }
                  })
                : null;

              return el('article', { class: 'shepherd-note-card' }, [
                // Zone 1: Header row
                el('header', { class: 'shepherd-note-head' }, [
                  el('strong', { class: 'shepherd-note-title', text: h.household }),
                  el('span', {
                    class: h.spaceHonored ? 'badge' : (h.stage === 'during' ? 'badge badge-amber' : 'badge badge-harbor'),
                    text: h.statusLabel || "Haven't Seen Lately"
                  })
                ]),
                // Zone 2: Tabular metadata kicker
                el('div', { class: 'shepherd-note-kicker' }, [
                  el('span', { text: `Area: ${h.corridor}` }),
                  el('span', { text: `Messenger: ${h.messenger}` }),
                  el('span', { text: `Suggested Touch: ${h.nextTouch}` })
                ]),
                // Zone 3: 60ch structured note body
                noteBody,
                expandBtn,
                // Zone 4: Hairline-separated bottom action bar
                el('footer', { class: 'shepherd-note-actions' }, [
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Warm Starters',
                    onClick: () => openScriptVaultSheet(h, scripts)
                  }),
                  el('button', {
                    type: 'button',
                    class: h.spaceHonored ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
                    text: h.spaceHonored ? 'Space Honored ✓' : 'Log Check-In',
                    onClick: () => openOutcomeSheet(h, draw)
                  })
                ])
              ].filter(Boolean));
            })
          : [el('p', { class: 'muted', text: 'No households surfaced in this window right now.' })]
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
        el('div', { class: 'data-list block-gap-sm' }, brief.domains.map(d =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: d.title }),
              el('p', { class: 'measure-prose', text: `${d.signal} — ${d.context}` }),
              el('small', { class: 'muted', text: `Confidence: ${d.confidence} · Counter-check: ${d.counterMetric}` })
            ])
          ])
        )),
        el('details', { class: 'schematic-collapse block-gap-sm' }, [
          el('summary', { class: 'schematic-summary', text: 'How we calculated this' }),
          el('p', { class: 'muted measure-prose block-gap-sm', text: brief.howWeCalculatedThis })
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