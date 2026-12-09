/**
 * Splice™ v20.1 — Unified Search & Quick-Jump Command Palette (Tier 1 Core)
 * Strictly imports from ./core/* only (3-tier acyclic rule).
 */

import { el, clear, showToast } from './dom.js';
import {
  LAYERS, state, getAuthorizedHats, setLayer, setTab, setTheme, setFontScale, toggleEasyView
} from './state.js';
import { getSearchableManifestEntries, L1_SUB_PILLS } from './nav-manifest.js';
import { t } from './i18n.js';
import { openSheet, closeShell } from './shells.js';

function dispatchManifestRoute(action) {
  if (!action) return;
  if (action.type === 'door') {
    setLayer('l1', 'home');
    document.dispatchEvent(new CustomEvent('splice:open-door', { detail: action.door }));
    return;
  }
  setLayer(action.layer, action.tab);
  setTab(action.tab);
  if (action.layer === 'l1' && action.sub) {
    document.dispatchEvent(new CustomEvent('splice:set-l1-subview', {
      detail: { tab: action.tab, sub: action.sub }
    }));
  }
  if (action.anchor) {
    document.dispatchEvent(new CustomEvent('splice:scroll-anchor', {
      detail: { id: action.anchor, matchText: action.matchText || '' }
    }));
  }
}

function getCatalogForRole() {
  const hats = getAuthorizedHats();
  const items = [
    {
      label: t('door_help_title', 'Ask for Practical Help'),
      hint: 'Request a meal, ride, errand, snow clearing, or household hand.',
      keywords: 'meals groceries rides snow yard move help hand',
      run: () => dispatchManifestRoute({ type: 'door', door: 'help' })
    },
    {
      label: t('door_prayer_title', 'Prayer & Good News'),
      hint: 'Share a prayer need or celebrate an answered prayer with your church family.',
      keywords: 'prayer watch wall pastor good news answered praise',
      run: () => dispatchManifestRoute({ type: 'door', door: 'prayer' })
    },
    {
      label: t('door_pastor_title', 'Private Pastor Talk'),
      hint: 'Confidential conversation directly with an ordained pastor.',
      keywords: 'pastor private confidential grief marriage confession talk',
      run: () => dispatchManifestRoute({ type: 'door', door: 'pastor' })
    },
    {
      label: t('door_crisis_title', 'Urgent Crisis & Step-by-Step Guides'),
      hint: 'Immediate help lines and calm guidance for medical, storm, or family emergencies.',
      keywords: 'crisis emergency 911 988 hospital storm loss fire layoff widow',
      run: () => dispatchManifestRoute({ type: 'door', door: 'crisis' })
    }
  ];

  // Include all authorized manifest sub-views with plain-English explanations
  for (const entry of getSearchableManifestEntries()) {
    const subHint = entry.sub
      ? (L1_SUB_PILLS[entry.tab] || []).find(p => p.id === entry.sub)?.purpose
      : '';
    items.push({
      label: entry.label,
      hint: subHint || entry.displayGroup || entry.path,
      keywords: `${entry.label} ${entry.keywords || ''} ${entry.displayGroup || ''}`.toLowerCase(),
      run: () => dispatchManifestRoute(entry.action)
    });
  }

  // Include top-level layer workspaces for multi-hat leaders
  for (const hatId of hats) {
    const def = LAYERS[hatId];
    if (!def) continue;
    for (const tab of def.tabs) {
      const tabLabel = hatId === 'l1' ? t(`tab_${tab.id}`, tab.label) : tab.label;
      const key = `${hatId}:${tab.id}`;
      if (items.some(existing => existing._key === key)) continue;
      items.push({
        _key: key,
        label: `${tabLabel} (${def.label})`,
        hint: hatId === 'l1' ? t(`purpose_${tab.id}`, tab.purpose) : tab.purpose,
        keywords: `${tab.id} ${tab.label} ${tab.purpose} ${def.label}`.toLowerCase(),
        run: () => { setLayer(hatId, tab.id); setTab(tab.id); }
      });
    }
  }

  // Direct comfort & theme toggles for anyone searching "dark mode" or "text size"
  items.push(
    {
      label: state.theme === 'dark' ? 'Switch to Warm Daylight Mode' : 'Switch to Warm Evening (Dark) Mode',
      hint: 'Change screen brightness between sunlit linen and warm evening slate in one tap.',
      keywords: 'dark mode light mode theme daylight dusk night brightness contrast',
      run: () => {
        const next = state.theme === 'dark' ? 'daylight' : 'dark';
        setTheme(next);
        showToast(next === 'dark' ? 'Warm Evening dark mode active.' : 'Warm Daylight mode active.');
      }
    },
    {
      label: state.fontScale > 100 || state.easyView ? 'Restore Standard Text Size (100%)' : 'Turn On Larger Text & Easy Tap Buttons',
      hint: 'Boost reading comfort and enlarge every button for easier tapping.',
      keywords: 'text size font larger big easy view accessibility zoom reading',
      run: () => {
        if (state.fontScale > 100 || state.easyView) {
          if (state.easyView) toggleEasyView();
          setFontScale(100);
          showToast('Standard text size restored.');
        } else {
          setFontScale(120);
          showToast('Larger text (120%) enabled.');
        }
      }
    }
  );

  return items;
}

export function openCommandPalette() {
  const allItems = getCatalogForRole();
  const placeholder = state.layer === 'l1'
    ? t('palette_placeholder_l1', 'Type what you need—meals, prayer, dark mode, shared dinner, tool shed…')
    : 'Type any care queue, map landmark, church app tab guide, or member tool…';

  const searchIn = el('input', {
    class: 'input',
    type: 'search',
    placeholder,
    'aria-label': t('search_jump', 'Find Anything in Splice')
  });
  const listHost = el('div', { class: 'data-list block-gap-md' });
  let topHit = null;

  const draw = () => {
    const q = searchIn.value.trim().toLowerCase();
    clear(listHost);
    const hits = q
      ? allItems.filter(it =>
          it.label.toLowerCase().includes(q) ||
          it.hint.toLowerCase().includes(q) ||
          it.keywords.includes(q)
        )
      : allItems.slice(0, 10);
    topHit = hits[0] || null;

    if (!hits.length) {
      listHost.appendChild(
        el('p', {
          class: 'muted',
          text: t('palette_empty', 'Nothing matched that word—try "meals", "prayer", "dark mode", "care card", or "map".')
        })
      );
      return;
    }

    for (const it of hits.slice(0, 14)) {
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
  searchIn.addEventListener('keydown', e => {
    if (e.key === 'Enter' && topHit) {
      e.preventDefault();
      closeShell(true);
      topHit.run();
    }
  });
  draw();

  openSheet({
    title: t('search_jump', 'Find Anything in Splice'),
    subtitle: t('palette_sub', 'Type a plain-English word to jump straight to the right place.'),
    bodyNodes: [searchIn, listHost],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });

  requestAnimationFrame(() => searchIn.focus({ preventScroll: true }));
}