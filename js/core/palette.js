/**
 * Splice™ v28.5.0 — Pinpoint & Act-in-Place Hybrid Search Engine (Tier 1 Core)
 * Strictly imports from ./core/* only (3-tier acyclic rule).
 */

import { el, clear, showToast, isImeComposingEvent } from './dom.js';
import {
  LAYERS, state, getAuthorizedHats, setLayer, setTab, setTheme, setFontScale, toggleEasyView
} from './state.js';
import { getSearchableManifestEntries, L1_SUB_PILLS } from './nav-manifest.js';
import { t } from './i18n.js';
import { openSheet, closeShell } from './shells.js';

// Live dynamic entry registry keyed by source (e.g. 'l1-needs', 'l1-myhouse', 'l1-shed', 'l1-tables')
const _dynamicRegistry = new Map();

/**
 * Allows Layer 1/2/3 views to register granular, pinpointable entries without circular imports.
 * Each entry: { id, entryId, label, hint, keywords, group, layer, tab, sub, actionLabel, onAction, roleScope }
 */
export function registerSearchEntries(sourceKey, entries = []) {
  if (!sourceKey) return;
  _dynamicRegistry.set(String(sourceKey), Array.isArray(entries) ? entries : []);
}

// Offline Care Synonym Thesaurus (supports plain-English & bilingual lookup)
const CARE_SYNONYMS = {
  babysitting: ['babysit', 'sitter', 'childcare', 'kids', 'toddler', 'nursery', 'date night', 'niñera', 'cuidado de niños'],
  meals: ['meal', 'dinner', 'food', 'casserole', 'soup', 'groceries', 'cooking', 'comida', 'cena'],
  rides: ['ride', 'driver', 'car', 'airport', 'clinic', 'appointment', 'hospital', 'transporte'],
  snow: ['shovel', 'plow', 'ice', 'salt', 'walkway', 'driveway', 'lawn', 'mower', 'yard'],
  pets: ['pet', 'dog', 'cat', 'walk dog', 'feed', 'kennel', 'vet'],
  shed: ['tool', 'walker', 'ramp', 'wheelchair', 'crutches', 'blower', 'borrow', 'loaner', 'gear'],
  pastor: ['clergy', 'confidential', 'counsel', 'grief', 'marriage', 'talk', 'sabbatical'],
  prayer: ['pray', 'praise', 'good news', 'answered', 'intercede', 'oración'],
  comfort: ['dark', 'light', 'font', 'text size', 'bigger', 'audio', 'voice', 'read aloud', 'language']
};

function expandQueryTokens(rawQuery) {
  const baseTokens = String(rawQuery || '')
    .toLowerCase()
    .split(/[^a-z0-9\u00C0-\u024F]+/)
    .filter(tok => tok.length >= 2);
  const expanded = new Set(baseTokens);
  for (const tok of baseTokens) {
    for (const [canon, syns] of Object.entries(CARE_SYNONYMS)) {
      if (canon.includes(tok) || syns.some(s => s.includes(tok) || tok.includes(s))) {
        expanded.add(canon);
        for (const s of syns) expanded.add(s);
      }
    }
  }
  return { baseTokens, expanded: Array.from(expanded) };
}

function scoreEntry(item, rawQuery, baseTokens, expandedTokens) {
  const title = String(item.label || '').toLowerCase();
  const hint = String(item.hint || '').toLowerCase();
  const kw = String(item.keywords || '').toLowerCase();
  let score = 0;
  if (title === rawQuery) score += 120;
  else if (title.startsWith(rawQuery)) score += 85;
  else if (title.includes(rawQuery)) score += 60;
  if (kw.includes(rawQuery)) score += 45;
  if (hint.includes(rawQuery)) score += 25;

  for (const tok of baseTokens) {
    if (title.includes(tok)) score += 22;
    else if (kw.includes(tok)) score += 16;
    else if (hint.includes(tok)) score += 8;
  }
  for (const syn of expandedTokens) {
    if (baseTokens.includes(syn)) continue;
    if (title.includes(syn)) score += 10;
    else if (kw.includes(syn)) score += 7;
  }
  if (item.entryId && score > 0) score += 12; // Prefer granular entries over generic section headers
  return score;
}

/**
 * Unfolds any collapsed <details> or [hidden="until-found"] ancestors, scrolls centered,
 * and paints a 3-second warm spotlight halo + CSS Custom Highlight API word match.
 */
export function pinpointDomTarget({ entryId = '', anchorId = '', matchText = '' } = {}) {
  if (typeof document === 'undefined') return false;
  let target = null;
  if (entryId) {
    target = document.querySelector(`[data-entry-id="${CSS.escape ? CSS.escape(entryId) : entryId}"]`);
  }
  if (!target && anchorId) {
    target = document.getElementById(anchorId);
  }
  if (!target && matchText) {
    const needle = String(matchText).toLowerCase();
    const candidates = document.querySelectorAll('#mainView [data-entry-id], #mainView .card, #mainView button, #mainView label');
    for (const node of candidates) {
      if ((node.textContent || '').toLowerCase().includes(needle)) {
        target = node;
        break;
      }
    }
  }
  if (!target) return false;

  // Walk up and open any collapsed <details> or hidden="until-found" containers
  let cur = target;
  while (cur && cur !== document.body) {
    if (cur.tagName === 'DETAILS' && !cur.open) cur.open = true;
    if (cur.getAttribute && cur.getAttribute('hidden') === 'until-found') cur.removeAttribute('hidden');
    cur = cur.parentElement;
  }

  try {
    target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
  } catch {
    try { target.scrollIntoView(); } catch {}
  }

  target.classList.remove('find-arrival-spotlight');
  void target.offsetWidth;
  target.classList.add('find-arrival-spotlight');
  setTimeout(() => target.classList.remove('find-arrival-spotlight'), 3200);

  // Progressive CSS Custom Highlight API for matched text (safe fallback on Safari buttons)
  try {
    if (matchText && typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function') {
      const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      const ranges = [];
      const needle = String(matchText).toLowerCase();
      let textNode;
      while ((textNode = walker.nextNode())) {
        const idx = (textNode.nodeValue || '').toLowerCase().indexOf(needle);
        if (idx >= 0) {
          const r = new Range();
          r.setStart(textNode, idx);
          r.setEnd(textNode, idx + needle.length);
          ranges.push(r);
        }
      }
      if (ranges.length) {
        CSS.highlights.set('splice-find-match', new Highlight(...ranges));
        setTimeout(() => { try { CSS.highlights.delete('splice-find-match'); } catch {} }, 3200);
      }
    }
  } catch {}
  return true;
}

function dispatchManifestRoute(action) {
  if (!action) return;
  if (action.type === 'door') {
    setLayer('l1', 'home');
    document.dispatchEvent(new CustomEvent('splice:open-door', { detail: action.door }));
    return;
  }
  if (action.layer && action.tab) {
    setLayer(action.layer, action.tab);
    setTab(action.tab);
  }
  if (action.layer === 'l1' && action.sub) {
    document.dispatchEvent(new CustomEvent('splice:set-l1-subview', {
      detail: { tab: action.tab, sub: action.sub }
    }));
  }
  if (action.anchor || action.entryId || action.matchText) {
    document.dispatchEvent(new CustomEvent('splice:scroll-anchor', {
      detail: { id: action.anchor || '', entryId: action.entryId || '', matchText: action.matchText || '' }
    }));
    setTimeout(() => {
      pinpointDomTarget({
        entryId: action.entryId || '',
        anchorId: action.anchor || '',
        matchText: action.matchText || ''
      });
    }, 110);
  }
}

function getCatalogForRole() {
  const hats = getAuthorizedHats();
  const items = [
    {
      label: t('door_help_title', 'Ask for Practical Help'),
      hint: 'Request a meal, ride, childcare, pet care, outdoor help, or household hand.',
      keywords: 'meals groceries rides babysitting childcare pets snow yard move help hand',
      actionLabel: 'Open Door',
      run: () => dispatchManifestRoute({ type: 'door', door: 'help' })
    },
    {
      label: t('door_prayer_title', 'Prayer & Good News'),
      hint: 'Share a prayer need or celebrate an answered prayer with your church family.',
      keywords: 'prayer watch wall pastor good news answered praise',
      actionLabel: 'Open Door',
      run: () => dispatchManifestRoute({ type: 'door', door: 'prayer' })
    },
    {
      label: t('door_pastor_title', 'Private Pastor Talk'),
      hint: 'Confidential conversation directly with an ordained pastor.',
      keywords: 'pastor private confidential grief marriage confession talk sabbatical',
      actionLabel: 'Open Door',
      run: () => dispatchManifestRoute({ type: 'door', door: 'pastor' })
    },
    {
      label: t('door_crisis_title', 'Urgent Crisis & Step-by-Step Guides'),
      hint: 'Immediate help lines and calm guidance for medical, storm, or family emergencies.',
      keywords: 'crisis emergency 911 988 hospital storm loss fire layoff widow',
      actionLabel: 'Open Door',
      run: () => dispatchManifestRoute({ type: 'door', door: 'crisis' })
    }
  ];

  // Include live registered granular entries (scoped to authorized hats)
  for (const list of _dynamicRegistry.values()) {
    for (const dyn of list) {
      if (dyn.layer && !hats.includes(dyn.layer)) continue;
      items.push({
        entryId: dyn.entryId || dyn.id || '',
        label: dyn.label,
        hint: dyn.hint || dyn.group || '',
        keywords: `${dyn.label || ''} ${dyn.keywords || ''} ${dyn.group || ''}`.toLowerCase(),
        actionLabel: dyn.actionLabel || '',
        onAction: typeof dyn.onAction === 'function' ? dyn.onAction : null,
        run: (matchedQuery) => dispatchManifestRoute({
          layer: dyn.layer || 'l1',
          tab: dyn.tab || 'home',
          sub: dyn.sub || '',
          entryId: dyn.entryId || dyn.id || '',
          anchor: dyn.anchor || '',
          matchText: matchedQuery || dyn.label
        })
      });
    }
  }

  // Include all authorized manifest sub-views with plain-English explanations
  for (const entry of getSearchableManifestEntries()) {
    const subHint = entry.sub
      ? (L1_SUB_PILLS[entry.tab] || []).find(p => p.id === entry.sub)?.purpose
      : '';
    items.push({
      label: entry.label,
      hint: subHint || entry.displayGroup || entry.path,
      keywords: `${entry.label} ${entry.keywords || ''} ${entry.displayGroup || ''}`.toLowerCase(),
      run: (matchedQuery) => dispatchManifestRoute({ ...(entry.action || {}), matchText: matchedQuery || entry.label })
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

  // Direct comfort & theme toggles
  items.push(
    {
      label: state.theme === 'dark' ? 'Switch to Warm Daylight Mode' : 'Switch to Warm Evening (Dark) Mode',
      hint: 'Change screen brightness between sunlit linen and warm evening slate in one tap.',
      keywords: 'dark mode light mode theme daylight dusk night brightness contrast',
      actionLabel: 'Toggle',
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
      actionLabel: 'Toggle',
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
    ? t('palette_placeholder_l1', 'Type what you need—babysitting, meals, rides, dark mode…')
    : 'Type any care queue, member need, map landmark, or church tool…';

  const searchIn = el('input', {
    class: 'input',
    type: 'search',
    placeholder,
    'aria-label': t('search_jump', 'Find Anything in Splice')
  });
  const listHost = el('div', { class: 'data-list block-gap-md' });
  let topHit = null;

  const draw = () => {
    const rawQ = searchIn.value.trim();
    const q = rawQ.toLowerCase();
    clear(listHost);

    let hits = [];
    if (!q) {
      hits = allItems.slice(0, 10);
    } else {
      const { baseTokens, expanded } = expandQueryTokens(q);
      hits = allItems
        .map(it => ({ it, score: scoreEntry(it, q, baseTokens, expanded) }))
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(x => x.it);
    }
    topHit = hits[0] || null;

    if (!hits.length) {
      listHost.appendChild(
        el('div', { class: 'card' }, [
          el('p', {
            class: 'muted',
            text: `Nothing posted for "${rawQ}" yet — you can act right here:`
          }),
          el('div', { class: 'btn-row block-gap-sm' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: `Ask for "${rawQ.slice(0, 18)}"`,
              onClick: () => {
                closeShell(true);
                dispatchManifestRoute({ type: 'door', door: 'help' });
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Offer in My House',
              onClick: () => {
                closeShell(true);
                dispatchManifestRoute({ layer: 'l1', tab: 'mycare', matchText: rawQ });
              }
            })
          ])
        ])
      );
      return;
    }

    for (const it of hits.slice(0, 14)) {
      const rowWrap = el('div', { class: 'palette-row-wrap' }, [
        el('button', {
          type: 'button',
          class: 'palette-row',
          onClick: () => { closeShell(true); it.run(rawQ); }
        }, [
          el('span', {}, [
            el('span', { class: 'palette-row-title', text: it.label }),
            el('span', { class: 'palette-row-sub', text: it.hint })
          ]),
          el('span', { class: 'palette-row-go dir-arrow', 'aria-hidden': 'true', text: '→' })
        ])
      ]);
      if (it.onAction && it.actionLabel) {
        rowWrap.appendChild(el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: it.actionLabel,
          onClick: () => { closeShell(true); it.onAction(); }
        }));
      }
      listHost.appendChild(rowWrap);
    }
  };

  searchIn.addEventListener('input', draw);
  searchIn.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !isImeComposingEvent(e) && topHit) {
      e.preventDefault();
      closeShell(true);
      topHit.run(searchIn.value.trim());
    }
  });
  draw();

  openSheet({
    title: t('search_jump', 'Find Anything in Splice'),
    subtitle: t('palette_sub', 'Type a plain-English word to pinpoint the exact card or act right away.'),
    bodyNodes: [searchIn, listHost],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });

  requestAnimationFrame(() => searchIn.focus({ preventScroll: true }));
}
