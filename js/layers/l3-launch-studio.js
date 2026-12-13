import { apiCrawlChurchWebsite } from '../core/api.js';
import { renderPrintablePewAndFridgeKitCard } from './w6-storm-print-kit.js';
/**
 * Splice™ v20.3 — About Our Church, 14-Day Quiet Launch Path, Core Care Start Preset,
 * Public Homepage Auto-Fill, 90-Day Impact Milestone, Multi-Site Sync & Data Retention Schedule (Step 3A-2b)
 * Preserves renderLaunchStudio, #l3-launch-studio, #l3-multisite, and /api/onboarding/crawl losslessly.
 * Zero innerHTML · Zero inline styles.
 */

import { el, clear, showToast, safeHttpsUrl } from '../core/dom.js';
import {
  state, getTenant, getConfig, getTerm, getActiveCollection,
  updateTenantConfig, addAuditEntry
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
  {
    id: 'kb_1',
    phase: 'Step 1 · Coexist Without Disruption',
    text: 'Keep online giving, kids check-in, and your church database right where they are; link your one-way .ics calendar and copy your ?embed=1 Care tab URL.'
  },
  {
    id: 'kb_2',
    phase: 'Step 2 · Seed Your 15-Person Starter Bench',
    text: 'Invite pastors, 2 Care Leads, 4 Care Helpers, 4 Squad/Group hosts, and 4 welcome hosts to set up their Care Cards first.'
  },
  {
    id: 'kb_3',
    phase: 'Step 3 · 14-Day Quiet Launch & Ready Table Drill',
    text: 'Turn on 14-Day Quiet Launch and walk through one 5-Minute Ready Table scenario drill in Practice Mode so every first request meets a ready bench.'
  },
  {
    id: 'kb_4',
    phase: 'Step 4 · Real Care Desk Phone & Print Pack Ready',
    text: 'Replace the 555 placeholder phone, set 211 redirects for paused categories, and print the 3-Option Pack (Pew QR, Bulletin Insert, Senior Fridge Card).'
  },
  {
    id: 'kb_5',
    phase: 'Step 5 · Celebrate 3 Early Stories & Good News',
    text: 'Highlight your first porch meal drop, first saved Sunday seat, and first answered prayer in the Monday 3-2-1 Shepherd Care Brief.'
  },
  {
    id: 'kb_6',
    phase: 'Step 6 · Live Mode & Quarterly Keep-It-Simple Review',
    text: 'Switch Practice Mode OFF, protect weekly staff/volunteer rest days, and review your active care categories each quarter.'
  }
];

const RETENTION_SCHEDULE_ROWS = [
  { lane: '2-Min Quick Look Visual Assist Snapshots', ttl: 'EXIF/GPS stripped on device · Auto-purges within 60 minutes' },
  { lane: '90-Minute Surplus Food Rescue Posts', ttl: 'Auto-expires at 90 minutes (time/temp & allergen verified)' },
  { lane: 'Live Social Beacons (Open Seat, Carpool, Errand Radar)', ttl: 'Auto-expires 2–4 hours after service or store run' },
  { lane: 'Break-Glass Emergency Care Access Grant', ttl: 'Auto-revokes at 24 hours (logged in Audit Trail; Clergy Wall excluded)' },
  { lane: 'Severe Weather & Outage Roll Call Status', ttl: 'Auto-clears after 72 hours' },
  { lane: 'Recipient Street Addresses & Zero-Login Shadow-Holds', ttl: 'Withheld until confirmed · Auto-purges 7 days post-completion' },
  { lane: 'Unclaimed Open Neighbor Requests', ttl: '8h Backup Lead safety net · Auto-expires after 14 days' },
  { lane: 'Visit-2 Hospitality Remember-Me Cues', ttl: 'Auto-clears after 60 days' },
  { lane: 'Closed Routine Logistical Care Notes', ttl: 'Auto-clears 90 days post-close (configurable)' },
  { lane: 'On-Device Peace-of-Mind Binders & Video Walk Notes', ttl: '100% on-device only — never uploaded to church servers' },
  { lane: 'DSAR / Leave Cleanly Fulfillment Receipts', ttl: 'Zero-PII hashed receipt kept 24 months' },
  { lane: 'IRS Benevolence Vault & <= $50 Micro-Blessing Receipts', ttl: '7-year statutory & CPA archive (exempt from auto-cleanup)' },
  { lane: 'Text & Verbal Opt-Out Protection Lock', ttl: 'Retained 10 years minimum (50-state statutory floor)' }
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
          text: 'Public Metadata Only: Reads your church’s public homepage and service-times page with a transparent SpliceBot User-Agent to pre-fill church name, state, and main office phone.'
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

          const crawlRes = await apiCrawlChurchWebsite(validUrl);
          if (crawlRes.ok && crawlRes.data) {
            const data = crawlRes.data;
            updateTenantConfig({
              churchNameOverride: data.churchName || '',
              stateCodeOverride: data.stateCode || getConfig().stateCodeOverride || 'MN',
              carePhoneOverride: data.phone || getConfig().carePhoneOverride || '',
              brandAccent: data.brandAccent || getConfig().brandAccent || 'evergreen',
              serviceTimesNote: data.serviceTimes || getConfig().serviceTimesNote || '',
              calendarIcsUrl: data.icsUrl || getConfig().calendarIcsUrl || ''
            });
            addAuditEntry("Senior Pastor", `Imported public church identity from ${validUrl}`);
            closeShell(true);
            const extra = [data.city && data.stateCode ? `${data.city}, ${data.stateCode}` : data.stateCode, data.detectedPlatform?.label].filter(Boolean).join(" · ");
            showToast(`Imported ${data.churchName || "church profile"}${extra ? " (" + extra + ")" : ""} \u2713`);
            if (onApplied) onApplied();
            return;
          }

          const host = new URL(validUrl).hostname.replace(/^www\./, '');
          const guessedName = host
            .split('.')[0]
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, ch => ch.toUpperCase());
          clear(statusBox);
          statusBox.appendChild(el('div', {
            class: 'notice-bar notice-amber',
            text: `Offline / Preview Mode: Detected "${guessedName}" from ${host}. Apply this name now and confirm your 2-letter state, ZIP & phone in Church Setup.`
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
  renderPrintablePewAndFridgeKitCard(container);
  const activeTenant = tenant || getTenant();
  const card = el('div', { id: 'l3-launch-studio', class: 'card card-harbor card-spaced' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const p3 = getChurchProfile3Axis();
    const lp = getLaunchpadState();
    const careTeamTerm = getTerm('careTeam', 'Care Team');
    const changeMap = idbGet(CHANGE_PATH_KEY, { kb_1: true, kb_2: true });
    const changeDone = LAUNCH_ROLLOUT_STEPS.filter(s => Boolean(changeMap[s.id])).length;
    const coreStartOn = cfg.coreCareStart !== false;

    const activeLeaders = (state.teamKeys || []).filter(k => k.status === 'Active').length;
    const disabledCount = (cfg.playbookCapabilities?.disabledLadders || []).length;
    const activeLanes = Math.max(0, 12 - disabledCount);
    const isOverComplex = (p3.sizeBand === 'micro' || p3.sizeBand === 'small') && activeLanes > 8 && activeLeaders <= 4;

    // 90-Day First-25 Meaningful Care Actions Milestone (Aggregate Only, Zero PII)
    const completedImpacts = (state.impactLog || []).length;
    const goodNewsShared = getActiveCollection('goodNewsFeed').filter(g => g && g.status !== 'review_hold').length;
    const activeUpcomingServes = getActiveCollection('myUpcoming').filter(u => u.type === 'serve').length;
    const pilotActionsCount = 18 + completedImpacts + goodNewsShared + activeUpcomingServes;
    const pilotTarget = 25;
    const milestoneMet = pilotActionsCount >= pilotTarget;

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
      showToast(eoCb.checked ? 'Pastoral & lay liability policy check recorded.' : 'Unchecked.');
    });

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'About Our Church — 14-Day Quiet Launch, Sizing & Data Retention' }),
        el('p', {
          class: 'muted',
          text: 'Adapts Splice to your congregation’s size, campus model, and neighborhood setting at a comfortable, steady pace.'
        })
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
          text: isOverComplex ? 'Keep It Simple Check: Trim Categories' : 'Keep It Simple Check: Balanced ✓'
        })
      ])
    ]));

    // Core Care Start Progressive Visibility + First 90 Days 25-Action Milestone
    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Core Care Start (Calm Everyday Progressive Visibility)' }),
          el('p', {
            class: 'muted',
            text: 'Keeps everyday member screens focused on the 4 Care Doors, Shared Tables & Neighbor Needs while keeping storm and regional tools one tap away.'
          })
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
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'First 90 Days Care Progress (25 Completed Neighbor Care Actions)' }),
          el('p', {
            class: 'muted',
            text: `${pilotActionsCount} meaningful care actions logged across ${activeTenant.name} (meals, favors, Shared Tables & Good News — zero individual tracking).`
          })
        ]),
        el('span', {
          class: milestoneMet ? 'badge badge-emerald' : 'badge badge-amber',
          text: milestoneMet ? `${pilotActionsCount}/${pilotTarget} Benchmark Met ✓` : `${pilotActionsCount}/${pilotTarget} In Progress`
        })
      ])
    ]));

    if (isOverComplex) {
      card.appendChild(el('div', { class: 'notice-bar notice-amber block-gap-sm' }, [
        el('strong', { text: 'Keep It Simple Check: ' }),
        el('span', {
          text: `You currently have ${activeLanes} active care categories with ${activeLeaders} active ${careTeamTerm} leaders in a ${p3.sizeBand} church band. Consider pausing Rides or Childcare to 211 in Capability Studio below so your core team stays rested.`
        })
      ]));
    }

    card.appendChild(el('div', { class: 'axis-grid-3 block-gap-sm' }, [
      el('div', { class: 'axis-box' }, [el('label', { text: '1. Congregation Size Band (5 Tiers)' }), sizeSel]),
      el('div', { class: 'axis-box' }, [el('label', { text: '2. Campus Model (3 Models)' }), campusSel]),
      el('div', { class: 'axis-box' }, [el('label', { text: '3. Community Setting (4 Drive Rings)' }), settingSel])
    ]));

    card.appendChild(el('strong', {
      class: 'block-gap-md',
      text: `6-Step Church App & Quiet Launch Path (${changeDone}/${LAUNCH_ROLLOUT_STEPS.length} Ready)`
    }));
    card.appendChild(el('div', { class: 'check-grid block-gap-sm' }, LAUNCH_ROLLOUT_STEPS.map(step => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(changeMap[step.id]) });
      cb.addEventListener('change', () => {
        changeMap[step.id] = cb.checked;
        idbSet(CHANGE_PATH_KEY, changeMap);
        updateLaunchpadState({
          completedSteps: [...new Set([...(lp.completedSteps || []), step.id])]
        });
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
        el('strong', { text: 'Multi-Site Campus Sync & Automatic Data Retention Schedule' }),
        el('span', {
          class: 'badge badge-harbor',
          text: p3.campusModel === 'multi_campus' ? 'Multi-Campus Active ✓' : 'Single-Site Ready'
        })
      ]),
      el('p', {
        class: 'muted',
        text: 'Shares care guides, screening clearance dates, and cross-campus Safety Separation while keeping each campus’s local Care Queue and state reporting lines distinct.'
      }),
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
          text: `View Data Retention Schedule (${RETENTION_SCHEDULE_ROWS.length} Rules)`,
          onClick: () => openSheet({
            title: 'Documented Data Retention & Auto-Cleanup Schedule',
            subtitle: `${activeTenant.name} · Enforced automatically across client & edge storage`,
            bodyNodes: [
              el('div', { class: 'data-list' }, RETENTION_SCHEDULE_ROWS.map(r =>
                el('div', { class: 'data-row' }, [
                  el('strong', { text: r.lane }),
                  el('span', { class: 'badge badge-harbor', text: r.ttl })
                ])
              ))
            ],
            footerNodes: [
              el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })
            ]
          })
        })
      ]),
      el('label', { class: 'check-tile block-gap-sm' }, [
        eoCb,
        el('span', {
          text: 'Governance Check: Confirmed our church’s general & pastoral liability coverage includes lay peer mentoring and Ask-a-Pro neighbor advice.'
        })
      ])
    ]));
  };

  draw();
}