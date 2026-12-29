import { getBespokeDemoSeeds } from '../core/church-dna.js';
import { renderStatusPulseStrip, renderTwoLinePriorityList, renderGuiTileShelf, openMountedComponentSheet } from './w17-gui-cockpit.js';
import { renderPodsLoneTimerAedAndAdvocateDrawer } from './w16-build-d-enterprise-freeze.js';
import { renderHelperPocketAudioCoachStrip } from './w11-wave3-village-tables.js';
/**
 * Splice™ v20.2 — Layer 1.5 Care Helper Workspace (Step 2C-1)
 * Delivers:
 *  - 1-Glance Logistical Care Continuity Strip (zero clinical or pastoral secrets)
 *  - Tender Dates & Empty Chair Radar (loss anniversaries, surgery milestones, holidays)
 *  - "Ask My Coach" 1-Tap Private Whisper & Walled-Off Walking Partner
 *  - Tap & Talk 20-Sec Parked-Car Voice Check-In (2.5s iOS WebKit mic watchdog + overshare guard)
 *  - Handwritten Card Relay (Care Desk physical mail bridge — zero address exposure)
 *  - Interactive 5-Minute 5-Minute Practice Scenario Drills
 */

import { el, clear, showToast } from '../core/dom.js';
import { renderTodayPillIfNeeded, syncActiveStopBar } from '../core/phase0-chrome.js';
import {
  state, getTenant, getConfig, getTerm, isPlaceholderPhone, pushCareQueueItem, notify
, getChurchDNA } from '../core/state.js';
import { uiIcon } from '../core/art.js';
import { recordWarmTouchCue, getWarmTouchCues } from '../core/bus.js';
import {
  openSheet, openQuickCard, openSafetyGate, closeShell,
  createDignityPledgeBanner, createPredictabilityReceipt
} from '../core/shells.js';
import { detectPeerOvershare } from '../services/safety.js';
import { openHouseholdCareStorySheet } from './l2-visit-loops.js';

const L15_STORAGE_KEY = 'splice_v184_l15_progress';

const SOUL_CARE_PARTNER = {
  roleLabel: 'Private Walking Partner Encouragement Partner',
  partnerName: 'Pastor / Prayer Companion (Walled Off From Leadership Reports)',
  promise: 'Your Walking Partner is here purely to pray with you and guard your heart—never to grade your hours, audit your visits, or report to staff.'
};

const STARTER_HOUSEHOLDS = [
  {
    id: 'sh1',
    label: 'Starter Household #1 — Northside Recovery',
    rhythm: 'Every other week · Porch drop or 10-min phone check-in',
    porchPref: 'Blue cooler by side garage · Nut-free · Resting 2–4 PM',
    nextStep: 'Light soup drop or pharmacy check Thursday afternoon',
    mentorPaired: true,
    lastTouch: '4 days ago'
  },
  {
    id: 'sh2',
    label: 'Starter Household #2 — West Area Senior',
    rhythm: 'Every other Thursday · 20-min living-room coffee visit',
    porchPref: 'Ring bell once and allow 60 seconds · Enjoys Psalm 23 & hymns',
    nextStep: 'Bring large-print Sunday bulletin & check porch light bulb',
    mentorPaired: true,
    lastTouch: '9 days ago'
  }
];

const DEFAULT_TENDER_DATES = [
  {
    id: 'td1',
    windowLabel: 'In 4 Days · 1-Year Loss Anniversary',
    household: 'Northside Widow Household',
    suggestedTouch: 'Drop a handwritten card or warm bread on the porch — explicitly note "zero reply needed."',
    done: false
  },
  {
    id: 'td2',
    windowLabel: 'Next Week · First Holiday After Hospital Stay',
    household: 'Peterson Family (Northside)',
    suggestedTouch: 'Quick text to caregiver spouse asking if freezer is full or if a grocery card helps more.',
    done: false
  }
];

const OBSERVED_VISIT_CHECKLIST = [
  { id: 'ov1', text: 'Pre-Visit Brief: Confirmed allergies, porch/knock preferences, and Private Safety Separation clearance with coach.' },
  { id: 'ov2', text: 'Good Listening: Gave them time to talk without rushing to fix things or giving medical advice.' },
  { id: 'ov3', text: 'Clear Boundaries: Routed deep pastoral confessions to Private Pastor Talk and promised zero unauthorized funds.' },
  { id: 'ov4', text: 'Clean Close: Logged a 20-second practical helper cue (zero private diagnoses) and honored weekly rest afterward.' }
];

const RESIDENCY_STAGES = [
  {
    stage: 'Stage 1 · Days 1–21 (Foundations & +1 Buddy Visits)',
    milestones: [
      { id: 'r1', text: 'Complete Care Boundaries & Mandatory Reporting orientation' },
      { id: 'r2', text: 'Tag along on 2 porch drops or hospital visits alongside an experienced Care Lead' },
      { id: 'r3', text: 'Set personal monthly serving cap & protected weekly rest day' }
    ]
  },
  {
    stage: 'Stage 2 · Days 22–45 (Co-Visits & Listening Posture)',
    milestones: [
      { id: 'r4', text: 'Co-lead 1 follow-up visit using the Read-Aloud Pocket Visit Card' },
      { id: 'r5', text: 'Log first 3-Minute Helper Check-In (zero private medical notes)' },
      { id: 'r6', text: 'Practice warm introduction to Private Pastor Talk for confidential needs' }
    ]
  },
  {
    stage: 'Stage 3 · Days 46–70 (Guided Steady Care)',
    milestones: [
      { id: 'r7', text: 'Carry 2 ongoing 30/60/90-day check-ins steadily' },
      { id: 'r8', text: 'Complete Care Fund Step 1 intake & 211 local partner orientation' },
      { id: 'r9', text: 'Verify local emergency & domestic safety emergency contacts' }
    ]
  },
  {
    stage: 'Stage 4 · Days 71–90 (Commissioning & Sustainable Pace)',
    milestones: [
      { id: 'r10', text: 'Complete all 6 5-Minute Practice Care Foundations' },
      { id: 'r11', text: '15-minute coffee review with Care Helper Coach on pace and rest guardrails' },
      { id: 'r12', text: 'Commissioned into steady Care Helper rotation' }
    ]
  }
];

const ACADEMY_MODULES = [
  {
    id: 'm1',
    title: '1. Kind Presence Over Fixing',
    duration: '5 min',
    summary: 'How to sit calmly with grieving or exhausted neighbors without offering clichés or unsolicited advice.',
    drill: 'Practice a 2-sentence check-in that offers one concrete favor (porch soup or pharmacy pickup) with zero obligation to reply.'
  },
  {
    id: 'm2',
    title: '2. Ordained Pastor Scope vs. Care Helper Scope',
    duration: '5 min',
    summary: 'Knowing the clear line between practical neighborly care and confidential pastoral counseling.',
    drill: 'When someone begins sharing a deep confession or marriage crisis, listen kindly and offer a private hand-off to an Ordained Pastor.'
  },
  {
    id: 'm3',
    title: '3. Mandatory Reporting & Domestic Safety Red Lines',
    duration: '7 min',
    summary: 'Zero couples mediation in abuse situations, safe contact rules, and immediate direct reporting steps.',
    drill: 'Suspect child or vulnerable-adult abuse? Contact 911 or county protection immediately—never wait for church approval. Never message a home marked "Do NOT Call/Text".'
  },
  {
    id: 'm4',
    title: '4. Porch-Drop Dignity & Allergy Safety',
    duration: '5 min',
    summary: 'Protecting household privacy, labeling FDA Top-9 allergens, honoring quiet hours, and keeping addresses off group chats.',
    drill: 'Check allergy tags and cooler notes before dropping off, attach a disposable dish label, and never photograph a neighbor’s porch.'
  },
  {
    id: 'm5',
    title: '5. Protecting Weekly Rest & Spotting Fatigue Early',
    duration: '5 min',
    summary: 'Why lasting care depends on taking Quiet Weeks early and debriefing tender visits with your coach.',
    drill: 'Use the 3-Minute Helper Check-In after any hospital or bereavement visit rated 4/5 or higher in emotional weight.'
  },
  {
    id: 'm6',
    title: '6. Staying Calm in Urgent Moments & Calling 911 / 988',
    duration: '6 min',
    summary: 'Staying calm under pressure, keeping crisis lines accessible offline, and handing off smoothly to emergency responders.',
    drill: 'Confirm your printable Pocket Visit Card shows 911, 988, and your church Care Desk phone before heading out.'
  }
];

const SCENARIO_DRILLS = [
  {
    id: 'sd1',
    title: 'Table Drill 1 · Porch Drop Turns Into a Deep Marriage Disclosure',
    prompt: 'You arrive to drop off soup on the porch, and the spouse opens the door in tears sharing an acute marriage betrayal.',
    options: [
      'Offer immediate relationship advice and promise to call their spouse tonight',
      'Listen calmly without taking sides or interrogating, pray briefly if welcomed, and offer a warm private introduction to an Ordained Pastor'
    ],
    bestMove: 'Listen with calm compassion, avoid giving clinical advice or taking sides, and offer a confidential introduction to Private Pastor Talk (keeping written app notes completely free of their disclosure).'
  },
  {
    id: 'sd2',
    title: 'Table Drill 2 · Direct Cash Request on the Porch',
    prompt: 'During a check-in, a neighbor asks if you can loan or hand them $200 cash today for an overdue electric bill.',
    options: [
      'Hand over personal cash or promise the church will reimburse them tomorrow',
      'Explain kindly that helpers do not carry cash, and offer to submit Care Fund Step 1 so two Care Leads can pay the utility company directly'
    ],
    bestMove: 'Never hand out personal cash or promise Care Fund approval on the spot — submit Care Fund Step 1 Intake (payee name + disconnect date) so two leaders can pay the utility vendor directly.'
  },
  {
    id: 'sd3',
    title: 'Table Drill 3 · Imminent Harm or Child / Elder Neglect',
    prompt: 'You arrive for a scheduled visit and observe signs of imminent physical danger or child/vulnerable-adult neglect.',
    options: [
      'Message the church office first and wait for a staff member to call you back',
      'Step to safety and call 911 or county Child/Adult Protection immediately, then notify your Care Lead'
    ],
    bestMove: 'Step to physical safety and call 911 or county Child/Adult Protection immediately — mandatory and emergency reporting never waits for church permission.'
  },
  {
    id: 'sd4',
    title: 'Table Drill 4 · Week-3 Grief Silence ("Everyone Else Moved On")',
    prompt: 'Three weeks after a funeral, out-of-town relatives have flown home and the surviving spouse stops replying to texts.',
    options: [
      'Assume they want to be left alone permanently and close their care loop',
      'Send a zero-pressure note ("Dropping warm soup in your porch cooler at 4 PM—no need to come to the door or reply") or queue a Handwritten Card'
    ],
    bestMove: 'Show up with low-demand steadiness: explicitly remove the burden of replying ("no need to text back") or send a Handwritten Card through the Care Desk.'
  }
];

const DEFAULT_LONG_TAIL = [
  { id: 'lt1', anchor: '30-Day Check-In', household: 'Bereavement Support — Northside Household', note: 'Three weeks after funeral; drop a handwritten card or soup in porch cooler—no reply expected.', status: 'open' },
  { id: 'lt2', anchor: '60-Day Check-In', household: 'Caregiver Breather — West Area', note: 'Check if caregiving spouse would welcome a 2-hour Saturday afternoon errand break.', status: 'open' },
  { id: 'lt3', anchor: '90-Day Check-In', household: 'Career Rebuild — Meadow Creek', note: 'Coffee check-in; confirm utility bridge settled and offer Career & Budget career mentor intro if helpful.', status: 'open' },
  { id: 'lt4', anchor: '1-Year Check-In', household: 'First Anniversary Remembrance', note: 'Mark loved one’s 1-year date with a handwritten note so the household knows they are remembered.', status: 'open' }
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
        coachWhispers: Array.isArray(parsed.coachWhispers) ? parsed.coachWhispers : [],
        cardRelays: Array.isArray(parsed.cardRelays) ? parsed.cardRelays : [],
        tenderDates: Array.isArray(parsed.tenderDates) ? parsed.tenderDates : DEFAULT_TENDER_DATES.map(t => ({ ...t })),
        longTail: Array.isArray(parsed.longTail) ? parsed.longTail : DEFAULT_LONG_TAIL.map(i => ({ ...i })),
        starterTouches: parsed.starterTouches || {},
        visitActiveMap: parsed.visitActiveMap || {},
        revealedDrills: parsed.revealedDrills || {},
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
    coachWhispers: [],
    cardRelays: [],
    tenderDates: DEFAULT_TENDER_DATES.map(t => ({ ...t })),
    longTail: DEFAULT_LONG_TAIL.map(i => ({ ...i })),
    starterTouches: {},
    visitActiveMap: {},
    revealedDrills: {},
    discharge72hDone: false,
    discharge72hAt: '',
    intercessorPledgeAccepted: false
  };
}

function saveL15State(data) {
  try { localStorage.setItem(L15_STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
}

/**
 * Tap & Talk 20-Second Parked-Car Voice Dictation Button
 * Cancels active TTS/audio before opening microphone and enforces a 2.5-second iOS WebKit watchdog.
 */
function buildTapAndTalkMicButton(targetTextarea, onTranscriptApplied = null) {
  const SpeechRec = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  if (!SpeechRec || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return null;
  }

  const defaultLabel = 'Tap & Talk (20-Sec Voice Note)';
  const btn = el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    onClick: () => {
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
        document.querySelectorAll('audio').forEach(a => { try { a.pause(); } catch { /* ignore */ } });

        const rec = new SpeechRec();
        const rawLang = String(state.lang || 'en-US');
        rec.lang = rawLang === 'en' ? 'en-US' : rawLang;
        rec.interimResults = false;
        rec.maxAlternatives = 1;

        let micStarted = false;
        const resetBtn = () => {
          btn.disabled = false;
          clear(btn);
          btn.append(uiIcon('mic', { size: 16 }), el('span', { text: defaultLabel }));
        };

        btn.disabled = true;
        clear(btn);
        btn.append(uiIcon('mic', { size: 16 }), el('span', { text: 'Listening… dictate practical cue' }));

        const watchdog = window.setTimeout(() => {
          if (!micStarted) {
            try { rec.abort(); } catch { /* ignore */ }
            resetBtn();
            showToast('Microphone unavailable right now — type a quick 1-line note below.');
          }
        }, 4500);

        const markStarted = () => {
          micStarted = true;
          window.clearTimeout(watchdog);
        };

        rec.onaudiostart = markStarted;
        rec.onsoundstart = markStarted;
        rec.onspeechstart = markStarted;

        rec.onresult = evt => {
          markStarted();
          const spoken = String(evt.results?.[0]?.[0]?.transcript || '').trim();
          if (!spoken) return;
          const prev = targetTextarea.value.trim();
          const combined = prev ? `${prev} ${spoken}` : spoken;
          targetTextarea.value = combined.slice(0, Number(targetTextarea.getAttribute('maxlength')) || 140);
          targetTextarea.dispatchEvent(new Event('input', { bubbles: true }));
          if (typeof onTranscriptApplied === 'function') onTranscriptApplied(targetTextarea.value);
          showToast('Voice note transcribed — review before saving.');
        };
        rec.onerror = () => {
          window.clearTimeout(watchdog);
          resetBtn();
          showToast('Voice dictation paused — type directly below.');
        };
        rec.onend = () => {
          window.clearTimeout(watchdog);
          resetBtn();
        };
        rec.start();
      } catch {
        showToast('Voice dictation unavailable on this device.');
      }
    }
  }, [
    uiIcon('mic', { size: 16 }),
    el('span', { text: defaultLabel })
  ]);

  return btn;
}

// ===== 1. LOG WARM TOUCH + TAP & TALK PRACTICAL CONTINUITY CUE =====
export function openWarmTouchNoteSheet(householdId, householdLabel, onLogged) {
  const overshareWarn = el('div', { class: 'notice-bar notice-amber', hidden: true });
  const cueIn = el('textarea', {
    class: 'textarea',
    maxlength: '140',
    placeholder: 'Optional 1-line logistical cue for the next helper (e.g., "Freezer full — soup next week; prefers afternoon porch drop"). Omit medical or personal secrets…'
  });

  cueIn.addEventListener('input', () => {
    const check = detectPeerOvershare(cueIn.value, { maxChars: 140 });
    if (check.flagged) {
      overshareWarn.textContent = 'Keep continuity cues strictly logistical (cooler spot, meal preference, best time to call)—omit clinical details, street addresses, or private disclosures.';
      overshareWarn.hidden = false;
    } else {
      overshareWarn.hidden = true;
    }
  });

  const starterChips = el('div', { class: 'chip-row' }, [
    'Porch drop completed — resting quietly',
    'Freezer full right now — grocery card better next week',
    'Good 15-min phone visit — steady this week',
    'Sidewalk & steps clear — check back next Thursday'
  ].map(preset =>
    el('button', {
      type: 'button',
      class: 'chip-btn',
      text: preset,
      onClick: () => {
        cueIn.value = preset;
        cueIn.dispatchEvent(new Event('input', { bubbles: true }));
      }
    })
  ));

  const micBtn = buildTapAndTalkMicButton(cueIn);

  const finish = cueText => {
    if (cueText) {
      const check = detectPeerOvershare(cueText, { maxChars: 140 });
      if (check.flagged) {
        showToast('Please remove personal medical details, addresses, or phone numbers before saving the logistical cue.');
        return;
      }
    }
    recordWarmTouchCue(householdId, householdLabel, cueText);
    if (onLogged) onLogged(cueText);
    closeShell(true);
    showToast(cueText
      ? `Care touch & logistical cue saved for ${householdLabel}.`
      : `Care touch logged for ${householdLabel}.`);
    notify();
  };

  openSheet({
    title: 'Log Care Touch & Continuity Cue',
    subtitle: `${householdLabel} · Helps the next helper serve smoothly (140 chars max)`,
    showDignityPledge: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Logistical Continuity Only: Share practical porch cues (cooler spot, meal fit, best day to visit). Never record medical diagnoses or private confessions.'
        }),
        el('div', { class: 'field' }, [
          el('label', { text: 'Quick Conversation Starters' }),
          starterChips
        ]),
        micBtn ? el('div', { class: 'stack-row' }, [micBtn]) : null,
        el('div', { class: 'field' }, [
          el('label', { text: 'Logistical Note for Next Helper (Optional)' }),
          cueIn,
          overshareWarn
        ])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Log Without Note', onClick: () => finish('') }),
      el('button', { type: 'button', class: 'btn btn-emerald', text: 'Save Cue & Log ✓', onClick: () => finish(cueIn.value.trim()) })
    ]
  });
}

// ===== 2. "ASK MY COACH" 1-TAP PRIVATE WHISPER =====
function openAskMyCoachSheet(householdContext = '') {
  const data = loadL15State();
  const careLeadTerm = getTerm('careLead', 'Care Lead');

  const topicSel = el('select', { class: 'select', 'aria-label': 'Coaching question topic' }, [
    el('option', { value: 'Pacing & Frequency', text: 'How often to check in without hovering' }),
    el('option', { value: 'Boundary / Pastor Hand-Off', text: 'Boundary question — should a Pastor step in here?' }),
    el('option', { value: 'Need a Co-Visitor or Backup', text: 'Would love a co-visitor or backup helper this week' }),
    el('option', { value: 'Practical Resource Question', text: 'Not sure which 211 or Care Fund bridge fits best' })
  ]);

  const msgIn = el('textarea', {
    class: 'textarea',
    maxlength: '180',
    placeholder: 'Short question for your Care Helper Coach (keep household details minimal — 180 chars max)…'
  });
  const micBtn = buildTapAndTalkMicButton(msgIn);

  openSheet({
    title: 'Ask My Coach (Private Note)',
    subtitle: householdContext ? `Context: ${householdContext}` : 'Quick guidance from your 1-to-1 Care Helper Coach',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'What Would You Like Input On?' }), topicSel]),
        micBtn ? el('div', { class: 'stack-row' }, [micBtn]) : null,
        el('div', { class: 'field' }, [el('label', { text: 'Your Question' }), msgIn]),
        createPredictabilityReceipt({
          seenBy: `Your assigned Care Helper Coach (or On-Call ${careLeadTerm})`,
          replyChannel: 'Quick 5-minute phone or text reply',
          replyWindow: 'Within 24 hours',
          cancelNote: 'Asking early keeps care healthy—you never carry a hard question solo.'
        })
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Send Note to My Coach ✓',
        onClick: () => {
          const text = msgIn.value.trim() || topicSel.value;
          data.coachWhispers.unshift({
            id: `cw_${Date.now()}`,
            topic: topicSel.value,
            context: householdContext,
            note: text,
            date: new Date().toLocaleDateString()
          });
          data.coachWhispers = data.coachWhispers.slice(0, 15);
          saveL15State(data);

          pushCareQueueItem({
            label: `Private Note to Coach (${topicSel.value})${householdContext ? ` · ${householdContext}` : ''}: ${text.slice(0, 90)}`,
            tier: 'Care Helper Coach',
            category: 'mentor'
          });
          closeShell(true);
          showToast('Sent to your Care Helper Coach — thank you for asking early.');
          notify();
        }
      })
    ]
  });
}

// ===== 3. HANDWRITTEN CARD RELAY (CARE DESK PHYSICAL MAIL BRIDGE — ZERO ADDRESS EXPOSURE) =====
function openHandwrittenCardRelaySheet(prefillHousehold = '') {
  const data = loadL15State();
  const careTeamTerm = getTerm('careTeam', 'Care Team');

  const householdIn = el('input', {
    class: 'input',
    maxlength: '70',
    value: prefillHousehold,
    placeholder: 'Household label only (e.g., Northside Widow Household or Peterson Family)'
  });

  const occasionSel = el('select', { class: 'select', 'aria-label': 'Card occasion' }, [
    el('option', { value: 'Thinking of You (Zero Reply Needed)', text: 'Thinking of You & Praying This Week (Zero Reply Needed)' }),
    el('option', { value: 'Loss Anniversary / Tender Date', text: 'Remembering Your Loved One’s Anniversary Date' }),
    el('option', { value: 'Hospital & Recovery Encouragement', text: 'Steady Recovery & Rest Encouragement' }),
    el('option', { value: 'Caregiver Appreciation', text: 'Encouragement for a Tireless Family Caregiver' })
  ]);

  const deliverySel = el('select', { class: 'select', 'aria-label': 'How will the card be written?' }, [
    el('option', { value: 'Drop unaddressed signed card at Welcome Desk basket (Office addresses & stamps it)', text: 'I will write & drop the card at Sunday Welcome Desk (Office addresses & stamps it)' }),
    el('option', { value: 'Ask Card-Writing Ministry to handwrite & mail this week', text: 'Have our Homebound / Card-Writing Ministry handwrite & mail it this week' })
  ]);

  const sentimentIn = el('textarea', {
    class: 'textarea',
    maxlength: '160',
    placeholder: 'Optional Scripture reference or 1-sentence encouragement to include (e.g., "Psalm 34:18 — Holding you in prayer this week")…'
  });

  openSheet({
    title: 'Handwritten Card Relay (Stamped Mail via Care Desk)',
    subtitle: 'Tangible mailbox encouragement with zero private street addresses shared on volunteer phones',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Address Shield: Volunteers write the card using first names only. Authorized church staff apply the mailing label and postage from the master church directory so street addresses never circulate.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Recipient Household' }), householdIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Occasion' }), occasionSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Relay Method' }), deliverySel]),
        el('div', { class: 'field' }, [el('label', { text: 'Scripture or Note Prompt (Optional)' }), sentimentIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Queue Handwritten Card ✓',
        onClick: () => {
          const target = householdIn.value.trim();
          if (!target) { showToast('Please enter the recipient household label first.'); return; }
          const check = detectPeerOvershare(sentimentIn.value, { maxChars: 160 });
          if (check.reasons.includes('street_address')) {
            showToast('Leave street addresses out — the church office addresses the envelope privately.');
            return;
          }
          data.cardRelays.unshift({
            id: `cr_${Date.now()}`,
            household: target,
            occasion: occasionSel.value,
            method: deliverySel.value,
            note: check.cleanText,
            date: new Date().toLocaleDateString()
          });
          data.cardRelays = data.cardRelays.slice(0, 20);
          saveL15State(data);

          pushCareQueueItem({
            label: `Handwritten Card Relay: ${target} (${occasionSel.value})`,
            tier: `${careTeamTerm} Card Desk`,
            category: 'care'
          });
          closeShell(true);
          showToast(`Handwritten card queued for ${target} — thank you for sending tangible warmth.`);
          notify();
        }
      })
    ]
  });
}

function openAddTenderDateSheet(data) {
  const whoIn = el('input', { class: 'input', maxlength: '70', placeholder: 'Household label (e.g., Miller Household — West Area)' });
  const winIn = el('input', { class: 'input', maxlength: '60', placeholder: 'Upcoming date / milestone (e.g., Dec 18 · 1-Yr Anniversary)' });
  const touchIn = el('input', { class: 'input', maxlength: '120', placeholder: 'Gentle touch idea (e.g., Porch bread drop or handwritten card — zero reply needed)' });

  openSheet({
    title: 'Add a Tender Date or Milestone Reminder',
    subtitle: '5-day advance reminder so households are remembered long after the first week',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Keep entries respectful and non-clinical (e.g., "1-Year Remembrance" or "First Holiday Home").' }),
        el('div', { class: 'field' }, [el('label', { text: 'Household Label' }), whoIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Date & Milestone Window' }), winIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Suggested Low-Pressure Touch' }), touchIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Tender Date ✓',
        onClick: () => {
          if (!whoIn.value.trim() || !winIn.value.trim()) {
            showToast('Please enter both the household label and date window.');
            return;
          }
          data.tenderDates.unshift({
            id: `td_${Date.now()}`,
            windowLabel: winIn.value.trim(),
            household: whoIn.value.trim(),
            suggestedTouch: touchIn.value.trim() || 'Send a quiet handwritten card or porch drop — zero reply expected.',
            done: false
          });
          data.tenderDates = data.tenderDates.slice(0, 15);
          saveL15State(data);
          closeShell(true);
          showToast('Tender date saved to your reminders.');
          notify();
        }
      })
    ]
  });
}

function openHandToCareTeamSheet(item, data) {
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const reasonIn = el('textarea', {
    class: 'textarea',
    maxlength: '140',
    placeholder: 'Quick 1-line context (e.g., "Utility shutoff notice surfaced" or "Would welcome a pastor call")…'
  });

  openSheet({
    title: `Hand to ${careTeamTerm}`,
    subtitle: `${item.anchor} — ${item.household}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: `Routes this household cleanly to ${careTeamTerm} Needs Attention Now with a 3-step status strip so nothing falls through the cracks.` }),
        el('div', { class: 'field' }, [el('label', { text: `1-Line Handoff Note for ${careTeamTerm} (Optional)` }), reasonIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: `Confirm Hand-Off ✓`,
        onClick: () => {
          const note = reasonIn.value.trim();
          item.status = 'handed_off';
          item.handoffNote = note || `Handed off for ${careTeamTerm} / Pastor follow-up.`;
          saveL15State(data);
          recordWarmTouchCue(item.id, item.household, `Handed to ${careTeamTerm}: ${item.handoffNote}`);
          pushCareQueueItem({
            label: `Helper Handoff (${item.anchor}): ${item.household}${note ? ` — ${note}` : ''}`,
            tier: `${careTeamTerm} / Pastor Follow-Up`,
            category: 'care'
          });
          closeShell(true);
          showToast(`Handed to ${careTeamTerm} ✓ — visible now in Needs Attention Now.`);
          notify();
        }
      })
    ]
  });
}

function openSoulCareNoteSheet(data) {
  const kindSel = el('select', { class: 'select', 'aria-label': 'How can your Walking Partner encourage you?' }, [
    el('option', { value: 'Coffee / Prayer Walk', text: 'Relaxed Coffee or Prayer Walk' }),
    el('option', { value: 'Quick Prayer Text', text: 'Quiet Prayer Request for My Own Heart' }),
    el('option', { value: 'Heavy Visit Debrief', text: 'Debrief After a Heavy Grief or Hospital Visit' }),
    el('option', { value: 'Need a Rest Week', text: 'Checking In Before Taking a Rest Season' })
  ]);
  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '220',
    placeholder: 'Share honestly for your own heart (zero member names needed — stays strictly between you and your Walking Partner, never on staff or Elder reports)…'
  });

  openSheet({
    title: 'Private Walking Partner Note',
    subtitle: 'Strictly walled off from leadership metrics, attendance logs & staff audits',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: SOUL_CARE_PARTNER.promise }),
        el('div', { class: 'field' }, [el('label', { text: 'Type of Encouragement' }), kindSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Private Note for Your Walking Partner' }), noteIn]),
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
        text: 'Save Private Walking Partner Note ✓',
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
          showToast('Private note saved for your Walking Partner (kept off leadership logs).');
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
      { label: 'Before Knocking (30-Sec Reset)', detail: 'Silence phone, review allergy & porch notes, and remember: steady presence matters more than polished words.' },
      { label: 'Opening Check-In Prompt', detail: '"We don’t need to solve everything today—I just wanted to sit with you for a few minutes and see what would lighten this week."' },
      { label: 'Dementia-Friendly Visit Habits (4 Cues)', detail: '1. Never quiz memory ("Do you remember me?") — introduce yourself warmly by name. 2. Read familiar Psalms or sing well-known hymns. 3. Keep visits calm (20–30 min). 4. Ask how the family caregiver is sleeping.' },
      { label: 'Scripture Anchors for Quiet Reading', detail: 'Psalm 23 (Steadiness) · Psalm 34:18 (Nearness in grief) · Matthew 11:28–30 (Rest for the weary).' },
      { label: 'Dignity & Interpreter Safeguard', detail: 'Never photograph homes or post about visits online. Never ask a minor child to interpret medical, legal, or pastoral matters.' },
      { label: 'Short Closing Prayer', detail: 'Pray simply for rest tonight, peace in the house, and strength for the next small step.' },
      { label: 'Mandatory Reporting & Safety Red Line', detail: `${cfg.reportingPolicy.statuteRef} Suspect child or vulnerable-adult abuse? Call 911 or county protection immediately—never wait for church approval. Emergency: 911 / 988.` }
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
      { label: 'Step 1 — Immediate Physical Safety', detail: 'If a weapon, overdose, medical emergency, or active violence is present: step to safety and call 911 immediately.' },
      { label: 'Step 2 — Suicide or Self-Harm', detail: 'Stay physically present if safe and call or text 988 together (ASL & Spanish "Ayuda" available).' },
      { label: 'Step 3 — Suspected Child or Vulnerable-Adult Abuse', detail: 'Call 911 or county child/adult protection directly—never wait for church permission.' },
      { label: 'Step 4 — Domestic Safety Shield', detail: 'Never attempt couples mediation. Respect Do NOT Call/Text rules and connect with 1-800-799-7233.' },
      { label: 'Step 5 — Protect Pastoral Confidentiality', detail: 'Avoid probing questions; offer a warm introduction to an Ordained Pastor.' },
      { label: 'Step 6 — Zero Cash or Financial Promises', detail: 'Never hand out personal cash or promise Care Fund approval on the porch; route via Care Fund Step 1.' },
      { label: 'Step 7 — Debrief Within 24 Hours', detail: 'Log a 3-minute helper check-in (zero names) and talk with your Care Helper Coach or Walking Partner.' }
    ]
  });
}

function openCareFundStep1Sheet() {
  const careFundTerm = getTerm('careFund', 'Care Fund');
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const vendorIn = el('input', { class: 'input', placeholder: 'e.g., Local Electric Utility, Gas Utility, Landlord name, or Auto Shop' });
  const dueIn = el('input', { class: 'input', placeholder: 'e.g., Disconnect date Friday · Approx. $240 balance' });
  const aid211Cb = el('input', { type: 'checkbox' });

  openSheet({
    title: `${careFundTerm} — Step 1 Helper Intake`,
    subtitle: `Gathers vendor facts cleanly for ${careTeamTerm} dual-leader review (helpers never promise funds).`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Direct-to-Vendor Rule: Helpers never hand out cash or guarantee approval. Capture the vendor name and due date so two leaders can review promptly.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Utility, Landlord or Business Payee Name' }), vendorIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Due Date & Approximate Amount' }), dueIn]),
        el('label', { class: 'check-tile' }, [aid211Cb, el('span', { text: 'Shared 211 / County Energy Assistance & local pantry options alongside this request.' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: `Send to ${careTeamTerm} Review →`,
        onClick: () => {
          const vendor = vendorIn.value.trim();
          if (!vendor) { showToast('Please enter the utility or vendor payee name.'); return; }
          pushCareQueueItem({
            label: `${careFundTerm} Step 1 Intake: ${vendor}${dueIn.value.trim() ? ` (${dueIn.value.trim()})` : ''}`,
            tier: `${careFundTerm} Dual-Leader Review`,
            category: 'finance'
          });
          closeShell(true);
          showToast(`Step 1 ${careFundTerm} intake sent to ${careTeamTerm}.`);
        }
      })
    ]
  });
}

function openSupervisionSheet() {
  const weightSel = el('select', { class: 'select', 'aria-label': 'Emotional weight of visit' }, [
    el('option', { value: '1', text: '1 — Light & Encouraging' }),
    el('option', { value: '2', text: '2 — Steady Routine Care' }),
    el('option', { value: '3', text: '3 — Tender Season' }),
    el('option', { value: '4', text: '4 — Heavy Grief or Crisis (Coach Debrief Suggested)' }),
    el('option', { value: '5', text: '5 — Acute Emergency (Coach Debrief Recommended)' })
  ]);
  const boundaryCb = el('input', { type: 'checkbox', checked: true });
  const debriefCb = el('input', { type: 'checkbox' });
  const noteIn = el('textarea', {
    class: 'textarea',
    maxlength: '180',
    placeholder: 'Personal reflection only (omit member names, street addresses, or medical details — 180 chars max)…'
  });
  const micBtn = buildTapAndTalkMicButton(noteIn);

  openSheet({
    title: '3-Minute Helper Check-In (Tap & Talk Ready)',
    subtitle: 'Protects your own rest and schedule · No member names saved.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'How Heavy Did This Visit Feel?' }), weightSel]),
        el('label', { class: 'check-tile' }, [boundaryCb, el('span', { text: 'I stayed within practical care boundaries (no clinical counseling or cash promises).' })]),
        el('label', { class: 'check-tile' }, [debriefCb, el('span', { text: 'Request a 10-minute debrief call with my Care Helper Coach.' })]),
        micBtn ? el('div', { class: 'stack-row' }, [micBtn]) : null,
        el('div', { class: 'field' }, [el('label', { text: 'Quick Reflection for Your Own Pace' }), noteIn])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Save Check-In ✓',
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
            ? 'Check-in saved — your Care Helper Coach will reach out for a quick debrief.'
            : '3-Minute helper check-in saved. Thank you for caring steadily.');
          notify();
        }
      })
    ]
  });
}
// ===== 4. MY ASSIGNED HOUSEHOLDS, 1-GLANCE CONTINUITY & TENDER DATES RADAR =====
function renderLongTailQueue(container, tenant, cfg) {
  const data = loadL15State();
  const warmCues = getWarmTouchCues();
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const careFundTerm = getTerm('careFund', 'Care Fund');
  const visibleAnchors = data.longTail.filter(i => i.status === 'open' || i.status === 'handed_off');
  const openCount = data.longTail.filter(i => i.status === 'open').length;

  const _l15Seeds = getBespokeDemoSeeds(getChurchDNA());
  const _sh2NextStep = _l15Seeds.starterHousehold2NextStep;
  const _startersHydrated = (STARTER_HOUSEHOLDS || []).map(sh => sh.id === 'sh2' ? { ...sh, nextStep: _sh2NextStep } : sh);
  const starterRows = el('div', { class: 'data-list' }, _startersHydrated.map(sh => {
    const touched = data.starterTouches[sh.id];
    const visitActive = Boolean(data.visitActiveMap?.[sh.id]);
    const cueObj = warmCues[sh.id];

    return el('div', { class: 'brief-box' }, [
      el('div', { class: 'card-head' }, [
        el('strong', { text: sh.label }),
        el('span', { class: 'badge badge-harbor', text: `Last Touch: ${touched || sh.lastTouch}` })
      ]),
      el('p', { class: 'muted', text: `Rhythm: ${sh.rhythm}` }),
      // 1-Glance Logistical Continuity Strip (Zero Clinical or Private Pastoral Secrets)
      el('div', { class: 'row-meta-pills' }, [
        el('span', { class: 'badge badge-emerald', text: `Porch & Pace: ${sh.porchPref}` }),
        el('span', { class: 'badge badge-amber', text: `Next Helpful Step: ${cueObj?.cue || sh.nextStep}` })
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: touched ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: touched ? 'Touch Logged ✓ (+ Cue)' : 'Log Care Touch',
          onClick: () => openWarmTouchNoteSheet(sh.id, sh.label, () => {
            data.starterTouches[sh.id] = 'Today';
            saveL15State(data);
          })
        }),
        el('button', {
          type: 'button',
          class: visitActive ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
          text: visitActive ? 'Visit Safely Done ✓' : 'Start Visit Timer',
          onClick: () => {
            data.visitActiveMap = { ...(data.visitActiveMap || {}), [sh.id]: !visitActive };
            saveL15State(data);
            showToast(!visitActive
              ? 'Visit timer active (zero GPS) — checks on you at 2 hours before notifying Backup Lead.'
              : 'Visit closed safely ✓');
            notify();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Care Story',
          onClick: () => openHouseholdCareStorySheet(sh.label)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Ask My Coach',
          onClick: () => openAskMyCoachSheet(sh.label)
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '✉️ Mail Card',
          onClick: () => openHandwrittenCardRelaySheet(sh.label)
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
              el('p', {
                class: 'muted',
                text: isHandedOff ? `Handed to ${careTeamTerm}: ${item.handoffNote || 'Queued'}` : item.note
              }),
              isHandedOff
                ? el('div', { class: 'status-strip' }, [
                    el('span', { class: 'badge badge-emerald', text: '1. Received ✓' }),
                    el('span', { class: 'badge badge-harbor', text: `2. ${careTeamTerm} Assigned` }),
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
                    class: 'btn btn-emerald btn-sm',
                    text: 'Log Touch',
                    onClick: () => openWarmTouchNoteSheet(item.id, `${item.anchor} — ${item.household}`, () => {
                      item.status = 'done';
                      saveL15State(data);
                    })
                  }),
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: '✉️ Card',
                    onClick: () => openHandwrittenCardRelaySheet(item.household)
                  }),
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: 'Care Story',
                    onClick: () => openHouseholdCareStorySheet(item.household)
                  }),
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: `Hand to ${careTeamTerm}`,
                    onClick: () => openHandToCareTeamSheet(item, data)
                  })
                ]
            )
          ]);
        })
      : [el('p', { class: 'muted', text: 'All 30/60/90-day & 1-year milestone check-ins are covered for this week.' })]
  );

  container.appendChild(el('div', { id: 'l15-starters', class: 'card card-harbor' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'My 2 Assigned Households & 1-Glance Continuity' }),
      el('span', { class: 'badge badge-harbor', text: '1-to-1 Coach Backed' })
    ]),
    el('p', {
      class: 'muted',
      text: 'Start with two steady households backed by your Care Helper Coach. Continuity tags stay strictly logistical.'
    }),
    starterRows,
    el('div', { class: 'stack-row block-gap-md' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Ask My Coach a Quick Question',
        onClick: () => openAskMyCoachSheet()
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '✉️ Send Handwritten Card via Desk',
        onClick: () => openHandwrittenCardRelaySheet()
      })
    ])
  ]));

  const anchorsCard = el('div', { id: 'l15-anchors', class: 'card card-emerald block-gap-sm' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Ongoing Milestone Check-Ins (30, 60, 90 Days & 1 Year)' }),
      el('span', { class: 'badge badge-emerald', text: `${openCount} Open` })
    ]),
    el('p', { class: 'muted', text: 'Staying present long after the first week of meals—steady check-ins across recovery and loss milestones.' }),
    anchorRows
  ]);

  // Tender Dates & Empty Chair Holiday Radar + Hospital 72h + Prayer Pledge
  const tenderRows = (data.tenderDates || []).map(td =>
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('div', { class: 'stack-row' }, [
          el('strong', { text: `${td.household}` }),
          el('span', { class: 'badge badge-amber', text: td.windowLabel })
        ]),
        el('p', { class: 'muted', text: td.suggestedTouch })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '✉️ Mail Card',
          onClick: () => openHandwrittenCardRelaySheet(td.household)
        }),
        el('button', {
          type: 'button',
          class: td.done ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: td.done ? 'Remembered ✓' : 'Log Gentle Touch',
          onClick: () => openWarmTouchNoteSheet(td.id, `${td.household} (${td.windowLabel})`, () => {
            td.done = true;
            saveL15State(data);
          })
        })
      ])
    ])
  );

  const dischargeCard = el('div', { id: 'l15-discharge', class: 'card card-amber block-gap-sm' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Tender Dates Radar, Hospital 72h & Prayer Pledge' }),
        el('p', { class: 'muted', text: '5-day advance reminders for loss anniversaries, first holidays home, and hospital discharges.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '+ Add Tender Date',
        onClick: () => openAddTenderDateSheet(data)
      })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      ...tenderRows,
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: 'Hospital-to-Home 72-Hour Transition Check' }),
          el('p', {
            class: 'muted',
            text: data.discharge72hDone
              ? `Completed (${data.discharge72hAt || 'Today'}) — tap Undo anytime if another follow-up is needed.`
              : 'Confirm discharge instructions, pharmacy pickup, and Week-2 porch meal handoff.'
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
          el('p', { class: 'muted', text: 'I commit to praying promptly and keeping every prayer watch request strictly confidential.' })
        ]),
        el('button', {
          type: 'button',
          class: data.intercessorPledgeAccepted ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
          text: data.intercessorPledgeAccepted ? 'Pledge Active ✓' : 'Confirm Pledge ✓',
          onClick: () => {
            data.intercessorPledgeAccepted = !data.intercessorPledgeAccepted;
            saveL15State(data);
            showToast(data.intercessorPledgeAccepted
              ? 'Confidentiality Pledge recorded — thank you for praying faithfully.'
              : 'Pledge paused.');
            notify();
          }
        })
      ])
    ])
  ]);

  const quickToolsCard = el('div', { class: 'card block-gap-sm' }, [
    el('h2', { text: 'Quick Visit & Parked-Car Tools' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Read-Aloud Pocket Visit Card', onClick: () => openPocketVisitCard(tenant, cfg) }),
      el('button', { type: 'button', class: 'btn btn-rose-outline btn-sm', text: '7-Step High-Risk Card', onClick: () => openHighRiskSequenceCard(tenant) }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '🎙️ 3-Min Check-In (Tap & Talk)', onClick: openSupervisionSheet }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: `${careFundTerm} Step 1 Intake`, onClick: openCareFundStep1Sheet }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '✉️ Handwritten Card Relay', onClick: () => openHandwrittenCardRelaySheet() })
    ])
  ]);

  container.appendChild(el('details', { class: 'v285-drawer block-gap-md', id: 'l15-more-households-drawer' }, [
    el('summary', {
      class: 'v285-drawer-summary',
      text: `More in My Households — ${openCount} Milestone Check-Ins, Tender Dates & Visit Tools ▾`
    }),
    el('div', { class: 'block-gap-sm' }, [anchorsCard, dischargeCard, quickToolsCard])
  ]));
}

// ===== 5. VISIT TOOLS, ASK MY COACH, CARD RELAY & WALLED-OFF SOUL-CARE =====
function renderFieldKitAndReflection(container, tenant, cfg) {
  const data = loadL15State();
  const careFundTerm = getTerm('careFund', 'Care Fund');

  const refList = el('div', { class: 'data-list' },
    data.reflections.length
      ? data.reflections.slice(0, 4).map(r => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${r.date} · Weight ${r.weight}/5` }),
            el('p', { class: 'muted', text: r.note })
          ]),
          r.debrief ? el('span', { class: 'badge badge-harbor', text: 'Coach Debrief Requested' }) : el('span', { class: 'badge badge-emerald', text: 'Steady' })
        ]))
      : [el('p', { class: 'muted', text: 'No check-ins logged yet. Take 20 seconds in your parked car after a visit to dictate or tap a quick reset.' })]
  );

  container.appendChild(el('div', { class: 'card-grid cols-2' }, [
    el('div', { id: 'l15-pocket', class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: `Pocket Visit Guides, Card Relay & ${careFundTerm} Step 1` }),
        el('span', { class: 'badge badge-harbor', text: 'Offline + Printable' })
      ]),
      el('p', { class: 'muted', text: 'Dementia-friendly visit habits, 7-step emergency sequence, physical stamped card relay, and direct-to-vendor intake.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Pocket Visit Card', onClick: () => openPocketVisitCard(tenant, cfg) }),
        el('button', { type: 'button', class: 'btn btn-rose-outline btn-sm', text: '7-Step High-Risk Card', onClick: () => openHighRiskSequenceCard(tenant) }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '✉️ Handwritten Card Relay', onClick: () => openHandwrittenCardRelaySheet() }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: `${careFundTerm} Step 1`, onClick: openCareFundStep1Sheet })
      ]),
      createDignityPledgeBanner()
    ]),
    el('div', { id: 'l15-handoff', class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Ask My Coach & Walking Partner' }),
        el('span', { class: 'badge badge-emerald', text: 'Supported Care' })
      ]),
      el('p', { class: 'muted', text: SOUL_CARE_PARTNER.promise }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Ask My 1-to-1 Care Helper Coach' }),
            el('p', {
              class: 'muted',
              text: data.coachWhispers.length
                ? `Last question sent: ${data.coachWhispers[0].topic} (${data.coachWhispers[0].date})`
                : 'Unsure on visit frequency, boundaries, or a Pastor hand-off? Send a quick whisper.'
            })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Ask My Coach',
            onClick: () => openAskMyCoachSheet()
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: SOUL_CARE_PARTNER.partnerName }),
            el('p', {
              class: 'muted',
              text: data.soulCareNotes.length
                ? `${data.soulCareNotes.length} private soul-care note(s) saved on this device.`
                : 'Completely walled off from staff metrics and attendance dashboards.'
            })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Private Walking Partner Note',
            onClick: () => openSoulCareNoteSheet(data)
          })
        ])
      ])
    ]),
    el('div', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: '3-Minute Helper Check-In (Tap & Talk)' }),
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '🎙️ Log Check-In', onClick: openSupervisionSheet })
      ]),
      el('p', { class: 'muted', text: 'Private helper reflection (zero member names). Visits rated 4–5 automatically invite a supportive coach debrief.' }),
      refList
    ]),
    el('div', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Recent Handwritten Card Relays' }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+ Queue Card', onClick: () => openHandwrittenCardRelaySheet() })
      ]),
      el('p', { class: 'muted', text: 'Physical cards addressed and stamped through the church office so home addresses stay private.' }),
      el('div', { class: 'data-list block-gap-sm' },
        data.cardRelays.length
          ? data.cardRelays.slice(0, 3).map(cr =>
              el('div', { class: 'data-row' }, [
                el('div', {}, [
                  el('strong', { text: `${cr.household} · ${cr.occasion}` }),
                  el('p', { class: 'muted', text: `${cr.date} · ${cr.method}` })
                ]),
                el('span', { class: 'badge badge-emerald', text: 'Queued ✓' })
              ])
            )
          : [el('p', { class: 'muted', text: 'No cards queued yet — great for 30-day bereavement and 1-year tender dates.' })]
      )
    ])
  ]));
}

// ===== 6. FIRST 90 DAYS GUIDED PATH =====
function renderResidency(container) {
  const data = loadL15State();
  const total = RESIDENCY_STAGES.reduce((acc, s) => acc + s.milestones.length, 0);
  const done = Object.values(data.milestones || {}).filter(Boolean).length;
  const obsDone = Object.values(data.observed || {}).filter(Boolean).length;

  const observedCard = el('div', { id: 'l15-coach', class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: '4-Point Ride-Along Visit Checklist' }),
      el('span', { class: 'badge badge-harbor', text: `${obsDone} / ${OBSERVED_VISIT_CHECKLIST.length} Verified` })
    ]),
    el('p', { class: 'muted', text: 'Walked through alongside your Care Helper Coach before stepping into solo household check-ins.' }),
    el('div', { class: 'check-grid block-gap-sm' }, OBSERVED_VISIT_CHECKLIST.map(item => {
      const cb = el('input', { type: 'checkbox', checked: Boolean(data.observed[item.id]) });
      cb.addEventListener('change', () => {
        data.observed[item.id] = cb.checked;
        saveL15State(data);
        showToast(cb.checked ? 'Ride-along point verified ✓' : 'Unchecked.');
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
          showToast(cb.checked ? 'Milestone recorded ✓' : 'Milestone unchecked.');
          notify();
        });
        return el('label', { class: 'check-tile' }, [cb, el('span', { text: m.text })]);
      }))
    ])
  );

  container.appendChild(el('div', { id: 'l15-residency', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'First 90 Days — Step-by-Step Mentored Helper Path' }),
      el('span', { class: 'badge badge-emerald', text: `${done} / ${total} Complete` })
    ]),
    el('p', { class: 'muted', text: 'Step-by-step mentoring from your first teamed-up porch drop to steady neighbor care—nobody helps alone.' })
  ]));
  container.appendChild(observedCard);
  container.appendChild(el('div', { class: 'card-grid cols-2' }, stageCards));
}

// ===== 7. READY TABLE: 5-MINUTE INTERACTIVE SCENARIO DRILLS & CORE FOUNDATIONS =====
function renderAcademy(container) {
  const data = loadL15State();
  const completedCount = Object.values(data.modules || {}).filter(Boolean).length;

  const drillsCard = el('div', { id: 'l15-drills', class: 'card card-emerald card-spaced' });
  const drawDrills = () => {
    clear(drillsCard);
    drillsCard.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '5-Minute Practice Scenario Drills' }),
        el('p', { class: 'muted', text: 'Talk through one real-life scenario around a coffee table or 10-minute huddle, then reveal the recommended pastoral response.' })
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Huddle & Solo Ready' })
    ]));

    drillsCard.appendChild(el('div', { class: 'data-list block-gap-sm' }, SCENARIO_DRILLS.map(sd => {
      const isRevealed = Boolean(data.revealedDrills?.[sd.id]);
      return el('div', { class: 'brief-box' }, [
        el('strong', { text: sd.title }),
        el('p', { class: 'block-gap-sm', text: sd.prompt }),
        el('div', { class: 'data-list block-gap-sm' }, (sd.options || []).map((opt, idx) =>
          el('div', { class: 'data-row' }, [
            el('span', { text: `Option ${idx === 0 ? 'A' : 'B'}: ${opt}` })
          ])
        )),
        isRevealed
          ? el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
              el('strong', { text: 'Recommended Next Move: ' }),
              el('span', { text: sd.bestMove })
            ])
          : null,
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: isRevealed ? 'btn btn-neutral btn-sm' : 'btn btn-amber btn-sm',
            text: isRevealed ? 'Hide Guidance' : 'Reveal Recommended Response →',
            onClick: () => {
              data.revealedDrills = { ...(data.revealedDrills || {}), [sd.id]: !isRevealed };
              saveL15State(data);
              drawDrills();
            }
          })
        ])
      ].filter(Boolean));
    })));
  };
  drawDrills();
  container.appendChild(drillsCard);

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
        text: isDone ? 'Review Foundation' : 'Open 5-Min Foundation',
        onClick: () => openSheet({
          title: mod.title,
          subtitle: `5-Minute Practice Care Foundations · ${mod.duration}`,
          bodyNodes: [
            el('div', { class: 'data-list' }, [
              el('p', { text: mod.summary }),
              el('div', { class: 'notice-bar', text: `Table Practice Prompt: ${mod.drill}` })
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
              text: isDone ? 'Keep Completed ✓' : 'Mark Complete ✓',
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
        el('h2', { text: '6 Core Care Foundations' }),
        el('p', { class: 'muted', text: 'Short 5–7 minute foundations covering calm listening, pastoral boundaries, mandatory reporting, and sustainable rest.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-harbor', text: `${completedCount} / ${ACADEMY_MODULES.length} Complete` }),
        completedCount > 0
          ? el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Reset Checkmarks',
              onClick: () => openSafetyGate({
                title: 'Reset Core Care Foundations?',
                warning: 'This clears your completed foundation checkmarks on this device so you can walk through a fresh seasonal refresher.',
                confirmLabel: 'Reset All 6 Foundations',
                onConfirm: () => {
                  data.modules = {};
                  saveL15State(data);
                  showToast('Core foundations reset.');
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
  const blank = Boolean(cfg.blankSlateMode);
  renderTodayPillIfNeeded(container, { spaceLabel: 'Helper Desk' });
  syncActiveStopBar();
  renderStatusPulseStrip(container, [
    { icon: "🏠", value: blank ? 0 : 2, label: "Assigned Homes", onClick: () => openMountedComponentSheet({ title: "Assigned Households & Check-Ins", orientation: "Logistical continuity only — zero confidential pastoral secrets.", renderFn: b => renderLongTailQueue(b, tenant, cfg) }) },
    { icon: "📅", value: blank ? 0 : 2, label: "Tender Dates", tone: blank ? "" : "amber", onClick: () => openMountedComponentSheet({ title: "30/60/90-Day & Anniversary Check-Ins", renderFn: b => renderLongTailQueue(b, tenant, cfg) }) },
    { icon: "⏱️", value: "30m", label: "Safe-In Timer", onClick: () => openMountedComponentSheet({ title: "Safe-In / Safe-Out Visit Timer & AED Pins", renderFn: b => { renderPodsLoneTimerAedAndAdvocateDrawer(b); const d = b.querySelector("details"); if (d) d.open = true; } }) },
    { icon: "💚", value: "Ready", label: "Walking Partner", onClick: () => openMountedComponentSheet({ title: "Pocket Guides, Card Relay & Walking Partner", renderFn: b => renderFieldKitAndReflection(b, tenant, cfg) }) }
  ]);
  renderTwoLinePriorityList(container, {
    heading: "Households Counting on Steady Month-2 Care",
    emptyTitle: "No Assigned Check-Ins Due Today",
    emptyHint: "When your Care Lead pairs you with a grieving or recovering home, Day 30, 60, 90, and 1-year check-ins appear here so no one is forgotten after week two.",
    rows: [
      { isDemoSeed: true, icon: "🍲", title: "Northside Recovery Household", meta: "Blue cooler by garage · Nut-free · Due Thu PM", pill: "Due Thu", onClick: () => openMountedComponentSheet({ title: "Household Continuity & Log Touch", renderFn: b => renderLongTailQueue(b, tenant, cfg) }) },
      { isDemoSeed: true, icon: "🕯️", title: "1-Year Loss Remembrance Check", meta: "10-min phone or porch note · Zero pressure", pill: "Milestone", pillClass: "badge-amber", onClick: () => openMountedComponentSheet({ title: "Milestone & Tender-Date Check-Ins", renderFn: b => renderLongTailQueue(b, tenant, cfg) }) }
    ]
  });
  renderGuiTileShelf(container, {
    shelfTitle: "Care Helper Tools (Ordered by Visit Flow)",
    tiles: [
      { id: "l15-starters", aliasIds: ["l15-anchors", "l15-discharge"], icon: "🏠", title: "My Households", hint: "Check-ins assigned to you this week", info: "View entrusted household porch preferences, loss anniversaries, and hospital recovery milestones.", renderSheet: b => renderLongTailQueue(b, tenant, cfg) },
      { id: "l15-visit-timer-tile", icon: "⏱️", title: "Safe-In Timer", hint: "30-minute safety timer during visits", info: "Arms a quiet 30-minute safety timer during indoor home visits and shows Sanctuary AED & Hospital Discharge cards.", renderSheet: b => { renderPodsLoneTimerAedAndAdvocateDrawer(b); const d = b.querySelector("details"); if (d) d.open = true; } },
      { id: "l15-audio-coach-tile", icon: "🎧", title: "Walk-Up Coach", hint: "30-second audio tip before knocking", info: "Listen to a 20-second calming walk-up prompt before knocking or dictate a 15-second parked-car note after.", renderSheet: b => renderHelperPocketAudioCoachStrip(b) },
      { id: "l15-pocket", aliasIds: ["l15-handoff"], icon: "📋", title: "Visit Kit & Cards", hint: "1-page visit guides and card prompts", info: "Dementia-friendly visit tips, physical stamped card relay via Care Desk, and your walled-off Walking Partner prayer partner.", renderSheet: b => renderFieldKitAndReflection(b, tenant, cfg) },
      { id: "l15-drills", aliasIds: ["l15-courses"], icon: "🎓", title: "5-Min Scenarios", hint: "Practice real doorstep conversations", info: "Quick 5-minute interactive practice drills for grief doors, allergy safety, and healthy boundaries.", renderSheet: b => renderAcademy(b) },
      { id: "l15-residency", aliasIds: ["l15-coach"], icon: "🌱", title: "First 90 Days", hint: "Step-by-step new helper path", info: "Step-by-step startup guide and mentor ride-along notes for newer Care Helpers.", renderSheet: b => renderResidency(b) }
    ]
  });
}