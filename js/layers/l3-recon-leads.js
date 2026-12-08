/**
 * Splice™ v19.6 — Area Scouts & Neighborhood Check-Ins
 * Vetted neighborhood scouts log 1-tap ground truth (snow, power, civic hub bottlenecks).
 * Zero private home addresses.
 */

import { el, clear, showToast } from '../core/dom.js';
import { getReconLeads, assignReconLead, getReconReports, logReconReport } from '../core/bus.js';

const CONDITIONS = [
  'Snow / Driveway Access',
  'Power / Heat Outage',
  'Senior Neighborhood Check',
  'Civic Hub Bottleneck',
  'All Clear / Steady'
];

function badgeClassFor(status) {
  if (status === 'ACTION') return 'badge badge-rose';
  if (status === 'WATCH') return 'badge badge-amber';
  return 'badge badge-emerald';
}

function labelFor(status) {
  if (status === 'ACTION') return 'Action Needed';
  if (status === 'WATCH') return 'Watch Closely';
  return 'All Clear';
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
        el('h3', { class: 'recon-title', text: 'Area Scouts & Neighborhood Check-Ins' }),
        el('p', {
          class: 'muted',
          text: 'Trusted neighborhood scouts verify local conditions (snow drifting, power outages, civic hub bottlenecks). Zero private home addresses.'
        })
      ])
    ]);

    const grid = el('div', { class: 'recon-grid' }, corridors.map(c => {
      const cid = c.id || c.name;
      const lead = leads[cid];
      const latest = reports.find(r => r.corridorId === cid);
      const status = latest?.status || 'CLEAR';

      const card = el('div', { class: 'recon-card' }, [
        el('div', { class: 'recon-card-top' }, [
          el('strong', { text: c.name || cid }),
          el('span', { class: badgeClassFor(status), text: labelFor(status) })
        ]),
        el('div', {
          class: 'muted recon-meta',
          text: lead ? `Area Scout: ${lead.name} (${lead.role})` : 'Area Scout: Unassigned'
        }),
        latest
          ? el('p', { class: 'recon-note', text: `${latest.condition}: ${latest.note} (${latest.loggedAt})` })
          : el('p', { class: 'muted recon-note', text: 'No neighborhood check logged yet.' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Log Check-In',
            onClick: () => {
              activeCorridorId = cid;
              formMode = 'report';
              draw();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: lead ? 'Change Scout' : 'Assign Scout',
            onClick: () => {
              activeCorridorId = cid;
              formMode = 'assign';
              draw();
            }
          })
        ])
      ]);

      if (activeCorridorId === cid && formMode === 'report') {
        const statusSel = el('select', { class: 'input', 'aria-label': 'Neighborhood status' }, [
          el('option', { value: 'CLEAR', text: 'All Clear — Steady' }),
          el('option', { value: 'WATCH', text: 'Watch Closely — Monitor' }),
          el('option', { value: 'ACTION', text: 'Action Needed — Stage Help' })
        ]);
        statusSel.value = status;

        const condSel = el('select', { class: 'input', 'aria-label': 'Condition type' }, CONDITIONS.map(cond =>
          el('option', { value: cond, text: cond })
        ));
        const noteInput = el('input', {
          type: 'text',
          class: 'input',
          placeholder: 'Neighborhood-level note only (e.g., roads drifted, 0 snowblowers staged)...'
        });

        card.appendChild(el('div', { class: 'recon-form' }, [
          statusSel,
          condSel,
          noteInput,
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Save Check-In',
              onClick: () => {
                logReconReport({
                  corridorId: cid,
                  corridorName: c.name || cid,
                  status: statusSel.value,
                  condition: condSel.value,
                  note: noteInput.value || `${condSel.value} verified.`,
                  leadName: lead?.name || 'Area Scout'
                });
                activeCorridorId = null;
                formMode = null;
                showToast('Neighborhood check-in logged.');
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
          value: lead?.role || 'Area Scout',
          placeholder: 'Focus (e.g., Snow & Access Check)'
        });

        card.appendChild(el('div', { class: 'recon-form' }, [
          nameInput,
          roleInput,
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Save Area Scout',
              onClick: () => {
                if (!nameInput.value.trim()) {
                  showToast('Enter an Area Scout name first.');
                  return;
                }
                assignReconLead(cid, nameInput.value, roleInput.value);
                activeCorridorId = null;
                formMode = null;
                showToast('Area Scout assigned.');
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