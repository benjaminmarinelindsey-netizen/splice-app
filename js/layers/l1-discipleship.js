/**
 * Splice™ v20.2 — Relational Discipleship, 2-Min Church Prayer Pause,
 * Pastor Margin Notes, My Strengths & Interests & Stories of Faithfulness (Step 2B-2)
 * Tier 3 Layer Module (zero innerHTML, zero inline styles, 3-tier acyclic).
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getConfig, getTerm, pushCareQueueItem, pushGoodNewsItem
} from '../core/state.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';
import { detectGoodNewsProxyRisk } from '../services/safety.js';
import { openTwoMinutePrayerPauseSheet } from './l1-porch-plus.js';

const DISC_KEY = 'splice_v194_discipleship_shape';
const STORIES_KEY = 'splice_v194_stories_faithfulness';

const SEVEN_STEPS = [
  { id: 'd1', title: '1. Be Known Around a Table', desc: 'Share an unhurried meal at a Shared Table or Life-Stage Circle.' },
  { id: 'd2', title: '2. Read Scripture With One Friend', desc: 'Spend 30 minutes over coffee reading one passage together.' },
  { id: 'd3', title: '3. Pray Simply for Five Neighbors', desc: 'Take the 2-Minute Prayer Pause or pray for five nearby homes by name.' },
  { id: 'd4', title: '4. Name My Strengths & Interests', desc: 'Reflect on the gifts, practical skills, and life roads you carry.' },
  { id: 'd5', title: '5. Serve at a Sustainable Monthly Pace', desc: 'Cover one neighbor favor a month while honoring your weekly rest day.' },
  { id: 'd6', title: '6. Invite a Newer Neighbor Along (+1 Buddy)', desc: 'Open a +1 Buddy spot on an errand, meal drop, or Saturday project.' },
  { id: 'd7', title: '7. Encourage Local Community Partners', desc: 'Join one seasonal school, senior-home, or food-shelf blessing drop.' }
];

const LIVING_WORD_PACKS = [
  {
    id: 'lw1',
    season: 'Grief & Heavy Days',
    ref: 'Psalm 23 & Psalm 34:18',
    prompt: 'Read slowly aloud. Which single line gives you room to breathe today?',
    defaultMarginNote: 'Pastor’s Margin Note: Grief does not move in a straight line. Notice that Psalm 23 walks *through* the valley rather than rushing around it—let trusted neighbors carry supper while you rest.'
  },
  {
    id: 'lw2',
    season: 'Financial Strain & Uncertainty',
    ref: 'Matthew 6:25–34',
    prompt: 'What is one tomorrow-worry you can set down for tonight?',
    defaultMarginNote: 'Pastor’s Margin Note: Jesus never dismisses practical needs—He reminds us our Father already knows them. Asking your church family for a bridge or career mentor is wisdom, not weakness.'
  },
  {
    id: 'lw3',
    season: 'Steady Everyday Service',
    ref: 'Galatians 6:2 & Mark 10:45',
    prompt: 'Who is one neighbor near your daily route you can encourage in 15 minutes this week?',
    defaultMarginNote: 'Pastor’s Margin Note: Carrying burdens in Galatians 6:2 refers to boulders too heavy for one pair of shoulders—never feel pressured to carry the whole street alone.'
  },
  {
    id: 'lw4',
    season: 'Honest Questions & Starting Fresh',
    ref: 'Mark 9:24 & Luke 15:11–24',
    prompt: 'Where do you find yourself praying, “Lord, I believe—help my unbelief”?',
    defaultMarginNote: 'Pastor’s Margin Note: Christ welcomed Thomas and the father in Mark 9 right in the middle of unfinished faith. Bring your real questions to the table.'
  }
];

const DEFAULT_STORIES = [
  {
    id: 'st1',
    title: 'Three Weeks of Meals After Unexpected Surgery',
    note: 'Week 3 was quieter once relatives flew home, and two church families still dropped soup on our porch and cleared our steps.',
    date: 'Nov 2026'
  },
  {
    id: 'st2',
    title: 'An Easy Friday Chili Table Turned Into Close Friends',
    note: 'We nearly postponed because the house felt lived-in—ended up talking for two hours with a family who had just moved to town.',
    date: 'Oct 2026'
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

function openPastorMarginNoteSheet(pack) {
  const cfg = getConfig();
  const customMap = cfg.pastorMarginNotes || {};
  const marginText = customMap[pack.id] || pack.defaultMarginNote;
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopSpeech = () => {
    if (canSpeak) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
  };

  openSheet({
    title: `${pack.season} — ${pack.ref}`,
    subtitle: 'Living Word Bridge · Pastor’s Margin Note & Coffee Study Prompt',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'script-quote' }, [
          el('strong', { text: marginText })
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Table & Coffee Reflection Question' }),
          el('p', { class: 'muted block-gap-sm', text: pack.prompt })
        ])
      ])
    ],
    footerNodes: [
      canSpeak
        ? el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '🔊 Read Aloud',
            onClick: () => {
              stopSpeech();
              const utter = new SpeechSynthesisUtterance(`${pack.season}. ${pack.ref}. ${marginText} Reflection question: ${pack.prompt}`);
              utter.lang = state.lang || 'en';
              utter.rate = 0.94;
              window.speechSynthesis.speak(utter);
            }
          })
        : null,
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Read With a Friend',
        onClick: () => {
          stopSpeech();
          pushCareQueueItem({
            label: `Living Word Coffee Match (${pack.season} — ${pack.ref})`,
            tier: 'Discipleship / Mentor Match',
            category: 'tables'
          });
          closeShell(true);
          showToast(`Requested a 1-on-1 coffee reading buddy for ${pack.ref}.`);
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Done',
        onClick: () => {
          stopSpeech();
          closeShell(true);
        }
      })
    ].filter(Boolean)
  });
}

function openStrengthsInterestsSheet(data, onSaved) {
  const shape = data.shape || {};
  const fields = [
    { key: 'spiritualGifts', label: 'Spiritual Strengths', placeholder: 'e.g., Hospitality, Mercy, Encouragement, Organizing, Teaching' },
    { key: 'heart', label: 'Who You Naturally Notice', placeholder: 'e.g., Solo seniors, new parents, veterans, young adults' },
    { key: 'abilities', label: 'Everyday Practical Talents', placeholder: 'e.g., Cooking, home repairs, budgeting, calm listening' },
    { key: 'personality', label: 'Preferred Serving Style', placeholder: 'e.g., Quiet porch drops, 1-on-1 coffee, welcoming at the door' },
    { key: 'experiences', label: 'Chapters You Have Walked (Optional)', placeholder: 'e.g., Military transition, caregiving, career rebuild' }
  ];

  const inputs = fields.map(f => {
    const inp = el('input', { class: 'input', value: shape[f.key] || '', placeholder: f.placeholder });
    inp.addEventListener('input', () => { shape[f.key] = inp.value; });
    return el('div', { class: 'field' }, [el('label', { text: f.label }), inp]);
  });

  openSheet({
    title: 'My Strengths & Interests',
    subtitle: 'Personal reflection — never scores you or triggers automatic sign-ups',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Reflect on how God wired you so you can serve from genuine joy and healthy margin. Share with a pastor or mentor whenever you want feedback.'
        }),
        ...inputs
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Reflection ✓',
        onClick: () => {
          data.shape = shape;
          saveJson(DISC_KEY, data);
          closeShell(true);
          showToast('My Strengths & Interests saved.');
          if (onSaved) onSaved();
        }
      })
    ]
  });
}

function openShareStorySheet(onSaved) {
  const careLeadTerm = getTerm('careLead', 'Care Lead');
  const titleIn = el('input', { class: 'input', maxlength: '80', placeholder: 'Short headline (e.g., Neighbor snowblower saved our morning)' });
  const bodyIn = el('textarea', { class: 'textarea', maxlength: '240', placeholder: 'Share an encouraging story of God’s faithfulness (your own story or shared with permission — 240 chars max)…' });
  const permissionCb = el('input', { type: 'checkbox', checked: true });
  const syncWallCb = el('input', { type: 'checkbox', checked: true });

  openSheet({
    title: 'Share a Story of Faithfulness',
    subtitle: 'Encourages our church family · Protected against accidental third-party oversharing',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Headline' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'What Happened (240 Chars Max)' }), bodyIn]),
        el('label', { class: 'check-tile' }, [
          permissionCb,
          el('span', { text: 'This is my own household’s story (or anyone mentioned gave direct permission).' })
        ]),
        el('label', { class: 'check-tile' }, [
          syncWallCb,
          el('span', { text: 'Also share on our Good News & Answered Prayers wall.' })
        ]),
        createDignityPledgeBanner()
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Share Story ✓',
        onClick: () => {
          const title = titleIn.value.trim();
          const note = bodyIn.value.trim();
          if (!title || !note) { showToast('Please add a headline and short story first.'); return; }

          const risk = detectGoodNewsProxyRisk(`${title} ${note}`, {
            hasHouseholdPermission: permissionCb.checked
          });

          if (!risk.requiresReview) {
            const stories = loadJson(STORIES_KEY, DEFAULT_STORIES.map(s => ({ ...s })));
            stories.unshift({ id: `st_${Date.now()}`, title, note, date: 'Today' });
            saveJson(STORIES_KEY, stories.slice(0, 15));
          }

          if (syncWallCb.checked) {
            pushGoodNewsItem({
              kind: 'Everyday Grace',
              author: 'Church Neighbor',
              text: `${title} — ${note}`.slice(0, 240),
              visibility: 'church_wall',
              requiresReview: risk.requiresReview
            });
          }

          closeShell(true);
          showToast(risk.requiresReview
            ? `Thank you! Routed to a ${careLeadTerm} for a quick privacy glance before posting.`
            : 'Story of Faithfulness shared — thank you for encouraging our church!');
          if (onSaved) onSaved();
        }
      })
    ]
  });
}

export function renderDiscipleshipAndShape(container) {
  const card = el('div', { class: 'card card-emerald block-gap-md' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const data = loadJson(DISC_KEY, { steps: { d1: true }, shape: {} });
    const stories = loadJson(STORIES_KEY, DEFAULT_STORIES.map(s => ({ ...s })));
    const doneCount = SEVEN_STEPS.filter(s => Boolean(data.steps?.[s.id])).length;
    const shapeFilled = Object.values(data.shape || {}).filter(v => String(v || '').trim()).length;

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Everyday Faith Rhythm, Pastor Margin Notes & Strengths' }),
        el('p', {
          class: 'muted',
          text: 'Grow at an unhurried, sustainable pace around Shared Tables, Scripture, and everyday prayer.'
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: '🕊️ 2-Min Prayer Pause',
          onClick: () => openTwoMinutePrayerPauseSheet()
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: shapeFilled ? `My Strengths (${shapeFilled}/5 ✓)` : 'My Strengths & Interests',
          onClick: () => openStrengthsInterestsSheet(data, draw)
        })
        ])
    ]));

    // 7-Step Relational Walk
    card.appendChild(el('div', { class: 'stack-row block-gap-sm' }, [
      el('strong', { text: '7-Step Relational Walk (Move at Your Own Pace)' }),
      el('span', { class: 'badge badge-emerald', text: `${doneCount} of 7 Practiced` })
    ]));
    card.appendChild(el('div', { class: 'check-grid block-gap-sm' }, SEVEN_STEPS.map(st => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(data.steps?.[st.id]) });
      cb.addEventListener('change', () => {
        data.steps = data.steps || {};
        data.steps[st.id] = cb.checked;
        saveJson(DISC_KEY, data);
        draw();
      });
      return el('label', { class: 'check-tile' }, [
        cb,
        el('span', { text: `${st.title} — ${st.desc}` })
      ]);
    })));

    // Living Word Bridge + Pastor Margin Notes
    card.appendChild(el('strong', { class: 'block-gap-md', text: 'Living Word Bridge & Pastor’s Margin Notes' }));
    card.appendChild(el('div', { class: 'shape-grid block-gap-sm' }, LIVING_WORD_PACKS.map(lw =>
      el('div', { class: 'shape-tile' }, [
        el('strong', { text: `${lw.season} · ${lw.ref}` }),
        el('p', { class: 'muted', text: lw.prompt }),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Pastor’s Note',
            onClick: () => openPastorMarginNoteSheet(lw)
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Read With a Friend',
            onClick: () => {
              pushCareQueueItem({
                label: `Living Word Coffee Match (${lw.season} — ${lw.ref})`,
                tier: 'Discipleship / Mentor Match',
                category: 'tables'
              });
              showToast(`Requested a 1-on-1 coffee reading buddy for ${lw.ref}.`);
            }
          })
        ])
      ])
    )));

    // Stories of Faithfulness
    card.appendChild(el('div', { class: 'card-head block-gap-md' }, [
      el('strong', { text: 'Stories of Faithfulness' }),
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '+ Share Story', onClick: () => openShareStorySheet(draw) })
    ]));
    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, stories.slice(0, 3).map(st =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${st.title} (${st.date})` }),
          el('p', { class: 'muted', text: st.note })
        ])
      ])
    )));
  };

  draw();
}
