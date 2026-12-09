/**
 * Splice™ v20.1 — Neighborhood Care Leads & Local Area Check-Ins
 * Trusted neighbors share quick street-level updates (snow drifting, power outages,
 * senior-building access, or local pantry bottlenecks) with zero private home addresses.
 */

import { el, clear, showToast } from '../core/dom.js';
import { getReconLeads, assignReconLead, getReconReports, logReconReport } from '../core/bus.js';

const CONDITIONS = [
  'Snow & Driveway Access',
  'Power or Heat Outage',
  'Senior Building & Sidewalk Check',
  'School, Clinic or Pantry Bottleneck',
  'All Clear & Steady'
];

function badgeClassFor(status) {
  if (status === 'ACTION') return 'badge badge-rose';
  if (status === 'WATCH') return 'badge badge-amber';
  return 'badge badge-emerald';
}

function labelFor(status) {
  if (status === 'ACTION') return 'Needs a Hand';
  if (status === 'WATCH') return 'Watch Closely';
  return 'All Clear';
}

function cleanRoleLabel(rawRole) {
  const txt = String(rawRole || '').trim();
  if (!txt || /area\s*scout/i.test(txt)) return 'Snow & Neighbor Check';
  return txt;
}

export function renderReconPanel({ hostEl, corridors = [], onReportLogged }) {
  let activeCorridorId = null;
  let formMode = null; // 'report' | 'assign'

  function draw() {
    clear(hostEl);
    const leads = getReconLeads();
    const reports = getReconReports();

    const header = el('div', { class: 'recon-header' }, [
      el('div', {}, [
        el('h3', { class: 'recon-title', text: 'Neighborhood Care Leads & Local Updates' }),
        el('p', {
          class: 'muted',
          text: 'Trusted neighbors share quick street-level updates—such as drifted roads, power outages, or senior-building access—without ever recording private home addresses.'
        })
      ])
    ]);

    const grid = el('div', { class: 'recon-grid' }, corridors.map(c => {
      const cid = c.id || c.name;
      const lead = leads[cid];
      const latest = reports.find(r => r.corridorId === cid);
      const status = latest?.status || 'CLEAR';
      const leadRole = cleanRoleLabel(lead?.role);

      const card = el('div', { class: 'recon-card' }, [
        el('div', { class: 'recon-card-top' }, [
          el('strong', { text: c.name || cid }),
          el('span', { class: badgeClassFor(status), text: labelFor(status) })
        ]),
        el('div', {
          class: 'muted recon-meta',
          text: lead
            ? `Neighborhood Care Lead: ${lead.name} (${leadRole})`
            : 'Neighborhood Care Lead: Open Spot'
        }),
        latest
          ? el('p', { class: 'recon-note', text: `${latest.condition}: ${latest.note} (${latest.loggedAt})` })
          : el('p', { class: 'muted recon-note', text: 'No street-level update logged for this area yet.' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Log Area Update',
            onClick: () => {
              activeCorridorId = cid;
              formMode = 'report';
              draw();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: lead ? 'Update Care Lead' : 'Assign Care Lead',
            onClick: () => {
              activeCorridorId = cid;
              formMode = 'assign';
              draw();
            }
          })
        ])
      ]);

      if (activeCorridorId === cid && formMode === 'report') {
        const statusSel = el('select', { class: 'input', 'aria-label': 'Area condition status' }, [
          el('option', { value: 'CLEAR', text: 'All Clear — Steady' }),
          el('option', { value: 'WATCH', text: 'Watch Closely — Developing' }),
          el('option', { value: 'ACTION', text: 'Needs a Hand — Stage Practical Help' })
        ]);
        statusSel.value = status;

        const condSel = el('select', { class: 'input', 'aria-label': 'What are you checking?' }, CONDITIONS.map(cond =>
          el('option', { value: cond, text: cond })
        ));
        const noteInput = el('input', {
          type: 'text',
          class: 'input',
          maxlength: '140',
          placeholder: 'General street or hub note only (e.g., side roads drifted, warming room open)—no home addresses'
        });

        card.appendChild(el('div', { class: 'recon-form' }, [
          statusSel,
          condSel,
          noteInput,
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Save Update ✓',
              onClick: () => {
                logReconReport({
                  corridorId: cid,
                  corridorName: c.name || cid,
                  status: statusSel.value,
                  condition: condSel.value,
                  note: noteInput.value.trim() || `${condSel.value} checked.`,
                  leadName: lead?.name || 'Neighborhood Care Lead'
                });
                activeCorridorId = null;
                formMode = null;
                showToast('Neighborhood update saved.');
                draw();
                if (typeof onReportLogged === 'function') onReportLogged();
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Cancel',
              onClick: () => { activeCorridorId = null; formMode = null; draw(); }
            })
          ])
        ]));
      }

      if (activeCorridorId === cid && formMode === 'assign') {
        const nameInput = el('input', {
          type: 'text',
          class: 'input',
          value: lead?.name || '',
          placeholder: 'First name + last initial (e.g., Marcus T.)'
        });
        const roleInput = el('input', {
          type: 'text',
          class: 'input',
          value: leadRole,
          placeholder: 'Focus (e.g., Snow & Senior Sidewalk Check)'
        });

        card.appendChild(el('div', { class: 'recon-form' }, [
          nameInput,
          roleInput,
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Save Care Lead ✓',
              onClick: () => {
                if (!nameInput.value.trim()) {
                  showToast('Please enter a first name and last initial first.');
                  return;
                }
                assignReconLead(cid, nameInput.value.trim(), cleanRoleLabel(roleInput.value));
                activeCorridorId = null;
                formMode = null;
                showToast('Neighborhood Care Lead saved.');
                draw();
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Cancel',
              onClick: () => { activeCorridorId = null; formMode = null; draw(); }
            })
          ])
        ]));
      }

      return card;
    }));

    hostEl.appendChild(el('div', { id: 'l3-scouts', class: 'recon-panel' }, [header, grid]));
  }

  draw();
}