import { el, showToast } from '../core/dom.js';
import { getTenant, getConfig, isPlaceholderPhone, pushCareQueueItem, notify } from '../core/state.js';
import { recordWarmTouchCue, getWarmTouchCues } from '../core/bus.js';
import {
  openSheet, openQuickCard, openSafetyGate, closeShell, createDignityPledgeBanner
} from '../core/shells.js';
import { openHouseholdCareStorySheet } from './l2-visit-loops.js';

const L15_STORAGE_KEY = 'splice_v184_l15_progress';

const SOUL_CARE_PARTNER = {
  roleLabel: 'Private Soul-Care Encouragement Partner',
  partnerName: 'Pastor / Prayer Companion (Walled Off From Leadership Reports)',
  promise: 'Your Soul-Care partner is here purely to pray with you and guard your heart—never to grade your hours, audit your visits, or report to staff.'
};

const STARTER_HOUSEHOLDS = [
  { id: 'sh1', label: 'Starter Household #1 — Northside Recovery', rhythm: 'Bi-weekly porch drop or 10-min call', mentorPaired: true, lastTouch: '4 days ago' },
  { id: 'sh2', label: 'Starter Household #2 — West Area Senior', rhythm: 'Every other Thursday coffee check-in', mentorPaired: true, lastTouch: '9 days ago' }
];

const OBSERVED_VISIT_CHECKLIST = [
  { id: 'ov1', text: 'Pre-Visit Brief: Confirmed allergies, porch/knock rules, and Private Mode clearance with coach.' },
  { id: 'ov2', text: 'Listening Posture: Held unhurried space without offering unsolicited fixes or clinical advice.' },
  { id: 'ov3', text: 'Clear Boundaries: Kept private confessions routed to Private Pastor Talk and promised zero unauthorized funds.' },
  { id: 'ov4', text: 'Clean Close: Logged 3-minute helper check-in (zero private household details) and protected Sabbath afterward.' }
];

const RESIDENCY_STAGES = [
  {
    stage: 'Stage 1 · Days 1–21 (Foundations & Ride-Along)',
    milestones: [
      { id: 'r1', text: 'Complete Care Boundaries & Mandatory Reporting orientation' },
      { id: 'r2', text: 'Ride along on 2 porch drops or hospital visits alongside an experienced Care Team leader' },
      { id: 'r3', text: 'Set personal monthly serving cap & protected Sabbath day' }
    ]
  },
  {
    stage: 'Stage 2 · Days 22–45 (Co-Visits & Listening Posture)',
    milestones: [
      { id: 'r4', text: 'Co-lead 1 follow-up check-in using the Read-Aloud Pocket Visit Card' },
      { id: 'r5', text: 'Log first 3-Minute Helper Check-In (zero private medical notes)' },
      { id: 'r6', text: 'Practice warm hand-off to Private Pastor Talk for confidential needs' }
    ]
  },
  {
    stage: 'Stage 3 · Days 46–70 (Guided Solo Care)',
    milestones: [
      { id: 'r7', text: 'Carry 2 ongoing 30/60/90-day check-ins independently' },
      { id: 'r8', text: 'Complete Care Fund Step 1 intake & 211 local aid orientation' },
      { id: 'r9', text: 'Verify local emergency & domestic safety escalation contacts' }
    ]
  },
  {
    stage: 'Stage 4 · Days 71–90 (Commissioning & Rhythm)',
    milestones: [
      { id: 'r10', text: 'Complete all 6 Care Training Academy modules' },
      { id: 'r11', text: '15-minute review with Care Helper Coach on pace and burnout guardrails' },
      { id: 'r12', text: 'Commissioned into steady Care Helper rotation' }
    ]
  }
];

const ACADEMY_MODULES = [
  {
    id: 'm1',
    title: '1. Presence Over Fixing',
    duration: '8 min',
    summary: 'How to sit calmly with grieving or overwhelmed neighbors without rushing to offer clichés or unsolicited advice.',
    drill: 'Practice a 3-sentence check-in that offers one concrete favor (porch meal or errand) with zero pressure to reply.'
  },
  {
    id: 'm2',
    title: '2. Private Pastor Scope vs. Care Helper Scope',
    duration: '6 min',
    summary: 'Knowing the exact boundary between practical neighborly care and confidential pastoral counseling.',
    drill: 'When someone begins sharing deep personal confession or marital crisis, pause gently and offer a warm introduction to Private Pastor Talk.'
  },
  {
    id: 'm3',
    title: '3. Mandatory Reporting & Domestic Safety Red Lines',
    duration: '10 min',
    summary: 'Zero couples counseling in abuse situations, safe contact defaults, and immediate direct reporting steps.',
    drill: 'Suspect child or vulnerable-adult abuse? Call 911 or county protection directly—never wait for church approval. Never text a household marked "Do NOT Call/Text".'
  },
  {
    id: 'm4',
    title: '4. Quiet Dignity & Porch-Drop Etiquette',
    duration: '5 min',
    summary: 'Protecting household privacy, respecting allergies, honoring quiet hours, and keeping addresses off personal group texts.',
    drill: 'Confirm allergy tags and porch cooler notes before dropping off, and never photograph a recipient’s home or porch.'
  },
  {
    id: 'm5',
    title: '5. Protecting Sabbath & Spotting Compassion Fatigue',
    duration: '7 min',
    summary: 'Why sustainable long-term care depends on taking Quiet Weeks early and debriefing heavy visits.',
    drill: 'Use the 3-Minute Helper Check-In after any hospital or grief visit rated 4/5 or higher in emotional weight.'
  },
  {
    id: 'm6',
    title: '6. Crisis De-Escalation & 911 / 988 Handoff',
    duration: '8 min',
    summary: 'Staying physically calm, keeping emergency lines front-and-center, and handing off cleanly to first responders.',
    drill: 'Verify your offline Pocket Visit Card has 911, 988, and your church Care Desk phone saved before heading into a visit.'
  }
];

const SCENARIO_DRILLS = [
  {
    id: 'sd1',
    prompt: 'Scenario 1 · Porch Meal Drop: You drop off dinner and the spouse breaks down sharing a deep marriage crisis.',
    bestMove: 'Pause with compassion, avoid giving clinical advice or taking sides, and offer a warm introduction to Private Pastor Talk.'
  },
  {
    id: 'sd2',
    prompt: 'Scenario 2 · Cash Request on the Porch: A neighbor asks you directly for $200 cash for an overdue electric bill.',
    bestMove: 'Never hand out personal cash or promise Care Fund approval — submit Care Fund Step 1 Intake so two Care Leads pay the utility directly.'
  },
  {
    id: 'sd3',
    prompt: 'Scenario 3 · Unsafe Home Situation: You arrive for a wellness visit and see signs of imminent harm or child/elder neglect.',
    bestMove: 'Step to safety and contact 911 or county Child/Adult Protection immediately — never wait for church permission.'
  }
];

const DEFAULT_LONG_TAIL = [
  { id: 'lt1', anchor: '30-Day Check-In', household: 'Grief Support — Northside Household', note: 'First month after funeral; drop a quiet card or soup—no reply needed.', status: 'open' },
  { id: 'lt2', anchor: '60-Day Check-In', household: 'Caregiver Relief — West Area', note: 'Check if spouse needs a 2-hour Saturday respite break.', status: 'open' },
  { id: 'lt3', anchor: '90-Day Check-In', household: 'Job Transition — Meadow Creek', note: 'Warm coffee check-in; verify utility bridge is no longer needed.', status: 'open' },
  { id: 'lt4', anchor: '1-Year Check-In', household: 'First Anniversary Check-In', note: 'Remembering loved one’s 1-year mark with a handwritten note.', status: 'open' }
];

function loadL15State() {
  try {
    const raw = localStorage.getItem(L15_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        milestones: parsed.milestones || { r1: true },
        observed: parsed.observed || {},
        modules: parsed.modules || { m1: true },
        reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
        soulCareNotes: Array.isArray(parsed.soulCareNotes) ? parsed.soulCareNotes : [],
        longTail: Array.isArray(parsed.longTail) ? parsed.longTail : DEFAULT_LONG_TAIL.map(i => ({ ...i })),
        starterTouches: parsed.starterTouches || {},
        visitActiveMap: parsed.visitActiveMap || {},
        discharge72hDone: Boolean(parsed.discharge72hDone),
        discharge72hAt: parsed.discharge72hAt || '',
        intercessorPledgeAccepted: Boolean(parsed.intercessorPledgeAccepted)
      };
    }
  } catch { /* ignore */ }
  return {
    milestones: { r1: true },
    observed: {},
    modules: { m1: true },
    reflections: [],
    soulCareNotes: [],
    longTail: DEFAULT_LONG_TAIL.map(i => ({ ...i })),
    starterTouches: {},
    visitActiveMap: {},
    discharge72hDone: false,
    discharge72hAt: '',
    intercessorPledgeAccepted: false
  };
}

function saveL15State(data) {
  try { localStorage.setItem(L15_STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
}

export function openWarmTouchNoteSheet(householdId, householdLabel, onLogged) {
  const cueIn = el('textarea', {
    class: 'textarea',
    maxlength: '140',
    placeholder: 'Optional 1-line practical cue for the next helper (e.g., "Freezer full — soup next week; prefers afternoon porch drop"). Zero medical diagnoses or confessions…'
  });

  const finish = cueText => {
    recordWarmTouchCue(householdId, householdLabel, cueText);
    if (onLogged) onLogged(cueText);
    closeShell(true);
    showToast(cueText
      ? `Warm touch + continuity cue saved for ${householdLabel} (synced to Care Team).`
      : `Warm touch logged cleanly for ${householdLabel}.`);
    notify();
  };

  openSheet({
    title: 'Log Warm Touch & Quick Cue',
    subtitle: `${householdLabel} · Optional practical cue for the next helper (max 140 chars)`,
    showDignityPledge: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Privacy Guard: Keep notes strictly practical (porch rules, freezer status, good day to call). Never enter medical diagnoses or private confessions.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Quick Practical Note for the Next Person (Optional)' }), cueIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Log Without Note', onClick: () => finish('') }),
      el('button', { type: 'button', class: 'btn btn-emerald', text: 'Save Cue & Log ✓', onClick: () => finish(cueIn.value.trim()) })
    ]
  });
}

function openHandToCareTeamSheet(item, data) {
  const reasonIn = el('textarea', {
    class: 'textarea',
    maxlength: '140',
    placeholder: 'Quick 1-line context for Care Team (e.g., "Utility bill gap surfaced" or "Would welcome a pastor call")…'
  });

  openSheet({
    title: 'Hand to Care Team',
    subtitle: `${item.anchor} — ${item.household}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Hands this household cleanly to Care Team Needs Attention Now with a live status receipt so nothing gets dropped.' }),
        el('div', { class: 'field' }, [el('label', { text: '1-Line Handoff Note for Care Team (Optional)' }), reasonIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Confirm Hand-Off to Care Team ✓',
        onClick: () => {
          const note = reasonIn.value.trim();
          item.status = 'handed_off';
          item.handoffNote = note || 'Handed off for Care Team / Pastor follow-up.';
          saveL15State(data);
          recordWarmTouchCue(item.id, item.household, `Handed to Care Team: ${item.handoffNote}`);
          pushCareQueueItem({
            label: `Helper Handoff (${item.anchor}): ${item.household}${note ? ` — ${note}` : ''}`,
            tier: 'Care Team / Pastor Follow-Up',
            category: 'care'
          });
          closeShell(true);
          showToast('Handed to Care Team ✓ — visible now in Needs Attention Now.');
          notify();
        }
      })
    ]
  });
}

function openSoulCareNoteSheet(data) {
  const kindSel = el('select', { class: 'select', 'aria-label': 'How can your Soul-Care Partner encourage you?' }, [
    el('option', { value: 'Coffee / Prayer Walk', text: 'Unhurried Coffee or Prayer Walk' }),
    el('option', { value: 'Quick Prayer Text', text: 'Quiet Prayer Request for My Own Heart' }),
    el('option', { value: 'Heavy Visit Debrief', text: 'Debrief After a Heavy Grief or Hospital Visit' }),
    el('option', { value: 'Need a Rest Week', text: 'Checking In Before Taking a Rest Season' })
  ]);
  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '220',
    placeholder: 'Share honestly for your own heart (zero member names needed — stays strictly between you and your Soul-Care Partner, never on staff or Elder dashboards)…'
  });

  openSheet({
    title: 'Private Soul-Care Partner Note',
    subtitle: 'Strictly walled off from leadership metrics, attendance logs & staff audits',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: SOUL_CARE_PARTNER.promise }),
        el('div', { class: 'field' }, [el('label', { text: 'Type of Encouragement' }), kindSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Private Note for Your Soul-Care Partner' }), noteIn]),
        data.soulCareNotes.length
          ? el('div', { class: 'brief-box' }, [
              el('strong', { text: 'Recent Private Check-Ins (On-Device Only)' }),
              el('div', { class: 'data-list block-gap-sm' }, data.soulCareNotes.slice(0, 3).map(n =>
                el('div', { class: 'data-row' }, [
                  el('div', {}, [
                    el('strong', { text: `${n.date} · ${n.kind}` }),
                    el('p', { class: 'muted', text: n.text })
                  ])
                ])
              ))
            ])
          : null
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Send Private Soul-Care Note ✓',
        onClick: () => {
          const text = noteIn.value.trim() || 'Would appreciate prayer and a quick coffee this week.';
          data.soulCareNotes.unshift({
            id: `sc_${Date.now()}`,
            date: new Date().toLocaleDateString(),
            kind: kindSel.value,
            text
          });
          data.soulCareNotes = data.soulCareNotes.slice(0, 15);
          saveL15State(data);
          closeShell(true);
          showToast('Private note saved for your Soul-Care Partner (kept completely off leadership logs).');
          notify();
        }
      })
    ]
  });
}

function openPocketVisitCard(tenant, cfg) {
  const deskLabel = isPlaceholderPhone(tenant.carePhone) ? 'Set Care Desk Phone in Church Setup' : `Care Desk ${tenant.carePhone}`;
  openQuickCard({
    title: 'Read-Aloud Pocket Visit Card',
    subtitle: `${tenant.name} · ${deskLabel} · Offline Printable`,
    printable: true,
    wakeLock: true,
    items: [
      { label: 'Before Knocking (30-Sec Reset)', detail: 'Silence phone, check allergy/porch notes, and remember: presence matters more than answers.' },
      { label: 'Opening Check-In Prompt', detail: '"We do not need to fix anything today—I just wanted to sit with you for a few minutes and see what would lighten your week."' },
      { label: 'Dementia-Friendly Visit Tips (4 Quick Habits)', detail: '1. Never quiz memory ("Do you remember me?") — introduce yourself warmly by name. 2. Read familiar Psalms or sing well-known hymns. 3. Keep visits short and calm (20–30 min). 4. Check on the family caregiver’s rest first.' },
      { label: 'Scripture References for Quiet Reading', detail: 'Psalm 23 (Steadiness) · Psalm 34:18 (Nearness in grief) · Matthew 11:28–30 (Rest for the weary).' },
      { label: 'Dignity & Interpreter Safeguard', detail: 'Never photograph homes or post about who you helped on social media. Never ask a member’s child to act as an informal ASL or language interpreter.' },
      { label: 'Short Closing Prayer Prompt', detail: 'Pray plainly for rest tonight, strength for the next small step, and steady neighbors around the home.' },
      { label: 'Mandatory Reporting & Safety Red Line', detail: `${cfg.reportingPolicy.statuteRef} Suspect child or vulnerable-adult abuse? Call 911 or county protection directly—never wait for church approval. Emergency: 911 / 988 (ASL & Spanish "Ayuda" available).` }
    ]
  });
}

function openHighRiskSequenceCard(tenant) {
  openQuickCard({
    title: '7-Step High-Risk Sequence Card',
    subtitle: `${tenant.name} · Standalone Printable Field Safeguard`,
    printable: true,
    wakeLock: true,
    items: [
      { label: 'Step 1 — Immediate Physical Safety', detail: 'If weapon, overdose, medical emergency, or active violence is present: step to safety and call 911 immediately.' },
      { label: 'Step 2 — Suicide or Self-Harm', detail: 'Stay physically present, remove immediate hazards if safe, and call/text 988 together (ASL & Spanish "Ayuda" available).' },
      { label: 'Step 3 — Suspected Child or Vulnerable-Adult Abuse', detail: 'Call 911 or county child/adult protection directly—never wait for church permission or approval.' },
      { label: 'Step 4 — Domestic Safety Shield', detail: 'Never offer couples mediation. Respect Do NOT Call/Text defaults and connect with 1-800-799-7233.' },
      { label: 'Step 5 — Keep Private Pastor Care Confidential', detail: 'Do not ask probing interrogation questions; invite a warm hand-off to an Ordained Pastor.' },
      { label: 'Step 6 — Zero Informal Financial Promises', detail: 'Never hand out personal cash or promise Care Fund approval on the porch; route via Care Fund Step 1.' },
      { label: 'Step 7 — Debrief Within 24 Hours', detail: 'Log a 3-minute helper check-in (zero names) and connect with your Care Helper Coach or Soul-Care Partner.' }
    ]
  });
}

function openCareFundStep1Sheet() {
  const vendorIn = el('input', { class: 'input', placeholder: 'e.g., Xcel Energy, CenterPoint, Landlord name, or Auto Shop' });
  const dueIn = el('input', { class: 'input', placeholder: 'e.g., Disconnect date Friday · Approx. $240 gap' });
  const aid211Cb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Care Fund — Step 1 Helper Intake',
    subtitle: 'Prepares facts cleanly for Care Team dual-leader approval (helpers never promise funds).',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Direct-to-Vendor Policy: Never hand out cash or promise approval. Capture the vendor name and deadline so two Care Team leaders can review promptly.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Utility, Landlord or Vendor Payee Name' }), vendorIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Deadline & Approximate Amount Needed' }), dueIn]),
        el('label', { class: 'check-tile' }, [aid211Cb, el('span', { text: 'Walked household through 211 / County Energy Assistance or food shelf options.' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Submit to Care Team Review →',
        onClick: () => {
          const vendor = vendorIn.value.trim();
          if (!vendor) { showToast('Please enter the utility or vendor payee name.'); return; }
          pushCareQueueItem({
            label: `Care Fund Step 1 Intake: ${vendor}${dueIn.value.trim() ? ` (${dueIn.value.trim()})` : ''}`,
            tier: 'Care Fund Dual-Leader Review',
            category: 'finance'
          });
          closeShell(true);
          showToast('Step 1 Care Fund intake routed cleanly to Care Team.');
        }
      })
    ]
  });
}

function openSupervisionSheet() {
  const weightSel = el('select', { class: 'select', 'aria-label': 'Emotional weight of visit' }, [
    el('option', { value: '1', text: '1 — Light & Encouraging' }),
    el('option', { value: '2', text: '2 — Steady Routine Care' }),
    el('option', { value: '3', text: '3 — Tender / Heavy Season' }),
    el('option', { value: '4', text: '4 — Heavy Grief or Crisis (Debrief Suggested)' }),
    el('option', { value: '5', text: '5 — Acute Emergency (Care Lead Debrief Recommended)' })
  ]);
  const boundaryCb = el('input', { type: 'checkbox', checked: true });
  const debriefCb = el('input', { type: 'checkbox' });
  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '180',
    placeholder: 'Self-check-in only (no member names, addresses, or medical details — max 180 chars)…'
  });

  openSheet({
    title: '3-Minute Helper Check-In',
    subtitle: 'Protects helper health & boundaries · Zero member names stored.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Emotional Weight of This Visit' }), weightSel]),
        el('label', { class: 'check-tile' }, [boundaryCb, el('span', { text: 'I stayed within practical care boundaries (no private counseling or financial promises).' })]),
        el('label', { class: 'check-tile' }, [debriefCb, el('span', { text: 'Request a 10-minute private debrief call with my Care Helper Coach.' })]),
        el('div', { class: 'field' }, [el('label', { text: 'What Helped / What You Need Next' }), noteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Log Check-In ✓',
        onClick: () => {
          const data = loadL15State();
          const w = Number(weightSel.value);
          data.reflections.unshift({
            id: `ref_${Date.now()}`,
            weight: w,
            debrief: debriefCb.checked || w >= 4,
            note: noteIn.value.trim() || 'Steady visit logged.',
            date: new Date().toLocaleDateString()
          });
          saveL15State(data);
          if (debriefCb.checked || w >= 4) {
            pushCareQueueItem({
              label: `Helper Debrief Requested (Weight ${w}/5)`,
              tier: 'Care Helper Coach Check-In',
              category: 'debrief'
            });
          }
          closeShell(true);
          showToast(debriefCb.checked || w >= 4
            ? 'Check-in saved — Care Helper Coach notified for a supportive debrief.'
            : '3-Minute helper check-in saved. Thank you for caring well.');
          notify();
        }
      })
    ]
  });
}

function renderLongTailQueue(container, tenant, cfg) {
  const data = loadL15State();
  const warmCues = getWarmTouchCues();
  const visibleAnchors = data.longTail.filter(i => i.status === 'open' || i.status === 'handed_off');
  const openCount = data.longTail.filter(i => i.status === 'open').length;

  const starterRows = el('div', { class: 'data-list' }, STARTER_HOUSEHOLDS.map(sh => {
    const touched = data.starterTouches[sh.id];
    const visitActive = Boolean(data.visitActiveMap?.[sh.id]);
    const cueObj = warmCues[sh.id];
    return el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: sh.label }),
        el('p', { class: 'muted', text: `${sh.rhythm} · Last touch: ${touched || sh.lastTouch}` }),
        cueObj?.cue ? el('p', { class: 'muted', text: `Cue for next helper: ${cueObj.cue}` }) : null
      ].filter(Boolean)),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Care Story',
          onClick: () => openHouseholdCareStorySheet(sh.label)
        }),
        el('button', {
          type: 'button',
          class: visitActive ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
          text: visitActive ? 'Safely Done ✓' : 'Visit Started',
          onClick: () => {
            data.visitActiveMap = { ...(data.visitActiveMap || {}), [sh.id]: !visitActive };
            saveL15State(data);
            showToast(!visitActive
              ? 'Visit check-in active (zero GPS) — nudges you first at 2 hrs before alerting Backup Lead.'
              : 'Visit closed safely ✓');
            notify();
          }
        }),
        el('button', {
          type: 'button',
          class: touched ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: touched ? 'Checked In ✓ (+ Cue)' : 'Log Warm Touch',
          onClick: () => openWarmTouchNoteSheet(sh.id, sh.label, () => {
            data.starterTouches[sh.id] = 'Today';
            saveL15State(data);
          })
        })
      ])
    ]);
  }));

  const anchorRows = el('div', { class: 'data-list' },
    visibleAnchors.length
      ? visibleAnchors.map(item => {
          const isHandedOff = item.status === 'handed_off';
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: `${item.anchor} — ${item.household}` }),
              el('p', { class: 'muted', text: isHandedOff ? `Handed to Care Team: ${item.handoffNote || 'Queued in Care Team'}` : item.note }),
              isHandedOff
                ? el('div', { class: 'status-strip' }, [
                    el('span', { class: 'badge badge-emerald', text: '1. Received ✓' }),
                    el('span', { class: 'badge badge-harbor', text: '2. Care Team Assigned' }),
                    el('span', { class: 'badge', text: '3. Backup Ready' })
                  ])
                : null
            ].filter(Boolean)),
            el('div', { class: 'stack-row' }, isHandedOff
              ? [
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Care Story',
                    onClick: () => openHouseholdCareStorySheet(item.household)
                  })
                ]
              : [
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Care Story',
                    onClick: () => openHouseholdCareStorySheet(item.household)
                  }),
                  el('button', {
                    type: 'button',
                    class: 'btn btn-emerald btn-sm',
                    text: 'Log Warm Touch',
                    onClick: () => openWarmTouchNoteSheet(item.id, `${item.anchor} — ${item.household}`, () => {
                      item.status = 'done';
                      saveL15State(data);
                    })
                  }),
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Hand to Care Team',
                    onClick: () => openHandToCareTeamSheet(item, data)
                  })
                ]
            )
          ]);
        })
      : [el('p', { class: 'muted', text: 'All ongoing 30/60/90-day & 1-year check-ins are covered for this week.' })]
  );

  container.appendChild(el('div', { class: 'card-grid cols-2' }, [
    el('div', { id: 'l15-starters', class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'My 2 Assigned Starter Households' }),
        el('span', { class: 'badge badge-harbor', text: '1-to-1 Coach Backed' })
      ]),
      el('p', { class: 'muted', text: 'New Care Helpers start with just 2 steady households paired alongside a named Care Helper Coach.' }),
      starterRows,
      el('div', { class: 'stack-row block-gap-md' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Ping My 1-to-1 Care Helper Coach',
          onClick: () => {
            pushCareQueueItem({ label: 'Care Helper Requested 1-to-1 Coach Check-In', tier: 'Care Helper Coach', category: 'mentor' });
            showToast('Coach pinged cleanly for a quick 10-minute check-in call.');
          }
        })
      ])
    ]),
    el('div', { id: 'l15-anchors', class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Ongoing Check-Ins (30, 60, 90 Days & 1 Year)' }),
        el('span', { class: 'badge badge-emerald', text: `${openCount} Active` })
      ]),
      el('p', { class: 'muted', text: 'Staying present long after the casseroles stop—quiet check-ins anchored to hard milestones.' }),
      anchorRows
    ])
  ]));

  container.appendChild(el('div', { id: 'l15-discharge', class: 'card card-amber block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Empty Chair Holiday Radar, Hospital 72h & Prayer Pledge' }),
      el('span', { class: 'badge badge-amber', text: 'Proactive Care' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Empty Chair Holiday & Loss Anniversary Radar (5-Day Lead)' }),
          el('p', { class: 'muted', text: 'Peterson & Northside Households — upcoming holiday/anniversary window. Drop a quiet card or soup with zero reply expected.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Log Quiet Touch',
          onClick: () => openWarmTouchNoteSheet('empty_chair_1', 'Empty Chair Holiday Check-In')
        })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Hospital-to-Home 72-Hour Transition Check' }),
          el('p', {
            class: 'muted',
            text: data.discharge72hDone
              ? `Completed (${data.discharge72hAt || 'Today'}) — tap Undo anytime if another follow-up is needed.`
              : 'Verify discharge instructions, pharmacy pickup, and Week 2 meal handoff.'
          })
        ]),
        el('button', {
          type: 'button',
          class: data.discharge72hDone ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
          text: data.discharge72hDone ? 'Completed ✓ (Undo)' : 'Complete 72h Check ✓',
          onClick: () => {
            data.discharge72hDone = !data.discharge72hDone;
            data.discharge72hAt = data.discharge72hDone ? new Date().toLocaleDateString() : '';
            saveL15State(data);
            showToast(data.discharge72hDone
              ? 'Hospital-to-Home 72-hour transition check logged ✓'
              : '72-hour transition check reopened.');
            notify();
          }
        })
      ]),
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Prayer Team Confidentiality & Zero-Gossip Pledge' }),
          el('p', { class: 'muted', text: 'I commit to praying immediately and keeping every prayer watch request strictly confidential.' })
        ]),
        el('button', {
          type: 'button',
          class: data.intercessorPledgeAccepted ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
          text: data.intercessorPledgeAccepted ? 'Pledge Active ✓' : 'Accept Pledge ✓',
          onClick: () => {
            data.intercessorPledgeAccepted = !data.intercessorPledgeAccepted;
            saveL15State(data);
            showToast(data.intercessorPledgeAccepted
              ? 'Confidentiality & Zero-Gossip Pledge recorded — thank you for standing in the gap in prayer.'
              : 'Pledge paused.');
            notify();
          }
        })
      ])
    ])
  ]));

  container.appendChild(el('div', { class: 'card block-gap-md' }, [
    el('h2', { text: 'Quick Field Actions' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Open Read-Aloud Pocket Card', onClick: () => openPocketVisitCard(tenant, cfg) }),
      el('button', { type: 'button', class: 'btn btn-rose-outline btn-sm', text: '7-Step High-Risk Sequence Card', onClick: () => openHighRiskSequenceCard(tenant) }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Care Fund Step 1 Intake', onClick: openCareFundStep1Sheet }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Log 3-Min Helper Check-In', onClick: openSupervisionSheet })
    ])
  ]));
}

function renderFieldKitAndReflection(container, tenant, cfg) {
  const data = loadL15State();
  const refList = el('div', { class: 'data-list' },
    data.reflections.length
      ? data.reflections.slice(0, 4).map(r => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${r.date} · Weight ${r.weight}/5` }),
            el('p', { class: 'muted', text: r.note })
          ]),
          r.debrief ? el('span', { class: 'badge badge-harbor', text: 'Debrief Requested' }) : el('span', { class: 'badge badge-emerald', text: 'Steady' })
        ]))
      : [el('p', { class: 'muted', text: 'No check-ins logged yet. Take 3 minutes after any heavy visit to reset and stay sustainable.' })]
  );

  container.appendChild(el('div', { class: 'card-grid cols-2' }, [
    el('div', { id: 'l15-pocket', class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Printable Field Cards & Care Fund Step 1' }),
        el('span', { class: 'badge badge-harbor', text: 'Wake Lock + Print' })
      ]),
      el('p', { class: 'muted', text: 'Hospital, porch, dementia-friendly, and high-risk visit prompts with Scripture references and reporting red lines.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Print Pocket Visit Card', onClick: () => openPocketVisitCard(tenant, cfg) }),
        el('button', { type: 'button', class: 'btn btn-rose-outline btn-sm', text: '7-Step High-Risk Card', onClick: () => openHighRiskSequenceCard(tenant) }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Care Fund Step 1 Intake', onClick: openCareFundStep1Sheet })
      ]),
      createDignityPledgeBanner()
    ]),
    el('div', { id: 'l15-handoff', class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: SOUL_CARE_PARTNER.roleLabel }),
        el('span', { class: 'badge badge-emerald', text: 'Strictly Private' })
      ]),
      el('p', { class: 'muted', text: SOUL_CARE_PARTNER.promise }),
      el('div', { class: 'data-row block-gap-sm' }, [
        el('div', {}, [
          el('strong', { text: SOUL_CARE_PARTNER.partnerName }),
          el('p', { class: 'muted', text: data.soulCareNotes.length ? `${data.soulCareNotes.length} private note(s) logged on this device.` : 'Never reports to staff or leadership dashboards.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Write Private Note',
          onClick: () => openSoulCareNoteSheet(data)
        })
      ])
    ]),
    el('div', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: '3-Minute Helper Check-In' }),
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '+ Log Check-In', onClick: openSupervisionSheet })
      ]),
      el('p', { class: 'muted', text: 'Private helper check-in (zero member names). Visits rated 4–5 automatically invite a supportive Care Lead debrief.' }),
      refList
    ])
  ]));
}

function renderResidency(container) {
  const data = loadL15State();
  const total = RESIDENCY_STAGES.reduce((acc, s) => acc + s.milestones.length, 0);
  const done = Object.values(data.milestones || {}).filter(Boolean).length;
  const obsDone = Object.values(data.observed || {}).filter(Boolean).length;

  const observedCard = el('div', { id: 'l15-coach', class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: '4-Point Observed-Visit Ready Checklist' }),
      el('span', { class: 'badge badge-harbor', text: `${obsDone} / ${OBSERVED_VISIT_CHECKLIST.length} Signed Off` })
    ]),
    el('p', { class: 'muted', text: 'Completed alongside your Care Helper Coach before stepping into solo household visits.' }),
    el('div', { class: 'check-grid block-gap-sm' }, OBSERVED_VISIT_CHECKLIST.map(item => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(data.observed[item.id]) });
      cb.addEventListener('change', () => {
        data.observed[item.id] = cb.checked;
        saveL15State(data);
        showToast(cb.checked ? 'Observed-visit point verified ✓' : 'Unchecked.');
        notify();
      });
      return el('label', { class: 'check-tile' }, [cb, el('span', { text: item.text })]);
    }))
  ]);

  const stageCards = RESIDENCY_STAGES.map(st =>
    el('div', { class: 'card' }, [
      el('strong', { text: st.stage }),
      el('div', { class: 'check-grid block-gap-sm' }, st.milestones.map(m => {
        const cb = el('input', { type: 'checkbox', checked: Boolean(data.milestones[m.id]) });
        cb.addEventListener('change', () => {
          data.milestones[m.id] = cb.checked;
          saveL15State(data);
          showToast(cb.checked ? 'Onboarding milestone recorded ✓' : 'Milestone unchecked.');
          notify();
        });
        return el('label', { class: 'check-tile' }, [cb, el('span', { text: m.text })]);
      }))
    ])
  );

  container.appendChild(el('div', { id: 'l15-residency', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: '4-Stage 90-Day Guided Onboarding' }),
      el('span', { class: 'badge badge-emerald', text: `${done} / ${total} Complete` })
    ]),
    el('p', { class: 'muted', text: 'Calm, mentored onboarding from first ride-along visit to steady congregation care—no one is thrown into the deep end alone.' })
  ]));
  container.appendChild(observedCard);
  container.appendChild(el('div', { class: 'card-grid cols-2' }, stageCards));
}

function renderAcademy(container) {
  const data = loadL15State();
  const completedCount = Object.values(data.modules || {}).filter(Boolean).length;

  container.appendChild(el('div', { id: 'l15-drills', class: 'card card-emerald card-spaced' }, [
    el('h2', { text: '2-Minute "What Would You Do?" Scenario Drills' }),
    el('p', { class: 'muted', text: 'Build calm, safe instincts before knocking on a door.' }),
    el('div', { class: 'data-list block-gap-sm' }, SCENARIO_DRILLS.map(sd =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: sd.prompt }),
          el('p', { class: 'muted', text: `Best Next Move: ${sd.bestMove}` })
        ])
      ])
    ))
  ]));

  const modRows = ACADEMY_MODULES.map(mod => {
    const isDone = Boolean(data.modules[mod.id]);
    return el('div', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('strong', { text: mod.title }),
        el('span', { class: isDone ? 'badge badge-emerald' : 'badge', text: isDone ? 'Completed ✓' : mod.duration })
      ]),
      el('p', { class: 'muted', text: mod.summary }),
      el('button', {
        type: 'button',
        class: isDone ? 'btn btn-neutral btn-sm' : 'btn btn-amber btn-sm',
        text: isDone ? 'Review Drill' : 'Open Module & Drill',
        onClick: () => openSheet({
          title: mod.title,
          subtitle: `Care Training Academy · ${mod.duration}`,
          bodyNodes: [
            el('div', { class: 'data-list' }, [
              el('p', { text: mod.summary }),
              el('div', { class: 'notice-bar', text: `Practice Drill: ${mod.drill}` })
            ])
          ],
          footerNodes: [
            el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
            isDone
              ? el('button', {
                  type: 'button',
                  class: 'btn btn-neutral',
                  text: 'Mark Incomplete',
                  onClick: () => {
                    data.modules[mod.id] = false;
                    saveL15State(data);
                    closeShell(true);
                    showToast(`Reopened: ${mod.title}`);
                    notify();
                  }
                })
              : null,
            el('button', {
              type: 'button',
              class: 'btn btn-emerald',
              text: isDone ? 'Keep Completed ✓' : 'Mark Module Complete ✓',
              onClick: () => {
                data.modules[mod.id] = true;
                saveL15State(data);
                closeShell(true);
                showToast(`Completed: ${mod.title}`);
                notify();
              }
            })
          ].filter(Boolean)
        })
      })
    ]);
  });

  container.appendChild(el('div', { id: 'l15-courses', class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '6-Module Care Training Academy' }),
        el('p', { class: 'muted', text: 'Short 5–10 minute practical drills covering listening posture, mandatory reporting, dignity, and burnout prevention.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-harbor', text: `${completedCount} / ${ACADEMY_MODULES.length} Modules` }),
        completedCount > 0
          ? el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Reset Progress',
              onClick: () => openSafetyGate({
                title: 'Reset Care Training Academy Progress?',
                warning: 'This clears your completed module checkmarks on this device so you can retake all 6 refresher drills from the beginning.',
                confirmLabel: 'Reset All 6 Modules',
                onConfirm: () => {
                  data.modules = {};
                  saveL15State(data);
                  showToast('Academy modules reset for a fresh refresher pass.');
                  notify();
                }
              })
            })
          : null
      ].filter(Boolean))
    ])
  ]));
  container.appendChild(el('div', { class: 'card-grid cols-2' }, modRows));
}

export function renderLayer15(container, tabId) {
  const tenant = getTenant();
  const cfg = getConfig();
  if (tabId === 'queue') renderLongTailQueue(container, tenant, cfg);
  else if (tabId === 'kit') renderFieldKitAndReflection(container, tenant, cfg);
  else if (tabId === 'residency') renderResidency(container);
  else renderAcademy(container);
}