/**
 * Splice™ v19.6 — 3-Wave Relief Scheduling, Relief Team Lead Pairing (F-083)
 * & 30-Second Post-Wave Playbook Lesson Capture (Q-71).
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  getThreeWavePlans,
  createThreeWavePlan,
  toggleThreeWaveTask,
  getMentorPairings,
  generateMentorMatch
} from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';

const DEBRIEFS_KEY = 'splice_v196_post_wave_debriefs';

const FOCUS_OPTIONS = [
  'Care & Practical Relief',
  'Snow / Access',
  'Meals & Errands',
  'Senior Corridor Check',
  'Table & Follow-Up'
];

function openPostWaveDebriefSheet(plan, onSaved) {
  const workedIn = el('input', {
    class: 'input',
    maxlength: '160',
    placeholder: 'What worked best? (e.g., "Pre-staging 2 snowblowers at the school lot saved 40 mins")'
  });
  const adjustIn = el('input', {
    class: 'input',
    maxlength: '160',
    placeholder: 'What should we adjust next time? (Zero private member names)'
  });

  openSheet({
    title: '30-Second Post-Wave Playbook Debrief',
    subtitle: `${plan.label} · Captures practical lessons for future waves (zero PII)`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Keep debrief notes strictly operational (staging, supplies, timing, partner contacts) — never enter household names or medical details.'
        }),
        el('div', { class: 'field' }, [el('label', { text: '1. What Worked Well?' }), workedIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. One Tweak for Next Time' }), adjustIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Save Playbook Lesson ✓',
        onClick: () => {
          const list = idbGet(DEBRIEFS_KEY, []);
          list.unshift({
            id: `deb_${Date.now()}`,
            planLabel: plan.label,
            worked: workedIn.value.trim() || 'Staged waves prevented helper pileup.',
            adjust: adjustIn.value.trim() || 'None noted',
            date: new Date().toISOString().slice(0, 10)
          });
          idbSet(DEBRIEFS_KEY, list.slice(0, 40));
          closeShell(true);
          showToast('30-second Post-Wave lesson saved to your Outreach Playbooks!');
          if (onSaved) onSaved();
        }
      })
    ]
  });
}

export function renderWaveAndMentorPanel({ hostEl, corridors = [] }) {
  function draw() {
    clear(hostEl);
    const plans = getThreeWavePlans();
    const pairings = getMentorPairings();
    const debriefs = idbGet(DEBRIEFS_KEY, []);

    // --- Section A: 3-Wave Relief Scheduler ---
    const labelInput = el('input', {
      type: 'text',
      class: 'input',
      placeholder: 'Mission / Care Event title (e.g., NW Corridor Winter Storm Relief)'
    });

    const corridorSel = el('select', { class: 'input', 'aria-label': 'Select corridor' }, [
      el('option', { value: 'general', text: 'Corridor: General / Multi-Corridor' }),
      ...corridors.map(c => el('option', { value: c.id || c.name, text: `Corridor: ${c.name || c.id}` }))
    ]);

    const focusSel = el('select', { class: 'input', 'aria-label': 'Select relief focus' }, FOCUS_OPTIONS.map(f =>
      el('option', { value: f, text: `Focus: ${f}` })
    ));

    const dateInput = el('input', {
      type: 'date',
      class: 'input',
      value: new Date().toISOString().slice(0, 10)
    });

    const waveForm = el('div', { class: 'wm-form-grid' }, [
      labelInput,
      corridorSel,
      focusSel,
      dateInput,
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Create 3-Wave Schedule',
        onClick: () => {
          if (!labelInput.value.trim()) {
            showToast('Enter a care event or mission title first.');
            return;
          }
          const selectedCorridor = corridors.find(c => (c.id || c.name) === corridorSel.value);
          createThreeWavePlan({
            label: labelInput.value,
            corridorId: corridorSel.value,
            corridorName: selectedCorridor?.name || 'General / Multi-Corridor',
            focusArea: focusSel.value,
            startDate: dateInput.value
          });
          labelInput.value = '';
          showToast('3-Wave relief schedule created.');
          draw();
        }
      })
    ]);

    const planListEl = el('div', { class: 'wm-plan-list' }, plans.length === 0
      ? [el('p', { class: 'muted wm-empty', text: 'No active 3-Wave schedules yet. Create one above to pace Wave 1 (0–72h), Wave 2 (Days 4–21), and Wave 3 (Days 22–90).' })]
      : plans.map(plan => {
          const waveCols = el('div', { class: 'wm-wave-grid' }, plan.waves.map(w => {
            const waveBadgeClass = w.wave === 1 ? 'badge badge-rose' : w.wave === 2 ? 'badge badge-amber' : 'badge badge-emerald';
            return el('div', { class: 'wm-wave-col' }, [
              el('div', { class: 'wm-wave-head' }, [
                el('strong', { text: `Wave ${w.wave}: ${w.title}` }),
                el('span', { class: waveBadgeClass, text: w.windowLabel })
              ]),
              el('div', { class: 'wm-task-list' }, w.tasks.map(t => {
                const checkBtn = el('button', {
                  type: 'button',
                  class: t.done ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
                  text: t.done ? 'Done ✓' : 'Mark Done',
                  onClick: () => {
                    toggleThreeWaveTask(plan.id, w.wave, t.id);
                    draw();
                  }
                });
                const ownerInput = el('input', {
                  type: 'text',
                  class: 'input wm-owner-input',
                  value: t.assignedTo || '',
                  placeholder: 'Lead / Helper name'
                });
                ownerInput.addEventListener('change', () => {
                  toggleThreeWaveTask(plan.id, w.wave, t.id, ownerInput.value);
                  showToast('Assignment saved.');
                });

                return el('div', { class: 'wm-task-row' }, [
                  el('div', { class: t.done ? 'wm-task-text wm-done' : 'wm-task-text', text: t.text }),
                  el('div', { class: 'wm-task-controls' }, [ownerInput, checkBtn])
                ]);
              }))
            ]);
          }));

          return el('div', { class: 'wm-plan-card' }, [
            el('div', { class: 'wm-plan-top' }, [
              el('div', {}, [
                el('strong', { text: plan.label }),
                el('div', { class: 'muted wm-meta', text: `${plan.corridorName} · ${plan.focusArea} · Created ${plan.createdAt}` })
              ]),
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: '30-Sec Debrief',
                onClick: () => openPostWaveDebriefSheet(plan, draw)
              })
            ]),
            waveCols
          ]);
        })
    );

    const waveSection = el('div', { id: 'l3-waves', class: 'wm-section' }, [
      el('h3', { class: 'wm-title', text: '3-Wave Relief Scheduler (0–72h · Days 4–21 · Days 22–90)' }),
      el('p', {
        class: 'muted',
        text: 'Prevents Week-1 helper pileups and Week-3 drop-offs by pacing immediate relief, sustainment, and long-tail follow-up.'
      }),
      waveForm,
      planListEl,
      debriefs.length
        ? el('div', { class: 'notice-bar block-gap-sm', text: `Latest Post-Wave Lesson (${debriefs[0].planLabel}): ${debriefs[0].worked}` })
        : null
    ].filter(Boolean));

    // --- Section B: Relief Team Lead Pairing ---
    const menteeInput = el('input', {
      type: 'text',
      class: 'input',
      placeholder: 'Helper / Ride-Along name (e.g., Jordan P.)'
    });

    const modeSel = el('select', { class: 'input', 'aria-label': 'Pairing track' }, [
      el('option', { value: '+1 Shadow', text: 'Track: +1 Ride-Along (Learning alongside lead)' }),
      el('option', { value: 'New Helper', text: 'Track: New Helper (Guided onboarding)' })
    ]);

    const matchCorridorSel = el('select', { class: 'input', 'aria-label': 'Pairing corridor' }, [
      el('option', { value: '', text: 'Any Corridor' }),
      ...corridors.map(c => el('option', { value: c.id || c.name, text: c.name || c.id }))
    ]);

    const matchFocusSel = el('select', { class: 'input', 'aria-label': 'Pairing focus' }, FOCUS_OPTIONS.map(f =>
      el('option', { value: f, text: f })
    ));

    const matchForm = el('div', { class: 'wm-form-grid' }, [
      menteeInput,
      modeSel,
      matchCorridorSel,
      matchFocusSel,
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Pair Relief Team Lead',
        onClick: () => {
          if (!menteeInput.value.trim()) {
            showToast('Enter a helper or +1 Ride-Along name first.');
            return;
          }
          const created = generateMentorMatch({
            menteeName: menteeInput.value,
            menteeMode: modeSel.value,
            corridorId: matchCorridorSel.value,
            focusArea: matchFocusSel.value
          });
          if (!created) {
            showToast('No eligible lead available under current Safety Separation rules.');
            return;
          }
          menteeInput.value = '';
          showToast(`Paired ${created.menteeName} with ${created.mentorName}.`);
          draw();
        }
      })
    ]);

    const pairingListEl = el('div', { class: 'wm-pairing-list' }, pairings.length === 0
      ? [el('p', { class: 'muted wm-empty', text: 'No Relief Team Lead pairings generated yet. Enter a helper or +1 Ride-Along above to match with a pace-safe lead.' })]
      : pairings.map(p => el('div', { class: 'wm-pairing-row' }, [
          el('div', {}, [
            el('strong', { text: `${p.menteeName} (${p.menteeMode})  →  ${p.mentorName} (${p.mentorRole})` }),
            el('div', { class: 'muted wm-meta', text: `Focus: ${p.focusArea} · Match Score: ${p.score}/100 · ${p.rationale}` })
          ]),
          el('span', { class: 'badge badge-emerald', text: 'Paired' })
        ]))
    );

    const mentorSection = el('div', { class: 'wm-section' }, [
      el('h3', { class: 'wm-title', text: 'Relief Team Lead Pairing (+1 Ride-Along & New Helpers)' }),
      el('p', {
        class: 'muted',
        text: 'Pairs newer helpers and +1 Ride-Along buddies with seasoned relief leads using corridor fit, skill match, Safety Separation, and pace capacity.'
      }),
      matchForm,
      pairingListEl
    ]);

    hostEl.appendChild(el('div', { class: 'wm-panel' }, [waveSection, mentorSection]));
  }

  draw();
}