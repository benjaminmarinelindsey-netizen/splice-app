import { el, clear, showToast } from '../core/dom.js';
import { state, pushCareQueueItem } from '../core/state.js';
import { loadReachPlaybooks } from '../core/data.js';
import {
  getDriftHouseholds, logDriftOutcome, getExitThemes, addExitTheme
} from '../core/bus.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { filterSafePairs } from '../services/safety.js';

const STAGE_LABELS = {
  all: 'All Stages',
  before: '1. Before Drift (Preventive)',
  during: '2. As Drift Happens (Wks 4–8)',
  after: '3. After Drift (Gentle Return)'
};

const STAGE_EXPLANATIONS = {
  before: 'Preventive: Newcomer past Day 21 without a group or Shared Table connection, or a small-group leader recently stepped down.',
  during: 'Sustained Rhythm Dip: Missed 4–6+ weeks below their Personal Rhythm Baseline (never triggered by a healthy 2-of-5 Sundays rhythm, bi-weekly custody, or rotating work shifts).',
  after: 'Gentle Return: Household quiet for 60+ days after a major family transition (new baby, recovery, or job shift).'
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
  'Schedule / Commute Shift',
  'Felt Disconnected After Kids Aged Up',
  'Volunteer Fatigue',
  'Moved / Found Another Healthy Church',
  'Leadership / Relational Friction'
];

function buildObservedFactors(h) {
  if (Array.isArray(h.factors) && h.factors.length) return h.factors;
  const factors = [];
  if (h.stage === 'before') {
    factors.push('Preventive Window: New connection or recent group leader transition');
  } else if (h.stage === 'during') {
    factors.push('Sustained Rhythm Shift: 4–6+ weeks below their Personal Rhythm Baseline');
  } else {
    factors.push('Long-Tail Window: 60+ days since last care or Shared Table touchpoint');
  }
  if (h.signal) factors.push(`Observed Cue: ${h.signal}`);
  factors.push('Rhythm & Rest Filter: Honors 2-of-5 Sundays pace, rotating shifts, travel blockouts & Quiet Week');
  return factors;
}

function openGentleCheckInGuideSheet(scripts = []) {
  openSheet({
    title: 'How to Check In Gently (Shepherd’s Watch Guide)',
    subtitle: 'Warm, unhurried relational outreach — zero guilt, zero surveillance, zero interrogation',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Core Posture: Lead with genuine friendship and an open chair at your table — never "Where have you been on Sunday?" or attendance tracking.'
        }),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: '1. Honor Healthy Modern Rhythms (2-of-5 Sundays & Shift Work)' }),
            el('p', { class: 'muted', text: 'Many faithful families attend 2 weekends a month or work rotating hospital/trades shifts. Shepherd’s Watch calibrates to each household’s own baseline so normal rhythms never trigger false alarms.' })
          ])
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: '2. Send the Right Relational Messenger' }),
            el('p', { class: 'muted', text: 'A warm text or coffee invite from a peer, Shared Table host, or small-group friend feels welcoming; save staff/pastor outreach for hurts or direct requests.' })
          ])
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: '3. Give a Zero-Pressure Off-Ramp ("No Need to Reply")' }),
            el('p', { class: 'muted', text: 'End messages with "No need to text back if life is full — just wanted you to know we’re praying for you" and honor "Respect Their Space" immediately.' })
          ])
        ]),
        scripts.length
          ? el('div', { class: 'brief-box' }, [
              el('strong', { text: `Example Warm Starter — ${scripts[0].label}` }),
              el('p', { class: 'muted block-gap-sm', text: scripts[0].text })
            ])
          : null
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Got It', onClick: () => closeShell(true) })
    ]
  });
}

function openScriptVaultSheet(household, scripts) {
  openSheet({
    title: 'Zero-Guilt Conversation Starters',
    subtitle: `${household.household} · ${household.messenger} · Invite to a Shared Table, never guilt`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Pastoral Rule: Lead with genuine friendship and a chair at your table — never "where have you been on Sunday?"' }),
        ...(scripts || []).map(sc => el('div', { class: 'card' }, [
          el('strong', { text: sc.label }),
          el('div', { class: 'script-quote block-gap-sm', text: sc.text }),
          el('div', { class: 'stack-row block-gap-sm' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Copy Text Starter',
              onClick: () => {
                navigator.clipboard?.writeText(sc.text).catch(() => {});
                showToast(`Copied "${sc.label}" starter — customize name before sending.`);
              }
            })
          ])
        ]))
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Done', onClick: () => closeShell(true) })
    ]
  });
}

function openOutcomeSheet(household, onSaved) {
  const noteIn = el('input', {
    class: 'input',
    maxlength: '140',
    placeholder: 'Optional 1-line practical cue (zero private confessions, max 140 chars)…'
  });

  openSheet({
    title: `Log Relational Check-In — ${household.household}`,
    subtitle: `${household.messenger} · Sets next repeatable check-in automatically`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('p', { class: 'muted', text: `Why they surfaced: ${household.signal}` }),
        el('div', { class: 'field' }, [el('label', { text: 'Optional Practical Note (Max 140 Chars)' }), noteIn]),
        el('strong', { text: 'Tap One Outcome Pill' }),
        el('div', { class: 'outcome-pills' }, OUTCOME_OPTIONS.map(opt =>
          el('button', {
            type: 'button',
            class: opt.cls,
            text: opt.label,
            onClick: () => {
              const note = noteIn.value.trim();
              logDriftOutcome(household.id, opt.label, note);
              if (opt.label === 'Needs Care') {
                pushCareQueueItem({
                  label: `Shepherd's Watch Check-In Needed: ${household.household}${note ? ` — ${note}` : ''}`,
                  tier: 'Care Team Follow-Up (48h)',
                  category: 'care'
                });
              } else if (opt.label === 'Hurting / Wants Pastor') {
                pushCareQueueItem({
                  label: `Ordained Pastor Coffee Requested: ${household.household} (Neutral Spot · Zero Defensiveness)`,
                  tier: 'Ordained Pastor Only',
                  category: 'pastor'
                });
              }
              closeShell(true);
              showToast(`Logged "${opt.label}" — next follow-up cadence updated cleanly.`);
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
  const sel = el('select', { class: 'select', 'aria-label': 'Anonymized exit theme' },
    EXIT_THEME_PRESETS.map(t => el('option', { value: t, text: t }))
  );

  openSheet({
    title: 'Log Common Departure Pattern (Zero Names)',
    subtitle: 'Zero household names stored · Helps elders spot church-wide blind spots without gossip',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'When a departing household voluntarily shares honest feedback, record only the general pattern here so leadership can grow humbly.' }),
        el('div', { class: 'field' }, [el('label', { text: 'General Pattern' }), sel])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Record Pattern (No Name) ✓',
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
    el('p', { class: 'muted', text: "Loading Shepherd's Watch…" })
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
      const households = filterSafePairs(state.memberHash || 'member_local', rawHouseholds, { idField: 'id' });
      const themes = getExitThemes();
      const filtered = activeStage === 'all'
        ? households
        : households.filter(h => h.stage === activeStage);

      card.appendChild(el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: "Shepherd's Watch — Noticing Quiet Drift Early" }),
          el('p', { class: 'muted', text: 'Measures against each household’s Personal Rhythm Baseline (calibrates for 2-of-5 Sundays, shared custody & rotating shifts — zero giving data).' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'how-link-btn',
            text: 'How to Check In Gently',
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
        el('summary', { class: 'schematic-summary', text: 'How to Read Shepherd’s Watch Signals & Respond' }),
        el('div', { class: 'data-list block-gap-sm' }, [
          el('div', { class: 'data-row' }, [el('span', { text: `1. Before Drift (Blue Badge): ${STAGE_EXPLANATIONS.before}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: `2. As Drift Happens (Amber Badge): ${STAGE_EXPLANATIONS.during}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: `3. After Drift (Slate Badge): ${STAGE_EXPLANATIONS.after}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Smart Rest & Rhythm Filter: 2-of-5 Sundays, Rotating Shifts, Every-Other-Week Custody, Travel Blockouts, and Quiet Weeks are automatically honored.' })])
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

      card.appendChild(el('div', { class: 'data-list' },
        filtered.length
          ? filtered.map(h => {
              const factors = buildObservedFactors(h);
              return el('div', { class: 'data-row' }, [
                el('div', {}, [
                  el('div', { class: 'stack-row' }, [
                    el('strong', { text: h.household }),
                    el('span', { class: h.spaceHonored ? 'badge' : (h.stage === 'during' ? 'badge badge-amber' : 'badge badge-harbor'), text: h.statusLabel })
                  ]),
                  el('div', { class: 'row-meta-pills' }, [
                    el('strong', { text: 'Why they surfaced:' }),
                    ...factors.map(f => el('span', { class: 'badge', text: f }))
                  ]),
                  el('p', { class: 'muted block-gap-sm', text: `Area: ${h.corridor} · Best Person to Reach Out: ${h.messenger} · Suggested Next Step: ${h.nextTouch}${h.lastNote ? ` · Note: ${h.lastNote}` : ''}` })
                ]),
                el('div', { class: 'stack-row' }, [
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Conversation Starter',
                    onClick: () => openScriptVaultSheet(h, scripts)
                  }),
                  el('button', {
                    type: 'button',
                    class: h.spaceHonored ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
                    text: h.spaceHonored ? 'Space Honored ✓' : 'Log Outcome',
                    onClick: () => openOutcomeSheet(h, draw)
                  })
                ])
              ]);
            })
          : [el('p', { class: 'muted', text: 'No households surfaced in this stage right now.' })]
      ));

      card.appendChild(el('div', { class: 'block-gap-md' }, [
        el('strong', { text: 'Common Departure Patterns (Zero Names)' }),
        el('div', { class: 'stack-row block-gap-sm' }, themes.map(t =>
          el('span', { class: 'badge', text: `${t.theme}: ${t.count}` })
        ))
      ]));
    };

    draw();
  });
}