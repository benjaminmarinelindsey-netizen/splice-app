import { el, showToast } from '../core/dom.js';
import {
  SPLICE_VERSION, getTenant, getAllTenants, setTenant, setLayer, resetTenantConfig
} from '../core/state.js';
import { API_BASE, apiHealth, apiRollcallStats } from '../core/api.js';
import { openSheet, closeShell } from '../core/shells.js';

export function openFounderOps() {
  const tenant = getTenant();
  const statusBadge = el('span', { class: 'badge', text: 'Checking…' });
  const rollcallBadge = el('span', { class: 'badge', text: 'Idle' });

  const churchSel = el('select', { class: 'select', 'aria-label': 'Active church workspace' },
    getAllTenants().map(t => el('option', { value: t.id, text: `${t.name} (${t.city})`, selected: t.id === tenant.id }))
  );
  churchSel.addEventListener('change', () => {
    setTenant(churchSel.value);
    showToast(`Switched workspace to ${getTenant().name}.`);
  });

  const jumpTo = (layerId, tabId) => {
    setLayer(layerId, tabId);
    closeShell(true);
  };

  openSheet({
    title: `Founder / Ops Mode (v${SPLICE_VERSION}.0)`,
    subtitle: `Active API Base: ${API_BASE || 'Same-Origin (/api/*)'}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Switch Church Workspace (?ops=1 only)' }), churchSel]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Live API Health (/api/health)' }),
          statusBadge
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Rollcall Diagnostics (/api/rollcall)' }),
          rollcallBadge
        ]),
        el('strong', { class: 'block-gap-sm', text: 'Jump Straight to Any Layer Preview' }),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Guest Porch', onClick: () => jumpTo('guest', 'welcome') }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'L1 Member', onClick: () => jumpTo('l1', 'home') }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'L1.5 Care Helper', onClick: () => jumpTo('l15', 'queue') }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'L2 Care Team', onClick: () => jumpTo('l2', 'active') }),
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'L3 Leadership', onClick: () => jumpTo('l3', 'snapshot') })
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Reset Local Config',
        onClick: () => { resetTenantConfig(); showToast('Local church config reset.'); }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })
    ]
  });

  apiHealth().then(res => {
    if (!statusBadge.isConnected) return;
    statusBadge.textContent = res.ok ? 'Online (200 OK)' : `Status ${res.status || 'Offline'}`;
    statusBadge.className = res.ok ? 'badge badge-emerald' : 'badge badge-rose';
  });

  apiRollcallStats(tenant.id).then(res => {
    if (!rollcallBadge.isConnected) return;
    rollcallBadge.textContent = res.ok ? 'Connected ✓' : `Auth / Status ${res.status || 'Offline'}`;
    rollcallBadge.className = res.ok ? 'badge badge-emerald' : 'badge';
  });
}