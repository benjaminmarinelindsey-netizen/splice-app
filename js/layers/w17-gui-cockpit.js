import { compactifySheetMountToVisualTabs } from './w18-visual-micro-sheets.js';
/**
 * Splice™ v24.5.0 — Elevated Option 4 Spatial GUI Cockpit Engine
 * Replaces congested multi-paragraph card stacks across Layers 1.5, 2, 3, Together & My House with:
 *  1. 4-Tile Status Pulse (neutral warm linen, state-only color dots, scroll-condensing CSS)
 *  2. Max 3 Strict 2-Line Inset Priority Rows (0 rows when blankSlateMode is active)
 *  3. 2-Column Tactile GUI Tile Grid (Icon + 2-3 Word Name + 4-6 Word Outcome + ⓘ Anchored Popover + Bottom Sheet)
 *  4. Adaptive "Compact Tiles" toggle, Mentoring & Walking Partners sheet, Portable Snowbird Switcher & Blank-Slate Reset
 */
import { el, clear, showToast, announce, renderPreAttentiveBadge } from '../core/dom.js';
import { copyTextReliable } from '../core/webview-safe-io.js';
import { state, getTenant, getConfig, updateTenantConfig, pushCareQueueItem, saveProfileSilent, setLayer, setTab, setSpace, notify, resetCurrentMemberProfile } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';
import { clearOfflineQueueAll } from '../core/offline-queue.js';
import {
  DISABILITY_ACCESS_TAGS, DUAL_CHURCH_ROSTER_KEY,
  extractPortableHouseholdPassport, switchActiveSeasonalChurch,
  isBlankSlateActive, executeSpliceResetOrBlankTemplate
} from '../services/portable-passport-reset.js';

const COMPACT_TILES_KEY = 'splice_v2450_compact_gui_tiles';
const MENTORING_PAIRS_KEY = 'splice_v2450_mentoring_requests';
let _popoverSeq = 0;

export function isCompactTilesEnabled() {
  return Boolean(state.lowOverwhelm || idbGet(COMPACT_TILES_KEY, false));
}

export function toggleCompactTiles() {
  const next = !Boolean(idbGet(COMPACT_TILES_KEY, false));
  idbSet(COMPACT_TILES_KEY, next);
  notify();
  return next;
}

// Registry so Left-Rail, Mobile Jump Bar, Tours & Ctrl+K can open any GUI Tile's Bottom Sheet by DOM ID
const _tileOpenerById = new Map();
export function openRegisteredGuiTileById(anchorId) {
  const fn = _tileOpenerById.get(String(anchorId || ''));
  if (typeof fn === 'function') {
    fn();
    return true;
  }
  return false;
}

export function renderStatusPulseStrip(container, tiles = []) {
  if (!container || !Array.isArray(tiles) || !tiles.length) return;
  const strip = el('div', { class: 'gui-pulse-strip' },
    tiles.slice(0, 5).map(t => {
      const toneCls = t.tone ? ` pulse-tone-${t.tone}` : '';
      const iconElNode = (typeof Node !== 'undefined' && t.icon instanceof Node)
        ? el('span', { class: 'gui-pulse-icon', 'aria-hidden': 'true' }, [t.icon])
        : el('span', { class: 'gui-pulse-icon', 'aria-hidden': 'true', text: t.icon || '•' });
      const node = el('button', {
        type: 'button',
        class: `gui-pulse-tile${toneCls}`,
        onClick: () => { if (typeof t.onClick === 'function') t.onClick(); }
      }, [
        el('div', { class: 'gui-pulse-top' }, [
          iconElNode,
          el('strong', { class: 'gui-pulse-value', text: String(t.value ?? '0') })
        ]),
        el('span', { class: 'gui-pulse-label', text: t.label || '' })
      ]);
      return node;
    })
  );
  container.appendChild(strip);
}

export function renderTwoLinePriorityList(container, {
  heading = 'Today’s Priority Shortlist',
  rows = [],
  emptyTitle = 'All Clear Right Now',
  emptyHint = 'Zero urgent items waiting — open any tool tile below whenever needed.',
  emptyActionLabel = '',
  onEmptyAction = null
} = {}) {
  if (!container) return;
  const blank = isBlankSlateActive();
  const visibleRows = blank ? rows.filter(r => !r.isDemoSeed) : rows;

  const wrap = el('div', { class: 'gui-inset-group' });
  wrap.appendChild(el('div', { class: 'gui-shelf-head' }, [
    el('h2', { class: 'gui-shelf-title', text: heading }),
    el('button', {
      type: 'button',
      class: 'chip-btn chip-compact',
      'aria-pressed': String(isCompactTilesEnabled()),
      text: isCompactTilesEnabled() ? 'Tile Hints: Off' : 'Tile Hints: On',
      onClick: () => {
        const compact = toggleCompactTiles();
        showToast(compact ? 'Compact Tiles enabled — hints hidden ✓' : 'Tile Hints enabled ✓');
      }
    })
  ]));

  if (!visibleRows.length) {
    wrap.appendChild(el('div', { class: 'gui-empty-row' }, [
      el('div', {}, [
        el('strong', { text: emptyTitle }),
        el('p', { class: 'muted', text: emptyHint })
      ]),
      emptyActionLabel && typeof onEmptyAction === 'function'
        ? el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: emptyActionLabel, onClick: onEmptyAction })
        : null
    ]));
    container.appendChild(wrap);
    return;
  }

  const list = el('div', { class: 'gui-row-list' });
  for (const r of visibleRows.slice(0, 4)) {
    const rowBtn = el('button', {
      type: 'button',
      class: 'gui-two-line-row',
      id: r.id || null,
      onClick: () => { if (typeof r.onClick === 'function') r.onClick(); }
    }, [
      el('span', { class: 'gui-row-icon', 'aria-hidden': 'true', text: r.icon || '•' }),
      el('span', { class: 'gui-row-main' }, [
        el('strong', { class: 'gui-row-title', text: r.title || '' }),
        el('span', { class: 'gui-row-meta', text: r.meta || '' })
      ]),
      r.pill ? el('span', { class: `badge ${r.pillClass || 'badge-harbor'}`, text: r.pill }) : null,
      el('span', { class: 'gui-row-chevron', 'aria-hidden': 'true', text: '›' })
    ]);
    list.appendChild(rowBtn);
  }
  wrap.appendChild(list);
  container.appendChild(wrap);
}

function restoreStashedBackgroundTileIds() {
  if (typeof document === "undefined" || !document.querySelectorAll) return;
  for (const node of document.querySelectorAll("[data-gui-stashed-id]")) {
    const orig = node.getAttribute("data-gui-stashed-id");
    if (orig && !document.getElementById(orig)) node.id = orig;
    node.removeAttribute("data-gui-stashed-id");
  }
}
if (typeof document !== "undefined") {
  if (!globalThis.__spliceW17ShellBound) { globalThis.__spliceW17ShellBound = true; const _w17ShellClosedBound = true; void _w17ShellClosedBound; document.addEventListener("splice:shell-closed", restoreStashedBackgroundTileIds); }
}

export function openMountedComponentSheet({ title, orientation = '', renderFn, detent = 'full', wideView = false, skipAutoTabs = false, hideDefaultDone = false, siblingLanes = [], activeLaneId = '' }) {
  restoreStashedBackgroundTileIds();
  const mountBox = el('div', { class: wideView ? 'gui-sheet-mount gui-sheet-mount-wide' : 'gui-sheet-mount', ...(skipAutoTabs ? { 'data-vms-skip-tabs': '1' } : {}) });
  if (Array.isArray(siblingLanes) && siblingLanes.length > 1) {
    const laneStrip = el("nav", { class: "gui-sheet-lane-strip block-gap-sm", "aria-label": "Switch tool in this section" },
      siblingLanes.map(ln => el("button", {
        type: "button",
        class: "chip-btn chip-compact" + (ln.id === activeLaneId ? " is-active" : ""),
        "aria-current": ln.id === activeLaneId ? "true" : null,
        text: (ln.icon ? (ln.icon + " ") : "") + ln.title,
        onClick: () => { if (typeof ln.open === "function") ln.open(); }
      }))
    );
    mountBox.appendChild(laneStrip);
  }
  if (orientation) {
    mountBox.appendChild(el("div", { class: "notice-bar notice-emerald block-gap-end", text: orientation }));
  }
  const contentBox = el('div', { class: 'data-list' });
  mountBox.appendChild(contentBox);
  if (typeof renderFn === 'function') {
    renderFn(contentBox);
    compactifySheetMountToVisualTabs(mountBox);
  }
  if (typeof document !== "undefined" && contentBox.querySelectorAll) {
    const mainEl = document.getElementById("mainView");
    for (const inner of contentBox.querySelectorAll("[id]")) {
      if (!inner.id || !mainEl?.querySelector) continue;
      const bgHit = mainEl.querySelector(`#${globalThis.CSS?.escape ? globalThis.CSS.escape(inner.id) : inner.id}`);
      if (bgHit && bgHit !== inner) {
        bgHit.setAttribute("data-gui-stashed-id", bgHit.id);
        bgHit.removeAttribute("id");
      }
    }
  }
  openSheet({
    title,
    subtitle: '',
    detent: wideView ? 'full' : 'auto',
    bodyNodes: [mountBox],
    footerNodes: hideDefaultDone
      ? [el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })]
      : [el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })]
  });
  if (wideView) {
    const panel = mountBox.closest?.(".shell-panel");
    if (panel) panel.classList?.add?.("is-wide-view");
  }
}

function inferTileVisualMeta(tile) {
  const txt = ((tile.title || '') + ' ' + (tile.hint || '') + ' ' + (tile.icon || '')).toLowerCase();
  let tone = tile.tone || '';
  let shape = tile.shape || '';
  if (!tone) {
    if (/quiet|alert|pass|calendar|reminder|timer|hour|bell|🔔|🪪/.test(txt)) tone = 'amber';
    else if (/walk|thanks|mentor|peace|faith|prayer|meal|neighbor|table|group|🌿|💌|💚|🤝|☕/.test(txt)) tone = 'emerald';
    else if (/storm|doctor|access|fridge|ride|route|shield|check|care|🔦|♿|🩺/.test(txt)) tone = 'harbor';
    else tone = 'slate';
  }
  if (!shape) {
    if (/privacy|exit|binder|storm|safety|lock|guard|shield|🔒|🗂|🔦|🛡/.test(txt)) shape = 'shield';
    else if (/walk|thanks|mentor|peace|faith|prayer|neighbor|group|🌿|💌|💚|🤝|☕/.test(txt)) shape = 'circle';
    else shape = 'square';
  }
  return { tone, shape };
}

export function renderGuiTileShelf(container, { shelfTitle = 'Tools & Workflows', tiles = [], layout = 'auto' } = {}) {
  if (!container || !Array.isArray(tiles) || !tiles.length) return;
  const compact = isCompactTilesEnabled();
  const useDuoSlim = layout === 'duo-slim';
  const section = el('div', { class: `gui-tile-section${compact ? ' is-compact' : ''}` });
  section.appendChild(el('h2', { class: 'gui-shelf-title', text: shelfTitle }));

  const grid = el('div', { class: useDuoSlim ? 'gui-tile-grid is-duo-slim' : 'gui-tile-grid is-2x2-smart' });
  const overflowGrid = el('div', { class: 'gui-tile-grid is-2x2-smart block-gap-sm' });
  let overflowCount = 0;
  const siblingLaneDefs = [];
  for (let tileIdx = 0; tileIdx < tiles.length; tileIdx++) {
    const tile = tiles[tileIdx];
    const isFeatured = useDuoSlim && tileIdx < 2;
    const isSlimRow = useDuoSlim && tileIdx >= 2;
    const { tone, shape } = inferTileVisualMeta(tile);
    const popId = `gui_pop_${++_popoverSeq}`;
    const triggerOpen = () => {
      if (typeof tile.onOpen === 'function') {
        tile.onOpen();
      } else if (typeof tile.renderSheet === 'function') {
        openMountedComponentSheet({
          title: tile.sheetTitle || tile.title,
          orientation: tile.info || tile.hint || '',
          renderFn: tile.renderSheet,
          wideView: Boolean(tile.wideView),
          skipAutoTabs: Boolean(tile.skipAutoTabs ?? true),
          siblingLanes: siblingLaneDefs,
          activeLaneId: tile.id || String(tileIdx)
        });
      }
    };

    siblingLaneDefs.push({ id: tile.id || String(tileIdx), icon: tile.icon || '', title: tile.title, open: triggerOpen });
    if (tile.id) _tileOpenerById.set(tile.id, triggerOpen);
    if (Array.isArray(tile.aliasIds)) {
      for (const aid of tile.aliasIds) _tileOpenerById.set(aid, triggerOpen);
    }

    const glyphWell = tile.icon
      ? el('span', {
          class: 'gui-tile-glyph-well',
          'data-tile-tone': tone,
          'data-tile-shape': shape,
          'aria-hidden': 'true',
          text: String(tile.icon)
        })
      : renderPreAttentiveBadge(tile.icon, { title: tile.title, className: 'gui-tile-icon' });

    const mainBtn = el('button', {
      type: 'button',
      class: 'gui-tile-btn',
      onClick: triggerOpen
    }, isSlimRow
      ? [
          el('div', { class: 'gui-tile-top' }, [glyphWell]),
          el('div', { class: 'gui-tile-copy' }, [
            el('strong', { class: 'gui-tile-title', text: tile.title }),
            !compact && tile.hint ? el('span', { class: 'gui-tile-hint', text: tile.hint }) : null
          ]),
          tile.badge ? el('span', { class: `badge ${tile.badgeClass || 'badge-harbor'}`, text: tile.badge }) : null,
          el('span', { class: 'gui-tile-chevron', 'aria-hidden': 'true', text: '›' })
        ]
      : [
          el('div', { class: 'gui-tile-top' }, [
            glyphWell,
            tile.badge ? el('span', { class: `badge ${tile.badgeClass || 'badge-harbor'}`, text: tile.badge }) : null
          ]),
          el('strong', { class: 'gui-tile-title', text: tile.title }),
          !compact && tile.hint ? el('span', { class: 'gui-tile-hint', text: tile.hint }) : null
        ]
    );

    const infoText = tile.info || tile.hint || tile.title;
    const popEl = el('div', {
      id: popId,
      class: 'gui-tile-popover',
      popover: 'auto'
    }, [
      el('strong', { text: tile.title }),
      el('p', { text: infoText })
    ]);

    const infoBtn = el('button', {
      type: 'button',
      class: 'gui-tile-info-btn',
      'aria-label': `What is ${tile.title}?`,
      commandfor: popId,
      command: 'toggle-popover',
      text: 'ⓘ',
      onClick: e => {
        e.stopPropagation();
        // Fallback for older embedded WebViews without native commandfor
        if ((typeof HTMLButtonElement === 'undefined' || !('commandForElement' in HTMLButtonElement.prototype)) && typeof popEl.togglePopover === 'function') {
          try {
            const openNow = popEl.togglePopover();
            infoBtn.setAttribute("aria-expanded", String(Boolean(openNow)));
          } catch {}
        }
      }
    });

    const cell = el('div', {
      class: 'gui-tile-cell' + (isFeatured ? ' is-featured-tile' : (isSlimRow ? ' is-slim-row' : '')),
      id: tile.id || null,
      dataset: { guiTile: 'true' }
    }, [
      mainBtn,
      infoBtn,
      popEl,
      // Hidden anchor aliases so every Left-Rail / Tour / Canonical Ledger DOM ID resolves in 0ms
      ...(Array.isArray(tile.aliasIds) ? tile.aliasIds.map(aid => el('span', { id: aid, class: 'sr-only-anchor', 'aria-hidden': 'true' })) : [])
    ]);

    if (layout === "auto" && tiles.length > 4 && tileIdx >= 4) {
      overflowGrid.appendChild(cell);
      overflowCount += 1;
    } else {
      grid.appendChild(cell);
    }
  }

  section.appendChild(grid);
  if (overflowCount > 0) {
    section.appendChild(el("details", { class: "v285-drawer gui-more-tiles-drawer block-gap-xs" }, [
      el("summary", { class: "v285-drawer-summary", text: "More in " + shelfTitle + " (" + overflowCount + ")" }),
      overflowGrid
    ]));
  }
  container.appendChild(section);
}

// ============================================================================
// A. Mentoring & Walking Partners Card / Sheet (Lives Under Together -> Tables & Mentoring)
// ============================================================================
export function renderMentoringAndWalkingPartnersTile(container) {
  if (!container) return;
  const saved = idbGet(MENTORING_PAIRS_KEY, []);
  const lanes = [
    { id: 'marriage_parenting', label: 'Marriage & Young-Family Season Walking Partner' },
    { id: 'faith_new_believer', label: 'Everyday Bible Reading & New-Believer Companion' },
    { id: 'career_trade_budget', label: 'First Job, Trade Craft or Household Budget Mentor' },
    { id: 'grief_caregiver_peer', label: 'Grief or Caregiving Road Companion' }
  ];

  renderGuiTileShelf(container, {
    shelfTitle: '1-on-1 Mentoring & Walking Partners',
    tiles: [
      {
        id: 'l1-together-mentoring',
        icon: '🧭',
        title: 'Find a Mentor',
        hint: '90-day coffee walking partner',
        badge: saved.length ? `${saved.length} Active` : '',
        info: 'Connects you for a low-pressure 90-day coffee or project rhythm with a seasoned church member (peer Biblical encouragement, not clinical therapy).',
        onOpen: () => {
          const laneSel = el('select', { class: 'select', 'aria-label': 'Choose mentoring area' },
            lanes.map(l => el('option', { value: l.id, text: l.label }))
          );
          const noteIn = el('input', { class: 'input', maxlength: '110', placeholder: 'Optional: Preferred day or coffee/walk preference…' });
          const ageCb = el('input', { type: 'checkbox', checked: true });
          openSheet({
            title: 'Connect With a 90-Day Mentoring Partner',
            subtitle: 'Relational 1-on-1 encouragement around real tables — matched quietly by your Care Lead.',
            bodyNodes: [
              el('div', { class: 'data-list' }, [
                el('div', { class: 'field' }, [el('label', { text: 'Key Question · Area You Would Enjoy Walking Through' }), laneSel]),
                el('div', { class: 'field' }, [el('label', { text: 'Optional — Timing or Coffee Preference' }), noteIn]),
                el('label', { class: 'check-tile' }, [
                  ageCb,
                  el('span', { text: 'I am 18+ and understand this is peer Biblical mentoring (not clinical counseling) with an easy 90-day check-in.' })
                ])
              ])
            ],
            footerNodes: [
              el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: 'Request Warm Introduction ✓',
                onClick: () => {
                  if (!ageCb.checked) { showToast('Please confirm the 18+ peer mentoring note first.'); return; }
                  const picked = lanes.find(x => x.id === laneSel.value)?.label || 'Mentoring Partner';
                  const cur = idbGet(MENTORING_PAIRS_KEY, []);
                  idbSet(MENTORING_PAIRS_KEY, [{ lane: picked, at: 'Today' }, ...cur].slice(0, 10));
                  pushCareQueueItem({ label: `Mentoring Introduction Requested: ${picked}`, tier: 'Relational Mentoring Match', category: 'care' });
                  closeShell(true);
                  notify();
                  showToast('Sent to your Care Lead for a warm 1-on-1 introduction ✓');
                }
              })
            ]
          });
        }
      },
      {
        id: 'l1-together-offer-mentor',
        icon: '🌱',
        title: 'Offer to Mentor',
        hint: 'Walk alongside one neighbor',
        badge: state.profile?.willingToMentor ? 'Active ✓' : '',
        badgeClass: 'badge-emerald',
        info: 'Lets your pastor & Care Lead know you are open to grabbing coffee once or twice a month with someone walking a road you know well.',
        onOpen: () => {
          const next = !Boolean(state.profile?.willingToMentor);
          state.profile.willingToMentor = next;
          saveProfileSilent();
          notify();
          showToast(next ? 'Marked open to 1-on-1 mentoring on My House ✓' : 'Paused mentoring introductions for this season.');
        }
      }
    ]
  });
}

// ============================================================================
// B. Portable Snowbird / Seasonal Dual-Church Switcher + Disability Access Card (My House Tab 1)
// ============================================================================
export function renderPortableChurchAndDisabilityAccessBar(container) {
  if (!container) return;
  const tenant = getTenant();
  const roster = idbGet(DUAL_CHURCH_ROSTER_KEY, {
    homeChurch: { slug: tenant.id || 'westbridge', name: tenant.name || 'Home Church' },
    seasonalChurch: { slug: 'palm-harbor-fellowship', name: 'Seasonal / Winter Church' },
    activeSlot: 'home'
  });
  const accessSet = new Set(state.profile?.disabilityAccessTags || []);

  renderGuiTileShelf(container, {
    shelfTitle: 'Seasonal Churches & Accessibility Comforts',
    tiles: [
      {
        id: 'l1-portable-snowbird-switcher',
        icon: '🌴',
        title: 'Two-Church Pass',
        hint: roster.activeSlot === 'seasonal' ? `Visiting: ${roster.seasonalChurch.name}` : 'Take Splice to winter church',
        badge: roster.activeSlot === 'seasonal' ? 'Visiting' : 'Home',
        badgeClass: roster.activeSlot === 'seasonal' ? 'badge-amber' : 'badge-emerald',
        info: 'Snowbirds, traveling nurses, college students & military TDY families can carry their skills, allergies, and comfort boundaries to a second congregation while keeping private pastoral notes & background screenings safely walled off.',
        onOpen: () => openPortableDualChurchSheet()
      },
      {
        id: 'l1-blind-mobility-access',
        icon: '♿',
        title: 'Sunday & Visit Access',
        hint: accessSet.size ? `${accessSet.size} accommodation(s) active` : 'Blind, low-vision, mobility & loop',
        badge: accessSet.size ? `${accessSet.size} Set` : '',
        badgeClass: 'badge-emerald',
        info: 'Lets greeters, table hosts, and drivers prepare 18pt+ large-print/digital bulletins, sighted-guide arms, zero-step seating, or T-coil hearing-loop seats ahead of time.',
        onOpen: () => openDisabilityAccommodationsSheet()
      }
    ]
  });
}

function openPortableDualChurchSheet() {
  const tenant = getTenant();
  const curRoster = idbGet(DUAL_CHURCH_ROSTER_KEY, {
    homeChurch: { slug: tenant.id || 'westbridge', name: tenant.name || 'Home Church' },
    seasonalChurch: { slug: 'palm-harbor-fellowship', name: 'Palm Harbor Fellowship (Winter)' },
    activeSlot: 'home'
  });
  const slugIn = el('input', { class: 'input', maxlength: '48', value: curRoster.seasonalChurch?.name || '', placeholder: 'Seasonal / Visiting Church Name (e.g., Chapel by the Sea)' });

  openSheet({
    title: 'Portable Household Passport (Snowbirds & Seasonal Travelers)',
    subtitle: 'Carry your skills, allergies & boundaries between your Home Church and Seasonal Church without re-typing.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Privacy & Screening Firewall: Your skills, allergies, and comfort preferences travel with you. Private Pastor Notes and Care Fund records never cross churches, and youth/sensitive screening displays as Reference Only until your host church verifies local state clearance.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Seasonal, Winter, Campus or TDY Church Name' }), slugIn]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: curRoster.activeSlot === 'home' ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: `🏠 Active: ${curRoster.homeChurch.name}`,
            onClick: () => {
              switchActiveSeasonalChurch({ role: 'home' });
              closeShell(true);
              notify();
              showToast(`Switched active porch to Home Church (${curRoster.homeChurch.name}) ✓`);
            }
          }),
          el('button', {
            type: 'button',
            class: curRoster.activeSlot === 'seasonal' ? 'btn btn-amber btn-sm' : 'btn btn-harbor btn-sm',
            text: '🌴 Switch to Seasonal Church',
            onClick: () => {
              const name = slugIn.value.trim() || 'Seasonal Visiting Church';
              const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36);
              const res = switchActiveSeasonalChurch({ targetChurchSlug: slug, targetChurchName: name, role: 'seasonal_visiting' });
              closeShell(true);
              notify();
              showToast(`Switched to ${res.activeChurchName} — Portable Passport applied (${res.screeningDisplayAtTarget}) ✓`);
            }
          })
        ]),
        el('div', { class: 'data-row wp-check-row block-gap-sm' }, [
          el('div', {}, [
            el('strong', { text: 'Winter Church Not Using Splice Yet?' }),
            el('p', { class: 'muted', text: 'Share a warm 1-page pastor overview link so your seasonal church can launch in 2 minutes.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Copy Pastor Intro Link',
            onClick: () => copyTextReliable('https://www.splicetogether.com/?go=porch', { toastMsg: 'Copied warm Splice introduction link for your seasonal church pastor ✓' })
          })
        ])
      ])
    ],
    footerNodes: [el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })]
  });
}

function openDisabilityAccommodationsSheet() {
  const host = el('div', { class: 'data-list' });
  const draw = () => {
    clear(host);
    const cur = new Set(state.profile?.disabilityAccessTags || []);
    for (const tag of DISABILITY_ACCESS_TAGS) {
      const cb = el('input', { type: 'checkbox', checked: cur.has(tag.id) });
      cb.addEventListener('change', () => {
        if (cb.checked) cur.add(tag.id); else cur.delete(tag.id);
        state.profile.disabilityAccessTags = [...cur];
        saveProfileSilent();
      });
      host.appendChild(el('label', { class: 'check-tile' }, [cb, el('span', { text: tag.label })]));
    }
  };
  draw();
  openSheet({
    title: 'Blind, Low-Vision, Mobility & Hearing Accommodations',
    subtitle: 'Shared quietly only with your Sunday welcome host, table leader, or confirmed ride helper.',
    bodyNodes: [host],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Save Accommodations ✓',
        onClick: () => {
          try { navigator.storage?.persist?.(); } catch {}
          closeShell(true);
          notify();
          showToast('Saved accessibility preferences to My House & Portable Passport ✓');
        }
      })
    ]
  });
}

// ============================================================================
// C. Trial Reset & Blank Real-Church Template Sheet (Care Desk + Practice Ribbon)
// ============================================================================
export function openResetAndBlankTemplateSheet() {
  const blankNow = isBlankSlateActive();
  openSheet({
    title: 'Reset Practice Trial or Start a Blank Church Template',
    subtitle: 'Wipe test clicks after a trial run, or clear all sample rows to launch with your real congregation.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: '👤 Reset My Member Profile Only (Keep Church Setup)' }),
            el('p', { class: 'muted', text: 'Clears your personal My House skills, care notes, upcoming test shifts, and form drafts on this device while keeping your imported church name, colors, and Desk settings.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Reset Member Only',
            onClick: () => {
              resetCurrentMemberProfile({ reopenWelcome: false });
              closeShell(true);
              showToast('Member profile & My House answers cleared (church setup preserved) ✓');
            }
          })
        ]),
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: '🔄 1. Reset Practice Demo (Fresh Walkthrough)' }),
            el('p', { class: 'muted', text: 'Clears every test click, claimed stop, and temporary note on this device and restores a crisp untouched Meadowbrook demo.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Reset Demo Now',
            onClick: async () => {
              await clearOfflineQueueAll().catch(() => {});
              executeSpliceResetOrBlankTemplate({ mode: 'reset_demo' });
              closeShell(true);
              showToast('Practice Demo restored to a clean, untouched state ✓');
            }
          })
        ]),
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: blankNow ? '📋 2. Blank Church Template Active (0 Sample Rows) ✓' : '📋 2. Start Blank Church Template (0 Sample Rows)' }),
            el('p', { class: 'muted', text: 'Removes all sample names, demo bills, and starter queues so your real church starts on a clean production slate.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Zero Out to Blank Slate',
            onClick: async () => {
              await clearOfflineQueueAll().catch(() => {});
              executeSpliceResetOrBlankTemplate({ mode: 'blank_template' });
              closeShell(true);
              showToast('Zeroed out all sample rows — your church is now on a clean Blank Template ✓');
            }
          })
        ])
      ])
    ],
    footerNodes: [el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })]
  });
}