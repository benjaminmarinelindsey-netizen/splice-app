/**
 * Splice™ v19.8 — About Our Church, Core Care Start Progressive Preset,
 * Multi-Church Onboarding Crawler, Keep It Simple Check, Multi-Site Sync
 * & Documented Data Retention Schedule.
 */

import { el, clear, showToast, safeHttpsUrl } from '../core/dom.js';
import {
  state, getConfig, updateTenantConfig, addAuditEntry
} from '../core/state.js';
import {
  CHURCH_SIZE_BANDS, CAMPUS_MODELS, COMMUNITY_SETTINGS,
  getChurchProfile3Axis, updateChurchProfile3Axis,
  getLaunchpadState, updateLaunchpadState
} from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';

const CHANGE_PATH_KEY = 'splice_v196_kotter_bridges_tribes';
const MULTISITE_KEY = 'splice_v196_multisite_sync';

const LAUNCH_ROLLOUT_STEPS = [
  { id: 'kb_1', phase: 'Step 1 · Letting Go of Clutter', text: 'Name what we are leaving behind: scattered spreadsheets, unreturned texts, and silent volunteer burnout.' },
  { id: 'kb_2', phase: 'Step 2 · Gather a 15-Person Starter Group', text: 'Bring together pastor, 2 deacons, 4 care helpers, 4 group hosts, and 4 greeters to test Splice in Practice Mode.' },
  { id: 'kb_3', phase: 'Step 3 · 14-Day Practice Rehearsal', text: 'Rehearse 4-Door routing and 911/988 red lines in Practice Mode so leaders feel calm before Sunday launch.' },
  { id: 'kb_4', phase: 'Step 4 · Real Phone & Print Pack Ready', text: 'Set your real Care Desk phone, configure 211 redirects for paused lanes, and print the 3-Option Pack for non-smartphone seniors.' },
  { id: 'kb_5', phase: 'Step 5 · Celebrate 3 Early Wins', text: 'Share 3 concrete wins in the 10-Min Huddle (first meal drop, first Open Seat saved, first Shepherd’s Watch check-in).' },
  { id: 'kb_6', phase: 'Step 6 · Sustainable Rhythm', text: 'Switch Practice Mode OFF, review Keep It Simple Check quarterly, and honor Sabbath & defined role terms.' }
];

const RETENTION_SCHEDULE_ROWS = [
  { lane: 'Social Beacons (Open Seat, Carpool, Errand Radar)', ttl: 'Auto-expires 2–4 hours after service/run' },
  { lane: 'Break-Glass Emergency Care Access Grant', ttl: 'Auto-revokes at 24 hours (logged in Audit Trail; Clergy Wall excluded)' },
  { lane: 'Severe Weather Roll Call Status', ttl: 'Auto-clears after 72 hours' },
  { lane: 'Recipient Street Addresses on Favors & Care Pages', ttl: 'Auto-purges 7 days after completion' },
  { lane: 'Unclaimed Open Neighbor Favors', ttl: 'Auto-expires after 14 days (prevents stale asks)' },
  { lane: 'Visit 2 Remember-Me Hospitality Cues', ttl: 'Auto-clears after 60 days' },
  { lane: 'Closed Routine Care Notes', ttl: 'Auto-sunsets 90 days post-close (configurable)' },
  { lane: 'On-Device Family Binders & Living Voices Audio', ttl: '100% on-device only — zero server upload, zero cloud voiceprints' },
  { lane: 'DSAR / Leave Cleanly Fulfillment Receipts', ttl: 'Zero-PII hashed receipt kept 24 months' },
  { lane: 'TCPA SMS Opt-Out Suppression Lock', ttl: 'Retained 10 years minimum (50-state floor)' },
  { lane: 'IRS Benevolence Vault & Level 3/4 Safety Logs', ttl: '7-year statutory & fiduciary lock (exempt from auto-sunset)' }
];

function openOnboardingCrawlerSheet(onApplied) {
  const urlIn = el('input', {
    class: 'input',
    type: 'url',
    placeholder: 'https://www.yourchurch.org (Public homepage only — robots.txt compliant)'
  });
  const statusBox = el('div', { class: 'data-list block-gap-sm' });

  openSheet({
    title: 'Church Website Public Info Auto-Fill',
    subtitle: 'Reads public church homepage metadata only (respects robots.txt · zero private member scraping)',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Crawler Etiquette: Fetches only your church’s public homepage & service-times page with a clear SpliceBot User-Agent to pre-fill church name, city/state, and care phone.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Church Public Website URL (HTTPS)' }), urlIn]),
        statusBox
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Scan Public Homepage →',
        onClick: async () => {
          const validUrl = safeHttpsUrl(urlIn.value);
          if (!validUrl) {
            showToast('Please enter a valid https:// church website URL.');
            return;
          }
          clear(statusBox);
          statusBox.appendChild(el('p', { class: 'muted', text: 'Checking robots.txt and scanning public church identity…' }));

          try {
            const res = await fetch('/api/onboarding/crawl', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: validUrl })
            });
            if (res.ok) {
              const data = await res.json();
              updateTenantConfig({
                churchNameOverride: data.churchName || '',
                stateCodeOverride: data.stateCode || getConfig().stateCodeOverride || 'MN',
                carePhoneOverride: data.phone || getConfig().carePhoneOverride || ''
              });
              addAuditEntry('Senior Pastor', `Imported public church identity from ${validUrl}`);
              closeShell(true);
              showToast(`Imported ${data.churchName || 'church profile'} cleanly!`);
              if (onApplied) onApplied();
              return;
            }
          } catch { /* offline / static preview fallback below */ }

          const host = new URL(validUrl).hostname.replace(/^www\./, '');
          const guessedName = host.split('.')[0].replace(/[-_]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
          clear(statusBox);
          statusBox.appendChild(el('div', {
            class: 'notice-bar notice-amber',
            text: `Offline / Preview Mode: Detected "${guessedName}" from ${host}. Apply this name now and confirm your 2-letter state & phone in Church Setup.`
          }));
          statusBox.appendChild(el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm block-gap-sm',
            text: `Apply "${guessedName}" ✓`,
            onClick: () => {
              updateTenantConfig({ churchNameOverride: guessedName });
              closeShell(true);
              showToast(`Applied church name: ${guessedName}`);
              if (onApplied) onApplied();
            }
          }));
        }
      })
    ]
  });
}

export function renderLaunchStudio(container, tenant, cfg) {
  const card = el('div', { id: 'l3-launch-studio', class: 'card card-harbor card-spaced' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const p3 = getChurchProfile3Axis();
    const lp = getLaunchpadState();
    const changeMap = idbGet(CHANGE_PATH_KEY, { kb_1: true });
    const changeDone = LAUNCH_ROLLOUT_STEPS.filter(s => Boolean(changeMap[s.id])).length;
    const coreStartOn = cfg.coreCareStart !== false;

    const activeLeaders = (state.teamKeys || []).filter(k => k.status === 'Active').length;
    const disabledCount = (cfg.playbookCapabilities?.disabledLadders || []).length;
    const activeLanes = Math.max(0, 12 - disabledCount);
    const isOverComplex = (p3.sizeBand === 'micro' || p3.sizeBand === 'small') && activeLanes > 8 && activeLeaders <= 4;

    const sizeSel = el('select', { class: 'select', 'aria-label': 'Church size band' },
      CHURCH_SIZE_BANDS.map(s => el('option', { value: s.id, text: s.label, selected: p3.sizeBand === s.id }))
    );
    const campusSel = el('select', { class: 'select', 'aria-label': 'Campus model' },
      CAMPUS_MODELS.map(c => el('option', { value: c.id, text: c.label, selected: p3.campusModel === c.id }))
    );
    const settingSel = el('select', { class: 'select', 'aria-label': 'Community setting' },
      COMMUNITY_SETTINGS.map(s => el('option', { value: s.id, text: s.label, selected: p3.setting === s.id }))
    );

    sizeSel.addEventListener('change', () => { updateChurchProfile3Axis({ sizeBand: sizeSel.value }); draw(); });
    campusSel.addEventListener('change', () => { updateChurchProfile3Axis({ campusModel: campusSel.value }); draw(); });
    settingSel.addEventListener('change', () => { updateChurchProfile3Axis({ setting: settingSel.value }); draw(); });

    const eoCb = el('input', { type: 'checkbox', checked: Boolean(cfg.mentoringInsuranceChecked) });
    eoCb.addEventListener('change', () => {
      updateTenantConfig({ mentoringInsuranceChecked: eoCb.checked });
      showToast(eoCb.checked ? 'E&O / pastoral liability policy check recorded.' : 'Unchecked.');
    });

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'About Our Church — Tailored Rollout, Progressive Visibility & Governance' }),
        el('p', { class: 'muted', text: 'Adapts Splice to your 5 Size Bands × 3 Campus Models × 4 Settings with a calm, staged rollout.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: '🌐 Auto-Fill From Church Website',
          onClick: () => openOnboardingCrawlerSheet(draw)
        }),
        el('span', {
          class: isOverComplex ? 'badge badge-amber' : 'badge badge-emerald',
          text: isOverComplex ? 'Keep It Simple Check: Trim Lanes' : 'Keep It Simple Check: Balanced ✓'
        })
      ])
    ]));

    // Core Care Start Progressive Visibility Toggle
    card.appendChild(el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: 'Core Care Start (Calm Everyday Progressive Visibility)' }),
        el('p', { class: 'muted', text: 'Keeps everyday member screens clean and focused on the 4 Care Doors, Shared Tables & Needs while unlocking advanced disaster/network rooms anytime.' })
      ]),
      el('button', {
        type: 'button',
        class: coreStartOn ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
        text: coreStartOn ? 'Core Care Start: ON ✓' : 'Full Toolkit Expanded',
        onClick: () => {
          updateTenantConfig({ coreCareStart: !coreStartOn });
          showToast(!coreStartOn
            ? 'Core Care Start enabled — calm everyday visibility active.'
            : 'Full Church Toolkit expanded across all workspaces.');
          draw();
        }
      })
    ]));

    if (isOverComplex) {
      card.appendChild(el('div', { class: 'notice-bar notice-amber block-gap-sm' }, [
        el('strong', { text: 'Keep It Simple Check: ' }),
        el('span', { text: `You have ${activeLanes} active care lanes with ${activeLeaders} active leaders in a ${p3.sizeBand} church band. Consider routing Rides, Childcare, or Legal/Medical benches to 211 in Capability Studio below so nobody burns out.` })
      ]));
    }

    card.appendChild(el('div', { class: 'axis-grid-3 block-gap-sm' }, [
      el('div', { class: 'axis-box' }, [el('label', { text: '1. Size Band (5 Tiers)' }), sizeSel]),
      el('div', { class: 'axis-box' }, [el('label', { text: '2. Campus Model (3 Models)' }), campusSel]),
      el('div', { class: 'axis-box' }, [el('label', { text: '3. Community Setting (4 Rings)' }), settingSel])
    ]));

    card.appendChild(el('strong', { class: 'block-gap-md', text: `6-Step Healthy Church Launch Path (${changeDone}/${LAUNCH_ROLLOUT_STEPS.length} Ready)` }));
    card.appendChild(el('div', { class: 'check-grid block-gap-sm' }, LAUNCH_ROLLOUT_STEPS.map(step => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(changeMap[step.id]) });
      cb.addEventListener('change', () => {
        changeMap[step.id] = cb.checked;
        idbSet(CHANGE_PATH_KEY, changeMap);
        updateLaunchpadState({ completedSteps: [...new Set([...(lp.completedSteps || []), step.id])] });
        draw();
      });
      return el('label', { class: 'check-tile' }, [
        cb,
        el('span', { text: `${step.phase}: ${step.text}` })
      ]);
    })));

    const multiState = idbGet(MULTISITE_KEY, {
      sharePlaybooks: true,
      shareScreeningStatus: true,
      separateCareQueues: true
    });

    card.appendChild(el('div', { id: 'l3-multisite', class: 'brief-box block-gap-md' }, [
      el('div', { class: 'card-head' }, [
        el('strong', { text: 'Multi-Site & Regional Campus Sync' }),
        el('span', { class: 'badge badge-harbor', text: p3.campusModel === 'multi_campus' ? 'Multi-Campus Active ✓' : 'Ready for Expansion' })
      ]),
      el('p', { class: 'muted', text: 'Shares guides, screening clearance status, and cross-campus Safety Separation while keeping each campus’s local Care Queue & state hotlines distinct.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: multiState.sharePlaybooks ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: multiState.sharePlaybooks ? 'Shared Guides: ON ✓' : 'Shared Guides: OFF',
          onClick: () => {
            multiState.sharePlaybooks = !multiState.sharePlaybooks;
            idbSet(MULTISITE_KEY, multiState);
            draw();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'View Data Retention & E&O Schedule',
          onClick: () => openSheet({
            title: 'Documented Data Retention & Auto-Cleanup Schedule',
            subtitle: `${tenant.name} · Enforced automatically by Splice D1 & Client Storage`,
            bodyNodes: [
              el('div', { class: 'data-list' }, RETENTION_SCHEDULE_ROWS.map(r =>
                el('div', { class: 'data-row' }, [
                  el('strong', { text: r.lane }),
                  el('span', { class: 'badge badge-harbor', text: r.ttl })
                ])
              ))
            ],
            footerNodes: [el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })]
          })
        })
      ]),
      el('label', { class: 'check-tile block-gap-sm' }, [
        eoCb,
        el('span', { text: 'Governance Check: Confirmed our church’s E&O / pastoral liability insurance covers lay mentoring and Ask-a-Pro hospitality.' })
      ])
    ]));
  };

  draw();
}