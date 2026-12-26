/**
 * Splice Together™ v30.2.0 — Neighborhood Concentric Care Rings (Horizon 3 Wave 3C)
 * Implements Buurtzorg-inspired 4-ring natural support mapping (#807-#810):
 *  - Ring 1: Inner Circle (family & close friends)
 *  - Ring 2: Street & Block Neighbors (porch drops, rides, yard help)
 *  - Ring 3: Church Care Team (trained helpers, meals & visit pairs)
 *  - Ring 4: Local Community Bridges (utility grants, 501(r), local aid)
 * Strictly tenant-scoped via v29-storage.js; hospitality logistics only.
 */
import { el, showToast, createAnchoredRow } from './dom.js';
import { openSheet, closeShell } from './shells.js';
import { readV29Json, writeV29Json } from './v29-storage.js';
import { notify } from './state.js';

const RINGS_KEY = 'splice_v302_concentric_rings';

export const CONCENTRIC_RING_DEFS = Object.freeze([
  { id: 'ring1', num: 1, name: 'Ring 1 · Inner Circle', family: 'home', role: 'Close family & trusted friends who already know the household.' },
  { id: 'ring2', num: 2, name: 'Ring 2 · Street & Block Neighbors', family: 'meal', role: 'Nearby neighbors for quick porch drops, trash cans, or rides.' },
  { id: 'ring3', num: 3, name: 'Ring 3 · Church Care Team', family: 'visit', role: 'Screened helpers covering steady meals, hospital rides, or visits.' },
  { id: 'ring4', num: 4, name: 'Ring 4 · Community Bridges', family: 'prayer', role: 'Local utility grants, 501(r) hospital relief, or veteran aid.' }
]);

export function getConcentricRingMaps() {
  return readV29Json(RINGS_KEY, []);
}

export function saveConcentricRingMap({ householdLabel, ring1 = '', ring2 = '', ring3 = '', ring4 = '' } = {}) {
  const cleanLabel = String(householdLabel || '').trim().slice(0, 48);
  if (!cleanLabel) return null;
  const entry = {
    id: 'ring_' + Date.now(),
    householdLabel: cleanLabel,
    rings: {
      ring1: String(ring1 || '').trim().slice(0, 64),
      ring2: String(ring2 || '').trim().slice(0, 64),
      ring3: String(ring3 || '').trim().slice(0, 64),
      ring4: String(ring4 || '').trim().slice(0, 64)
    },
    updatedAt: new Date().toISOString()
  };
  const list = getConcentricRingMaps();
  list.unshift(entry);
  writeV29Json(RINGS_KEY, list.slice(0, 25));
  return entry;
}

export function countActiveRings(mapEntry) {
  if (!mapEntry?.rings) return 0;
  return Object.values(mapEntry.rings).filter(v => String(v || '').trim().length > 0).length;
}

export function openConcentricRingsSheet() {
  const maps = getConcentricRingMaps();

  const wrap = el('div', { class: 'data-list' }, [
    el('div', { class: 'notice-bar', text: 'Build care from the inside out: strengthen natural family and street circles first so pastors and volunteers stay fresh for the long haul. Use first names and neighborhood areas only.' })
  ]);

  // 1. Visual 4-Ring Reference Ledger
  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: 'How the 4 Concentric Care Rings Work' }),
    el('div', { class: 'linen-ledger block-gap-sm' }, CONCENTRIC_RING_DEFS.map(r => createAnchoredRow({
      family: r.family,
      leadStem: r.name,
      title: r.role,
      effort: `Ring ${r.num}`,
      dest: 'none'
    })))
  ]));

  // 2. Quick Household Ring Mapper
  const hhIn = el('input', { class: 'input', type: 'text', placeholder: 'Household first name + area (e.g., Morales Family · West Side)', maxlength: '48' });
  const r1In = el('input', { class: 'input', type: 'text', placeholder: 'Ring 1 · Inner Circle (e.g., Sister Elena nearby)', maxlength: '64' });
  const r2In = el('input', { class: 'input', type: 'text', placeholder: 'Ring 2 · Street Neighbors (e.g., Tom next door for lawn)', maxlength: '64' });
  const r3In = el('input', { class: 'input', type: 'text', placeholder: 'Ring 3 · Church Care Team (e.g., Grace M. meal lead)', maxlength: '64' });
  const r4In = el('input', { class: 'input', type: 'text', placeholder: 'Ring 4 · Community Bridge (e.g., County energy grant)', maxlength: '64' });

  const saveBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber btn-sm',
    text: 'Save Household Care Rings',
    onClick: () => {
      const saved = saveConcentricRingMap({
        householdLabel: hhIn.value,
        ring1: r1In.value,
        ring2: r2In.value,
        ring3: r3In.value,
        ring4: r4In.value
      });
      if (!saved) { showToast('Enter a household first name and area first.'); return; }
      showToast(`Saved ${countActiveRings(saved)}/4 care rings for ${saved.householdLabel}.`);
      openConcentricRingsSheet();
      notify();
    }
  });

  wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
    el('strong', { text: 'Map a Household’s Support Circles' }),
    el('div', { class: 'data-list block-gap-sm' }, [hhIn, r1In, r2In, r3In, r4In]),
    el('div', { class: 'stack-row block-gap-sm' }, [saveBtn])
  ]));

  // 3. Saved Household Ring Maps
  if (maps.length) {
    wrap.appendChild(el('section', { class: 'v30-review-preview block-gap-sm' }, [
      el('strong', { text: `Active Household Ring Maps (${maps.length})` }),
      el('div', { class: 'linen-ledger block-gap-sm' }, maps.slice(0, 6).map(m => {
        const active = countActiveRings(m);
        const summary = [
          m.rings.ring1 ? `R1: ${m.rings.ring1}` : '',
          m.rings.ring2 ? `R2: ${m.rings.ring2}` : '',
          m.rings.ring3 ? `R3: ${m.rings.ring3}` : '',
          m.rings.ring4 ? `R4: ${m.rings.ring4}` : ''
        ].filter(Boolean).join(' · ');
        return createAnchoredRow({
          family: 'home',
          leadStem: m.householdLabel,
          title: summary || 'Tap to add inner-circle and neighbor supports',
          effort: `${active}/4 Rings`,
          status: active >= 2 ? 'active' : 'urgent',
          dest: 'none'
        });
      }))
    ]));
  }

  const closeBtn = el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close Concentric Rings', onClick: () => closeShell(true) });
  openSheet({
    title: 'Neighborhood Care Rings',
    subtitle: 'Four concentric circles of support from close family to local community bridges.',
    bodyNodes: [wrap],
    footerNodes: [closeBtn]
  });
}

if (typeof window !== 'undefined') {
  window.spliceOpenConcentricRings = openConcentricRingsSheet;
  window.spliceGetConcentricRingMaps = getConcentricRingMaps;
}
