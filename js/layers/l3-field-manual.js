import { el, clear } from '../core/dom.js';
import { loadFieldManual } from '../core/data.js';
import { openSheet, closeShell } from '../core/shells.js';

export function openFieldManualGuide(guide) {
  if (!guide) return;
  openSheet({
    title: `${guide.icon || '📘'} ${guide.title}`,
    subtitle: `Care Team Field Manual · ${guide.category} · ${guide.readTime || '2 min'} read`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Why This Matters' }),
          el('p', { class: 'muted block-gap-sm', text: guide.why })
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Exact Step-by-Step Playbook' }),
          el('div', { class: 'data-list block-gap-sm' }, (guide.steps || []).map((st, idx) =>
            el('div', { class: 'data-row' }, [el('span', { text: `${idx + 1}. ${st}` })])
          ))
        ]),
        el('div', { class: 'notice-bar notice-emerald', text: `What to Say: ${guide.whatToSay}` }),
        el('div', { class: 'notice-bar notice-rose', text: `Never Do This: ${guide.neverDo}` })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print 1-Page Guide', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
    ]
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
  const cats = ['All', ...new Set(guides.map(g => g.category))];
  let activeCat = cats.includes(initialCategory) ? initialCategory : 'All';

  const catBar = el('div', { class: 'sub-pills' });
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
    const visible = activeCat === 'All' ? guides : guides.filter(g => g.category === activeCat);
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

  draw();

  openSheet({
    title: 'Care Team Field Manual (10 Practical How-To Guides)',
    subtitle: 'Simple step-by-step guides — zero prior care training assumed',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Every guide includes exact steps, plain-English words to say, hard safety boundaries, and 1-page print support.' }),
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
  const card = el('div', { class: 'card card-harbor card-spaced' }, [
    el('p', { class: 'muted', text: 'Loading Care Team Field Manual…' })
  ]);
  container.appendChild(card);

  loadFieldManual().then(guides => {
    if (!card.isConnected) return;
    clear(card);
    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Care Team Field Manual (10 How-To Guides)' }),
        el('p', { class: 'muted', text: 'Plain-English 2-minute playbooks for untrained helpers, deacons, and first-time coordinators.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Browse All 10 Guides',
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