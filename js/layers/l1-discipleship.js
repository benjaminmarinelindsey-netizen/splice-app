import { el, clear, showToast } from '../core/dom.js';
import { pushCareQueueItem } from '../core/state.js';
import { openSheet, closeShell, createDignityPledgeBanner } from '../core/shells.js';

const DISC_KEY = 'splice_v194_discipleship_shape';
const STORIES_KEY = 'splice_v194_stories_faithfulness';

const SEVEN_STEPS = [
  { id: 'd1', title: '1. Be Known at a Table', desc: 'Share an unhurried meal at a Shared Table or Life-Stage Circle.' },
  { id: 'd2', title: '2. Read Scripture With One Friend', desc: 'Meet 30 minutes a week around one chapter (Living Word Bridge).' },
  { id: 'd3', title: '3. Pray Honestly Out Loud', desc: 'Join the My 5 Neighbors prayer circle or weekly prayer watch.' },
  { id: 'd4', title: '4. Discover My Strengths & Interests', desc: 'Name your spiritual gifts, heart, abilities, personality, and lived road.' },
  { id: 'd5', title: '5. Serve Once a Month (With Sabbath Protected)', desc: 'Step into one sustainable favor or +1 Ride-Along shift.' },
  { id: 'd6', title: '6. Walk With Someone One Step Behind You', desc: 'Offer a ride-along buddy spot or a quiet cup of coffee.' },
  { id: 'd7', title: '7. Bless Your Immediate Street & Local Landmarks', desc: 'Know 5 neighbors by name and join 1 local outreach each season.' }
];

const LIVING_WORD_PACKS = [
  { id: 'lw1', season: 'Grief & Heavy Days', ref: 'Psalm 23 & Psalm 34:18', prompt: 'Read slowly aloud. Which single line brings air to your lungs today?' },
  { id: 'lw2', season: 'Anxiety & Financial Fear', ref: 'Matthew 6:25–34', prompt: 'What is the one worry you need to place down before tonight?' },
  { id: 'lw3', season: 'Quiet Strength & Service', ref: 'Galatians 6:2 & Mark 10:45', prompt: 'Who is one neighbor you can encourage in under 15 minutes this week?' },
  { id: 'lw4', season: 'Starting Fresh / Doubt', ref: 'Mark 9:24 & Luke 15:11–24', prompt: 'Bring honest questions without pretending — where do you want steady companionship?' }
];

const DEFAULT_STORIES = [
  { id: 'st1', title: 'Three Weeks of Meals After Emergency Surgery', note: 'Week 3 hit harder than Week 1, and two neighbors still dropped warm soup and shoveled our walk without asking for anything back.', date: 'Nov 2026' },
  { id: 'st2', title: 'First-Time Shared Table Turned Into Real Friends', note: 'We almost canceled because our house felt messy — ended up talking around the firepit for two hours with a family new to town.', date: 'Oct 2026' }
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

function openStrengthsInterestsSheet(data, onSaved) {
  const shape = data.shape || {};
  const fields = [
    { key: 'spiritualGifts', label: 'Spiritual Gifts', placeholder: 'e.g., Hospitality, Mercy, Encouragement, Administration, Teaching' },
    { key: 'heart', label: 'Heart (Who You Naturally Notice)', placeholder: 'e.g., Solo seniors, new parents, first responders, teens' },
    { key: 'abilities', label: 'Abilities & Practical Talents', placeholder: 'e.g., Cooking, fixing cars, organizing logistics, listening calmly' },
    { key: 'personality', label: 'Personality & Energy Style', placeholder: 'e.g., Behind-the-scenes builder, 1-on-1 coffee friend, upbeat host' },
    { key: 'experiences', label: 'Lived Experiences (Optional)', placeholder: 'e.g., Military transition, caregiving, small business, rebuilding' }
  ];

  const inputs = fields.map(f => {
    const inp = el('input', { class: 'input', value: shape[f.key] || '', placeholder: f.placeholder });
    inp.addEventListener('input', () => { shape[f.key] = inp.value; });
    return el('div', { class: 'field' }, [el('label', { text: f.label }), inp]);
  });

  openSheet({
    title: 'My Strengths & Interests',
    subtitle: 'Personal reflection tool — never scores you or pushes unwanted volunteer sign-ups',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Your Strengths & Interests reflection helps you serve from joy instead of guilt — share it with a mentor only if you invite a conversation.' }),
        ...inputs
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save My Strengths & Interests ✓',
        onClick: () => {
          data.shape = shape;
          saveJson(DISC_KEY, data);
          closeShell(true);
          showToast('My Strengths & Interests reflection saved cleanly.');
          if (onSaved) onSaved();
        }
      })
    ]
  });
}

function openShareStorySheet(onSaved) {
  const titleIn = el('input', { class: 'input', placeholder: 'Short headline (e.g., Neighbor snowblower saved our morning)' });
  const bodyIn = el('textarea', { class: 'textarea', maxlength: '260', placeholder: 'Share an encouraging testimony of God’s faithfulness (first names or anonymous only — zero private medical details)…' });

  openSheet({
    title: 'Share a Story of Faithfulness',
    subtitle: 'Encourages the whole congregation · Reviewed gently by Care Team before wall display',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Story Headline' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'What Happened (Max 260 Chars)' }), bodyIn]),
        createDignityPledgeBanner()
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Share Testimony ✓',
        onClick: () => {
          const title = titleIn.value.trim();
          const note = bodyIn.value.trim();
          if (!title || !note) { showToast('Add a headline and short story first.'); return; }
          const stories = loadJson(STORIES_KEY, DEFAULT_STORIES.map(s => ({ ...s })));
          stories.unshift({ id: `st_${Date.now()}`, title, note, date: 'Today' });
          saveJson(STORIES_KEY, stories.slice(0, 15));
          closeShell(true);
          showToast('Story of Faithfulness shared — thank you for encouraging the church!');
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
        el('h2', { text: 'Relational Discipleship, My Strengths & Interests & Living Word Bridge' }),
        el('p', { class: 'muted', text: 'Unhurried spiritual growth around Shared Tables, Scripture, and stories of faithfulness — zero guilt tracking.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-emerald', text: `${doneCount}/7 Steps` }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: shapeFilled ? `Edit Strengths & Interests (${shapeFilled}/5 ✓)` : 'My Strengths & Interests',
          onClick: () => openStrengthsInterestsSheet(data, draw)
        })
      ])
    ]));

    // 7-Step Relational Discipleship Path
    card.appendChild(el('strong', { text: '7-Step Relational Discipleship Rhythm' }));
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

    // Living Word Bridge (Season-Matched Scripture + 1-Tap Coffee Study Ask)
    card.appendChild(el('strong', { class: 'block-gap-md', text: 'Living Word Bridge (Read With a Friend)' }));
    card.appendChild(el('div', { class: 'shape-grid block-gap-sm' }, LIVING_WORD_PACKS.map(lw =>
      el('div', { class: 'shape-tile' }, [
        el('strong', { text: `${lw.season} · ${lw.ref}` }),
        el('p', { class: 'muted', text: lw.prompt }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Read With a Friend',
          onClick: () => {
            pushCareQueueItem({
              label: `Living Word Bridge Buddy Requested (${lw.season} — ${lw.ref})`,
              tier: 'Discipleship / Mentor Match',
              category: 'tables'
            });
            showToast(`Requested a 1-on-1 coffee reading buddy for ${lw.ref}.`);
          }
        })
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