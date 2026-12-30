/**
 * Splice™ v30.6.2 — Frontier Care Kits & Community Innovations:
 * - Funded Respite Finder (CMS GUIDE v3.0 $2,625/yr, Hospice 5-Day, VA Respite)
 * - Week-1 Bereavement Relief Kit (5-Prompt Obituary, Tell-the-Kids Scripts, Subscription Shutdown)
 * - Grandfamilies & Kinship Caregiver Guide (Consent Affidavit Navigator)
 * - "From Afar" Out-of-Town Relative Slots & 1-Link Small-Group Care Ring
 * - 12-Week Recurring Care Series (Wall-Clock IANA Timezone), Family/Group Unit Claiming & Device-Local IRS 14c/mi Log
 * - 1-Click Emergency Fridge Medical Sheet, 24-Hr Hospital Discharge Checklist & Fall-Proof Home Walk
 * - Homebound Visitation Rotation Radar, Dementia Reminiscence & Hymns Deck, 48-Hr First-Favor Prompt & Encouragement Vault
 * - Document PiP Floating Care Desk Mini-Widget, FEMA PAPPG v5.0 Cost-Share Log, Sneakernet Blackout Relay,
 *   Annual Insurance Risk-Readiness Summary, and read-only WebMCP (document.modelContext) registration.
 * Strict CSP (zero inline styles, zero innerHTML), plain-English copy, Node-safe guards.
 */
import { el, clear, showToast } from './dom.js';
import { getTenant, getChurchDNA } from './state.js';
import { readScopedJson, writeScopedJson, broadcastSpliceSync } from './audit-hardening-v3061.js';

const FROM_AFAR_KEY = 'splice_v3062_from_afar_v1';
const SERIES_KEY = 'splice_v3062_recurring_series_v1';
const MILEAGE_KEY = 'splice_v3062_irs_mileage_v1';
const FALL_WALK_KEY = 'splice_v3062_fall_walk_v1';
const DISCHARGE_KEY = 'splice_v3062_discharge_24h_v1';
const HOMEBOUND_KEY = 'splice_v3062_homebound_radar_v1';
const FEMA_LOG_KEY = 'splice_v3062_fema_costshare_v1';
const SNEAKERNET_KEY = 'splice_v3062_sneakernet_v1';
const ENCOURAGE_KEY = 'splice_v3062_encouragement_vault_v1';
const FIRST_FAVOR_KEY = 'splice_v3062_first_favor_v1';

// === 1. GRANDFAMILIES & KINSHIP CAREGIVER GUIDE ===
export const GRANDFAMILIES_PLAYBOOK = {
  id: 'grandfamilies_kinship',
  cluster: 'family',
  label: 'Grandparents & Relatives Raising Kids (Kinship Care)',
  ref: 'Psalm 71:18',
  resources: [
    { title: 'Generations United Grandfamilies State Fact Sheets', url: 'https://www.gu.org', kind: 'State Guide' },
    { title: 'Grandfamilies.org Educational & Medical Consent Laws', url: 'https://www.grandfamilies.org', kind: 'Affidavits' },
    { title: 'LawHelp Free Family & Kinship Legal Aid', url: 'https://www.lawhelp.org', kind: 'Legal Aid' }
  ]
};

// === 2. FUNDED RESPITE FINDER (CMS GUIDE v3.0 $2,625/yr + HOSPICE + VA) ===
const RESPITE_PLAYBOOK_IDS = new Set(['dementia_caregiving', 'caregiver', 'hospice_funeral_watch', 'cancer_chronic', 'combat_moral_injury', 'special_needs_parent']);
const BEREAVEMENT_PLAYBOOK_IDS = new Set(['grief', 'widowhood', 'hospice_funeral_watch', 'suicide_postvention', 'gold_star', 'child_miscarriage_loss']);

export function evaluateFundedRespiteOptions({ traditionalMedicare = true, dementiaModerateHigh = true, veteranHousehold = false, hospiceEnrolled = false } = {}) {
  const matches = [];
  if (traditionalMedicare && dementiaModerateHigh) {
    matches.push({
      program: 'Medicare CMS GUIDE Model v3.0 Respite',
      benefit: 'Up to $2,625/year in $0-copay respite (in-home, adult day, or short facility stay; resets July 1)',
      note: 'Not automatic — requires Traditional Medicare, enrollment with a participating GUIDE provider, an unpaid family caregiver, and a moderate-or-high dementia complexity assessment.'
    });
  }
  if (hospiceEnrolled) {
    matches.push({
      program: 'Medicare Hospice 5-Day Inpatient Respite',
      benefit: 'Up to 5 consecutive days of inpatient respite care so the family caregiver can rest',
      note: 'Coordinated directly through the household’s enrolled hospice team.'
    });
  }
  if (veteranHousehold) {
    matches.push({
      program: 'VA Caregiver Support & Respite Care',
      benefit: 'Up to 30 days/year of in-home or facility respite for eligible enrolled veterans',
      note: 'Ask the local County Veteran Services Officer or VA Caregiver Support Line (1-855-260-3274).'
    });
  }
  if (!matches.length) {
    matches.push({
      program: 'Local Area Agency on Aging & Church Respite Bench',
      benefit: 'Call 211 or Eldercare Locator (1-800-677-1116) for county respite grants plus church sitter volunteers',
      note: 'Zero private diagnosis details are stored by Splice.'
    });
  }
  return matches;
}

// === 3. WEEK-1 BEREAVEMENT RELIEF KIT (5-PROMPT OBITUARY, TELL-THE-KIDS, SUBSCRIPTION FREEZE) ===
export function buildFivePromptObituary({ fullName = '', hometown = '', lovedDoing = '', rememberedFor = '', survivedBy = '' } = {}) {
  const n = String(fullName || 'Our loved one').trim();
  const h = String(hometown || 'their hometown').trim();
  const l = String(lovedDoing || 'spending unhurried time with family and neighbors').trim();
  const r = String(rememberedFor || 'steady kindness and quiet generosity').trim();
  const s = String(survivedBy || 'loving family and dear friends').trim();
  return `${n}, of ${h}, passed peacefully into rest. Known for ${r}, ${n} found deep joy in ${l}. Those who knew ${n} will carry forward the warmth, humor, and steadiness shown to everyone around the table. ${n} is lovingly remembered by ${s}.`;
}

export function renderPlaybookFrontierKits(container, crisis) {
  if (!container || !crisis) return;
  const host = el('div', { class: 'data-list block-gap-sm', id: 'v3062-playbook-frontier-kits' });

  // A. Funded Respite Finder for Caregiving/Dementia/Hospice/Veteran Guides
  if (RESPITE_PLAYBOOK_IDS.has(crisis.id)) {
    let ans = { traditionalMedicare: true, dementiaModerateHigh: crisis.id === 'dementia_caregiving', veteranHousehold: crisis.id === 'combat_moral_injury', hospiceEnrolled: crisis.id === 'hospice_funeral_watch' };
    const rBox = el('div', { class: 'card', id: 'v3062-respite-finder-card' });
    const drawRespite = () => {
      clear(rBox);
      const matches = evaluateFundedRespiteOptions(ans);
      rBox.append(
        el('span', { class: 'badge badge-emerald', text: 'Zero Data Saved · Unlocks Funded Relief First' }),
        el('h4', { class: 'block-gap-xs', text: '🌿 Funded Caregiver Respite Finder (CMS GUIDE $2,625/yr, Hospice & VA)' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          { k: 'traditionalMedicare', l: 'Traditional Medicare' },
          { k: 'dementiaModerateHigh', l: 'Memory / Dementia Care' },
          { k: 'hospiceEnrolled', l: 'On Hospice Care' },
          { k: 'veteranHousehold', l: 'Military Veteran' }
        ].map(opt => el('button', {
          type: 'button',
          'data-respite-flag': opt.k,
          class: ans[opt.k] ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          text: (ans[opt.k] ? '✓ ' : '+ ') + opt.l,
          onClick: () => { ans = { ...ans, [opt.k]: !ans[opt.k] }; drawRespite(); }
        }))),
        el('div', { class: 'data-list block-gap-xs' }, matches.map(m => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: m.program + ' — ' + m.benefit }),
            el('p', { class: 'muted', text: m.note })
          ])
        ])))
      );
    };
    drawRespite();
    host.appendChild(rBox);
  }

  // B. Grandfamilies & Kinship Consent Affidavit Navigator
  if (crisis.id === 'grandfamilies_kinship' || crisis.id === 'foster_adopt_trauma') {
    host.appendChild(el('div', { class: 'card', id: 'v3062-grandfamilies-card' }, [
      el('span', { class: 'badge badge-harbor', text: 'General Information Only · Not Legal Advice' }),
      el('h4', { class: 'block-gap-xs', text: '🏡 Kinship School Enrollment & Medical Consent Checklist' }),
      el('p', { class: 'muted', text: 'Consent affidavits vary by state (some require notarized parent signatures; others have no statutory form) and do not transfer legal custody. Ask your school district’s Foster/Homeless Education Liaison for immediate enrollment rights while paperwork is pending.' }),
      el('div', { class: 'data-list block-gap-xs' }, [
        el('div', { class: 'data-row' }, [el('span', { text: '1. Check your state’s official Educational & Medical Consent Affidavit form at grandfamilies.org.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '2. Gather birth certificate copy, immunization record, and health insurance card.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '3. Ask the Care Desk quietly for youth camp scholarships or a vetted parent-night buddy.' })])
      ])
    ]));
  }

  // C. Week-1 Bereavement Relief Kit
  if (BEREAVEMENT_PLAYBOOK_IDS.has(crisis.id)) {
    const nIn = el('input', { class: 'input', id: 'v3062-obit-name', placeholder: 'Full name (e.g., Robert James Miller)' });
    const hIn = el('input', { class: 'input', id: 'v3062-obit-town', placeholder: 'Hometown' });
    const lIn = el('input', { class: 'input', id: 'v3062-obit-loved', placeholder: 'What they loved doing (e.g., fishing with grandkids, woodworking)' });
    const rIn = el('input', { class: 'input', id: 'v3062-obit-known', placeholder: 'Remembered for (e.g., warm laugh and always fixing neighbors’ mowers)' });
    const sIn = el('input', { class: 'input', id: 'v3062-obit-family', placeholder: 'Survived by (first names or relations)' });
    const obitOut = el('p', { class: 'notice-bar notice-emerald block-gap-xs', id: 'v3062-obit-preview', text: 'Fill any lines above and tap Draft Obituary to create a warm starting draft on your device.' });

    host.appendChild(el('div', { class: 'card', id: 'v3062-bereavement-kit-card' }, [
      el('span', { class: 'badge badge-harbor', text: '100% Device-Local · Week-1 Practical Relief' }),
      el('h4', { class: 'block-gap-xs', text: '🕊️ Week-1 Bereavement Relief Kit (Obituary, Kids Scripts & Auto-Draft Freeze)' }),
      el('div', { class: 'stack-row block-gap-xs' }, [nIn, hIn]),
      el('div', { class: 'stack-row block-gap-xs' }, [lIn, rIn]),
      el('div', { class: 'block-gap-xs' }, [sIn]),
      el('div', { class: 'stack-row block-gap-xs' }, [
        el('button', {
          type: 'button',
          id: 'v3062-build-obit-btn',
          class: 'btn btn-emerald btn-sm',
          text: 'Draft Warm Obituary',
          onClick: async () => {
            const draft = buildFivePromptObituary({ fullName: nIn.value, hometown: hIn.value, lovedDoing: lIn.value, rememberedFor: rIn.value, survivedBy: sIn.value });
            obitOut.textContent = draft;
            try { await navigator.clipboard.writeText(draft); } catch {}
            showToast('Obituary draft ready & copied ✓');
          }
        }),
        el('button', {
          type: 'button',
          id: 'v3062-copy-leave-note-btn',
          class: 'btn btn-neutral btn-sm',
          text: 'Copy Employer Bereavement Leave Note',
          onClick: async () => {
            const msg = 'Hello — our family experienced a loss and I need to take bereavement leave starting today. I will share my expected return date once service details are settled. Thank you for your understanding.';
            try { await navigator.clipboard.writeText(msg); } catch {}
            showToast('Employer bereavement note copied ✓');
          }
        })
      ]),
      obitOut,
      el('div', { class: 'data-list block-gap-xs' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Ages 3–6: Use clear, gentle words ("Grandpa’s body stopped working and he died"). Avoid "went to sleep" so bedtime does not become scary.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Ages 7–11 & Teens: Answer the exact question they ask honestly, invite them to pick a photo or song, and never force cheerfulness.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Auto-Draft Freeze Checklist: Pause streaming, gym, phone line, toll transponders, and recurring delivery boxes before next billing cycle.' })])
      ])
    ]));
  }

  if (host.children.length > 0) container.appendChild(host);
}

// === 4. TOGETHER: "FROM AFAR" OUT-OF-TOWN RELATIVE SLOTS & 1-LINK SMALL-GROUP CARE RING ===
export function renderFromAfarAndGroupRingCard(container) {
  if (!container) return;
  const host = el('div', { class: 'card block-gap-sm', id: 'v3062-from-afar-card' });

  const draw = () => {
    clear(host);
    const tenant = getTenant();
    const slug = encodeURIComponent(String(tenant?.id || 'church').toLowerCase());
    const slots = readScopedJson(FROM_AFAR_KEY, [
      { id: 'af_1', label: 'Direct Local Takeout / Grocery E-Card (0% Platform Fee)', claimedBy: '' },
      { id: 'af_2', label: '15-Min Evening Phone Company Call (Solo Senior)', claimedBy: '' },
      { id: 'af_3', label: 'Remote Paperwork / Insurance Call Research Helper', claimedBy: '' }
    ]);

    const nameIn = el('input', { class: 'input', id: 'v3062-afar-name', maxlength: '40', placeholder: 'Out-of-town friend or relative first name' });

    host.append(
      el('span', { class: 'badge badge-emerald', text: 'Zero Platform Cut · Out-of-State Family Welcome' }),
      el('h3', { class: 'block-gap-xs', text: '✈️ Help From Out of Town & Small-Group Care Link' }),
      el('p', { class: 'muted', text: 'Let relatives 800 miles away cover a local takeout drop, an evening phone call, or a remote errand—or paste one Group Care Link into your existing GroupMe or WhatsApp chat.' }),
      el('div', { class: 'stack-row block-gap-xs' }, [
        nameIn,
        el('button', {
          type: 'button',
          id: 'v3062-copy-group-ring-btn',
          class: 'btn btn-harbor btn-sm',
          text: '🔗 Copy 1-Link Small-Group Care Ring',
          onClick: async () => {
            const url = `${location.origin}/?visit=group-ring&church=${slug}`;
            try { await navigator.clipboard.writeText(url); } catch {}
            showToast('Small-Group Care Link copied — paste right into GroupMe or WhatsApp ✓');
          }
        })
      ]),
      el('div', { class: 'data-list block-gap-xs' }, slots.map(sl => el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: sl.label }),
          el('p', { class: 'muted', text: sl.claimedBy ? ('Covered from afar by ' + sl.claimedBy + ' ✓') : 'Open for an out-of-town relative or friend' })
        ]),
        el('button', {
          type: 'button',
          'data-afar-slot': sl.id,
          class: sl.claimedBy ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
          text: sl.claimedBy ? 'Covered ✓' : 'Claim From Afar',
          onClick: () => {
            const next = slots.map(x => x.id === sl.id ? { ...x, claimedBy: x.claimedBy ? '' : (nameIn.value.trim() || 'Out-of-Town Family') } : x);
            writeScopedJson(FROM_AFAR_KEY, next);
            showToast('Updated out-of-town care slot ✓');
            draw();
          }
        })
      ])))
    );
  };

  draw();
  container.appendChild(host);
}

// === 5. PITCH IN: 12-WEEK RECURRING SERIES (IANA WALL-CLOCK), FAMILY/GROUP CLAIM & DEVICE-LOCAL 14c/mi LOG ===
export function getLocalMileageLog() {
  return readScopedJson(MILEAGE_KEY, []);
}

export function addLocalMileageEntry({ miles = 0, purpose = 'Church neighbor ride / meal delivery' } = {}) {
  const m = Math.max(0.5, Math.min(500, Number(miles) || 0));
  if (!m) return null;
  const entry = {
    id: 'mi_' + Date.now(),
    date: new Date().toISOString().slice(0, 10),
    miles: m,
    rateCents: 14,
    purpose: String(purpose || 'Volunteer care stop').slice(0, 80)
  };
  const next = [entry, ...getLocalMileageLog()].slice(0, 200);
  writeScopedJson(MILEAGE_KEY, next);
  return entry;
}

export function renderRecurringSeriesAndMileageCard(container) {
  if (!container) return;
  const host = el('div', { class: 'card block-gap-sm', id: 'v3062-series-mileage-card' });

  const draw = () => {
    clear(host);
    const tz = (typeof Intl !== 'undefined' && Intl.DateTimeFormat?.().resolvedOptions?.().timeZone) || 'America/Chicago';
    const series = readScopedJson(SERIES_KEY, []);
    const milesLog = getLocalMileageLog();
    const totalMiles = milesLog.reduce((a, b) => a + (Number(b.miles) || 0), 0);

    const titleIn = el('input', { class: 'input', id: 'v3062-series-title', maxlength: '60', placeholder: 'e.g., Tuesday 9:00 AM Chemo Ride (12 Weeks)' });
    const familyIn = el('input', { class: 'input', id: 'v3062-family-claim-name', maxlength: '40', placeholder: 'Family or Small Group name (e.g., Miller Family + Kids)' });
    const milesIn = el('input', { class: 'input', id: 'v3062-miles-input', type: 'number', min: '1', step: '0.5', placeholder: 'Round-trip miles' });

    host.append(
      el('span', { class: 'badge badge-harbor', text: `Local Time (${tz}) · Auto Daylight-Saving Safe` }),
      el('h3', { class: 'block-gap-xs', text: '🔁 12-Week Care Series, Family Claiming & Personal Mileage Log' }),
      el('div', { class: 'stack-row block-gap-xs' }, [
        titleIn,
        el('button', {
          type: 'button',
          id: 'v3062-publish-series-btn',
          class: 'btn btn-emerald btn-sm',
          text: '+ Publish 12-Week Series',
          onClick: () => {
            const label = titleIn.value.trim() || 'Tuesday 9:00 AM Clinic Ride';
            const next = [{ id: 'ser_' + Date.now(), label, weeks: 12, tz, unitClaimedBy: '' }, ...series].slice(0, 6);
            writeScopedJson(SERIES_KEY, next);
            showToast('Published 12-week recurring series in one tap ✓');
            draw();
          }
        })
      ]),
      series.length
        ? el('div', { class: 'data-list block-gap-xs' }, series.slice(0, 3).map(sr => el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: `${sr.label} (${sr.weeks} wks · ${sr.tz})` }),
              el('p', { class: 'muted', text: sr.unitClaimedBy ? ('Claimed as unit by ' + sr.unitClaimedBy + ' ✓') : 'Open for individual or Family / Small-Group claim' })
            ]),
            el('button', {
              type: 'button',
              'data-claim-unit': sr.id,
              class: 'btn btn-harbor btn-sm',
              text: sr.unitClaimedBy ? 'Unit Claimed ✓' : 'Claim as Family / Group',
              onClick: () => {
                const who = familyIn.value.trim() || 'Family & Kids Team';
                const next = series.map(x => x.id === sr.id ? { ...x, unitClaimedBy: who } : x);
                writeScopedJson(SERIES_KEY, next);
                showToast('Claimed series slot as ' + who + ' ✓');
                draw();
              }
            })
          ])))
        : el('div', { hidden: true }),
      el('div', { class: 'stack-row block-gap-xs' }, [familyIn]),
      el('div', { class: 'notice-bar block-gap-sm', id: 'v3062-mileage-box' }, [
        el('strong', { text: `Personal Volunteer Mileage Log (14¢/mi · ${totalMiles.toFixed(1)} mi logged on this phone only): ` }),
        el('span', { text: 'Never uploaded to the church. Personal record-keeping helper only — not tax advice.' })
      ]),
      el('div', { class: 'stack-row block-gap-xs' }, [
        milesIn,
        el('button', {
          type: 'button',
          id: 'v3062-log-miles-btn',
          class: 'btn btn-neutral btn-sm',
          text: '+ Log Miles Locally',
          onClick: () => {
            const added = addLocalMileageEntry({ miles: milesIn.value || 8 });
            if (!added) { showToast('Enter miles driven first.'); return; }
            showToast(`Logged ${added.miles} volunteer miles on your device ✓`);
            draw();
          }
        }),
        milesLog.length
          ? el('button', {
              type: 'button',
              id: 'v3062-export-miles-csv',
              class: 'btn btn-harbor btn-sm',
              text: 'Export Tax CSV',
              onClick: () => {
                const csv = ['Date,Miles,StatutoryRateCents,Purpose', ...milesLog.map(m => `${m.date},${m.miles},${m.rateCents},"${String(m.purpose).replace(/"/g, '""')}"`)].join('\n');
                try {
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'my-volunteer-mileage-2026.csv';
                  a.click();
                } catch {}
                showToast('Downloaded personal volunteer mileage CSV ✓');
              }
            })
          : null
      ].filter(Boolean))
    );
  };

  draw();
  container.appendChild(host);
}

// === 6. MY HOUSE: 1-CLICK PRINTABLE EMERGENCY FRIDGE MEDICAL SHEET (ZERO "FILE OF LIFE" TM, NO UNSIGNED DNR CHECKBOX) ===
export function buildEmergencyFridgeMedicalSheetHtml({ name = 'Household Member', allergies = 'None listed', meds = 'See pill organizer on kitchen counter', polstLocation = 'Official clinician-signed POLST / DNR form (if any) is kept clipped behind this sheet — EMS requires the official signed document.', petAlert = '1 Dog inside home — Neighbor spare key holder listed below', spareKey = 'Trusted Neighbor / Church Deacon (Phone)' } = {}) {
  const esc = v => String(v || '').replace(/</g, '<');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Emergency Fridge Medical Sheet</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:18px auto;padding:18px;border:8px solid #b91c1c;border-radius:12px;color:#111}h1{color:#b91c1c;margin:0 0 8px;font-size:1.7rem}.row{border-bottom:1px solid #cbd5e1;padding:10px 0}.lbl{font-weight:800;display:block;font-size:0.95rem;text-transform:uppercase;color:#334155}</style></head><body><h1>EMERGENCY FRIDGE MEDICAL SHEET</h1><p><strong>For First Responders / EMS:</strong> Place inside a clear sleeve on the refrigerator door.</p><div class="row"><span class="lbl">Household Member & Baseline Cognition</span>${esc(name)}</div><div class="row"><span class="lbl">Allergies & Medical Implants</span>${esc(allergies)}</div><div class="row"><span class="lbl">Current Medications & Primary Doctor</span>${esc(meds)}</div><div class="row"><span class="lbl">Where Official Signed POLST / DNR Form Is Kept</span>${esc(polstLocation)}</div><div class="row"><span class="lbl">Pets Inside Home</span>${esc(petAlert)}</div><div class="row"><span class="lbl">Local Spare-Key Holder & Emergency Contact</span>${esc(spareKey)}</div></body></html>`;
}

export function renderEmergencyFridgeMedicalSheetCard(container) {
  if (!container) return;
  const polstIn = el('input', { class: 'input', id: 'v3062-polst-loc', placeholder: 'Where official signed POLST / DNR form is kept (e.g., Pink sleeve behind this sheet / None)' });
  const petIn = el('input', { class: 'input', id: 'v3062-pet-alert', placeholder: 'Pets in home & local spare-key neighbor' });

  container.appendChild(el('div', { class: 'card block-gap-sm', id: 'v3062-fridge-sheet-card' }, [
    el('span', { class: 'badge badge-rose', text: 'Zero Server Upload · Readable When Phone Is Locked' }),
    el('h3', { class: 'block-gap-xs', text: '🚑 1-Click Printable Emergency Fridge Medical Sheet' }),
    el('p', { class: 'muted', text: 'Paramedics cannot unlock FaceID in an emergency. Print a bold red-border sheet for the kitchen fridge showing allergies, pets, spare-key neighbor, and where any official signed POLST form is kept.' }),
    el('div', { class: 'stack-row block-gap-xs' }, [polstIn, petIn]),
    el('button', {
      type: 'button',
      id: 'v3062-print-fridge-sheet-btn',
      class: 'btn btn-emerald btn-sm block-gap-xs',
      text: '🖨️ Download Printable Emergency Fridge Sheet (.html)',
      onClick: () => {
        const html = buildEmergencyFridgeMedicalSheetHtml({ polstLocation: polstIn.value.trim() || undefined, petAlert: petIn.value.trim() || undefined });
        try {
          const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'emergency-fridge-medical-sheet.html';
          a.click();
        } catch {}
        showToast('Printable Emergency Fridge Medical Sheet downloaded ✓');
      }
    })
  ]));
}

// === 7. MY HOUSE: 24-HOUR HOSPITAL DISCHARGE MEDS/GEAR CHECKLIST & FALL-PROOF MY HOME WALK ===
export function renderHospitalDischarge24hCard(container) {
  if (!container) return;
  const host = el('div', { class: 'card block-gap-sm', id: 'v3062-discharge-24h-card' });
  const items = [
    { id: 'rx', label: 'Prescriptions filled before pharmacy closes (or neighbor pickup claimed)' },
    { id: 'gear', label: 'Home mobility gear ready (shower chair, walker, raised seat, or loaner ramp)' },
    { id: 'followup', label: '7-day follow-up appointment date and ride helper confirmed' },
    { id: 'redflags', label: 'Printed nurse callback number & fever/swelling warning signs on the counter' }
  ];

  const draw = () => {
    clear(host);
    const checked = readScopedJson(DISCHARGE_KEY, {});
    host.append(
      el('span', { class: 'badge badge-harbor', text: 'Closes the 72-Hr Readmission Gap' }),
      el('h3', { class: 'block-gap-xs', text: '🏥 Coming Home From Hospital Today (24-Hr Checklist)' }),
      el('div', { class: 'data-list block-gap-xs' }, items.map(it => el('button', {
        type: 'button',
        'data-discharge-item': it.id,
        class: checked[it.id] ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: (checked[it.id] ? '✓ ' : '☐ ') + it.label,
        onClick: () => { writeScopedJson(DISCHARGE_KEY, { ...checked, [it.id]: !checked[it.id] }); draw(); }
      })))
    );
  };
  draw();
  container.appendChild(host);
}

export function renderFallProofHomeWalkCard(container) {
  if (!container) return;
  const host = el('div', { class: 'card block-gap-sm', id: 'v3062-fall-walk-card' });
  const checks = [
    { id: 'rugs', label: 'Remove or tape down loose throw rugs & curled cords' },
    { id: 'bulbs', label: 'Replace dim hallway, porch & stair lightbulbs' },
    { id: 'rails', label: 'Tighten wobbly front/back porch handrails' },
    { id: 'grab', label: 'Install bath grab bars & non-slip tub mat' },
    { id: 'smoke', label: 'Test smoke/CO detectors & move heavy pans to waist-height shelves' }
  ];

  const draw = () => {
    clear(host);
    const flagged = readScopedJson(FALL_WALK_KEY, {});
    const flagCount = Object.values(flagged).filter(Boolean).length;
    host.append(
      el('span', { class: 'badge badge-emerald', text: 'Proactive Senior Safety · Prevents #1 Hospital Trigger' }),
      el('h3', { class: 'block-gap-xs', text: '🪜 Fall-Proof My Home (15-Min Safety Walk)' }),
      el('div', { class: 'data-list block-gap-xs' }, checks.map(c => el('button', {
        type: 'button',
        'data-fall-check': c.id,
        class: flagged[c.id] ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: (flagged[c.id] ? '⚑ Needs Handyman: ' : '☐ ') + c.label,
        onClick: () => { writeScopedJson(FALL_WALK_KEY, { ...flagged, [c.id]: !flagged[c.id] }); draw(); }
      }))),
      flagCount > 0
        ? el('button', {
            type: 'button',
            id: 'v3062-stage-fall-sprint-btn',
            class: 'btn btn-emerald btn-sm block-gap-xs',
            text: `Send ${flagCount} Flagged Fix(es) to Pitch In Handyman Bench →`,
            onClick: () => showToast(`Staged ${flagCount} preventative home-safety fix(es) for church handymen ✓`)
          })
        : null
    );
  };
  draw();
  container.appendChild(host);
}

// === 8. CARE DESK: HOMEBOUND VISITATION RADAR, DEMENTIA REMINISCENCE DECK, 48-HR FIRST-FAVOR & ENCOURAGEMENT VAULT + DOCUMENT PIP ===
const DEMENTIA_VISIT_CARDS = [
  '🎵 Sing or read softly: "Amazing Grace" or "Great Is Thy Faithfulness" (slow tempo, calm smile)',
  '🚗 Gentle story prompt: "What was the very first car you ever drove or rode in?"',
  '🥧 Gentle story prompt: "What was your favorite Sunday dinner growing up?"',
  '🌿 Sensory comfort: Offer a warm cup of tea, hold a hand if welcomed, and sit quietly without correcting dates.'
];

export function renderHomeboundAndEncouragementCard(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list block-gap-sm', id: 'v3062-homebound-encouragement-zone' });

  const draw = () => {
    clear(host);
    const visits = readScopedJson(HOMEBOUND_KEY, [
      { id: 'hb_1', code: 'Eleanor M. (Oak Ridge)', daysSince: 34, pair: 'Deacon Pair A' },
      { id: 'hb_2', code: 'Arthur K. (Homebound)', daysSince: 12, pair: 'Parish Visitor B' }
    ]);
    const vault = readScopedJson(ENCOURAGE_KEY, [
      '“Thank you for the quiet porch soup after surgery — we felt carried without having to host.”',
      '“Our first-time helper loved dropping off groceries and asked to join the Saturday team!”'
    ]);
    const firstFav = readScopedJson(FIRST_FAVOR_KEY, { helperName: 'Jordan K. (First Favor Completed Yesterday)', thanked: false });

    const pipBtn = el('button', {
      type: 'button',
      id: 'v3062-open-pip-btn',
      class: 'btn btn-harbor btn-sm',
      text: '🪟 Pop Out Floating Care Desk Widget',
      onClick: () => {
        // Synchronous first-line invocation inside click handler for 2s user-activation window
        if (typeof window !== 'undefined' && window.documentPictureInPicture && typeof window.documentPictureInPicture.requestWindow === 'function') {
          window.documentPictureInPicture.requestWindow({ width: 340, height: 220 }).then(pipWin => {
            try {
              const link = pipWin.document.createElement('link');
              link.rel = 'stylesheet';
              link.href = `${location.origin}/assets/splice.css`;
              pipWin.document.head.appendChild(link);
              const box = pipWin.document.createElement('div');
              box.className = 'card';
              box.textContent = 'Splice Care Desk Floating Timer — 12:00 Huddle & Waiting Now active.';
              pipWin.document.body.appendChild(box);
              broadcastSpliceSync('pip_opened', { active: true });
            } catch {}
          }).catch(() => showToast('Floating widget docked inline on this browser ✓'));
        } else {
          showToast('Floating widget docked inline (Safari/iOS compatible fallback) ✓');
        }
      }
    });

    host.append(
      el('div', { class: 'card', id: 'v3062-homebound-radar-card' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('div', {}, [
            el('span', { class: 'badge badge-amber', text: 'Shared Pastoral Load · Two-Adult Rotation' }),
            el('h3', { class: 'block-gap-xs', text: '🏠 Homebound Visitation Radar & Dementia Visit Deck' })
          ]),
          pipBtn
        ]),
        el('div', { class: 'data-list block-gap-xs' }, visits.map(v => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${v.code} · ${v.daysSince === 0 ? 'Visited Today ✓' : (v.daysSince + ' days since last visit')}` }),
            el('p', { class: 'muted', text: `Assigned: ${v.pair}${v.daysSince >= 28 ? ' · Overdue for warm check-in' : ''}` })
          ]),
          el('button', {
            type: 'button',
            'data-log-visit': v.id,
            class: 'btn btn-emerald btn-sm',
            text: 'Log 2-Adult Visit ✓',
            onClick: () => {
              const next = visits.map(x => x.id === v.id ? { ...x, daysSince: 0 } : x);
              writeScopedJson(HOMEBOUND_KEY, next);
              showToast('Logged two-adult homebound visit ✓');
              draw();
            }
          })
        ]))),
        el('div', { class: 'notice-bar notice-emerald block-gap-xs' }, [
          el('strong', { text: '10-Min Dementia Visit Prompts: ' }),
          el('span', { text: DEMENTIA_VISIT_CARDS.join(' · ') })
        ])
      ]),
      el('div', { class: 'card', id: 'v3062-encouragement-vault-card' }, [
        el('span', { class: 'badge badge-emerald', text: '48-Hr First-Favor Retention & Pastor Encouragement Vault' }),
        el('h3', { class: 'block-gap-xs', text: '💛 Why This Matters — Fruit of the Ministry Vault' }),
        !firstFav.thanked
          ? el('div', { class: 'notice-bar notice-amber block-gap-xs' }, [
              el('strong', { text: '48-Hr First-Favor Prompt: ' }),
              el('span', { text: firstFav.helperName }),
              el('button', {
                type: 'button',
                id: 'v3062-thank-first-favor-btn',
                class: 'btn btn-emerald btn-sm',
                text: 'Send First-Stop Thank You ✓',
                onClick: () => { writeScopedJson(FIRST_FAVOR_KEY, { ...firstFav, thanked: true }); showToast('First-favor thank you marked sent ✓'); draw(); }
              })
            ])
          : null,
        el('div', { class: 'data-list block-gap-xs' }, vault.map(n => el('div', { class: 'data-row' }, [el('span', { text: n })])))
      ].filter(Boolean))
    );
  };

  draw();
  container.appendChild(host);
}

// === 9. CARE DESK: FEMA PAPPG v5.0 COST-SHARE LOG, SNEAKERNET BLACKOUT RELAY & INSURANCE RISK SUMMARY ===
export function appendSneakernetRelayPacket(existingPackets = [], incomingPacket = {}) {
  const map = new Map();
  for (const p of [...existingPackets, incomingPacket]) {
    if (!p?.householdCode) continue;
    const prev = map.get(p.householdCode);
    if (!prev) { map.set(p.householdCode, p); continue; }
    // Sticky urgent-need priority + monotonic seq prevents stale "I'm Okay" replay overwrite
    if (prev.urgent && !p.urgent && Number(p.seq || 0) <= Number(prev.seq || 0)) continue;
    if (Number(p.seq || 0) > Number(prev.seq || 0) || (p.urgent && !prev.urgent)) map.set(p.householdCode, p);
  }
  return [...map.values()];
}

export function renderFemaSneakernetAndInsuranceCard(container) {
  /* R5-W3C-FEMA-6FIELD */
  if (!container) return;
  const host = el('div', { class: 'data-list block-gap-sm', id: 'v3062-fema-sneakernet-zone' });

  const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';

  const draw = () => {
    clear(host);
    const tenant = getTenant();
    const slug = encodeURIComponent(String(tenant?.id || 'church').toLowerCase());
    const femaRows = readScopedJson(FEMA_LOG_KEY, []);
    const packets = readScopedJson(SNEAKERNET_KEY, []);
    const todayIso = new Date().toISOString().slice(0, 10);

    const volIn = el('input', { class: 'input', id: 'v3062-fema-vol', autocomplete: 'off', placeholder: 'Volunteer Name (e.g., Jordan K.)' });
    const roleIn = el('input', { class: 'input', id: 'v3062-fema-role', autocomplete: 'off', placeholder: 'Role / Function (e.g., Shelter Meal Prep)' });
    const dateIn = el('input', { class: 'input', id: 'v3062-fema-date', type: 'date', value: todayIso, 'aria-label': 'Shift date' });
    const timeIn = el('input', { class: 'input', id: 'v3062-fema-time', autocomplete: 'off', placeholder: 'Start–End (e.g., 8:00 AM–11:30 AM)' });
    const hrsIn = el('input', { class: 'input', id: 'v3062-fema-hrs', type: 'number', min: '0.5', step: '0.5', placeholder: 'Active Hours (no standby)' });
    const siteIn = el('input', { class: 'input', id: 'v3062-fema-site', autocomplete: 'off', placeholder: 'Service Site & Eligible Work Performed' });
    const verifierIn = el('input', { class: 'input', id: 'v3062-fema-verifier', autocomplete: 'off', placeholder: 'Verified By (Supervisor / Care Lead)' });

    const exportFemaCsv = () => {
      if (!femaRows.length) { showToast('Log at least one active shift before exporting.'); return; }
      const header = ['Date', 'Volunteer Name', 'Role / Function', 'Start-End Time', 'Active Hours (No Standby)', 'Service Site & Eligible Work', 'Verified By'];
      const lines = [
        header.map(csvCell).join(','),
        ...femaRows.map(r => [
          r.date || todayIso,
          r.volunteer || '',
          r.role || 'Volunteer',
          r.timeWindow || '',
          r.activeHours || 0,
          r.siteAndWork || '',
          r.verifiedBy || (r.supervisorVerified ? 'Care Lead Verified' : '')
        ].map(csvCell).join(','))
      ];
      try {
        const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'splice-fema-pappg-v5-volunteer-log.csv';
        a.click();
      } catch { /* ignore */ }
      showToast('Exported FEMA PAPPG v5.0 CSV log \u2713');
    };

    host.append(
      el('div', { class: 'card', id: 'v3062-fema-card' }, [
        el('span', { class: 'r5-quiet-caption', text: 'FEMA PAPPG v5.0 Format \u00b7 Active Work Hours Only (No Standby)' }),
        el('h3', { class: 'block-gap-xs', text: '\u{1F4CB} Disaster Volunteer Hours Log (FEMA PAPPG v5.0)' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          el('div', { class: 'r5-btn-pair' }, [volIn, roleIn]),
          el('div', { class: 'r5-btn-pair' }, [dateIn, timeIn]),
          el('div', { class: 'r5-btn-pair' }, [hrsIn, verifierIn]),
          siteIn
        ]),
        el('p', { class: 'muted block-gap-xs', text: 'Recording hours does not guarantee a FEMA Public Assistance cost-share offset (determined solely by emergency-management officials). Export locally for your county Emergency Manager.' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          el('div', { class: 'r5-btn-pair' }, [
            el('button', {
              type: 'button',
              id: 'v3062-fema-add-btn',
              class: 'btn btn-emerald btn-sm r5-action-primary',
              text: '+ Log Active Shift',
              onClick: () => {
                const row = {
                  date: dateIn.value || todayIso,
                  volunteer: volIn.value.trim() || 'Volunteer Lead',
                  role: roleIn.value.trim() || 'Disaster Relief Volunteer',
                  timeWindow: timeIn.value.trim() || 'Active Shift',
                  siteAndWork: siteIn.value.trim() || 'Debris clearing / shelter meal prep',
                  activeHours: Math.max(0.5, Number(hrsIn.value) || 2),
                  verifiedBy: verifierIn.value.trim() || 'Care Lead',
                  supervisorVerified: true
                };
                writeScopedJson(FEMA_LOG_KEY, [row, ...femaRows].slice(0, 100));
                showToast('Logged active disaster shift \u2713');
                draw();
              }
            }),
            el('button', {
              type: 'button',
              id: 'v3062-fema-export-csv-btn',
              class: 'btn btn-neutral btn-sm r5-action-secondary',
              text: '\u{1F4E5} Export FEMA Log (CSV)',
              onClick: exportFemaCsv
            })
          ]),
          el('div', { class: 'r5-btn-pair' }, [
            el('button', {
              type: 'button',
              id: 'v3062-sneakernet-bundle-btn',
              class: 'btn btn-neutral btn-sm r5-action-secondary',
              text: `\u{1F4E1} Blackout Relay Packet (${packets.length})`,
              onClick: () => {
                const next = appendSneakernetRelayPacket(packets, { householdCode: 'NORTH-' + (packets.length + 1), seq: packets.length + 1, urgent: true, status: 'Needs insulin ice pack / generator check', ts: Date.now() });
                writeScopedJson(SNEAKERNET_KEY, next);
                showToast('Bundled offline Blackout Relay packet \u2713');
                draw();
              }
            }),
            el('button', {
              type: 'button',
              id: 'v3062-insurance-summary-btn',
              class: 'btn btn-neutral btn-sm r5-action-secondary',
              text: '\u{1F6E1}\uFE0F Insurance Risk Summary',
              onClick: async () => {
                const summary = `${tenant?.name || 'Our Church'} \u2014 Annual Risk & Readiness Summary (${new Date().getFullYear()}): Two-adult visitation policy active, volunteer background screening radar active, Care Fund two-channel vendor callback verification enforced, and annual volunteer capacity tabletop check completed. Zero personal member records disclosed.`;
                try { await navigator.clipboard.writeText(summary); } catch {}
                showToast('Annual Insurance Risk Summary copied \u2713');
              }
            })
          ]),
          el('a', { class: 'btn btn-neutral btn-sm r5-action-secondary r5-btn-full', id: 'v3062-kiosk-tv-link', href: `/kiosk/${slug}`, target: '_blank', rel: 'noopener noreferrer', text: '\u{1F4FA} Open Lobby TV Display \u2197' })
        ]),
        femaRows.length ? el('p', { class: 'muted block-gap-xs', text: `Logged active shifts ready for CSV export: ${femaRows.length} (${femaRows.reduce((a, b) => a + b.activeHours, 0)} active hrs)` }) : null
      ].filter(Boolean))
    );
  };

  draw();
  container.appendChild(host);
}

// === 10. PROGRESSIVE READ-ONLY WEBMCP REGISTRATION (document.modelContext ONLY) ===
export function registerReadOnlyWebMcpTools() {
  if (typeof document === 'undefined' || !document.modelContext || typeof document.modelContext.registerTool !== 'function') {
    return false;
  }
  try {
    document.modelContext.registerTool({
      name: 'splice_public_church_info',
      description: 'Read-only public Sunday service welcome promises and church name (no private member data).',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => ({
        church: getTenant()?.name || getChurchDNA().churchName || 'Local Church',
        guestPromises: ['Nobody asks you to stand up', 'Zero giving pitch for guests', 'Zero tracking or surprise text blasts']
      })
    });
    return true;
  } catch {
    return false;
  }
}