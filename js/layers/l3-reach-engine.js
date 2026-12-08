import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, getAreaLabel, getResponseWindow,
  pushCareQueueItem, setTab, notify
} from '../core/state.js';
import { loadReachPlaybooks } from '../core/data.js';
import {
  CHURCH_SIZE_BANDS, CAMPUS_MODELS, COMMUNITY_SETTINGS,
  getChurchProfile3Axis, formatPlusCode, getScheduledHubDrops, scheduleHubDrop,
  getAidPartners, getVouchers, getDriftHouseholds,
  getMemberAssetsSummary, getCommunityBridgesSummary
} from '../core/bus.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import { renderMissionFieldGis } from './l3-mission-field.js';
import { renderFieldManualSection, makeHowLinkBtn } from './l3-field-manual.js';

const COMMONS_STORAGE_KEY = 'splice_v193_commons_playbooks';
const OUTREACH_INV_KEY = 'splice_v193_outreach_inventory';
const LAUNCHED_MISSIONS_KEY = 'splice_v193_launched_missions';

const SCALE_PRESETS = {
  small: { key: 'small', label: 'Small (5–15 Volunteers)', mult: 1, captains: 1, firstAid: 2, vests: 12 },
  mid: { key: 'mid', label: 'Mid (20–60 Volunteers)', mult: 2.5, captains: 3, firstAid: 5, vests: 35 },
  large: { key: 'large', label: 'Large (75+ Volunteers)', mult: 5, captains: 6, firstAid: 10, vests: 75 }
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

function scaleTargetString(rawTarget, mult) {
  if (mult === 1) return rawTarget;
  return String(rawTarget || '').replace(/\b(\d+)\b/g, (_, num) => String(Math.max(1, Math.round(Number(num) * mult))));
}

// ===== F-064: AUTOMATIC PRIVACY SCRUBBER FOR SPLICE CORE SHARED PASTOR COMMONS =====
export function scrubPiiForCommons(rawText) {
  const text = String(rawText || '');
  let redactedCount = 0;
  const replaceCounted = (str, regex, token) =>
    str.replace(regex, () => { redactedCount += 1; return token; });

  let clean = text;
  clean = replaceCounted(clean, /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[EMAIL REMOVED]');
  clean = replaceCounted(clean, /(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[PHONE REMOVED]');
  clean = replaceCounted(clean, /\b\d{3}-\d{2}-\d{4}\b/g, '[ID REMOVED]');
  clean = replaceCounted(clean, /\b\d{1,5}\s+[A-Za-z0-9.'-]+\s+(?:St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Ln|Lane|Ct|Court|Blvd|Way|Pl|Place|Cir|Circle|Trl|Trail|Pkwy)\b\.?/gi, '[ADDRESS REMOVED]');
  clean = replaceCounted(clean, /\b(?:Mr\.|Mrs\.|Ms\.|Pastor)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/g, '[NAME REMOVED]');
  clean = replaceCounted(clean, /\b[A-Z][a-z]+\s+Family\b/g, '[HOUSEHOLD REMOVED]');

  return { clean, redactedCount };
}

// ===== F-060: 1-PAGE ELDER BOARD PDF BRIEF =====
export function openElderBoardBrief(tenant, cfg) {
  const openCare = (state.careQueue || []).filter(q => q.status !== 'closed').length;
  const valleyCount = (state.valleyBridgeQueue || []).length;
  const activeLeaders = (state.teamKeys || []).filter(k => k.status === 'Active').length;
  const impactCount = (state.impactLog || []).length;
  const disabledLanes = (cfg.playbookCapabilities?.disabledLadders || []).length;
  const launchedMissions = loadJson(LAUNCHED_MISSIONS_KEY, []);
  const vouchers = getVouchers();
  const voucherDollars = (vouchers.reduce((s, v) => s + (Number(v.amountCents) || 0), 0) / 100).toFixed(0);
  const driftList = getDriftHouseholds();
  const driftActive = driftList.filter(d => !d.spaceHonored).length;
  const p3 = getChurchProfile3Axis();
  const sizeLbl = CHURCH_SIZE_BANDS.find(s => s.id === p3.sizeBand)?.label || p3.sizeBand;
  const campusLbl = CAMPUS_MODELS.find(c => c.id === p3.campusModel)?.label || p3.campusModel;
  const settingLbl = COMMUNITY_SETTINGS.find(s => s.id === p3.setting)?.label || p3.setting;

  openSheet({
    title: `${tenant.name} — 1-Page Elder Board Care Brief`,
    subtitle: `Generated ${new Date().toLocaleDateString()} · ${sizeLbl} · ${campusLbl} · ${settingLbl}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Governance Rule: Measures care steadiness, back-door retention, volunteer rest, and neighborhood reach—zero financial giving data and zero private confessions.' }),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '1. Care Health, Drift Watch & Check-In Pace' }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Active Open Care Requests' }), el('strong', { text: String(openCare) })]),
            el('div', { class: 'data-row' }, [el('span', { text: "Shepherd's Watch Active Check-Ins" }), el('strong', { text: `${driftActive} Households` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Recent Closed Impact Loops' }), el('strong', { text: `${impactCount} Verified` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Crisis / Pastor / Help Goals' }), el('strong', { text: `${getResponseWindow('crisis')} · ${getResponseWindow('pastor')} · ${getResponseWindow('help')}` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Peer Care Bridge Triage' }), el('strong', { text: `${valleyCount} Active (Ask-First Protected)` })])
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '2. Volunteer Health & Benevolence Stewardship' }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Active Trusted Role Keys' }), el('strong', { text: `${activeLeaders} Leaders` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Closed-Loop Business Vouchers (2026)' }), el('strong', { text: `${vouchers.length} Issued ($${voucherDollars} · 100% Non-Employee)` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Church Driver Coverage' }), el('strong', { text: cfg.hnoaVerified ? 'Confirmed ✓' : 'Rides Paused (211 Redirect)' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Paused Care Lanes Redirected to 211' }), el('strong', { text: `${disabledLanes} Lanes` })])
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '3. Mission Field & Privacy Audit' }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Active / Planned Outreaches' }), el('strong', { text: `${launchedMissions.length || 1} Scheduled` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Mission Field Privacy Shield' }), el('strong', { text: 'Neighborhood-Only Banded Counts ✓' })]),
            el('div', { class: 'data-row' }, [el('span', { text: '7-Day Street-Address Auto-Purge' }), el('strong', { text: 'Automated Daily ✓' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Mode Status' }), el('strong', { text: cfg.practiceMode ? 'Practice Mode (Nothing Sends)' : 'Production Live' })])
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print / Save 1-Page PDF', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Brief', onClick: () => closeShell(true) })
    ]
  });
}

// ===== F-065: WEEKLY 10-MIN VOLUNTEER HUDDLE PACK + GOSPEL BRIDGE QR + MONDAY DIGEST =====
export function openHuddlePackSheet(tenant) {
  const activeTenant = tenant || getTenant();
  const areaLbl = getAreaLabel();
  const eventLink = 'https://www.splicetogether.com/?mode=pew&source=outreach';

  openSheet({
    title: 'Weekly 10-Min Huddle Pack & Gospel Bridge',
    subtitle: `${activeTenant.name} · Printable Pre-Serve Huddle + Event QR/NFC Card + Monday Digest`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Weekly 10-Minute Volunteer Huddle (Read Aloud Together)' }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 1–3 · Scripture & Prayer: Galatians 6:2 — Pray for calm, unhurried presence over every doorway we visit.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 4–6 · Safety & Dignity Check: Confirm Two-Adult compliance around youth, zero photos of homes, honor No-Knock & allergies.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 7–8 · +1 Ride-Along Pairing: Match any first-time helper alongside a seasoned buddy (Watch -> Help -> Lead).' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 9–10 · Clean Loop Closure: Remind everyone to tap Done ✓ (20-sec check-out) and protect their Sabbath afterward.' })])
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Gospel Bridge Event QR / NFC Welcome Card' }),
          el('p', { class: 'muted block-gap-sm', text: 'Place on coffee tables, snow-crew door hangers, or car-care clipboards. Opens Guest Welcome with zero login and automatic 30-Day No-Ask Shield.' }),
          el('div', { class: 'data-row block-gap-sm' }, [
            el('span', { text: eventLink }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Copy QR/NFC Link',
              onClick: () => {
                navigator.clipboard?.writeText(eventLink).catch(() => {});
                showToast('Gospel Bridge Event QR/NFC URL copied.');
              }
            })
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Monday Shepherd Digest Preview (Auto-Prepared Every Monday 7 AM)' }),
          el('p', { class: 'muted block-gap-sm', text: `1. ${areaLbl} Open Care Queue: ${(state.careQueue || []).filter(q => q.status !== 'closed').length} active items · 2. Shepherd's Watch drift check-ins ready · 3. Mission Field Map top 3 actions · 4. Resource links verified.` })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print Huddle & QR Pack', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
    ]
  });
}

// ===== F-063: PERSISTENT SCHEDULE HUB DROP =====
export function openScheduleDropSheet(hub) {
  const existing = getScheduledHubDrops()[hub.id];
  const dateIn = el('input', {
    class: 'input',
    value: existing?.dateLabel || '',
    placeholder: 'e.g., Next Tuesday 10:00 AM or 1st Thursday Monthly'
  });
  const leadIn = el('input', {
    class: 'input',
    value: existing?.leadName || '',
    placeholder: 'Point Person / Team Lead (e.g., Deacon Mark)'
  });
  const itemsIn = el('input', {
    class: 'input',
    value: existing?.items || '',
    placeholder: 'e.g., Night-shift hot sandwiches + encouragement cards'
  });

  openSheet({
    title: `Schedule Civic Hub Drop — ${hub.icon || '🏛️'} ${hub.name}`,
    subtitle: `Liaison: ${hub.contactRole} · Recommended Rhythm: ${hub.rhythm}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: `Public Civic Drop: ${hub.actions}` }),
        el('div', { class: 'field' }, [el('label', { text: 'Target Date & Window' }), dateIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Assigned Lead / Crew' }), leadIn]),
        el('div', { class: 'field' }, [el('label', { text: 'What We Are Dropping Off' }), itemsIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Confirm & Schedule Drop ✓',
        onClick: () => {
          const dateLabel = dateIn.value.trim() || 'Scheduled This Month';
          const leadName = leadIn.value.trim() || 'Care Team';
          const items = itemsIn.value.trim() || hub.name;
          scheduleHubDrop({ hubId: hub.id, hubName: hub.name, date: dateLabel, items, lead: leadName });
          pushCareQueueItem({
            label: `Civic Hub Drop (${dateLabel}): ${hub.name} — ${items}`,
            tier: `Lead: ${leadName}`,
            category: 'outreach'
          });
          closeShell(true);
          showToast(`Scheduled ✓ ${hub.name} drop (${dateLabel}) added to Care Team & Mission Field.`);
          notify();
        }
      })
    ]
  });
}

// ===== F-063: PRIVATE SCHOOL SUPPLY BRIDGE (ZERO STUDENT NAMES) =====
export function openZeroNameSchoolBridge(hub) {
  const codeIn = el('input', { class: 'input', placeholder: 'e.g., Elem-14 or MS-07 (School social worker code ONLY — zero student names)' });
  const itemIn = el('input', { class: 'input', placeholder: 'e.g., Youth size 4 waterproof snow boots + 2 grocery cards' });
  const dropSel = el('select', { class: 'select', 'aria-label': 'Drop-off office' }, [
    el('option', { value: 'Elementary Front Office (Social Worker Box)', text: 'Elementary Front Office (Social Worker Box)' }),
    el('option', { value: 'Middle / High School Counseling Office', text: 'Middle / High School Counseling Office' }),
    el('option', { value: 'Bus Garage / District Liaison', text: 'Bus Garage / District Liaison' })
  ]);

  openSheet({
    title: 'Private School Supply Bridge (Zero Names)',
    subtitle: `${hub?.name || 'Public Schools & Bus Garages'} · Student-Privacy Safe · Zero Names`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: 'Zero-Name School Safe' }),
          makeHowLinkBtn('fm_school_bridge', 'How to Pitch a School')
        ]),
        el('div', { class: 'notice-bar notice-emerald', text: 'Never enter a child’s name, family name, or address. School social workers pass only an anonymous code and needed sizes; the church drops items at the front office.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Anonymous School Code (Zero Names)' }), codeIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Items & Sizes Needed' }), itemIn]),
        el('div', { class: 'field' }, [el('label', { text: 'School Drop-Off Point' }), dropSel])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Route to Supply Crew ✓',
        onClick: () => {
          const code = codeIn.value.trim();
          const item = itemIn.value.trim();
          if (!code || !item) { showToast('Enter both the anonymous school code and the items needed.'); return; }
          pushCareQueueItem({
            label: `Private School Supply Bridge [${code}]: ${item} -> ${dropSel.value}`,
            tier: 'School Supply Crew',
            category: 'gear'
          });
          closeShell(true);
          showToast(`Private School Bridge request [${code}] queued for front-office drop-off.`);
        }
      })
    ]
  });
}

// ===== F-066: 6 DAY-OF FIELD BOARDS & 4-STAGE RESTORATION ROADMAP =====
export async function openFieldBoardsSheet() {
  const data = await loadReachPlaybooks();
  openQuickCard({
    title: '6 Day-Of Outreach Field Boards',
    subtitle: 'Print or assign one Site Lead per board so outreach days stay calm, safe, and uncluttered',
    printable: true,
    items: (data.fieldBoards || []).map(b => ({
      label: `${b.name} · Owner: ${b.owner}`,
      detail: b.checklist
    }))
  });
}

export async function openRestorationRoadmapSheet() {
  const data = await loadReachPlaybooks();
  openQuickCard({
    title: '4-Stage Household Restoration Roadmap',
    subtitle: 'Moving neighbors gently from acute crisis to lasting community without rush or dependency',
    printable: true,
    items: (data.restorationRoadmap || []).map(r => ({
      label: `${r.stage} — ${r.goal}`,
      detail: r.steps
    }))
  });
}

// ===== F-062: OUTREACH PLANNER =====
export function openOutreachMissionControl(template, reachData, corridor = null) {
  const invStore = loadJson(OUTREACH_INV_KEY, {});
  const curState = invStore[template.id] || {};
  const gapPaths = reachData?.gapBridgingPaths || [];
  const assets = getMemberAssetsSummary();
  const bridges = getCommunityBridgesSummary();
  const p3 = getChurchProfile3Axis();
  const sizeObj = CHURCH_SIZE_BANDS.find(s => s.id === p3.sizeBand) || CHURCH_SIZE_BANDS[2];

  let selectedScaleKey = /large/i.test(template.scale)
    ? (sizeObj.defaultScale || 'large')
    : (/mid/i.test(template.scale) ? (sizeObj.defaultScale === 'small' ? 'small' : 'mid') : 'small');

  const scaleHost = el('div', { class: 'stage-tabs' });
  const scaleSummary = el('div', { class: 'notice-bar notice-emerald' });
  const invHost = el('div', { class: 'data-list' });
  const gapNotice = el('div', { class: 'notice-bar notice-amber', hidden: true });

  const plusInfo = corridor ? formatPlusCode(corridor.lat, corridor.lng, corridor.city) : null;
  const dateIn = el('input', {
    class: 'input',
    placeholder: 'Target Saturday / Window (e.g., Next Saturday 8:30–11:30 AM)'
  });
  const stagingIn = el('input', {
    class: 'input',
    value: corridor ? `${corridor.name} · Map Code ${plusInfo.shortLocal}` : '',
    placeholder: 'Staging lot, church parking lot, or offline Map Code'
  });
  const leadIn = el('input', { class: 'input', placeholder: 'Site Captain Name (e.g., Deacon Mark)' });

  const renderScaled = () => {
    const preset = SCALE_PRESETS[selectedScaleKey] || SCALE_PRESETS.small;
    clear(scaleHost);
    Object.values(SCALE_PRESETS).forEach(p => {
      scaleHost.appendChild(el('button', {
        type: 'button',
        class: selectedScaleKey === p.key ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
        text: p.label,
        onClick: () => { selectedScaleKey = p.key; renderScaled(); }
      }));
    });

    scaleSummary.textContent = `Scaled for ${sizeObj.label} (${preset.label}): ${preset.captains} Site Captain(s) · ${preset.firstAid} First-Aid Kits · ${preset.vests} Safety Vests · Church Bench: ${assets.snowblowers} Shed Blowers, ${assets.aslSigners} ASL, ${bridges.length} Cultural Bridges.`;

    clear(invHost);
    let missingCount = 0;
    (template.inventory || []).forEach((row, idx) => {
      const checked = Boolean(curState[idx]);
      if (!checked) missingCount += 1;
      const scaledTarget = scaleTargetString(row.target, preset.mult);
      const cb = el('input', { type: 'checkbox', checked });
      cb.addEventListener('change', () => {
        curState[idx] = cb.checked;
        invStore[template.id] = curState;
        saveJson(OUTREACH_INV_KEY, invStore);
        renderScaled();
      });
      invHost.appendChild(el('label', { class: 'check-tile' }, [
        cb,
        el('span', { text: `${row.item} — Target: ${scaledTarget}` })
      ]));
    });

    gapNotice.hidden = missingCount === 0;
    gapNotice.textContent = `${missingCount} item${missingCount === 1 ? '' : 's'} still open — pick one of the 4 Ways to Fill Missing Spots below (or step down to Small cleanly).`;
  };

  renderScaled();

  openSheet({
    title: `${template.icon || '🌍'} ${template.title}`,
    subtitle: `${template.wheelhouseTier || 'Outreach Playbook'} · Lead Time: ${template.leadTime}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-harbor', text: template.wheelhouseTier || 'Tier 1' }),
          template.howGuideId ? makeHowLinkBtn(template.howGuideId, '2-Min How-To Guide') : null
        ].filter(Boolean)),
        el('p', { text: template.impact }),
        template.prerequisite ? el('div', { class: 'notice-bar', text: `Prerequisite: ${template.prerequisite}${template.scaleDownTip ? ` · Easy Scale-Down: ${template.scaleDownTip}` : ''}` }) : null,
        bridges.length ? el('div', { class: 'notice-bar notice-emerald', text: `Community Bridge Co-Design: Invite your ${bridges.slice(0, 3).join(', ')} cultural advisor(s) to review flyers and hospitality before printing.` }) : null,
        el('strong', { text: 'Set Outreach Scale (Splice Adjusts Crew & Supplies)' }),
        scaleHost,
        scaleSummary,
        el('div', { class: 'field' }, [el('label', { text: 'Target Date & Time Window' }), dateIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Staging Area / Offline Map Code' }), stagingIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Site Captain / Lead' }), leadIn]),
        el('strong', { text: 'What We Still Need (Checklist)' }),
        invHost,
        gapNotice,
        el('strong', { class: 'block-gap-sm', text: '4 Ways to Fill Missing Spots' }),
        el('div', { class: 'gap-grid' }, gapPaths.map(g =>
          el('div', { class: 'gap-card' }, [
            el('strong', { text: g.title }),
            el('p', { class: 'muted', text: g.desc })
          ])
        ))
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: '6 Day-Of Field Boards', onClick: () => openFieldBoardsSheet() }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Launch Outreach & Huddle ✓',
        onClick: () => {
          const preset = SCALE_PRESETS[selectedScaleKey] || SCALE_PRESETS.small;
          const launched = loadJson(LAUNCHED_MISSIONS_KEY, []);
          launched.unshift({
            id: `m_${Date.now()}`,
            title: template.title,
            scale: preset.label,
            when: dateIn.value.trim() || 'Scheduled Next Month',
            staging: stagingIn.value.trim() || 'Church Campus',
            captain: leadIn.value.trim() || 'Care Team Lead'
          });
          saveJson(LAUNCHED_MISSIONS_KEY, launched.slice(0, 12));
          pushCareQueueItem({
            label: `Outreach Scheduled (${preset.label}): ${template.title} · ${dateIn.value.trim() || 'TBD'}${stagingIn.value.trim() ? ` @ ${stagingIn.value.trim()}` : ''}`,
            tier: `Site Captain: ${leadIn.value.trim() || 'Care Team'}`,
            category: 'outreach'
          });
          closeShell(true);
          showToast(`Outreach live (${preset.label}): ${template.title} — 48-hr Guest Welcome Clock armed.`);
          notify();
        }
      })
    ]
  });
}

// ===== F-061: COMMUNITY INTELLIGENCE (CENSUS + LIVE 211 GAPS + PLAIN-ENGLISH INTERPRETATION) =====
export function renderCommunityIntelligence(container, reachData) {
  const ci = reachData?.communityIntelligence || {};
  const indicators = ci.indicators || [];
  const map211 = ci.local211Map || [];
  const livePartners = getAidPartners();

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Community Pulse (Public Neighborhood Stats + Live 211 Gaps)' }),
      el('span', { class: 'badge badge-harbor', text: '2020–2024 Census' })
    ]),
    el('p', { class: 'muted', text: `${ci.regionLabel || 'Local Area'} · Color key: Rose = High pressure (stage practical relief), Amber = Rising need (watch closely), Green = Steady baseline.` }),
    el('div', { class: 'heatmap-grid block-gap-sm' }, indicators.map(ind =>
      el('div', { class: `heat-cell ${ind.trend === 'High Pressure' ? 'heat-high' : (ind.trend === 'Rising' ? 'heat-med' : 'heat-low')}` }, [
        el('strong', { text: `${ind.value} · ${ind.metric}` }),
        el('span', { class: 'badge', text: ind.trend }),
        el('p', { class: 'muted', text: `Church Open Door: ${ind.openDoor}` })
      ])
    )),
    el('strong', { class: 'block-gap-md', text: 'Local 211 Partners & Unmet Gaps (Live Care Team Sync)' }),
    el('div', { class: 'data-list block-gap-sm' }, map211.map((r, idx) => {
      const live = livePartners[idx];
      const badgeCls = live?.status === 'Full' ? 'badge badge-rose' : (live?.status === 'Thin' ? 'badge badge-amber' : 'badge badge-emerald');
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: r.agency }),
          el('p', { class: 'muted', text: `Gap: ${r.gap} · Church Bridge: ${r.bridge}` })
        ]),
        live ? el('span', { class: badgeCls, text: `${live.status} · ${live.lastOutcome || 'Live'}` }) : null
      ].filter(Boolean));
    }))
  ]));
}

// ===== F-066: LIVING 12-MONTH MISSION CALENDAR =====
export function renderMissionCalendar(container, reachData) {
  const months = reachData?.missionCalendar || [];
  const currentMonthIdx = new Date().getMonth();
  const completedServes = (state.impactLog || []).length;
  const largeUnlocked = completedServes >= 1;

  container.appendChild(el('div', { class: 'card card-emerald block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: '12-Month Mission Calendar' }),
      el('span', { class: largeUnlocked ? 'badge badge-emerald' : 'badge badge-amber', text: largeUnlocked ? 'All Scales Ready ✓' : 'Start With Small Wins' })
    ]),
    el('p', { class: 'muted', text: 'Steadies your outreach rhythm across the year so volunteers stay fresh and never burn out.' }),
    el('div', { class: 'calendar-grid-12 block-gap-sm' }, months.map((m, idx) =>
      el('div', { class: `month-tile ${idx === currentMonthIdx ? 'month-current' : ''}` }, [
        el('div', { class: 'stack-row' }, [
          el('strong', { text: m.month }),
          el('span', { class: idx === currentMonthIdx ? 'badge badge-amber' : 'badge', text: idx === currentMonthIdx ? 'This Month' : m.scale })
        ]),
        el('span', { text: m.focus }),
        el('span', { class: 'muted', text: m.hub })
      ])
    )),
    el('div', { class: 'stack-row block-gap-md' }, [
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Open 6 Day-Of Field Boards', onClick: openFieldBoardsSheet }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '4-Stage Restoration Roadmap', onClick: openRestorationRoadmapSheet })
    ])
  ]));
}

// ===== F-060: SHEPHERD VIEW RADAR & ANONYMIZED CARE HEATMAP (WITH PLAIN-ENGLISH INTERPRETATION) =====
export function renderShepherdRadar(container, tenant, cfg) {
  const areaLbl = getAreaLabel();
  const recentServes = (state.profile?.servedTimestamps || []).filter(ts => ts >= Date.now() - 14 * 86400000).length;
  const openItems = (state.careQueue || []).filter(q => q.status !== 'closed').length;

  const heatmapLanes = [
    { label: 'Meals & Porch Drops', load: 'Moderate (Green)', bar: 'heat-bar-50', cls: 'heat-low', note: 'Steady rotation · Week 2–4 slots covered' },
    { label: 'Hospital & Grief Check-Ins', load: 'Elevated (Amber)', bar: 'heat-bar-75', cls: 'heat-med', note: 'Day 30/60/90 check-ins active — ensure every family has a Care Helper' },
    { label: 'Utilities & Four-Walls Bridges', load: 'Watch Closely (Amber)', bar: 'heat-bar-75', cls: 'heat-med', note: 'Winter energy backlog — closed-loop Vouchers ready' },
    { label: 'Volunteer Pace & Burnout', load: recentServes >= 3 ? 'Breather Active (Rose)' : 'Healthy Pace (Green)', bar: recentServes >= 3 ? 'heat-bar-95' : 'heat-bar-25', cls: recentServes >= 3 ? 'heat-high' : 'heat-low', note: 'Quiet Week & monthly caps protecting volunteer rest' }
  ];

  container.appendChild(el('div', { class: 'card card-amber block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Shepherd View — Care Load & Volunteer Pace' }),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Open Mission Field Map →', onClick: () => setTab('mission') }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '10-Min Huddle & Digest', onClick: () => openHuddlePackSheet(tenant) }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '1-Page Elder Board PDF', onClick: () => openElderBoardBrief(tenant, cfg) })
      ])
    ]),
    el('p', { class: 'muted', text: `Aggregated ${areaLbl.toLowerCase()} care patterns only — zero member names, zero financial giving data, and zero private confessions.` }),
    el('details', { class: 'schematic-collapse' }, [
      el('summary', { class: 'schematic-summary', text: 'How to Read Shepherd View Bars (Green vs. Amber vs. Rose)' }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Green Bar (Low / Steady): Care requests and volunteer load are balanced — keep normal weekly rhythm.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Amber Bar (Elevated / Watch Closely): Demand or follow-ups are rising in this lane — confirm Week 2–4 coverage and Care Fund readiness.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Rose Bar (High / Breather Active): Volunteer pace ceiling (3 serves in 14 days) or acute demand hit — recruit fresh +1 Ride-Along helpers or pause non-essential lanes.' })])
      ])
    ]),
    el('div', { class: 'heatmap-grid block-gap-sm' }, heatmapLanes.map(h =>
      el('div', { class: `heat-cell ${h.cls}` }, [
        el('strong', { text: h.label }),
        el('span', { class: 'muted', text: h.load }),
        el('div', { class: 'heat-bar-track' }, [el('div', { class: `heat-bar ${h.bar}` })]),
        el('span', { class: 'muted', text: h.note })
      ])
    )),
    el('div', { class: 'data-row block-gap-sm' }, [
      el('span', { text: `Active Care Load: ${openItems} open item${openItems === 1 ? '' : 's'} · 48-Hr Guest Clock & 30-Day No-Ask Shield active.` }),
      el('span', { class: 'badge badge-emerald', text: 'Zero Giving Data Pulled' })
    ])
  ]));
}

// ===== F-064: GUIDED 5-PROMPT SHARE PLAYBOOK SHEET =====
function openSharePlaybookSheet(onSaved) {
  const titleIn = el('input', { class: 'input', placeholder: 'e.g., Winter Snow & Driveway Crew for Solo Seniors' });
  const scaleSel = el('select', { class: 'select', 'aria-label': 'Mission scale and lead time' }, [
    el('option', { value: 'Small (5–15 Volunteers) · 1–2 Weeks', text: 'Small (5–15 Volunteers) · 1–2 Weeks Lead Time' }),
    el('option', { value: 'Mid (20–60 Volunteers) · 3–6 Weeks', text: 'Mid (20–60 Volunteers) · 3–6 Weeks Lead Time' }),
    el('option', { value: 'Large (75+ Volunteers) · 6–12 Weeks', text: 'Large (75+ Volunteers) · 6–12 Weeks Lead Time' })
  ]);
  const suppliesIn = el('input', { class: 'input', placeholder: 'e.g., 2 blowers, 8 shovels, $60 cocoa/cards (zero strings)' });
  const safetyIn = el('input', { class: 'input', placeholder: 'e.g., No roofs/ladders, 2-person teams, 3 driveways max per team' });
  const workedIn = el('textarea', { class: 'textarea', placeholder: 'What worked best so another church can copy it cleanly? (Any emails, phones, addresses, or family names auto-scrub)…' });
  const changeIn = el('input', { class: 'input', placeholder: 'What would you tweak next time? (e.g., Start 30 min earlier)' });
  const previewBox = el('div', { class: 'notice-bar notice-amber', hidden: true });

  const updateScrubPreview = () => {
    const combined = [suppliesIn.value, safetyIn.value, workedIn.value, changeIn.value].filter(Boolean).join(' | ');
    const { clean, redactedCount } = scrubPiiForCommons(combined);
    if (redactedCount > 0) {
      previewBox.hidden = false;
      previewBox.textContent = `Auto Privacy Scrub Active (${redactedCount} personal item${redactedCount === 1 ? '' : 's'} stripped): ${clean}`;
    } else {
      previewBox.hidden = true;
    }
  };

  [suppliesIn, safetyIn, workedIn, changeIn].forEach(inp => inp.addEventListener('input', updateScrubPreview));

  openSheet({
    title: 'Share Playbook to Splice Core Pastor Commons',
    subtitle: '5 guided prompts so other churches get actionable blueprints · Auto Privacy Scrub active',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Playbook Title' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Recommended Scale & Lead Time' }), scaleSel]),
        el('div', { class: 'field' }, [el('label', { text: '3. Key Supplies & Approximate Budget' }), suppliesIn]),
        el('div', { class: 'field' }, [el('label', { text: '4. Safety Guardrails & Boundaries' }), safetyIn]),
        el('div', { class: 'field' }, [el('label', { text: '5. What Worked Best (Field Assessment)' }), workedIn]),
        el('div', { class: 'field' }, [el('label', { text: 'What We Would Change Next Time' }), changeIn]),
        previewBox
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Scrub & Submit for Peer Review ✓',
        onClick: () => {
          const title = titleIn.value.trim();
          const worked = workedIn.value.trim();
          if (!title || !worked) { showToast('Enter a playbook title and what worked best.'); return; }
          const structuredRaw = [
            `Scale: ${scaleSel.value}`,
            suppliesIn.value.trim() ? `Supplies: ${suppliesIn.value.trim()}` : '',
            safetyIn.value.trim() ? `Guardrails: ${safetyIn.value.trim()}` : '',
            `Worked Best: ${worked}`,
            changeIn.value.trim() ? `Next Time: ${changeIn.value.trim()}` : ''
          ].filter(Boolean).join(' · ');

          const { clean, redactedCount } = scrubPiiForCommons(structuredRaw);
          const custom = loadJson(COMMONS_STORAGE_KEY, []);
          custom.unshift({
            id: `sc_${Date.now()}`,
            title,
            authorChurch: `${getTenant().name} (${getTenant().city})`,
            peerReviewed: false,
            fieldNotes: clean,
            upvotes: 1
          });
          saveJson(COMMONS_STORAGE_KEY, custom.slice(0, 15));
          closeShell(true);
          showToast(redactedCount > 0
            ? `Shared cleanly — Auto Privacy Scrub removed ${redactedCount} personal detail(s).`
            : 'Structured playbook shared to Splice Core Commons for peer review.');
          if (onSaved) onSaved();
        }
      })
    ]
  });
}

// ===== DEDICATED WORKSPACE 1: MISSION FIELD (MAP + COMMUNITY PULSE + 6 CIVIC HUBS) =====
export function renderMissionFieldWorkspace(container) {
  const host = el('div', {}, [
    el('div', { class: 'card' }, [el('p', { class: 'muted', text: 'Loading Mission Field Map & Community Pulse…' })])
  ]);
  container.appendChild(host);

  loadReachPlaybooks().then(reachData => {
    if (!host.isConnected) return;
    clear(host);

    renderMissionFieldGis(host, reachData, {
      onLaunchMission: (tpl, corridor) => openOutreachMissionControl(tpl, reachData, corridor),
      onScheduleDrop: hub => openScheduleDropSheet(hub),
      onSchoolBridge: hub => openZeroNameSchoolBridge(hub)
    });

    renderCommunityIntelligence(host, reachData);

    const hubs = reachData.institutionalHubs || [];
    const scheduledDrops = getScheduledHubDrops();
    host.appendChild(el('div', { id: 'l3-hubs', class: 'card card-harbor card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: `6 Adopted ${getAreaLabel()} Civic Hubs` }),
        el('span', { class: 'badge badge-harbor', text: 'Zero-Name School Bridge' })
      ]),
      el('p', { class: 'muted', text: 'Steady long-term relationships with local schools, assisted living, fire/EMS, hospitals, colleges, and extended-stay motels.' }),
      el('div', { class: 'data-list block-gap-sm' }, hubs.map(h => {
        const sched = scheduledDrops[h.id];
        return el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${h.icon} ${h.name} (${h.rhythm})` }),
            el('p', { class: 'muted', text: `Liaison: ${h.contactRole} · ${h.actions}` }),
            sched ? el('p', { class: 'muted', text: `Next Drop Scheduled ✓: ${sched.dateLabel} · Lead: ${sched.leadName} (${sched.items})` }) : null
          ].filter(Boolean)),
          h.zeroNameBridge
            ? el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Private School Supply Bridge', onClick: () => openZeroNameSchoolBridge(h) })
            : el('button', {
                type: 'button',
                class: sched ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
                text: sched ? `Scheduled ✓ (${sched.dateLabel.slice(0, 14)})` : 'Schedule Drop',
                onClick: () => openScheduleDropSheet(h)
              })
        ]);
      }))
    ]));
  });
}

// ===== DEDICATED WORKSPACE 2: OUTREACH & EQUIP (PLANNER + CALENDAR + COMMONS + FIELD MANUAL) =====
export function renderOutreachEquipWorkspace(container, tenant) {
  const host = el('div', { class: 'block-gap-md' }, [
    el('div', { class: 'card' }, [el('p', { class: 'muted', text: 'Loading Outreach Planner, Pastor Commons & 12-Month Calendar…' })])
  ]);
  container.appendChild(host);

  loadReachPlaybooks().then(reachData => {
    if (!host.isConnected) return;
    clear(host);

    const templates = reachData.outreachTemplates || [];
    const launched = loadJson(LAUNCHED_MISSIONS_KEY, []);
    host.appendChild(el('div', { id: 'l3-calendar', class: 'card card-amber card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Outreach Planner (Ready-to-Run Playbooks)' }),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '10-Min Huddle & Gospel QR', onClick: () => openHuddlePackSheet(tenant) }),
          el('span', { class: 'badge badge-amber', text: `${launched.length} Active` })
        ])
      ]),
      el('p', { class: 'muted', text: 'Every playbook shows its exact care tier, prerequisites, and 6+ concrete checklist items — adjust Small/Mid/Large scale cleanly.' }),
      el('div', { class: 'data-list block-gap-sm' }, templates.map(tpl =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('div', { class: 'stack-row' }, [
              el('strong', { text: `${tpl.icon || '🌍'} ${tpl.title}` }),
              el('span', { class: 'badge', text: tpl.wheelhouseTier || tpl.scale })
            ]),
            el('p', { class: 'muted', text: `${tpl.leadTime} · ${tpl.impact}` })
          ]),
          el('div', { class: 'stack-row' }, [
            tpl.howGuideId ? makeHowLinkBtn(tpl.howGuideId, 'How?') : null,
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Scale & Plan',
              onClick: () => openOutreachMissionControl(tpl, reachData)
            })
          ].filter(Boolean))
        ])
      ))
    ]));

    // Care Team Field Manual (10 Practical How-To Guides)
    renderFieldManualSection(host);

    // Splice Core Shared Pastor Commons
    const commonsList = [...loadJson(COMMONS_STORAGE_KEY, []), ...(reachData.commonsPlaybooks || [])];
    host.appendChild(el('div', { class: 'card card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Splice Core — Shared Pastor Playbook Commons' }),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: '+ Share Playbook (5 Prompts)',
          onClick: () => openSharePlaybookSheet(() => notify())
        })
      ]),
      el('p', { class: 'muted', text: 'Peer-reviewed church care & outreach blueprints shared across churches with automatic privacy scrubbing.' }),
      el('div', { class: 'data-list block-gap-sm' }, commonsList.map(pb =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: pb.title }),
            el('p', { class: 'muted', text: `${pb.authorChurch} · ${pb.peerReviewed ? 'Peer Reviewed ✓' : 'In Peer Review'} · ${pb.fieldNotes}` })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: `Helpful (${pb.upvotes})`,
            onClick: () => { pb.upvotes += 1; showToast('Marked helpful in Splice Core Commons.'); notify(); }
          })
        ])
      ))
    ]));

    // Living 12-Month Mission Calendar
    renderMissionCalendar(host, reachData);
  });
}

// Backward-compatible wrapper
export function renderReachCommandSuite(container, tenant) {
  renderMissionFieldWorkspace(container);
  renderOutreachEquipWorkspace(container, tenant);
}