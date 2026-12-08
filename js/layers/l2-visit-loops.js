/**
 * Splice™ v19.8 — Shared Visit Loops, Co-Visitor Pairing, 1-Page Household Care Story
 * (w/ 4-Stage Roadmap, Follow-Up Date & Complete Care Season) & Daily Neighborhood Prayer Prompt.
 */

import { el, clear, showToast } from '../core/dom.js';
import { state, getAreaLabel, notify } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { evaluateNotificationGate } from '../core/notify-gate.js';
import { filterSafePairs } from '../services/safety.js';

const VISIT_LOOPS_KEY = 'splice_v197_visit_loops';
const CARE_STORY_KEY = 'splice_v197_household_stories';
const DAILY_PRAYER_DONE_KEY = 'splice_v198_daily_prayer_done';

const CARE_STAGES = [
  'Stage 1 · Immediate Relief (Meals, Rides, Crisis)',
  'Stage 2 · Steady Support (Weeks 2–6 Rhythm)',
  'Stage 3 · Rebuilding & Community Connection',
  'Stage 4 · Thriving / Care Season Completed ✓'
];

const DEFAULT_LOOPS = [
  {
    id: 'vl_1',
    groupName: 'Maple Grove Hospital & Rehab',
    area: 'East Corridor',
    stops: [
      { id: 'st_1', household: 'Peterson Family (Post-Surgery)', lastVisited: '4 days ago · Deacon Sarah', porchCue: 'Afternoon visits best (2–4 PM quiet)', status: 'pending' },
      { id: 'st_2', household: 'Arthur M. (Rehab Room)', lastVisited: '6 days ago · Pastor Eli', porchCue: 'Loves Psalm 23 & short 20-min visits', status: 'pending' }
    ],
    primaryVisitor: 'Deacon Sarah',
    coVisitor: 'Open (+1 Partner Needed)',
    heartbeatStatus: 'idle', // 'idle' | 'active' | 'extended' | 'done'
    startedAt: null
  },
  {
    id: 'vl_2',
    groupName: 'St. Michael Assisted Living & Homebound',
    area: 'Northside',
    stops: [
      { id: 'st_3', household: 'Evelyn R. (Legacy Assisted Living)', lastVisited: '9 days ago · Hannah T.', porchCue: 'Dementia-friendly: don’t quiz memory, sing familiar hymns', status: 'pending' },
      { id: 'st_4', household: 'George & Martha B. (Homebound)', lastVisited: '12 days ago · Elder Mark', porchCue: 'Step-free side door · Call 15 min ahead', status: 'pending' }
    ],
    primaryVisitor: 'Elder Mark',
    coVisitor: 'Hannah T.',
    heartbeatStatus: 'idle',
    startedAt: null
  }
];

const DEFAULT_STORIES = {
  'Peterson Family': {
    household: 'Peterson Family',
    area: 'Northside · St. Michael',
    stage: CARE_STAGES[1],
    nextFollowUp: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    seasonClosed: false,
    lastTouch: '4 days ago by Deacon Sarah (Porch meal + 10-min visit)',
    porchCue: 'Blue cooler by side garage door · Nut-free · Resting 2–4 PM',
    chapters: [
      { date: 'Nov 2026', label: 'Post-Surgery Meal & Errand Care Page (Weeks 1–3 active)' },
      { date: 'Oct 2026', label: 'Pre-Surgery Prayer & Hospital Parking Cheat Sheet shared' },
      { date: 'Aug 2026', label: 'Hosted Shared Table — Northside Supper Club' }
    ]
  },
  'Evelyn R.': {
    household: 'Evelyn R.',
    area: 'Northside · Legacy Assisted Living',
    stage: CARE_STAGES[1],
    nextFollowUp: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    seasonClosed: false,
    lastTouch: '9 days ago by Hannah T. (25-min visit + hymns)',
    porchCue: 'Dementia-friendly visit: keep to 20–30 min, check on daughter’s caregiver rest first',
    chapters: [
      { date: 'Nov 2026', label: '5-Role Senior Aging-in-Place Circle active' },
      { date: 'Sep 2026', label: 'Home communion & hymn visit (Elder Mark)' }
    ]
  }
};

const DAILY_PRAYER_POOL = [
  { household: 'The Miller Household', area: 'West Corridor', focus: 'Newborn energy, restful sleep & joyful family rhythm' },
  { household: 'Evelyn R. & Family', area: 'Northside', focus: 'Peace, familiar comfort & caregiver strength for her daughter' },
  { household: 'The Henderson Family', area: 'Central Area', focus: 'Gratitude for their steady Sunday hospitality & Open Seat hosting' },
  { household: 'Arthur M.', area: 'East Corridor', focus: 'Steady rehab progress and encouragement during recovery' }
];

// ===== 1-PAGE HOUSEHOLD CARE STORY (4-STAGE ROADMAP + AUTO FOLLOW-UP + COMPLETE CARE SEASON) =====
export function openHouseholdCareStorySheet(householdName = 'Peterson Family') {
  const stories = idbGet(CARE_STORY_KEY, DEFAULT_STORIES);
  const key = Object.keys(stories).find(k => householdName.toLowerCase().includes(k.toLowerCase())) || householdName;
  const story = stories[key] || {
    household: householdName,
    area: getAreaLabel(),
    stage: CARE_STAGES[0],
    nextFollowUp: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    seasonClosed: false,
    lastTouch: 'No recent visit logged yet',
    porchCue: 'Check allergies & quiet hours before knocking',
    chapters: [{ date: new Date().toLocaleDateString(), label: 'Active in Care Queue — practical milestones only' }]
  };

  const stageSel = el('select', { class: 'select', 'aria-label': '4-Stage Care Roadmap' },
    CARE_STAGES.map(st => el('option', { value: st, text: st, selected: (story.stage || CARE_STAGES[0]) === st }))
  );

  const followDateIn = el('input', {
    type: 'date',
    class: 'input',
    value: story.seasonClosed ? '' : (story.nextFollowUp || ''),
    disabled: Boolean(story.seasonClosed),
    'aria-label': 'Next scheduled care follow-up date'
  });

  const cueIn = el('input', {
    class: 'input',
    maxlength: '140',
    placeholder: 'Add a 1-line practical milestone or visit note (zero diagnoses, max 140 chars)…'
  });

  openSheet({
    title: `Household Care Story — ${story.household}`,
    subtitle: `${story.area} · Practical care timeline only (Private Pastor Talk stays strictly walled off)`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: story.seasonClosed ? 'notice-bar' : 'notice-bar notice-emerald',
          text: story.seasonClosed
            ? `Care Season Completed ✓ — Auto-reminders paused cleanly. Practical summary follows 90-day routine cleanup.`
            : `Last Contact: ${story.lastTouch}`
        }),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Active Porch, Allergy & Visit Cues' }),
          el('p', { class: 'muted block-gap-sm', text: story.porchCue })
        ]),
        el('div', { class: 'field' }, [el('label', { text: '4-Stage Care Roadmap' }), stageSel]),
        el('div', { class: 'field' }, [
          el('label', { text: story.seasonClosed ? 'Follow-Up Reminders Paused (Season Closed)' : 'Next Auto Follow-Up Check-In Date' }),
          followDateIn
        ]),
        el('strong', { text: 'Recent Care Chapters (Routine Closed Notes Auto-Clear After 90 Days)' }),
        el('div', { class: 'data-list' }, (story.chapters || []).map(ch =>
          el('div', { class: 'data-row' }, [
            el('strong', { text: ch.date }),
            el('span', { text: ch.label })
          ])
        )),
        el('div', { class: 'field block-gap-sm' }, [
          el('label', { text: 'Log Quick Practical Update' }),
          cueIn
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
            story.stage = CARE_STAGES[3];
            story.nextFollowUp = '';
            story.chapters.unshift({ date: new Date().toLocaleDateString(), label: 'Care Season marked Thriving / Completed ✓ (auto-reminders stopped).' });
          } else {
            story.stage = CARE_STAGES[1];
            story.nextFollowUp = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
          }
          stories[key] = story;
          idbSet(CARE_STORY_KEY, stories);
          closeShell(true);
          showToast(story.seasonClosed
            ? `Care Season completed for ${story.household} ✓ — automated follow-up reminders stopped cleanly.`
            : `Reopened active care follow-up for ${story.household}.`);
          notify();
        }
      }),
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Timeline Note ✓',
        onClick: () => {
          story.stage = stageSel.value;
          if (!story.seasonClosed) {
            story.nextFollowUp = followDateIn.value;
          }
          const val = cueIn.value.trim();
          if (val) {
            story.chapters.unshift({ date: new Date().toLocaleDateString(), label: val });
            story.lastTouch = `Today (${val.slice(0, 60)})`;
          }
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

// ===== TODAY'S 1 HOUSEHOLD TO PRAY FOR (ROTATING NEIGHBORHOOD PROMPT) =====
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
        el('p', { class: 'muted', text: 'Rotates quietly through both healthy and hurting families in your area — zero admin work.' })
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
              ? `Prayed for ${pick.household} today — thank you for shepherding well.`
              : 'Reset today’s prayer checkmark.');
            notify();
          }
        })
      ])
    ])
  ]));
}

// ===== SHARED VISIT LOOPS & CO-VISITOR PAIRING (2-HR VISITOR-FIRST HEARTBEAT) =====
export function renderVisitLoopsCard(container) {
  const loops = idbGet(VISIT_LOOPS_KEY, DEFAULT_LOOPS);

  const openPairSheet = loop => {
    const partnerIn = el('input', {
      class: 'input',
      value: loop.coVisitor.startsWith('Open') ? '' : loop.coVisitor,
      placeholder: 'Co-visitor or +1 Ride-Along name (e.g., Deacon Mark)'
    });
    openSheet({
      title: `Pair Co-Visitor — ${loop.groupName}`,
      subtitle: 'Two-person visits protect vulnerable adults, build continuity, and mentor new helpers',
      showDignityPledge: true,
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Co-Visitor / Partner Name' }), partnerIn])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Partner ✓',
          onClick: () => {
            const candidate = partnerIn.value.trim();
            if (candidate) {
              const safe = filterSafePairs(state.memberHash || 'member_local', [candidate]);
              if (!safe.length) {
                showToast('Unable to pair that partner right now due to active safety boundaries.');
                return;
              }
            }
            loop.coVisitor = candidate || 'Open (+1 Partner Needed)';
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
        el('p', { class: 'muted', text: 'Groups hospital, care-home & homebound visits by area with "Last Visited" spacing and 1-tap safety check-in (zero GPS).' })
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
              el('span', { class: loop.coVisitor.startsWith('Open') ? 'badge badge-amber' : 'badge badge-emerald', text: `Partner: ${loop.coVisitor}` }),
              el('span', { class: hbBadge, text: hbText })
            ])
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Pair Partner',
              onClick: () => openPairSheet(loop)
            }),
            loop.heartbeatStatus === 'idle' || loop.heartbeatStatus === 'done'
              ? el('button', {
                  type: 'button',
                  class: 'btn btn-amber btn-sm',
                  text: 'Start Visit Check-In',
                  onClick: () => {
                    loop.heartbeatStatus = 'active';
                    loop.startedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    idbSet(VISIT_LOOPS_KEY, loops);
                    showToast(`Visit check-in started (${loop.startedAt}). Nudges you first at 2 hrs before alerting Backup Lead.`);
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
                      showToast('Check-in extended cleanly by 1 hour.');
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
                      showToast(gate.allow ? 'Visit loop closed safely — Backup Lead cleared.' : 'Visit loop closed safely (quiet hours respected).');
                      notify();
                    }
                  })
                ])
          ])
        ]),
        el('div', { class: 'data-list block-gap-sm' }, loop.stops.map(st =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: st.household }),
              el('div', { class: 'row-meta-pills' }, [
                el('span', { class: 'badge badge-harbor', text: `Last Visited: ${st.lastVisited}` })
              ]),
              el('p', { class: 'muted block-gap-sm', text: `Cue: ${st.porchCue}` })
            ]),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Care Story',
              onClick: () => openHouseholdCareStorySheet(st.household)
            })
          ])
        ))
      ]);
    }))
  ]));
}