import { el, clear } from './dom.js';
import { LAYERS, state, getAuthorizedHats, setLayer, setTab } from './state.js';
import { t } from './i18n.js';
import { openSheet, closeShell } from './shells.js';

function getCatalogForRole() {
  const hats = getAuthorizedHats();
  const items = [
    { label: t('door_help_title', 'Ask for Practical Help'), hint: t('tab_home', 'Home'), keywords: 'meals groceries rides snow yard move help', run: () => { setLayer('l1', 'home'); document.dispatchEvent(new CustomEvent('splice:open-door', { detail: 'help' })); } },
    { label: t('door_prayer_title', 'Request Prayer'), hint: t('tab_home', 'Home'), keywords: 'prayer watch wall pastor', run: () => { setLayer('l1', 'home'); document.dispatchEvent(new CustomEvent('splice:open-door', { detail: 'prayer' })); } },
    { label: t('door_pastor_title', 'Private Pastor Talk'), hint: t('tab_home', 'Home'), keywords: 'pastor private confidential safe harbor talk', run: () => { setLayer('l1', 'home'); document.dispatchEvent(new CustomEvent('splice:open-door', { detail: 'pastor' })); } },
    { label: t('door_crisis_title', 'Crisis & Care'), hint: t('tab_home', 'Home'), keywords: 'crisis emergency 911 988 hospital storm loss', run: () => { setLayer('l1', 'home'); document.dispatchEvent(new CustomEvent('splice:open-door', { detail: 'crisis' })); } }
  ];

  for (const hatId of hats) {
    const def = LAYERS[hatId];
    if (!def) continue;
    for (const tab of def.tabs) {
      const tabLabel = hatId === 'l1' ? t(`tab_${tab.id}`, tab.label) : tab.label;
      items.push({
        label: `${tabLabel} (${def.label})`,
        hint: hatId === 'l1' ? t(`purpose_${tab.id}`, tab.purpose) : tab.purpose,
        keywords: `${tab.id} ${tab.label} ${tab.purpose} ${def.label}`.toLowerCase(),
        run: () => { setLayer(hatId, tab.id); setTab(tab.id); }
      });
    }
  }
  return items;
}

export function openCommandPalette() {
  const allItems = getCatalogForRole();
  const placeholder = state.layer === 'l1'
    ? t('palette_placeholder_l1', 'Search help, prayer, open tables, care pages, or faith shelf…')
    : 'Search care queue, church settings, outreach, or member tools…';

  const searchIn = el('input', {
    class: 'input',
    type: 'search',
    placeholder,
    'aria-label': t('search_jump', 'Search or Jump')
  });
  const listHost = el('div', { class: 'data-list block-gap-md' });

  const draw = () => {
    const q = searchIn.value.trim().toLowerCase();
    clear(listHost);
    const hits = q
      ? allItems.filter(it => it.label.toLowerCase().includes(q) || it.hint.toLowerCase().includes(q) || it.keywords.includes(q))
      : allItems.slice(0, 8);

    if (!hits.length) {
      listHost.appendChild(el('p', { class: 'muted', text: t('palette_empty', 'No matching options in this view.') }));
      return;
    }

    for (const it of hits) {
      listHost.appendChild(el('button', {
        type: 'button',
        class: 'palette-row',
        onClick: () => { closeShell(true); it.run(); }
      }, [
        el('span', {}, [
          el('span', { class: 'palette-row-title', text: it.label }),
          el('span', { class: 'palette-row-sub', text: it.hint })
        ]),
        el('span', { class: 'palette-row-go dir-arrow', 'aria-hidden': 'true', text: '→' })
      ]));
    }
  };

  searchIn.addEventListener('input', draw);
  draw();

  openSheet({
    title: t('search_jump', 'Search or Jump'),
    subtitle: t('palette_sub', 'Jump straight to any care door, tab, or tool.'),
    bodyNodes: [searchIn, listHost]
  });

  requestAnimationFrame(() => searchIn.focus());
}