/**
 * Splice™ v20.3 — 10-Guide Care Team Field Manual (Step 3B-1a)
 * Adds instant keyword search, parked-car Read Aloud + wake-lock, 1-tap script copy,
 * and custom church terminology while preserving all 5 canonical exports.
 * Zero innerHTML · Zero inline styles.
 */

import { el, clear, showToast } from '../core/dom.js';
import { state, getTerm, getSpeechRate } from '../core/state.js';
import { loadFieldManual } from '../core/data.js';
import { openSheet, closeShell, buildReadAloudSpeedPills } from '../core/shells.js';

function stopManualSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}

export function openFieldManualGuide(guide) {
  if (!guide) return;
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  let speaking = false;

  const readBtn = canSpeak
    ? el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '🔊 Read Aloud',
        onClick: () => {
          if (speaking) {
            stopManualSpeech();
            speaking = false;
            readBtn.textContent = '🔊 Read Aloud';
            return;
          }
          stopManualSpeech();
          const scriptText = [
            guide.title,
            `Why this matters: ${guide.why}`,
            `Steps: ${(guide.steps || []).map((st, idx) => `Step ${idx + 1}: ${st}`).join('. ')}`,
            `What to say: ${guide.whatToSay}`,
            `Important boundary: ${guide.neverDo}`
          ].join('. ');
          const utter = new SpeechSynthesisUtterance(scriptText);
          utter.lang = state.lang || 'en';
          utter.rate = getSpeechRate();
          utter.onend = () => {
            speaking = false;
            if (readBtn.isConnected) readBtn.textContent = '🔊 Read Aloud';
          };
          utter.onerror = () => {
            speaking = false;
            if (readBtn.isConnected) readBtn.textContent = '🔊 Read Aloud';
          };
          speaking = true;
          readBtn.textContent = 'Stop Audio';
          window.speechSynthesis.speak(utter);
        }
      })
    : null;

  document.addEventListener('splice:shell-closed', stopManualSpeech, { once: true });

  openSheet({
    title: `${guide.icon || '📘'} ${guide.title}`,
    subtitle: `${careTeamTerm} Field Manual · ${guide.category} · ${guide.readTime || '2 min'} read`,
    wakeLock: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Why This Matters' }),
          el('p', { class: 'muted block-gap-sm', text: guide.why })
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Step-by-Step Playbook' }),
          el('div', { class: 'data-list block-gap-sm' }, (guide.steps || []).map((st, idx) =>
            el('div', { class: 'data-row' }, [el('span', { text: `${idx + 1}. ${st}` })])
          ))
        ]),
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('div', { class: 'stack-row' }, [
            el('span', { text: `What to Say: ${guide.whatToSay}` }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Copy Words',
              onClick: () => {
                navigator.clipboard?.writeText(String(guide.whatToSay || '')).catch(() => {});
                showToast('Copied suggested words to clipboard.');
              }
            })
          ])
        ]),
        el('div', { class: 'notice-bar notice-rose', text: `Safety Boundary — Never Do This: ${guide.neverDo}` })
      ])
    ],
    footerNodes: [
      readBtn,
          canSpeak ? buildReadAloudSpeedPills() : null,
      el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print 1-Page Guide', onClick: () => window.print() }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Close Manual',
        onClick: () => {
          stopManualSpeech();
          closeShell(true);
        }
      })
    ].filter(Boolean)
  });
}

export async function openFieldManualByIdOrTag(idOrTag) {
  const guides = await loadFieldManual();
  if (!guides.length) return;
  const key = String(idOrTag || '').toLowerCase();
  const match = guides.find(g => g.id.toLowerCase() === key)
    || guides.find(g => Array.isArray(g.tags) && g.tags.some(t => t.toLowerCase() === key))
    || guides[0];
  openFieldManualGuide(match);
}

export async function openFieldManualHub(initialCategory = 'All') {
  const guides = await loadFieldManual();
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const cats = ['All', ...new Set(guides.map(g => g.category))];
  let activeCat = cats.includes(initialCategory) ? initialCategory : 'All';
  let searchQuery = '';

  const searchIn = el('input', {
    class: 'input',
    placeholder: 'Search 10 guides — hospital, funeral, voucher, school, allergy, table…',
    'aria-label': 'Search Field Manual guides'
  });
  const catBar = el('div', { class: 'sub-pills block-gap-sm' });
  const listHost = el('div', { class: 'manual-grid block-gap-sm' });

  const draw = () => {
    clear(catBar);
    for (const c of cats) {
      catBar.appendChild(el('button', {
        type: 'button',
        class: 'sub-pill',
        'aria-pressed': String(activeCat === c),
        text: c,
        onClick: () => { activeCat = c; draw(); }
      }));
    }
    clear(listHost);
    const q = searchQuery.trim().toLowerCase();
    const visible = guides.filter(g => {
      if (activeCat !== 'All' && g.category !== activeCat) return false;
      if (!q) return true;
      const hay = `${g.title} ${g.category} ${g.why} ${(g.steps || []).join(' ')} ${(g.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    if (!visible.length) {
      listHost.appendChild(el('p', { class: 'muted', text: 'No guides match that search — tap "All" or clear your keyword.' }));
      return;
    }

    for (const g of visible) {
      listHost.appendChild(el('div', { class: 'manual-card' }, [
        el('div', {}, [
          el('div', { class: 'stack-row' }, [
            el('strong', { text: `${g.icon || '📘'} ${g.title}` }),
            el('span', { class: 'badge', text: g.readTime || '2 min' })
          ]),
          el('p', { class: 'muted block-gap-sm', text: g.why })
        ]),
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-harbor', text: g.category }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Open 2-Min Guide',
            onClick: () => openFieldManualGuide(g)
          })
        ])
      ]));
    }
  };

  searchIn.addEventListener('input', () => {
    searchQuery = searchIn.value;
    draw();
  });
  draw();

  openSheet({
    title: `${careTeamTerm} Field Manual (10 Practical How-To Guides)`,
    subtitle: 'Clear 2-minute playbooks — zero prior care training assumed',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Every guide includes concrete steps, warm plain-English words to say, clear safety red lines, audio Read Aloud, and 1-page print support.'
        }),
        searchIn,
        catBar,
        listHost
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Manual', onClick: () => closeShell(true) })
    ]
  });
}

export function renderFieldManualSection(container) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const card = el('div', { class: 'card card-harbor card-spaced' }, [
    el('p', { class: 'muted', text: `Loading ${careTeamTerm} Field Manual…` })
  ]);
  container.appendChild(card);

  loadFieldManual().then(guides => {
    if (!card.isConnected) return;
    clear(card);
    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: `${careTeamTerm} Field Manual (10 How-To Guides)` }),
        el('p', { class: 'muted', text: 'Plain-English 2-minute playbooks for everyday helpers, deacons, and first-time coordinators.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: `Browse All ${guides.length} Guides`,
        onClick: () => openFieldManualHub('All')
      })
    ]));
    card.appendChild(el('div', { class: 'manual-grid block-gap-sm' }, guides.slice(0, 6).map(g =>
      el('div', { class: 'manual-card' }, [
        el('div', {}, [
          el('strong', { text: `${g.icon || '📘'} ${g.title}` }),
          el('p', { class: 'muted block-gap-sm', text: g.why })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: `Read (${g.readTime || '2 min'})`,
          onClick: () => openFieldManualGuide(g)
        })
      ])
    )));
  });
}

export function makeHowLinkBtn(idOrTag, label = 'How?') {
  return el('button', {
    type: 'button',
    class: 'how-link-btn',
    title: 'Open 2-minute step-by-step How-To guide',
    text: `? ${label}`,
    onClick: e => {
      e.stopPropagation();
      openFieldManualByIdOrTag(idOrTag);
    }
  });
}