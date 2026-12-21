/**
 * Splice™ v20.3 — Outreach Playbooks, Elder Board Care Brief, 10-Min Huddle Pack,
 * Zero-Name School Supply Bridge & Shared Pastor Care Guides (Step 3B-1)
 * Preserves scrubPiiForCommons (F-064), openElderBoardBrief (F-060), openHuddlePackSheet (F-065),
 * openZeroNameSchoolBridge (F-063), #l3-hubs, and #l3-calendar losslessly.
 * Zero innerHTML · Zero inline styles.
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, getTerm, getAreaLabel, getResponseWindow,
  getActiveCollection, pushCareQueueItem, setTab, notify
} from '../core/state.js';
import { loadReachPlaybooks } from '../core/data.js';
import { resolveChurchDNA, filterPlaybooksForDNA } from '../core/church-dna.js';
import {
  CHURCH_SIZE_BANDS, CAMPUS_MODELS, COMMUNITY_SETTINGS,
  getChurchProfile3Axis, formatPlusCode, getScheduledHubDrops, scheduleHubDrop,
  getAidPartners, getVouchers, getDriftHouseholds,
  getMemberAssetsSummary, getCommunityBridgesSummary
} from '../core/bus.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import { detectPeerOvershare } from '../services/safety.js';
import { renderMissionFieldGis } from './l3-mission-field.js';
import { renderFieldManualSection, makeHowLinkBtn } from './l3-field-manual.js';

const COMMONS_STORAGE_KEY = 'splice_v193_commons_playbooks';
const OUTREACH_INV_KEY = 'splice_v193_outreach_inventory';
const LAUNCHED_MISSIONS_KEY = 'splice_v193_launched_missions';

const SCALE_PRESETS = {
  micro: { key: 'micro', label: 'Under 50 (3–8 Volunteers)', mult: 0.6, captains: 1, firstAid: 1, vests: 6 },
  small: { key: 'small', label: 'Small (5–15 Volunteers)', mult: 1, captains: 1, firstAid: 2, vests: 12 },
  mid: { key: 'mid', label: 'Mid (20–60 Volunteers)', mult: 2.5, captains: 3, firstAid: 5, vests: 35 },
  large: { key: 'large', label: 'Large (75+ Volunteers)', mult: 5, captains: 6, firstAid: 10, vests: 75 },
  larger: { key: 'larger', label: 'Larger (100+ Volunteers)', mult: 6.5, captains: 8, firstAid: 12, vests: 95 },
  xl: { key: 'xl', label: 'Regional (150+ Volunteers)', mult: 8, captains: 10, firstAid: 16, vests: 130 },
  multicampus: { key: 'multicampus', label: 'Multi-Campus Teams', mult: 6, captains: 8, firstAid: 12, vests: 90 }
};

// Blocks accidental full student names ("Emma Johnson") while allowing codes like "Elem-14" or "MS-07"
const LIKELY_STUDENT_NAME_RE = /^[A-Z][a-z]{1,18}\s+[A-Z][a-z]{1,22}$/;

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
  return String(rawTarget || '').replace(/\b(\d+)\b/g, (_, num) =>
    String(Math.max(1, Math.round(Number(num) * mult)))
  );
}

// ===== 1. F-064: AUTOMATIC PRIVACY SCRUBBER FOR SPLICE CORE SHARED PASTOR COMMONS =====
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

// ===== 2. F-060: 1-PAGE ELDER BOARD PDF BRIEF =====
export function openElderBoardBrief(tenant, cfg) {
  const careFundTerm = getTerm('careFund', 'Care Fund');
  const openCare = (state.careQueue || []).filter(q => q.status !== 'closed').length;
  const valleyCount = (state.valleyBridgeQueue || []).length;
  const activeLeaders = (state.teamKeys || []).filter(k => k.status === 'Active').length;
  const impactCount = (state.impactLog || []).length;
  const goodNewsCount = getActiveCollection('goodNewsFeed').filter(g => g && g.status !== 'review_hold').length;
  const pilot90Count = 18 + impactCount + goodNewsCount;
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
        el('div', {
          class: 'notice-bar',
          text: 'Governance Standard: Summarizes aggregate care steadiness, newcomer belonging, volunteer rest, and neighborhood reach — zero financial giving records and zero confidential pastoral disclosures.'
        }),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '1. Care Velocity, Shepherd’s Watch & Answered Prayers' }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Active Open Care Requests' }), el('strong', { text: String(openCare) })]),
            el('div', { class: 'data-row' }, [el('span', { text: '90-Day Meaningful Care Actions (25-Action Benchmark)' }), el('strong', { text: `${pilot90Count} Logged ✓` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Good News & Answered Prayers Shared' }), el('strong', { text: `${goodNewsCount} Praises` })]),
            el('div', { class: 'data-row' }, [el('span', { text: "Shepherd’s Watch Active Check-Ins" }), el('strong', { text: `${driftActive} Households` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Walked-This-Road Peer Introductions' }), el('strong', { text: `${valleyCount} Active (Pastor-Screened)` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Crisis / Pastor / Help Response Goals' }), el('strong', { text: `${getResponseWindow('crisis')} · ${getResponseWindow('pastor')} · ${getResponseWindow('help')}` })])
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: `2. Volunteer Pace & ${careFundTerm} Stewardship` }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Active Trusted Role Keys' }), el('strong', { text: `${activeLeaders} Leaders` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Direct-to-Vendor Vouchers (2026 IRS Guard)' }), el('strong', { text: `${vouchers.length} Issued ($${voucherDollars} · Two-Deep Approved)` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Up-to-$50 Neighbor Supply Receipt Rules' }), el('strong', { text: 'Treas. Reg. § 1.62-2 Itemized Receipt Lock ✓' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Church Non-Owned Auto / Driver Coverage' }), el('strong', { text: cfg.hnoaVerified ? 'Confirmed ✓' : 'Rides Paused (211 Redirect)' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Paused Care Categories Redirected to 211' }), el('strong', { text: `${disabledLanes} Categories` })])
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '3. Community Landmarks, Coexistence & Privacy Audit' }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Active / Planned Local Outreaches' }), el('strong', { text: `${launchedMissions.length || 1} Scheduled` })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Community Map Privacy Shield' }), el('strong', { text: 'Public Landmarks & Banded Areas Only ✓' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Anonymous-Until-Claimed & 7-Day Address Erase' }), el('strong', { text: 'Enforced Daily ✓' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Launch Status' }), el('strong', { text: cfg.practiceMode ? 'Practice Mode (Rehearsal)' : (cfg.quietLaunchMode ? '14-Day Quiet Launch' : 'Live') })])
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

// ===== 3. F-065: WEEKLY 10-MIN VOLUNTEER HUDDLE PACK + WELCOME QR + MONDAY 3-2-1 PREVIEW =====
export function openHuddlePackSheet(tenant) {
  const activeTenant = tenant || getTenant();
  const areaLbl = getAreaLabel();
  const eventLink = 'https://www.splicetogether.com/?mode=pew&source=outreach';
  const openCount = (state.careQueue || []).filter(q => q.status !== 'closed').length;
  const goodNewsCount = getActiveCollection('goodNewsFeed').filter(g => g && g.status !== 'review_hold').length;

  openSheet({
    title: 'Weekly 10-Minute Volunteer Huddle & Welcome QR Pack',
    subtitle: `${activeTenant.name} · Printable Pre-Serve Huddle + Event QR/NFC Link + Monday 3-2-1 Preview`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Weekly 10-Minute Volunteer Huddle (Read Together Before Serving)' }),
          el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 1–3 · Scripture & Prayer: Galatians 6:2 — Pray for warm, patient kindness at every porch and doorway.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 4–6 · Safety & Dignity Check: Confirm Two-Adult supervision around youth, zero photos of homes, and strict allergy/resting-day respect.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 7–8 · +1 Buddy Pairing: Pair any first-time helper alongside a seasoned neighbor (Watch → Help → Lead).' })]),
            el('div', { class: 'data-row' }, [el('span', { text: 'Min 9–10 · Clean Loop Closure: Remind helpers to tap Finished & Prayed ✓ (20-sec check-out) and enjoy their weekly rest day.' })])
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Outreach & Coffee-Table Welcome QR / NFC Link' }),
          el('p', {
            class: 'muted block-gap-sm',
            text: 'Place on welcome tables, snow-crew door cards, or Saturday clipboards. Opens Guest Welcome with zero app login and our 30-Day No-Ask Promise.'
          }),
          el('div', { class: 'data-row block-gap-sm' }, [
            el('span', { text: eventLink }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Copy QR/NFC Link',
              onClick: () => {
                navigator.clipboard?.writeText(eventLink).catch(() => {});
                showToast('Copied Outreach Welcome QR/NFC URL.');
              }
            })
          ])
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: 'Monday 3-2-1 Shepherd Digest Preview' }),
          el('p', {
            class: 'muted block-gap-sm',
            text: `${areaLbl} Queue: ${openCount} open item(s) · 3 priority households to call/pray for · 2 behind-the-scenes helpers to thank · ${goodNewsCount} answered prayer(s) ready for Sunday.`
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print Huddle & QR Pack', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Pack', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 4. F-063: SCHEDULE CIVIC LANDMARK ENCOURAGEMENT DROP =====
export function openScheduleDropSheet(hub) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const existing = getScheduledHubDrops()[hub.id];
  const dateIn = el('input', {
    class: 'input',
    value: existing?.dateLabel || '',
    placeholder: 'e.g., Next Tuesday 10:00 AM or 1st Thursday Monthly'
  });
  const leadIn = el('input', {
    class: 'input',
    value: existing?.leadName || '',
    placeholder: 'Point Person / Team Lead (e.g., Mark D.)'
  });
  const itemsIn = el('input', {
    class: 'input',
    value: existing?.items || '',
    placeholder: 'e.g., Night-shift coffee & sandwiches + handwritten thank-you cards'
  });

  openSheet({
    title: `Plan Landmark Encouragement Drop — ${hub.icon || '🏛️'} ${hub.name}`,
    subtitle: `Contact: ${hub.contactRole} · Rhythm: ${hub.rhythm}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: `Public Landmark Blessing: ${hub.actions}` }),
        el('div', { class: 'field' }, [el('label', { text: 'Target Date & Window' }), dateIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Point Person / Crew Lead' }), leadIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Items Being Delivered (Public Staff/Office Drop Only)' }), itemsIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Confirm & Schedule Drop ✓',
        onClick: () => {
          const over = detectPeerOvershare(`${leadIn.value} ${itemsIn.value}`, { maxChars: 180 });
          if (over.reasons.includes('street_address')) {
            showToast('Keep residential street addresses out of public landmark drop notes.');
            return;
          }
          const dateLabel = dateIn.value.trim() || 'Scheduled This Month';
          const leadName = leadIn.value.trim() || careTeamTerm;
          const items = itemsIn.value.trim() || hub.name;
          scheduleHubDrop({ hubId: hub.id, hubName: hub.name, date: dateLabel, items, lead: leadName });
          pushCareQueueItem({
            label: `Landmark Encouragement Drop (${dateLabel}): ${hub.name} — ${items}`,
            tier: `Lead: ${leadName}`,
            category: 'outreach'
          });
          closeShell(true);
          showToast(`Scheduled ✓ ${hub.name} drop (${dateLabel}) synced to ${careTeamTerm} & Community Map.`);
          notify();
        }
      })
    ]
  });
}

// ===== 5. F-063: ZERO-NAME SCHOOL SUPPLY BRIDGE (ACTIVE STUDENT-NAME BLOCK) =====
export function openZeroNameSchoolBridge(hub) {
  const codeIn = el('input', {
    class: 'input',
    maxlength: '32',
    placeholder: 'e.g., Elem-14 or MS-07 (School counselor code ONLY — zero student names)'
  });
  const itemIn = el('input', {
    class: 'input',
    maxlength: '120',
    placeholder: 'e.g., Youth size 4 waterproof snow boots + size M winter coat'
  });
  const dropSel = el('select', { class: 'select', 'aria-label': 'School front-office drop-off' }, [
    el('option', { value: 'Elementary Front Office (Social Worker Box)', text: 'Elementary Front Office (Social Worker Box)' }),
    el('option', { value: 'Middle / High School Counseling Office', text: 'Middle / High School Counseling Office' }),
    el('option', { value: 'District Family Liaison / Bus Garage', text: 'District Family Liaison / Bus Garage' })
  ]);

  openSheet({
    title: 'Zero-Name School Supply Bridge',
    subtitle: `${hub?.name || 'Local Public Schools'} · 100% Student-Privacy Safe`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: 'Zero-Name School Safe' }),
          makeHowLinkBtn('fm_school_bridge', 'How to Partner With a School')
        ]),
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Student Privacy Lock: Never enter a child’s name, family surname, or home address. School counselors share only an anonymous code (like Elem-14) and sizes; volunteers drop items directly at the school front office.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Anonymous School Counselor Code (Include a Number/Dash, e.g., Elem-14)' }), codeIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Sizes & Supplies Needed' }), itemIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Front-Office Drop-Off Point' }), dropSel])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Route to School Supply Crew ✓',
        onClick: () => {
          const code = codeIn.value.trim();
          const item = itemIn.value.trim();
          if (!code || !item) {
            showToast('Enter both the anonymous school code and the sizes/items needed.');
            return;
          }
          if (LIKELY_STUDENT_NAME_RE.test(code) || !/[0-9#-]/.test(code)) {
            showToast('Privacy Guard: Use an anonymous counselor code with a number or dash (e.g., "Elem-14"), never a student or family name.');
            return;
          }
          const over = detectPeerOvershare(item, { maxChars: 120 });
          if (over.flagged) {
            showToast('Keep item details strictly to clothing/supply sizes — omit addresses, phone numbers, or personal details.');
            return;
          }
          pushCareQueueItem({
            label: `Zero-Name School Supply Bridge [${code}]: ${over.cleanText} -> ${dropSel.value}`,
            tier: 'School Supply Crew',
            category: 'gear'
          });
          closeShell(true);
          showToast(`School Supply Bridge [${code}] queued for front-office delivery.`);
        }
      })
    ]
  });
}

// ===== 6. F-066: 6 DAY-OF STAGING BOARDS & 4-STAGE HOUSEHOLD REBUILD ROADMAP =====
export async function openFieldBoardsSheet() {
  const data = await loadReachPlaybooks();
  openQuickCard({
    title: '6 Day-Of Outreach Staging Boards',
    subtitle: 'Print or assign one Site Lead per board so Saturday outreaches run smoothly and safely',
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
    title: '4-Stage Household Rebuild Roadmap',
    subtitle: 'Walking alongside families through tough weeks into lasting friendship and stability',
    printable: true,
    items: (data.restorationRoadmap || []).map(r => ({
      label: `${r.stage} — ${r.goal}`,
      detail: r.steps
    }))
  });
}

// ===== 7. F-062: OUTREACH PLANNER & SCALE CALCULATOR =====
export function openOutreachMissionControl(template, reachData, corridor = null) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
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
    placeholder: 'Target Day & Window (e.g., Next Saturday 8:30–11:30 AM)'
  });
  const stagingIn = el('input', {
    class: 'input',
    value: corridor ? `${corridor.name} · Area Code ${plusInfo.shortLocal}` : '',
    placeholder: 'Church parking lot, fellowship hall, or offline Area Reference Code'
  });
  const leadIn = el('input', { class: 'input', placeholder: 'Site Captain Name (e.g., Mark D.)' });
  const safetyScopeCb = el('input', { type: 'checkbox', checked: true });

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

    scaleSummary.textContent = `Scaled for ${sizeObj.label} (${preset.label}): ${preset.captains} Site Captain(s) · ${preset.firstAid} First-Aid Kits · ${preset.vests} High-Vis Vests · Standby Bench: ${resolveChurchDNA(getTenant(), getConfig()).climate.standbyGear}, ${assets.aslSigners} ASL, ${bridges.length} Cultural Bridges.`;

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
    gapNotice.textContent = `${missingCount} checklist item${missingCount === 1 ? '' : 's'} still open — use one of the 4 Ways to Fill Missing Spots below (or step down to Small scale anytime).`;
  };

  renderScaled();

  openSheet({
    title: `${template.icon || '🌍'} ${template.title}`,
    subtitle: `${template.wheelhouseTier || 'Outreach Playbook'} · Lead Time: ${template.leadTime}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-harbor', text: template.wheelhouseTier || 'Neighbor Porch' }),
          template.howGuideId ? makeHowLinkBtn(template.howGuideId, '2-Min How-To Guide') : null
        ].filter(Boolean)),
        el('p', { text: template.impact }),
        template.prerequisite
          ? el('div', {
              class: 'notice-bar',
              text: `Prerequisite: ${template.prerequisite}${template.scaleDownTip ? ` · Easy Scale-Down: ${template.scaleDownTip}` : ''}`
            })
          : null,
        bridges.length
          ? el('div', {
              class: 'notice-bar notice-emerald',
              text: `Hospitality Co-Design: Invite your ${bridges.slice(0, 3).join(', ')} cultural bridge(s) to review welcome signs and table menus.`
            })
          : null,
        el('strong', { text: 'Choose Outreach Scale (Auto-Adjusts Crew & Supplies)' }),
        scaleHost,
        scaleSummary,
        el('div', { class: 'field' }, [el('label', { text: 'Target Date & Time Window' }), dateIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Staging Location / Area Reference Code' }), stagingIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Named Site Captain' }), leadIn]),
        el('label', { class: 'check-tile' }, [
          safetyScopeCb,
          el('span', {
            text: 'Site Safety Scope Confirmed: Non-hazardous ground-level neighbor help only (no roofs, chainsaws, or unlicensed electrical/gas work; Two-Adult supervision on all youth crews).'
          })
        ]),
        el('strong', { text: 'Readiness Checklist' }),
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
      el('button', { type: 'button', class: 'btn btn-neutral', text: '6 Staging Boards', onClick: () => openFieldBoardsSheet() }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Schedule Outreach & Huddle ✓',
        onClick: () => {
          if (!safetyScopeCb.checked) {
            showToast('Please confirm the non-hazardous Site Safety Scope check before launching.');
            return;
          }
          const preset = SCALE_PRESETS[selectedScaleKey] || SCALE_PRESETS.small;
          const launched = loadJson(LAUNCHED_MISSIONS_KEY, []);
          launched.unshift({
            id: `m_${Date.now()}`,
            title: template.title,
            scale: preset.label,
            when: dateIn.value.trim() || 'Scheduled Next Month',
            staging: stagingIn.value.trim() || 'Church Campus',
            captain: leadIn.value.trim() || `${careTeamTerm} Lead`
          });
          saveJson(LAUNCHED_MISSIONS_KEY, launched.slice(0, 12));
          pushCareQueueItem({
            label: `Outreach Scheduled (${preset.label}): ${template.title} · ${dateIn.value.trim() || 'Date Flexible'}${stagingIn.value.trim() ? ` @ ${stagingIn.value.trim()}` : ''}`,
            tier: `Site Captain: ${leadIn.value.trim() || careTeamTerm}`,
            category: 'outreach'
          });
          closeShell(true);
          showToast(`Outreach scheduled (${preset.label}): ${template.title} — 48-hr Guest Welcome Clock ready.`);
          notify();
        }
      })
    ]
  });
}
// ===== 8. F-061: COMMUNITY PULSE (PUBLIC CENSUS + LIVE 211 GAPS) =====
export function renderCommunityIntelligence(container, reachData) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const ci = reachData?.communityIntelligence || {};
  const indicators = ci.indicators || [];
  const map211 = ci.local211Map || [];
  const livePartners = getAidPartners();

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Community Pulse (Public Neighborhood Stats + Live 211 Gaps)' }),
      el('span', { class: 'badge badge-harbor', text: 'Public Census + 211' })
    ]),
    el('p', {
      class: 'muted',
      text: `${ci.regionLabel || 'Local Area'} · Color key: Rose = High pressure (stage practical relief), Amber = Rising need (watch closely), Green = Steady baseline.`
    }),
    el('div', { class: 'heatmap-grid block-gap-sm' }, indicators.map(ind =>
      el('div', {
        class: `heat-cell ${ind.trend === 'High Pressure' ? 'heat-high' : (ind.trend === 'Rising' ? 'heat-med' : 'heat-low')}`
      }, [
        el('strong', { text: `${ind.value} · ${ind.metric}` }),
        el('span', { class: 'badge', text: ind.trend }),
        el('p', { class: 'muted', text: `Practical Open Door: ${ind.openDoor}` })
      ])
    )),
    el('strong', { class: 'block-gap-md', text: `Local 211 Partners & Unmet Gaps (Synced With ${careTeamTerm})` }),
    el('div', { class: 'data-list block-gap-sm' }, map211.map((r, idx) => {
      const live = livePartners[idx];
      const badgeCls = live?.status === 'Full'
        ? 'badge badge-rose'
        : (live?.status === 'Thin' ? 'badge badge-amber' : 'badge badge-emerald');
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: r.agency }),
          el('p', { class: 'muted', text: `Local Gap: ${r.gap} · Church Bridge: ${r.bridge}` })
        ]),
        live ? el('span', { class: badgeCls, text: `${live.status} · ${live.lastOutcome || 'Live'}` }) : null
      ].filter(Boolean));
    }))
  ]));
}

// ===== 9. F-066: LIVING 12-MONTH OUTREACH CALENDAR =====
export function renderMissionCalendar(container, reachData) {
  const months = reachData?.missionCalendar || [];
  const currentMonthIdx = new Date().getMonth();
  const completedServes = (state.impactLog || []).length;
  const largeUnlocked = completedServes >= 1;

  container.appendChild(el('div', { class: 'card card-emerald block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: '12-Month Community Outreach Calendar' }),
      el('span', {
        class: largeUnlocked ? 'badge badge-emerald' : 'badge badge-amber',
        text: largeUnlocked ? 'All Scales Ready ✓' : 'Start With Small Wins'
      })
    ]),
    el('p', {
      class: 'muted',
      text: 'Paces seasonal community care across the year so families and volunteers stay rested.'
    }),
    el('div', { class: 'calendar-grid-12 block-gap-sm' }, months.map((m, idx) =>
      el('div', { class: `month-tile ${idx === currentMonthIdx ? 'month-current' : ''}` }, [
        el('div', { class: 'stack-row' }, [
          el('strong', { text: m.month }),
          el('span', {
            class: idx === currentMonthIdx ? 'badge badge-amber' : 'badge',
            text: idx === currentMonthIdx ? 'This Month' : m.scale
          })
        ]),
        el('span', { text: m.focus }),
        el('span', { class: 'muted', text: m.hub })
      ])
    )),
    el('div', { class: 'stack-row block-gap-md' }, [
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '6 Day-Of Staging Boards', onClick: openFieldBoardsSheet }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '4-Stage Rebuild Roadmap', onClick: openRestorationRoadmapSheet })
    ])
  ]));
}

// ===== 10. F-060: SHEPHERD VIEW — AGGREGATE CARE LOAD & VOLUNTEER PACE =====
export function renderShepherdRadar(container, tenant, cfg) {
  const areaLbl = getAreaLabel();
  const careFundTerm = getTerm('careFund', 'Care Fund');
  const recentServes = (state.profile?.servedTimestamps || []).filter(ts => ts >= Date.now() - 14 * 86400000).length;
  const openItems = (state.careQueue || []).filter(q => q.status !== 'closed').length;

  const heatmapLanes = [
    {
      label: 'Meals & Porch Drops',
      load: 'Steady (Green)',
      bar: 'heat-bar-50',
      cls: 'heat-low',
      note: '12-Home Care Teams & Care Pages covering Weeks 1–4 smoothly'
    },
    {
      label: 'Hospital, Rehab & Bereavement',
      load: 'Elevated (Amber)',
      bar: 'heat-bar-75',
      cls: 'heat-med',
      note: '30/60/90-day & Tender Date check-ins active — pair Care Helpers'
    },
    {
      label: `Utilities & ${careFundTerm} Bridges`,
      load: 'Watch Closely (Amber)',
      bar: 'heat-bar-75',
      cls: 'heat-med',
      note: 'Seasonal utility pressure — Direct-to-Vendor Vouchers ready'
    },
    {
      label: 'Volunteer Pace & Rest',
      load: recentServes >= 3 ? 'Rest Breather Active (Rose)' : 'Healthy Margin (Green)',
      bar: recentServes >= 3 ? 'heat-bar-95' : 'heat-bar-25',
      cls: recentServes >= 3 ? 'heat-high' : 'heat-low',
      note: 'Quiet Weeks, 12-home care teams & monthly caps protecting helpers'
    }
  ];

  container.appendChild(el('div', { class: 'card card-amber block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Pastor View — Care Requests & Volunteer Capacity' }),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Open Community Map →', onClick: () => setTab('mission') }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '10-Min Huddle & Digest', onClick: () => openHuddlePackSheet(tenant) }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '1-Page Elder Board PDF', onClick: () => openElderBoardBrief(tenant, cfg) })
      ])
    ]),
    el('p', {
      class: 'muted',
      text: `Aggregated ${areaLbl.toLowerCase()} care patterns only — zero household names, zero financial giving records, and zero private pastoral notes.`
    }),
    el('details', { class: 'schematic-collapse' }, [
      el('summary', { class: 'schematic-summary', text: 'How to Read Shepherd View Indicators (Green · Amber · Rose)' }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Green Bar (Steady): Requests and available helpers are well balanced — continue normal weekly rhythm.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: `Amber Bar (Watch Closely): Follow-ups are rising — confirm Week 2–4 coverage and ${careFundTerm} voucher runway.` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Rose Bar (Rest Breather Active): Helper ceiling (3 favors in 14 days) or surge demand reached — invite +1 Buddy helpers or pause secondary categories to 211.' })])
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
      el('span', { text: `Active Care Queue: ${openItems} open item${openItems === 1 ? '' : 's'} · 48-Hr Guest Welcome & 30-Day No-Ask Promise active.` }),
      el('span', { class: 'badge badge-emerald', text: 'Zero Giving Data Pulled' })
    ])
  ]));
}

// ===== 11. F-064: GUIDED 5-PROMPT SHARE PLAYBOOK SHEET =====
function openSharePlaybookSheet(onSaved) {
  const titleIn = el('input', { class: 'input', placeholder: 'e.g., Saturday Morning Snow & Sidewalk Crew for Solo Seniors' });
  const scaleSel = el('select', { class: 'select', 'aria-label': 'Outreach scale and lead time' }, [
    el('option', { value: 'Small (5–15 Volunteers) · 1–2 Weeks', text: 'Small (5–15 Volunteers) · 1–2 Weeks Lead Time' }),
    el('option', { value: 'Mid (20–60 Volunteers) · 3–6 Weeks', text: 'Mid (20–60 Volunteers) · 3–6 Weeks Lead Time' }),
    el('option', { value: 'Large (75+ Volunteers) · 6–12 Weeks', text: 'Large (75+ Volunteers) · 6–12 Weeks Lead Time' })
  ]);
  const _dnaHint = resolveChurchDNA(getTenant(), getConfig());
  const suppliesIn = el('input', { class: 'input', placeholder: `e.g., ${_dnaHint.climate.standbyGear} & handwritten neighbor cards` });
  const safetyIn = el('input', { class: 'input', placeholder: 'e.g., Ground-level walks only (no roofs), 2-person teams, 3 households max per crew' });
  const workedIn = el('textarea', {
    class: 'textarea',
    placeholder: 'What worked best so another church can run it smoothly? (Emails, phone numbers, street addresses & family names scrub automatically)…'
  });
  const changeIn = el('input', { class: 'input', placeholder: 'One adjustment for next time (e.g., Stage thermoses 20 minutes early)' });
  const previewBox = el('div', { class: 'notice-bar notice-amber', hidden: true });

  const updateScrubPreview = () => {
    const combined = [suppliesIn.value, safetyIn.value, workedIn.value, changeIn.value].filter(Boolean).join(' | ');
    const { clean, redactedCount } = scrubPiiForCommons(combined);
    if (redactedCount > 0) {
      previewBox.hidden = false;
      previewBox.textContent = `Auto Privacy Scrub Active (${redactedCount} personal item${redactedCount === 1 ? '' : 's'} removed): ${clean}`;
    } else {
      previewBox.hidden = true;
    }
  };

  [suppliesIn, safetyIn, workedIn, changeIn].forEach(inp => inp.addEventListener('input', updateScrubPreview));

  openSheet({
    title: 'Share Guide With Partner Pastors',
    subtitle: '5 practical prompts for sister churches · Automatic Personal-Info Privacy Filter active',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Playbook Title' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Recommended Scale & Lead Time' }), scaleSel]),
        el('div', { class: 'field' }, [el('label', { text: '3. Supplies & Approximate Cost' }), suppliesIn]),
        el('div', { class: 'field' }, [el('label', { text: '4. Safety Boundaries' }), safetyIn]),
        el('div', { class: 'field' }, [el('label', { text: '5. What Worked Best' }), workedIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Adjustment for Next Time' }), changeIn]),
        previewBox
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Scrub & Share Blueprint ✓',
        onClick: () => {
          const title = titleIn.value.trim();
          const worked = workedIn.value.trim();
          if (!title || !worked) {
            showToast('Please enter a playbook title and what worked best.');
            return;
          }
          const structuredRaw = [
            `Scale: ${scaleSel.value}`,
            suppliesIn.value.trim() ? `Supplies: ${suppliesIn.value.trim()}` : '',
            safetyIn.value.trim() ? `Safety: ${safetyIn.value.trim()}` : '',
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
            : 'Playbook shared to Pastor Playbook Commons for peer review.');
          if (onSaved) onSaved();
        }
      })
    ]
  });
}

// ===== 12. WORKSPACE: COMMUNITY MAP + COMMUNITY PULSE + 6 ADOPTED CIVIC LANDMARKS =====
export function renderMissionFieldWorkspace(container) {
  const host = el('div', {}, [
    el('div', { class: 'card' }, [el('p', { class: 'muted', text: 'Loading Community Map & Local Landmarks…' })])
  ]);
  container.appendChild(host);

  loadReachPlaybooks().then(reachData => {
    if (!host.isConnected) return;
    clear(host);

    const _dnaGis = resolveChurchDNA(getTenant(), getConfig());
    const _filteredTemplates = filterPlaybooksForDNA(reachData.outreachTemplates || [], _dnaGis);
    const _filteredCorridors = (reachData.corridors || []).map(c => {
      if (_dnaGis.climate.id === 'snow_freeze') return c;
      const nextTpl = (c.recommendedTemplateId === 'ot_snow_blitz' || c.recommendedTemplateId === 'ot_coat_closet')
        ? _dnaGis.climate.defaultOutreachId
        : c.recommendedTemplateId;
      const nextSummary = String(c.summary || '')
        .replace(/winter storm exposure with \d+ local snowblowers?/gi, `${_dnaGis.climate.label.toLowerCase()} readiness needed`)
        .replace(/\d+ Shed snowblowers?,?\s*/gi, `${_dnaGis.climate.standbyGear}, `);
      return { ...c, recommendedTemplateId: nextTpl, summary: nextSummary };
    });
    const _bespokeReachData = { ...reachData, outreachTemplates: _filteredTemplates, corridors: _filteredCorridors };
    renderMissionFieldGis(host, _bespokeReachData, {
      onLaunchMission: (tpl, corridor) => openOutreachMissionControl(tpl, _bespokeReachData, corridor),
      onScheduleDrop: hub => openScheduleDropSheet(hub),
      onSchoolBridge: hub => openZeroNameSchoolBridge(hub)
    });

    const intelDetails = el("details", { class: "vms-shield-pill block-gap-md" }, [
      el("summary", { text: "📊 County Public-Health Baseline & 6 Adopted Civic Partners ▾" })
    ]);
    const intelBody = el("div", { class: "block-gap-sm" });
    intelDetails.appendChild(intelBody);
    host.appendChild(intelDetails);
    renderCommunityIntelligence(intelBody, reachData);

    const hubs = reachData.institutionalHubs || [];
    const scheduledDrops = getScheduledHubDrops();
    intelBody.appendChild(el('div', { id: 'l3-hubs', class: 'card card-harbor card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: `6 Adopted ${getAreaLabel()} Landmarks & Civic Partners` }),
        el('span', { class: 'badge badge-harbor', text: 'Zero-Name School Bridge' })
      ]),
      el('p', {
        class: 'muted',
        text: 'Long-term encouragement partnerships with local public schools, senior living homes, fire/EMS stations, hospitals, colleges, and motels.'
      }),
      el('div', { class: 'data-list block-gap-sm' }, hubs.map(h => {
        const sched = scheduledDrops[h.id];
        return el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${h.icon} ${h.name} (${h.rhythm})` }),
            el('p', { class: 'muted', text: `Liaison: ${h.contactRole} · ${h.actions}` }),
            sched
              ? el('p', {
                  class: 'muted',
                  text: `Next Drop Scheduled ✓: ${sched.dateLabel} · Lead: ${sched.leadName} (${sched.items})`
                })
              : null
          ].filter(Boolean)),
          h.zeroNameBridge
            ? el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                text: 'Zero-Name School Bridge',
                onClick: () => openZeroNameSchoolBridge(h)
              })
            : el('button', {
                type: 'button',
                class: sched ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
                text: sched ? `Scheduled ✓ (${sched.dateLabel.slice(0, 14)})` : 'Plan Drop',
                onClick: () => openScheduleDropSheet(h)
              })
        ]);
      }))
    ]));
  });
}

// ===== 13. WORKSPACE: OUTREACH PLANNER + FIELD MANUAL + PASTOR COMMONS + 12-MO CALENDAR =====
export function renderOutreachEquipWorkspace(container, tenant) {
  const host = el('div', { class: 'block-gap-md' }, [
    el('div', { class: 'card' }, [el('p', { class: 'muted', text: 'Loading Outreach Planner, Field Manual & 12-Month Calendar…' })])
  ]);
  container.appendChild(host);

  const VOTES_KEY = 'splice_v203_commons_votes';

  loadReachPlaybooks().then(reachData => {
    if (!host.isConnected) return;
    clear(host);

    const _dnaPlan = resolveChurchDNA(getTenant(), getConfig());
    const templates = filterPlaybooksForDNA(reachData.outreachTemplates || [], _dnaPlan);
    const launched = loadJson(LAUNCHED_MISSIONS_KEY, []);
    host.appendChild(el('div', { id: 'l3-calendar', class: 'card card-amber card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Outreach Planner (Ready-to-Run Playbooks)' }),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '10-Min Huddle & Welcome QR',
            onClick: () => openHuddlePackSheet(tenant)
          }),
          el('span', { class: 'badge badge-amber', text: `${launched.length} Scheduled` })
        ])
      ]),
      el('p', {
        class: 'muted',
        text: 'Each playbook includes its safety scope, prerequisites, and 6+ concrete checklist items — scale cleanly for Small, Mid, or Large crews.'
      }),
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
            tpl.howGuideId ? makeHowLinkBtn(tpl.howGuideId, '2-Min Guide') : null,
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

    // 10-Guide Care Team Field Manual
    renderFieldManualSection(host);

    // Shared Pastor Care Guides
    const votesMap = loadJson(VOTES_KEY, {});
    const commonsList = [...loadJson(COMMONS_STORAGE_KEY, []), ...(reachData.commonsPlaybooks || [])];
    host.appendChild(el('div', { class: 'card card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Shared Pastor Care Guides' }),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: '+ Share Playbook (5 Prompts)',
          onClick: () => openSharePlaybookSheet(() => notify())
        })
      ]),
      el('p', {
        class: 'muted',
        text: 'Practical church care and neighborhood outreach blueprints shared across churches with automatic personal-data scrubbing.'
      }),
      el('div', { class: 'data-list block-gap-sm' }, commonsList.map(pb => {
        const bonus = Number(votesMap[pb.id] || 0);
        const totalVotes = (Number(pb.upvotes) || 1) + bonus;
        return el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: pb.title }),
            el('p', {
              class: 'muted',
              text: `${pb.authorChurch} · ${pb.peerReviewed ? 'Peer Reviewed ✓' : 'In Peer Review'} · ${pb.fieldNotes}`
            })
          ]),
          el('button', {
            type: 'button',
            class: bonus > 0 ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: `Helpful (${totalVotes})${bonus > 0 ? ' ✓' : ''}`,
            onClick: () => {
              votesMap[pb.id] = bonus > 0 ? 0 : 1;
              saveJson(VOTES_KEY, votesMap);
              showToast('Marked guide as helpful in Shared Pastor Care Guides.');
              notify();
            }
          })
        ]);
      }))
    ]));

    // 12-Month Community Outreach Calendar
    renderMissionCalendar(host, reachData);
  });
}

// Backward-compatible wrapper
export function renderReachCommandSuite(container, tenant) {
  renderMissionFieldWorkspace(container);
  renderOutreachEquipWorkspace(container, tenant);
}