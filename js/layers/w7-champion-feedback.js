/**
 * Splice\u2122 v23.1.0 \u2014 Viral Front-Door Catalysts & Two-Lane Feedback Pipeline
 * 1. Cold-Visitor Demo Sandbox Orientation Strip (1-tap dismissible)
 * 2. 1-Tap "Share With My Pastor" Champion Kit + Interactive "Ask First" Day-Job Protection Preview + Printable QR Handout
 * 3. Free Standalone Zero-Ad 14-Day Family Care Page Creator & Viewer (/?care_tide=<token>)
 * 4. Two-Lane Feedback & Snag Box (For Our Church Leaders -> Desk | For Splice Builder -> Founder Ops) with Crisis Safety Interceptor
 */
import { el, clear, showToast, nativeShareOrCopy } from '../core/dom.js';
import { getDeviceProfile } from '../core/device.js';
import { state, getTenant, getConfig, getTerm } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import {
  apiSubmitFeedbackSuggestion,
  apiCreateStandaloneCarePage,
  apiGetStandaloneCarePage,
  apiClaimStandaloneCarePageDay
} from '../core/api.js';
import { createQrCodeCardBlock } from '../core/qr-svg.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';

const DEMO_BAR_DISMISSED_KEY = 'splice_v231_demo_bar_dismissed';
export const LOCAL_CHURCH_FEEDBACK_KEY = 'splice_v231_church_feedback';
export const LOCAL_FOUNDER_FEEDBACK_KEY = 'splice_v231_founder_feedback';
const LOCAL_STANDALONE_PAGES_KEY = 'splice_v231_standalone_care_pages';

const CRISIS_SAFETY_INTERCEPT_RE =
  /\b(suicide|kill\s+myself|end\s+my\s+life|chest\s+pain|not\s+breathing|domestic\s+violence|hitting\s+me|child\s+abuse|call\s+911)\b/i;

const TOP_NINE_ALLERGENS = ["Nut-Free", "Gluten-Free", "Dairy-Free", "Egg-Free", "Soy-Free", "Sesame-Free", "Shellfish-Free"];

// ===== 1. COLD-VISITOR SANDBOX ORIENTATION BAR =====
export function renderColdVisitorDemoStrip(host, { onOpenForPastors = null, onOpenDoor = null } = {}) {
  if (!host) return null;
  try {
    if (localStorage.getItem("splice_verified_member")) return null;
    if (sessionStorage.getItem(DEMO_BAR_DISMISSED_KEY) === "1") return null;
  } catch {}
  if (!getConfig().practiceMode || state.layer === "guest") return null;
  const seoBand = typeof document !== 'undefined' ? document.getElementById('publicLandingOverview') : null;
  if (seoBand && !seoBand.hidden) return null;

  const bar = el('section', { class: 'card card-amber card-spaced visitor-demo-strip', role: 'region', 'aria-label': 'Interactive sample church orientation' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '\u{1F44B} Exploring Sample Church (' + getTenant().name + ')' }),
        el('p', { class: 'muted', text: 'Safe interactive preview \u2014 click anything without sending real texts. Organizing meals for a friend tonight or want this at your church?' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '\u{1F49B} Share With My Pastor', onClick: () => openPastorChampionKitSheet({ onOpenForPastors }) }),
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '\u{1F372} Free 14-Day Meal Page', onClick: () => openStandaloneCarePageBuilderSheet() }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '\u{1F4A1} Suggest / Feedback', onClick: () => openTwoLaneFeedbackSheet({ onOpenDoor }) }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          'aria-label': 'Dismiss preview tip',
          text: '\u2715',
          onClick: () => {
            try { sessionStorage.setItem(DEMO_BAR_DISMISSED_KEY, "1"); } catch {}
            bar.remove();
          }
        })
      ])
    ])
  ]);
  return bar;
}

// ===== 2. 1-TAP PASTOR CHAMPION KIT + INTERACTIVE "ASK FIRST" SPLIT PREVIEW =====
export function openPastorChampionKitSheet({ onOpenForPastors = null } = {}) {
  const overviewUrl = "https://www.splicetogether.com/?for-churches=1";
  const pastorNameIn = el('input', { class: 'input', placeholder: 'Optional: Pastor or Care Lead first name (e.g., Pastor Joe)' });
  const msgArea = el('textarea', { class: 'textarea', rows: '4', 'aria-label': 'Note to share with your pastor' });

  const buildDraft = () => {
    const greet = pastorNameIn.value.trim() ? ("Hi " + pastorNameIn.value.trim() + ",") : "Hi Pastor,";
    return greet + " I came across Splice and immediately thought of our church family. It helps the quiet 80% of a church step into meaningful 20-minute neighbor care, keeps hurting families from being forgotten after the first month, turns Sunday visitors into real weekday friends, and spots quiet drift before families slip out the back door—right inside our current church app so it takes logistics off your plate ($0 under 50 members, or $19/mo starting with a free 90-day pilot): " + overviewUrl;
  };
  msgArea.value = buildDraft();
  pastorNameIn.addEventListener("input", () => { msgArea.value = buildDraft(); });

  // Interactive 15-Second "Ask First" Day-Job Shield Live Demo
  let demoPinchOnly = true;
  let demoAskSent = false;
  const splitBox = el('div', { class: 'cols-2 card-grid block-gap-sm' });
  const drawSplitPreview = () => {
    clear(splitBox);
    splitBox.append(
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-emerald', text: '1. What a Member Sets on My House' }),
        el('p', { class: 'block-gap-sm', text: '\u{1F6E0}\uFE0F Electrical, Plumbing & HVAC Troubleshooting' }),
        el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (demoPinchOnly ? ' is-active' : ''),
          text: demoPinchOnly ? '\u{1F6DF} Emergency Pinch Only (Day-Job Shield ON)' : '\u{1F49A} Open to Routine Favors',
          onClick: () => { demoPinchOnly = !demoPinchOnly; drawSplitPreview(); }
        })
      ]),
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-harbor', text: '2. What Your Pastor Sees on Desk' }),
        el('p', { class: 'muted block-gap-sm', text: demoPinchOnly ? 'Protected from routine chores \u2014 only surfaces for an urgent widow HVAC/utility outage. Phone stays hidden!' : 'Available up to 2x/month \u2014 phone still stays hidden until member accepts.' }),
        el('button', {
          type: 'button',
          class: 'btn ' + (demoAskSent ? 'btn-emerald' : 'btn-amber') + ' btn-sm',
          text: demoAskSent ? '\u2713 Ask-First Sent (Zero Cold Call!)' : 'Test "Ask First" Check \u2192',
          onClick: () => { demoAskSent = true; drawSplitPreview(); showToast("Member gets a zero-pressure Yes / No check before their number is ever shared \u2713"); }
        })
      ])
    );
  };
  drawSplitPreview();

  openSheet({
    title: '\u{1F49B} Bring Splice to Your Church',
    subtitle: 'Everything you need to share a respectful 30-second note or 1-page overview with your Pastor, Deacons, or Care Lead.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: 'Why Pastors Say Yes: ' }),
          el('span', { text: 'Zero second database to manage, coexists inside Planning Center / Subsplash / Tithe.ly in 2 minutes, eliminates Meal Train ads & tip jars, and protects staff and volunteers from burnout.' })
        ]),
        el('strong', { text: 'Interactive Preview: Why Skilled Members Finally Share Their Gifts' }),
        splitBox,
        el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Personalize a Quick Note for Your Pastor or Care Coordinator' }), pastorNameIn]),
        msgArea,
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: '\u{1F4F1} Text / Share Note With Pastor',
            onClick: () => nativeShareOrCopy({ title: "Splice \u2014 Ad-Free Church Care Porch", text: msgArea.value, url: overviewUrl })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '\u{1F5A8}\uFE0F Print 1-Page Pastor & Elder Overview (With QR)',
            onClick: () => {
              closeShell(true);
              openQuickCard({
                title: "Splice\u2122 \u2014 Monday-to-Saturday Neighbor Care Inside Your Existing Church App",
                subtitle: "1-Page Summary for Pastors, Elders & Deacons \u00B7 Zero Per-Seat Fees \u00B7 Zero Giving Touch",
                printable: true,
                qrUrl: overviewUrl,
                qrCaption: "Scan to try the live 60-second Pastor & Member demo at splicetogether.com",
                sharePayload: { title: "Splice for Churches", text: "2-minute Care Tab overview for Pastors & Elders:", url: overviewUrl },
                items: [
                  { label: "1. Replaces Ad-Cluttered Meal Trains & Chaotic Group Texts", detail: "14-Day Family Care Tide ribbons, Top-9 FDA allergen badges, 20-minute anonymous-until-claimed stops, and automatic 7-day address erasure." },
                  { label: "2. Unlocks Hidden Congregation Skills Without Burnout", detail: "Members share whole-life skills (nursing, trades, veterans, teaching, ASL) with Pinch-Only day-job shields, double-blind Ask-First checks, and automatic rest breathers." },
                  { label: "3. Drops Into Planning Center, Subsplash or Tithe.ly in 2 Minutes", detail: "Keep your church database, check-in, and giving untouched. $0/mo for Seed churches (<50 active), $19/mo Founding Partner lock ($25/mo standard covenant)." }
                ]
              });
            }
          }),
          typeof onOpenForPastors === "function"
            ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Open Full Pastor Overview \u2192', onClick: () => { closeShell(true); onOpenForPastors(); } })
            : null
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 3. FREE STANDALONE ZERO-AD 14-DAY FAMILY CARE PAGE CREATOR & VIEWER =====
export function openStandaloneCarePageViewerSheet(pageObj) {
  if (!pageObj) return;
  const shareUrl = "https://www.splicetogether.com/?care_tide=" + encodeURIComponent(pageObj.shareToken);
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const helperNameIn = el('input', { class: 'input', placeholder: 'Your first name (e.g., Hannah M.) to cover an open meal day' });
  const unlockedNoteBar = el('div', { class: 'notice-bar notice-emerald', hidden: true });
  const gridHost = el('div', { class: 'care-tide-ribbon block-gap-sm' });

  const drawDays = () => {
    clear(gridHost);
    const days = Array.isArray(pageObj.days) ? pageObj.days : [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.now() + i * 86400000);
      const slot = days[i] || { dayOffset: i, status: "open", helperLabel: "" };
      const covered = slot.status === "covered";
      gridHost.appendChild(el('button', {
        type: 'button',
        class: 'care-tide-cell ' + (covered ? 'tide-covered' : 'tide-open'),
        onClick: async () => {
          if (covered) { showToast("Covered by " + (slot.helperLabel || "a friend") + " \u2713"); return; }
          const helper = helperNameIn.value.trim() || "A Caring Friend";
          slot.status = "covered"; slot.helperLabel = helper;
          const localMap = idbGet(LOCAL_STANDALONE_PAGES_KEY, {}) || {};
          localMap[pageObj.shareToken] = pageObj;
          idbSet(LOCAL_STANDALONE_PAGES_KEY, localMap);
          let dropNote = pageObj.porchDropNote || "Porch cooler drop-off \u2014 please text instead of knocking.";
          if (typeof navigator === "undefined" || navigator.onLine !== false) {
            const res = await apiClaimStandaloneCarePageDay(pageObj.shareToken, { dayOffset: i, helperLabel: helper }).catch(() => null);
            if (res?.status === 409) { showToast("Good news \u2014 another friend just covered that day!"); return; }
            if (res?.ok && res.data?.porchDropNote) dropNote = res.data.porchDropNote;
          }
          unlockedNoteBar.textContent = "\u2713 Thank you, " + helper + "! Private Drop-Off Note: " + dropNote;
          unlockedNoteBar.hidden = false;
          drawDays();
          showToast("Meal day covered \u2713 Drop-off instructions unlocked above.");
        }
      }, [
        el('span', { class: 'tide-day-lbl', text: DAY_NAMES[d.getDay()] }),
        el('strong', { class: 'tide-sym', text: covered ? '\u2713' : '\u25CB' }),
        el('span', { class: 'tide-date-lbl', text: (d.getMonth() + 1) + '/' + d.getDate() })
      ]));
    }
  };
  drawDays();

  openSheet({
    title: pageObj.recipientLabel + " \u2014 14-Day Care Tide",
    subtitle: pageObj.occasionLabel + " \u00B7 " + pageObj.neighborhoodLabel + " \u00B7 Allergies: " + (pageObj.allergiesNote || "None listed"),
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        createQrCodeCardBlock(shareUrl, "Share this ad-free page with small-group friends (zero passwords or popups)"),
        unlockedNoteBar,
        el('div', { class: 'field' }, [el('label', { text: '1. Enter Your First Name, Then Tap Any Amber \u25CB Open Day Below' }), helperNameIn]),
        gridHost,
        el('div', { class: 'card card-amber block-gap-sm' }, [
          el('div', { class: 'wp-hero-top' }, [
            el('div', {}, [
              el('strong', { text: '\u{1F49B} Zero Ads. Zero Tip Jars. Zero Passwords.' }),
              el('p', { class: 'muted', text: 'Wish your whole church cared for families like this?' })
            ]),
            el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Send a 30-Sec Note to My Pastor \u2192', onClick: () => { closeShell(true); openPastorChampionKitSheet(); } })
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Share Link', onClick: () => nativeShareOrCopy({ title: pageObj.recipientLabel + ' Care Tide', text: 'Grab a meal slot (zero login or ads):', url: shareUrl }) }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close Page', onClick: () => closeShell(true) })
    ]
  });
}

export async function openStandaloneCarePageByToken(rawToken) {
  const tok = String(rawToken || "").trim();
  if (!tok) return;
  const localMap = idbGet(LOCAL_STANDALONE_PAGES_KEY, {}) || {};
  if (localMap[tok]) { openStandaloneCarePageViewerSheet(localMap[tok]); return; }
  const res = await apiGetStandaloneCarePage(tok);
  if (res.ok && res.data?.page) {
    localMap[tok] = res.data.page;
    idbSet(LOCAL_STANDALONE_PAGES_KEY, localMap);
    openStandaloneCarePageViewerSheet(res.data.page);
  } else {
    showToast(res.friendlyMessage || "Care Page not found \u2014 you can create a new free 14-day page in 60 seconds.");
  }
}

export function openStandaloneCarePageBuilderSheet() {
  const familyIn = el('input', { class: 'input', maxlength: '55', placeholder: 'e.g., Miller Family (First or household name only)' });
  const occasionSel = el('select', { class: 'select', 'aria-label': 'Care season' }, [
    el('option', { value: 'Surgery & Medical Recovery', text: 'Surgery & Medical Recovery' }),
    el('option', { value: 'New Baby Welcome', text: 'New Baby Welcome' }),
    el('option', { value: 'Grief & Bereavement Support', text: 'Grief & Bereavement Support' }),
    el('option', { value: 'Deployment / Family Transition', text: 'Deployment / Family Transition' })
  ]);
  const areaIn = el('input', { class: 'input', maxlength: '45', placeholder: 'General area or town (e.g., Northside / Meadowbrook)' });
  const dropIn = el('input', { class: 'input', maxlength: '130', placeholder: 'Private drop-off note (only shown AFTER a friend claims a day \u2014 e.g., Blue cooler on porch)' });
  const pickedAllergens = new Set();
  const algGrid = el('div', { class: 'wp-chip-grid' });
  const drawAlg = () => {
    clear(algGrid);
    for (const a of TOP_NINE_ALLERGENS) {
      const on = pickedAllergens.has(a);
      algGrid.appendChild(el('button', { type: 'button', class: 'chip-btn chip-compact' + (on ? ' is-active' : ''), text: on ? ('\u2713 ' + a) : a, onClick: () => { if (on) pickedAllergens.delete(a); else pickedAllergens.add(a); drawAlg(); } }));
    }
  };
  drawAlg();

  openSheet({
    title: 'Create Free 14-Day Family Meal & Care Page',
    subtitle: '100% free, zero banner ads, zero crowdfunding popups, and zero volunteer passwords \u2014 works even before your church joins Splice.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Family or First Name' }), familyIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Season' }), occasionSel])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'General Neighborhood / Town' }), areaIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Food Allergies & Kitchen Needs' }), algGrid]),
        el('div', { class: 'field' }, [el('label', { text: 'Private Drop-Off Note (Hidden Until Claimed)' }), dropIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Launch 14-Day Care Page \u2192',
        onClick: async () => {
          const recipientLabel = familyIn.value.trim();
          if (!recipientLabel) { showToast("Please enter the family or recipient name."); return; }
          const slug = "care-" + recipientLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 18) + "-" + Math.random().toString(36).slice(2, 6);
          const pageObj = {
            shareToken: slug,
            recipientLabel,
            occasionLabel: occasionSel.value,
            neighborhoodLabel: areaIn.value.trim() || "Local Area",
            allergiesNote: [...pickedAllergens].join(", ") || "No allergies listed",
            porchDropNote: dropIn.value.trim() || "Cooler on porch \u2014 please text instead of knocking.",
            days: Array.from({ length: 14 }, (_, idx) => ({ dayOffset: idx, status: "open", helperLabel: "" }))
          };
          const res = await apiCreateStandaloneCarePage(pageObj).catch(() => ({ ok: false }));
          if (res.ok && res.data?.shareToken) pageObj.shareToken = res.data.shareToken;
          const localMap = idbGet(LOCAL_STANDALONE_PAGES_KEY, {}) || {};
          localMap[pageObj.shareToken] = pageObj;
          idbSet(LOCAL_STANDALONE_PAGES_KEY, localMap);
          closeShell(true);
          openStandaloneCarePageViewerSheet(pageObj);
          showToast("14-Day Family Care Page ready to share \u2713");
        }
      })
    ]
  });
}

// ===== 4. TWO-LANE SUGGESTION & SNAG BOX (CHURCH DESK LANE + FOUNDER WATCHTOWER LANE) =====
export function openTwoLaneFeedbackSheet({ defaultLane = "church_desk", onOpenDoor = null } = {}) {
  const tenant = getTenant();
  const pastorTerm = getTerm("pastor", "Pastor");
  let lane = defaultLane === "founder_product" ? "founder_product" : "church_desk";
  let category = "idea";

  const laneWrap = el('div', { class: 'wp-chip-grid' });
  const catWrap = el('div', { class: 'wp-chip-grid' });
  const crisisAlertBox = el('div', { class: 'notice-bar notice-rose', hidden: true }, [
    el('div', { class: 'data-list' }, [
      el('strong', { text: 'Need Immediate Support Right Now?' }),
      el('span', { text: 'This suggestion box is checked periodically, not 24/7. For urgent safety, medical, or emotional distress, reach a real person immediately:' }),
      el('div', { class: 'stack-row' }, [
        el('a', { href: 'tel:911', class: 'btn btn-rose btn-sm', text: 'Call 911' }),
        el('a', { href: 'tel:988', class: 'btn btn-harbor btn-sm', text: 'Call / Text 988 Lifeline' }),
        typeof onOpenDoor === "function"
          ? el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Private ' + pastorTerm + ' Talk', onClick: () => { closeShell(true); onOpenDoor('pastor'); } })
          : null
      ])
    ])
  ]);

  const nameIn = el('input', { class: 'input', maxlength: '36', placeholder: 'Optional: Your first name (leave blank to send anonymously)' });
  const msgIn = el('textarea', { class: 'textarea', rows: '3', maxlength: '360', placeholder: 'Share an idea, local ministry suggestion, or screen snag\u2026' });
  msgIn.addEventListener("input", () => {
    crisisAlertBox.hidden = !CRISIS_SAFETY_INTERCEPT_RE.test(msgIn.value);
  });

  const paintPills = () => {
    clear(laneWrap);
    for (const opt of [
      { id: "church_desk", label: "\u{1F3DB}\uFE0F For " + tenant.name + " Leaders" },
      { id: "founder_product", label: "\u{1F6E0}\uFE0F For Splice App Builder" }
    ]) {
      laneWrap.appendChild(el('button', { type: 'button', class: 'chip-btn' + (lane === opt.id ? ' is-active' : ''), text: opt.label, onClick: () => { lane = opt.id; paintPills(); } }));
    }
    clear(catWrap);
    for (const c of [
      { id: "idea", label: "\u{1F4A1} Idea / Feature" },
      { id: "care_suggestion", label: "\u{1F91D} Local Care Need" },
      { id: "snag", label: "\u{1F527} Screen Snag / Typo" }
    ]) {
      catWrap.appendChild(el('button', { type: 'button', class: 'chip-btn chip-compact' + (category === c.id ? ' is-active' : ''), text: c.label, onClick: () => { category = c.id; paintPills(); } }));
    }
  };
  paintPills();

  openSheet({
    title: '\u{1F4A1} Suggest an Idea or Report a Snag',
    subtitle: 'Send ministry ideas straight to your church Desk, or send app improvements directly to the Splice builder.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Who Should Receive This?' }), laneWrap]),
        el('div', { class: 'field' }, [el('label', { text: '2. Topic' }), catWrap]),
        crisisAlertBox,
        el('div', { class: 'field' }, [el('label', { text: '3. Your Idea or Note (360 chars max)' }), msgIn]),
        el('div', { class: 'field' }, [el('label', { text: '4. First Name (Optional \u2014 Anonymous by Default)' }), nameIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Send Note \u2713',
        onClick: async () => {
          const text = msgIn.value.trim();
          if (!text) { showToast("Please type your suggestion or snag first."); return; }
          if (CRISIS_SAFETY_INTERCEPT_RE.test(text)) {
            crisisAlertBox.hidden = false;
            showToast("For urgent safety or medical needs, please use 911, 988, or Private Pastor Talk above.");
            return;
          }
          const roleMap = { l3: "pastor", l2: "care_team", l15: "helper", l1: "member" };
          const dev = getDeviceProfile();
          const entry = {
            feedbackId: "fb_" + Date.now(),
            tenantId: tenant.id,
            lane,
            category,
            senderRole: roleMap[state.layer] || "member",
            senderLabel: nameIn.value.trim() || "Anonymous Member",
            messageText: text,
            telemetry: { build: "v25.6.8", space: state.space, theme: state.theme, fontScale: state.fontScale, device: dev.formFactor || "web" },
            status: "open",
            createdAt: "Just now"
          };
          const localKey = lane === "founder_product" ? LOCAL_FOUNDER_FEEDBACK_KEY : LOCAL_CHURCH_FEEDBACK_KEY;
          const list = idbGet(localKey, []) || [];
          list.unshift(entry);
          idbSet(localKey, list.slice(0, 40));
          const res = await apiSubmitFeedbackSuggestion(entry).catch(() => ({ ok: false }));
          if (res?.status === 422) { crisisAlertBox.hidden = false; return; }
          closeShell(true);
          showToast(lane === "founder_product"
            ? "Sent directly to the Splice Builder inbox \u2014 thank you for making Splice better \u2713"
            : ("Sent to " + tenant.name + " Care Desk \u2713"));
        }
      })
    ]
  });
}
