/**
 * Splice™ v20.2 — Shared Visit Loops, Co-Visitor Pairing, Logistical Household Care Story
 * (Synced w/ 4-Stage Care-to-Strength Arc & 90-Day Cleanup) & Daily Prayer Prompt (Step 2C-4)
 * Zero innerHTML · Zero inline styles · Private Pastor Talk permanently walled off.
 */

import { el, showToast } from '../core/dom.js';
import { state, getTerm, getAreaLabel, notify } from '../core/state.js';
import { isSafetySeparated, recordWarmTouchCue } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { evaluateNotificationGate } from '../core/notify-gate.js';
import { filterSafePairs, detectPeerOvershare } from '../services/safety.js';

const VISIT_LOOPS_KEY = 'splice_v197_visit_loops';
const CARE_STORY_KEY = 'splice_v197_household_stories';
const CARE_ARC_MAP_KEY = 'splice_v202_care_strength_arc';
const DAILY_PRAYER_DONE_KEY = 'splice_v198_daily_prayer_done';
const NINETY_DAYS_MS = 90 * 86400000;

const CARE_STAGES = [
  { id: 'stabilize', label: 'Stage 1 · Stabilize (Meals, Rides, Immediate Relief)' },
  { id: 'steady_circle', label: 'Stage 2 · Steady Circle (Weeks 2–6 Helper Rhythm)' },
  { id: 'shared_table', label: 'Stage 3 · Shared Table & Community Belonging' },
  { id: 'equipped', label: 'Stage 4 · Equipped to Bless / Care Season Completed ✓' }
];

const DEFAULT_LOOPS = [
  {
    id: 'vl_1',
    groupName: 'Maple Grove Hospital & Rehab',
    area: 'East Corridor',
    stops: [
      { id: 'st_1', household: 'Peterson Family (Post-Surgery)', lastVisited: '4 days ago · Sarah M.', porchCue: 'Afternoon visits best (2–4 PM quiet)', status: 'pending' },
      { id: 'st_2', household: 'Arthur M. (Rehab Room)', lastVisited: '6 days ago · Pastor Eli', porchCue: 'Appreciates Psalm 23 & calm 20-min visits', status: 'pending' }
    ],
    primaryVisitor: 'Sarah M.',
    coVisitor: 'Open (+1 Buddy Needed)',
    heartbeatStatus: 'idle', // 'idle' | 'active' | 'extended' | 'done'
    startedAt: null
  },
  {
    id: 'vl_2',
    groupName: 'St. Michael Assisted Living & Homebound',
    area: 'Northside',
    stops: [
      { id: 'st_3', household: 'Evelyn R. (Legacy Assisted Living)', lastVisited: '9 days ago · Hannah T.', porchCue: 'Dementia-friendly: introduce yourself warmly, sing familiar hymns', status: 'pending' },
      { id: 'st_4', household: 'George & Martha B. (Homebound)', lastVisited: '12 days ago · Mark D.', porchCue: 'Step-free side entrance · Call 15 min ahead', status: 'pending' }
    ],
    primaryVisitor: 'Mark D.',
    coVisitor: 'Hannah T.',
    heartbeatStatus: 'idle',
    startedAt: null
  }
];

const DEFAULT_STORIES = {
  'Peterson Family': {
    household: 'Peterson Family',
    area: 'Northside · St. Michael',
    stageId: 'steady_circle',
    stage: CARE_STAGES[1].label,
    nextFollowUp: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    seasonClosed: false,
    lastTouch: '4 days ago by Sarah M. (Porch meal + 10-min hello)',
    porchCue: 'Blue cooler by side garage door · Nut-free · Resting 2–4 PM',
    chapters: [
      { date: 'Nov 2026', ts: Date.now() - 12 * 86400000, label: 'Recovery Meal & Errand Care Page (Weeks 1–3 active)' },
      { date: 'Oct 2026', ts: Date.now() - 35 * 86400000, label: 'Pre-surgery prayer & Hospital Parking Guide shared' },
      { date: 'Aug 2026', ts: Date.now() - 80 * 86400000, label: 'Hosted Shared Table — Northside Supper Club' }
    ]
  },
  'Evelyn R.': {
    household: 'Evelyn R.',
    area: 'Northside · Legacy Assisted Living',
    stageId: 'steady_circle',
    stage: CARE_STAGES[1].label,
    nextFollowUp: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    seasonClosed: false,
    lastTouch: '9 days ago by Hannah T. (25-min visit + hymns)',
    porchCue: 'Dementia-friendly visit: keep to 20–30 min, check on daughter’s caregiver rest first',
    chapters: [
      { date: 'Nov 2026', ts: Date.now() - 15 * 86400000, label: 'Senior Aging-in-Place Support Circle active' },
      { date: 'Sep 2026', ts: Date.now() - 62 * 86400000, label: 'Home communion & hymn visit' }
    ]
  }
};

const DAILY_PRAYER_POOL = [
  { household: 'The Miller Household', area: 'West Corridor', focus: 'Newborn energy, restful sleep & joyful family rhythm' },
  { household: 'Evelyn R. & Family', area: 'Northside', focus: 'Peace, familiar comfort & caregiver strength for her daughter' },
  { household: 'The Henderson Family', area: 'Central Area', focus: 'Gratitude for their steady Sunday welcome & Open Seat hosting' },
  { household: 'Arthur M.', area: 'East Corridor', focus: 'Steady rehab progress and encouragement during recovery' }
];

function resolveStageObj(story) {
  if (story.stageId) {
    const byId = CARE_STAGES.find(s => s.id === story.stageId);
    if (byId) return byId;
  }
  const byLabel = CARE_STAGES.find(s => s.label === story.stage);
  return byLabel || CARE_STAGES[0];
}

function pruneAgedClosedChapters(story) {
  if (!story.seasonClosed || !Array.isArray(story.chapters)) return story.chapters || [];
  const cutoff = Date.now() - NINETY_DAYS_MS;
  const fresh = story.chapters.filter(ch => !ch.ts || Number(ch.ts) >= cutoff);
  return fresh.length ? fresh : story.chapters.slice(0, 1);
}

// ===== 1. LOGISTICAL HOUSEHOLD CARE STORY (SYNCED W/ 4-STAGE CARE-TO-STRENGTH ARC) =====
export function openHouseholdCareStorySheet(householdName = 'Peterson Family') {
  const stories = idbGet(CARE_STORY_KEY, DEFAULT_STORIES);
  const arcMap = idbGet(CARE_ARC_MAP_KEY, {});
  const key = Object.keys(stories).find(k => householdName.toLowerCase().includes(k.toLowerCase())) || householdName;

  const story = stories[key] || {
    household: householdName,
    area: getAreaLabel(),
    stageId: arcMap[key] || 'stabilize',
    stage: CARE_STAGES[0].label,
    nextFollowUp: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    seasonClosed: false,
    lastTouch: 'No recent visit logged yet',
    porchCue: 'Check allergies & quiet hours before knocking',
    chapters: [{ date: new Date().toLocaleDateString(), ts: Date.now(), label: 'Active in Care Queue — logistical milestones only' }]
  };

  const activeStage = resolveStageObj(story);
  const visibleChapters = pruneAgedClosedChapters(story);

  const stageSel = el('select', { class: 'select', 'aria-label': '4-Stage Care-to-Strength Arc' },
    CARE_STAGES.map(st => el('option', { value: st.id, text: st.label, selected: activeStage.id === st.id }))
  );

  const followDateIn = el('input', {
    type: 'date',
    class: 'input',
    value: story.seasonClosed ? '' : (story.nextFollowUp || ''),
    disabled: Boolean(story.seasonClosed),
    'aria-label': 'Next scheduled care follow-up date'
  });

  const overshareWarn = el('div', { class: 'notice-bar notice-amber', hidden: true });
  const cueIn = el('input', {
    class: 'input',
    maxlength: '140',
    placeholder: 'Add a 1-line logistical milestone (e.g., "Week 2 meals covered; prefers afternoon porch drop")…'
  });

  cueIn.addEventListener('input', () => {
    const check = detectPeerOvershare(cueIn.value, { maxChars: 140 });
    if (check.flagged) {
      overshareWarn.textContent = 'Keep Care Story entries strictly logistical — omit medical diagnoses, street addresses, phone numbers, or pastoral disclosures.';
      overshareWarn.hidden = false;
    } else {
      overshareWarn.hidden = true;
    }
  });

  openSheet({
    title: `Household Care Story — ${story.household}`,
    subtitle: `${story.area} · Logistical care timeline only (Private Pastor Talk stays permanently walled off)`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: story.seasonClosed ? 'notice-bar' : 'notice-bar notice-emerald',
          text: story.seasonClosed
            ? 'Care Season Completed ✓ — Automated follow-up reminders paused. Routine closed notes auto-clear after 90 days.'
            : `Last Practical Touch: ${story.lastTouch}`
        }),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Active Porch, Allergy & Pace Cues' }),
          el('p', { class: 'muted block-gap-sm', text: story.porchCue })
        ]),
        el('div', { class: 'field' }, [el('label', { text: '4-Stage Care-to-Strength Arc' }), stageSel]),
        el('div', { class: 'field' }, [
          el('label', { text: story.seasonClosed ? 'Follow-Up Reminders Paused (Season Closed)' : 'Next Follow-Up Check-In Date' }),
          followDateIn
        ]),
        el('strong', { text: 'Recent Practical Chapters (90-Day Routine Cleanup Active)' }),
        el('div', { class: 'data-list' }, visibleChapters.map(ch =>
          el('div', { class: 'data-row' }, [
            el('strong', { text: ch.date }),
            el('span', { text: ch.label })
          ])
        )),
        el('div', { class: 'field block-gap-sm' }, [
          el('label', { text: 'Log Quick Logistical Update (140 Chars Max)' }),
          cueIn,
          overshareWarn
        ]),
        createDignityPledgeBanner()
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: story.seasonClosed ? 'btn btn-harbor btn-sm' : 'btn btn-emerald btn-sm',
        text: story.seasonClosed ? 'Reopen Care Season' : 'Complete Care Season ✓',
        onClick: () => {
          story.seasonClosed = !story.seasonClosed;
          if (story.seasonClosed) {
            story.stageId = 'equipped';
            story.stage = CARE_STAGES[3].label;
            story.nextFollowUp = '';
            story.chapters.unshift({
              date: new Date().toLocaleDateString(),
              ts: Date.now(),
              label: 'Care Season marked Steady / Completed ✓ (automated reminders paused).'
            });
          } else {
            story.stageId = 'steady_circle';
            story.stage = CARE_STAGES[1].label;
            story.nextFollowUp = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
          }
          arcMap[key] = story.stageId;
          idbSet(CARE_ARC_MAP_KEY, arcMap);
          stories[key] = story;
          idbSet(CARE_STORY_KEY, stories);
          closeShell(true);
          showToast(story.seasonClosed
            ? `Care Season completed for ${story.household} ✓ — follow-up reminders paused.`
            : `Reopened active care follow-up for ${story.household}.`);
          notify();
        }
      }),
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Timeline Update ✓',
        onClick: () => {
          const val = cueIn.value.trim();
          if (val) {
            const check = detectPeerOvershare(val, { maxChars: 140 });
            if (check.flagged) {
              showToast('Please remove medical diagnoses, street addresses, or private details before saving.');
              return;
            }
            story.chapters.unshift({
              date: new Date().toLocaleDateString(),
              ts: Date.now(),
              label: check.cleanText
            });
            story.lastTouch = `Today (${check.cleanText.slice(0, 60)})`;
            recordWarmTouchCue(key, story.household, check.cleanText);
          }
          const pickedStage = CARE_STAGES.find(s => s.id === stageSel.value) || CARE_STAGES[0];
          story.stageId = pickedStage.id;
          story.stage = pickedStage.label;
          if (!story.seasonClosed) {
            story.nextFollowUp = followDateIn.value;
          }
          arcMap[key] = story.stageId;
          idbSet(CARE_ARC_MAP_KEY, arcMap);
          stories[key] = story;
          idbSet(CARE_STORY_KEY, stories);
          closeShell(true);
          showToast(`Updated Care Story for ${story.household}.`);
          notify();
        }
      })
    ]
  });
}

// ===== 2. TODAY'S 1 HOUSEHOLD TO PRAY FOR =====
export function renderDailyPrayerPromptCard(container) {
  const dayKey = new Date().toISOString().slice(0, 10);
  const dayIdx = Math.floor(Date.now() / 86400000) % DAILY_PRAYER_POOL.length;
  const pick = DAILY_PRAYER_POOL[dayIdx];
  const prayedMap = idbGet(DAILY_PRAYER_DONE_KEY, {});
  const isPrayed = Boolean(prayedMap[dayKey]);

  container.appendChild(el('div', { id: 'l2-pray-today', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Today’s 1 Household to Pray For' }),
        el('p', { class: 'muted', text: 'Rotates steadily through both thriving and recovering households in your neighborhood.' })
      ]),
      el('span', { class: 'badge badge-emerald', text: pick.area })
    ]),
    el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: pick.household }),
        el('p', { class: 'muted', text: `Prayer Focus: ${pick.focus}` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Care Story',
          onClick: () => openHouseholdCareStorySheet(pick.household)
        }),
        el('button', {
          type: 'button',
          class: isPrayed ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
          text: isPrayed ? 'Prayed Today ✓ (Undo)' : 'Prayed Today ✓',
          onClick: () => {
            prayedMap[dayKey] = !isPrayed;
            idbSet(DAILY_PRAYER_DONE_KEY, prayedMap);
            showToast(!isPrayed
              ? `Prayed for ${pick.household} today — thank you for remembering them.`
              : 'Reset today’s prayer checkmark.');
            notify();
          }
        })
      ])
    ])
  ]));
}

// ===== 3. SHARED VISIT LOOPS, PER-STOP COMPLETION & CO-VISITOR PAIRING =====
export function renderVisitLoopsCard(container) {
  const loops = idbGet(VISIT_LOOPS_KEY, DEFAULT_LOOPS);
  const careLeadTerm = getTerm('careLead', 'Care Lead');

  const openPairSheet = loop => {
    const partnerIn = el('input', {
      class: 'input',
      value: loop.coVisitor.startsWith('Open') ? '' : loop.coVisitor,
      placeholder: 'Co-visitor or +1 Buddy name (e.g., Hannah T.)'
    });
    openSheet({
      title: `Pair Co-Visitor / +1 Buddy — ${loop.groupName}`,
      subtitle: 'Two-person visits protect vulnerable adults, build continuity, and mentor newer helpers',
      showDignityPledge: true,
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Co-Visitor / +1 Buddy Name' }), partnerIn])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Visit Partner ✓',
          onClick: () => {
            const candidate = partnerIn.value.trim();
            if (candidate) {
              const safe = filterSafePairs(state.memberHash || 'member_local', [candidate]);
              if (!safe.length || isSafetySeparated(loop.primaryVisitor, candidate)) {
                showToast('Unable to pair that partner right now due to active safety boundaries.');
                return;
              }
            }
            loop.coVisitor = candidate || 'Open (+1 Buddy Needed)';
            idbSet(VISIT_LOOPS_KEY, loops);
            closeShell(true);
            showToast(`Updated visit partner for ${loop.groupName}.`);
            notify();
          }
        })
      ]
    });
  };

  container.appendChild(el('div', { id: 'l2-visit-loops', class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Shared Visit Loops & Co-Visitor Pairing' }),
        el('p', {
          class: 'muted',
          text: `Groups hospital, senior-living, and homebound visits by area with "Last Visited" spacing and a 2-hour ${careLeadTerm} safety check-in (zero GPS).`
        })
      ]),
      el('span', { class: 'badge badge-harbor', text: 'Paired Visits Recommended' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, loops.map(loop => {
      const hbBadge = loop.heartbeatStatus === 'active'
        ? 'badge badge-amber'
        : (loop.heartbeatStatus === 'done' ? 'badge badge-emerald' : 'badge');
      const hbText = loop.heartbeatStatus === 'active'
        ? 'Visit Active · 2h Check Armed'
        : (loop.heartbeatStatus === 'extended'
            ? 'Extended +1 Hr'
            : (loop.heartbeatStatus === 'done' ? 'Safely Done ✓' : 'Ready to Start'));

      return el('div', { class: 'brief-box' }, [
        el('div', { class: 'card-head' }, [
          el('div', {}, [
            el('strong', { text: `${loop.groupName} (${loop.area})` }),
            el('div', { class: 'row-meta-pills' }, [
              el('span', { class: 'badge', text: `Lead: ${loop.primaryVisitor}` }),
              el('span', {
                class: loop.coVisitor.startsWith('Open') ? 'badge badge-amber' : 'badge badge-emerald',
                text: `Partner: ${loop.coVisitor}`
              }),
              el('span', { class: hbBadge, text: hbText })
            ])
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Pair +1 Buddy',
              onClick: () => openPairSheet(loop)
            }),
            loop.heartbeatStatus === 'idle' || loop.heartbeatStatus === 'done'
              ? el('button', {
                  type: 'button',
                  class: 'btn btn-amber btn-sm',
                  text: 'Start Visit Timer',
                  onClick: () => {
                    loop.heartbeatStatus = 'active';
                    loop.startedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    idbSet(VISIT_LOOPS_KEY, loops);
                    showToast(`Visit timer started (${loop.startedAt}) — checks on you at 2 hours before alerting Backup ${careLeadTerm}.`);
                    notify();
                  }
                })
              : el('div', { class: 'stack-row' }, [
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Extend +1 Hr',
                    onClick: () => {
                      loop.heartbeatStatus = 'extended';
                      idbSet(VISIT_LOOPS_KEY, loops);
                      showToast('Visit timer extended by 1 hour.');
                      notify();
                    }
                  }),
                  el('button', {
                    type: 'button',
                    class: 'btn btn-emerald btn-sm',
                    text: 'Safely Done ✓',
                    onClick: () => {
                      loop.heartbeatStatus = 'done';
                      idbSet(VISIT_LOOPS_KEY, loops);
                      const gate = evaluateNotificationGate({ category: 'care', topicKey: `vl_${loop.id}` });
                      showToast(gate.allow
                        ? `Visit loop closed safely — Backup ${careLeadTerm} cleared.`
                        : 'Visit loop closed safely (quiet hours respected).');
                      notify();
                    }
                  })
                ])
          ])
        ]),
        el('div', { class: 'data-list block-gap-sm' }, loop.stops.map(st => {
          const visitedToday = st.status === 'visited_today';
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: st.household }),
              el('div', { class: 'row-meta-pills' }, [
                el('span', {
                  class: visitedToday ? 'badge badge-emerald' : 'badge badge-harbor',
                  text: `Last Visited: ${st.lastVisited}`
                })
              ]),
              el('p', { class: 'muted block-gap-sm', text: `Cue: ${st.porchCue}` })
            ]),
            el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: visitedToday ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
                text: visitedToday ? 'Visited Today ✓' : 'Mark Visited',
                onClick: () => {
                  st.status = visitedToday ? 'pending' : 'visited_today';
                  st.lastVisited = visitedToday ? 'Earlier this week' : `Today · ${loop.primaryVisitor}`;
                  idbSet(VISIT_LOOPS_KEY, loops);
                  if (!visitedToday) {
                    recordWarmTouchCue(st.id, st.household, `Visit completed on ${loop.groupName} loop (${st.porchCue})`);
                    showToast(`Logged visit for ${st.household}.`);
                  }
                  notify();
                }
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Care Story',
                onClick: () => openHouseholdCareStorySheet(st.household)
              })
            ])
          ]);
        }))
      ]);
    }))
  ]));
}