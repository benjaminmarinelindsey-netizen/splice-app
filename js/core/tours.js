/**
 * Splice™ v20.4.0 — Welcome Curtain, Non-Occluding Cutout-Spotlight Tours & 500ms Long-Press Guides
 * Tier 1 Core Module (strictly imports ./dom.js, ./state.js, ./shells.js, ./art.js only).
 * Mobile Spotlight Guarantee: Scrolls target into unobstructed viewport space, illuminates target
 * with a CSS cutout frame, and docks a compact 2-line coachmark at the opposite screen edge.
 */

import { el, clear, showToast } from './dom.js';
import { state, LAYERS, getTenant, setLayer, setTab, markWelcomeSeen } from './state.js';
import { openSheet, closeShell, isShellOpen } from './shells.js';
import { spotArt, botanicalDivider, lofiTourCard } from './art.js';

const LONG_PRESS_MS = 500;
const MOVE_CANCEL_PX = 12;

function dispatchL1SubView(tab, sub) {
  if (!tab || !sub) return;
  document.dispatchEvent(new CustomEvent('splice:set-l1-subview', { detail: { tab, sub } }));
}

export const CARD_GUIDE_REGISTRY = [
  {
    match: '4 Core Doors|4 Care Doors|Practical Help|Request Prayer|Private Pastor Talk|Crisis & Care',
    title: 'The 4 Care Doors',
    what: 'Four clear front doors for everyday church life: Practical Help (meals, rides, snow, safe fixes), Prayer & Good News, Private Pastor Talk, and Crisis & Care.',
    when: 'Use anytime your household hits a practical pinch, wants prayer, needs a confidential pastor call, or faces an urgent medical, family, or weather emergency.',
    how: 'Tap any door to open a calm 2–3 step guide. You choose who sees it (Pastors only, Care Team review, or Anonymous-Until-Claimed) and how it is safe to reach you.',
    followup: 'Your street address shares only with your single matched helper and erases automatically 7 days after completion.'
  },
  {
    match: 'Your Next 7 Days|Your Next 14 Days|This Week at',
    title: 'This Week at Church & Your Next 7–14 Days',
    what: 'Shows upcoming church events alongside the neighbor favors you agreed to cover and the Shared Tables or Care Page slots you joined.',
    when: 'Check before the weekend to save a calendar invite (.ics), finish a 20-second check-out after serving, or hand off a shift if plans change.',
    how: 'Tap "Done ✓" after helping to log a quick check-out, or tap "Hand Off Shift" to reopen the slot cleanly for a backup neighbor.',
    followup: 'Handing off a shift notifies the Care Team quietly with no explanation needed. Completing 3 favors in 14 days turns on an automatic 7-day rest week.'
  },
  {
    match: 'My House|My House|My Care Card|My Care & Serve|Pace, Comfort|Garage Tools|Languages, ASL|Hospitality, Shared Meals',
    title: 'My House & Serve Card',
    what: 'A calm way to share your household’s care preferences alongside the skills, tools, languages, and lived wisdom you enjoy offering.',
    when: 'Update anytime your season changes—so your church only invites you when a neighbor need truly fits your schedule, route, and comfort.',
    how: 'Set how this week feels in one tap, add allergy or porch notes once, and select any practical skills or tools you enjoy sharing.',
    followup: 'Nothing is broadcast publicly outside your chosen privacy setting. For lived hard seasons, pastors always ask you privately before making an introduction.'
  },
  {
    match: 'Message Frequency|Quiet Hours|Rest, Sabbath|Download My Info|Leave Cleanly',
    title: 'Messages, Quiet Hours & Clean Exit',
    what: 'Gives you full control over how often Splice messages you, personal shift-worker sleep windows, seasonal pauses, and instant data export or deletion.',
    when: 'Use if you work night shifts, welcome a new baby, travel for a season, prefer urgent-only alerts, or want to download or remove your profile.',
    how: 'Choose your message pace, set a custom quiet window, or pick a "Season Off Until" date. Routine messages always pause from 8:00 PM to 9:00 AM.',
    followup: 'Leaving Cleanly clears your profile immediately while keeping your text opt-out and safety separation locks active for 10 years.'
  },
  {
    match: 'Resiliency Track|Storm Ready|Life & Faith Mentoring|Life & Faith Shelf|My Strengths & Interests|Sunday Accessibility|Peace-of-Mind Binder',
    title: 'Preparedness, Mentoring & Accessibility',
    what: 'Equips your household ahead of storms, pairs you with a pastor-approved mentor, provides live Sunday captions, and stores an on-device Peace-of-Mind Binder.',
    when: 'Use to check your 5-point Storm Ready list, print an emergency fridge sheet for first responders, or turn on live translated sanctuary captions.',
    how: 'Check off your Storm Ready steps, open your 100% on-device Peace-of-Mind Binder to print, or tap "Hold Onto Hope" for audio Scripture encouragement.',
    followup: 'Your Peace-of-Mind Binder stays strictly on your phone or browser unless you print it, and mentoring requests route straight to pastors.'
  },
  {
    match: 'Open Neighbor Needs|Ride-Along|Small Wishes',
    title: 'Open Neighbor Needs & +1 Buddy Spots',
    what: 'Lists practical, verified ways to encourage a neighbor this week—from 15-minute porch drops to snow clearing—plus "+1 Ride-Along" buddy spots.',
    when: 'Open on your free day when you have 15–60 minutes to step into a concrete need near your neighborhood or weekday drive.',
    how: 'Filter by open day or quick favors, review the scope, and tap "Cover This" or "+1 Ride-Along."',
    followup: 'Drop-off details unlock only after confirmation, followed by a 20-second check-out to note if Week-2 support would help.'
  },
  {
    match: 'Errand Radar|Free Gear|Tool & Gear Shed|90-Min Surplus',
    title: 'Errand Radar, Tool Shed & Bulk Co-Op',
    what: 'Turns routine store runs into easy neighbor care, loans recovery and storm equipment from the church Shed, and shares household items safely.',
    when: 'Use before heading to the grocery store, when recovering from surgery (ramps, walkers), or when passing along gently used household gear.',
    how: 'Post a 2–4 hour Errand Radar run, check out Shed tools, or share free items (recalled items, medications, and used car seats are automatically filtered).',
    followup: 'Errand runs and 90-minute food rescues expire automatically so boards always stay fresh.'
  },
  {
    match: 'Member Services|Ask-a-Pro|Senior Scam-Shield|2-Min Quick Look',
    title: 'Neighbor Skills, Ask-a-Pro & Quick Look',
    what: 'Connects neighbors for plan-ahead chores and free 20-minute wisdom check-ins with experienced church members before signing contracts or big bills.',
    when: 'Use when planning yard help, checking a suspicious text/invoice via Senior Scam-Shield, or requesting a 2-minute visual look at an appliance.',
    how: 'Browse by category, message parents directly for teen yard helpers, or start a 20-minute Ask-a-Pro navigation chat.',
    followup: 'Guided by our 30-Day No-Pitch rule: helpers offer published guidance and checklists only—never sales pitches or licensed legal/clinical representation.'
  },
  {
    match: 'Open Seat Next to Me|Carpool|Family Care Pages|Walk In With Me',
    title: 'Sunday Welcome, Open Seats & Family Care Pages',
    what: 'Helps newcomers and solo attenders find a friendly Sunday seat or ride, and coordinates multi-week meals and hospital vigils for recovering households.',
    when: 'Use before Sunday to sit with a welcoming household, share a carpool, or claim a Week 2–4 meal slot on a Family Care Page.',
    how: 'Tap "Sit With Us" (auto-clears 2 hours after service), request a front-door greeter via "Walk In With Me," or reserve a Care Page meal slot.',
    followup: 'Zero-login neighbor links hold street addresses back until the Care Page Captain confirms, and print FDA Top-9 allergen dish labels.'
  },
  {
    match: 'Small Groups|Shared Tables|Table for 6|My 5 Neighbors',
    title: 'Small Groups, Shared Tables & My 5 Neighbors',
    what: 'Connects you into ongoing study groups, unhurried Shared Tables, rotating 6-household supper circles, and an on-device prayer list for 5 nearby neighbors.',
    when: 'Use when looking for warm Christian friendship around a meal table or hosting 2–8 open seats on your porch or kitchen table.',
    how: 'Read the 4-item First-Timer Preview before RSVPing, host a Shared Table with Address Shield, or pray by name for 5 neighbors on your block.',
    followup: 'First-time hosts can pair with a seasoned Co-Host or use a <=$50 Micro-Blessing grocery receipt so cost never blocks hospitality.'
  },
  {
    match: 'Assigned Starter Households|Long-Tail Care Queue|Empty Chair|Pocket Visit|Walking Partner|90-Day Care Helper|Scenario Drills|5-Minute Practice',
    title: 'Care Helper Households & Pocket Visit Tools',
    what: 'Equips Care Helpers to walk steadily with assigned households and follow up at Day 30, 60, 90, and 1-year tender milestones.',
    when: 'Use before a visit to open your Pocket Visit Card, after a visit to record a 30-second voice/text cue, or during onboarding for 5-minute 5-Minute Practice drills.',
    how: 'Log a Warm Touch with practical notes (porch cooler, meal preferences), hand complex needs up to the Care Team in 1 tap, or check in with your Walking Partner Partner.',
    followup: 'Logistical cues carry forward cleanly so families never repeat their story, while your Walking Partner Partner stays private from staff reports.'
  },
  {
    match: 'Weekend & Late-Night|Needs Attention Now|Visitor Welcome|1-Hr Parking Lot|Walked-This-Road|Post-Help Check-Outs',
    title: 'Care Requests & Newcomer Welcome',
    what: 'Gives Deacons and Care Leads one calm workspace for incoming requests, 8-hour unclaimed backup alerts, 48-hour newcomer welcomes, and peer introductions.',
    when: 'Check during weekly huddles, when an urgent evening need arrives, or right after Sunday worship to welcome first-time guests.',
    how: 'Assign a primary and backup owner, toggle Weather Phone-Visit Mode during storms, and approve third-party Good News holds.',
    followup: 'Closing a request starts the 7-day street-address deletion clock and 90-day routine logistical note cleanup automatically.'
  },
  {
    match: 'Business Vouchers|Local 211|Benevolence Vault|Micro-Blessing|Volunteer Safety|Screening Radar|Weekend & Team Coverage|Care Squads',
    title: 'Care Fund Stewardship, Teams & Team Coverage',
    what: 'Manages direct-to-vendor relief vouchers, <=$50 Accountable Micro-Blessing receipts, 2026 IRS thresholds, 12-home Care Teams, and cleared Sunday shift swaps.',
    when: 'Use when paying a landlord/utility directly, reimbursing an itemized grocery drop receipt, or swapping a Sunday nursery/welcome shift.',
    how: 'Require two distinct approvers on every disbursement, track 2026 W-9 thresholds automatically, and swap shifts exclusively among cleared helpers.',
    followup: 'Exports clean 1-way accounting batches to QuickBooks, Aplos, Realm, or IRS IRIS with zero donor giving data ever touched.'
  },
  {
    match: 'Monday 3-2-1|Today’s Shepherd Pulse|Pastor Home|Delegation|Shepherd’s Watch|Quiet Heroes|Elder Board',
    title: 'Pastor Home & Monday 3-2-1 Shepherd Brief',
    what: 'Starts the pastor’s week with a 5-minute shortlist: 3 households to call or pray for, 2 quiet helpers to thank, and 1 answered prayer ready for Sunday.',
    when: 'Open Monday morning or ahead of Elder meetings to rotate On-Call Pastor duty, verify delegations, and spot subtle relational drift early.',
    how: 'Tap "Thank →" to send personal gratitude, review "Why They Surfaced" badges on Shepherd’s Watch, and print the 1-Page Elder Board Care Brief.',
    followup: 'Unacknowledged delegations escalate automatically at 24 hours, and weekly Staff Rest Shields protect pastoral family margin.'
  },
  {
    match: 'Community Map|Mission Field Map|Neighborhood Care Leads|3-Wave Relief|Weather Roll Call',
    title: 'Community Map — Spotting Overlooked Local Outreach',
    what: 'Combines live NWS weather alerts, public Census/211 pressure, adopted civic landmarks, and Neighborhood Care Lead corridor status.',
    when: 'Use when planning seasonal neighborhood care, staging winter storm or heat-wave check-ins, or supporting local schools and senior homes.',
    how: 'Toggle map layers, assign Neighborhood Care Leads to corridors, launch 3-Wave storm response, or queue a Zero-Name School Supply Bridge drop.',
    followup: 'Zero private home pins ever appear—helper readiness bands hide below 5 households and care demand hides below 11 households.'
  },
  {
    match: 'Pastor Voice|Chair-Back QR|Language & Hospitality|Regional Partner|About Our Church|Keys & Trust|Coexistence',
    title: 'Church Setup, App-Tab Coexistence & Keys',
    what: 'Embeds Splice inside your existing church app (?embed=1), syncs your 1-way .ics calendar, tailors denominational terms, and manages dual-approved Clergy Locks.',
    when: 'Use during your 14-Day Quiet Launch, when customizing terms like Deacons or Life Groups, or when onboarding and offboarding leaders.',
    how: 'Copy your 1-tap Church Center/Subsplash/Tithe.ly Care Tab link, run the Sound-Desk Live Caption Broadcaster, or share a 7-day self-accept role invite.',
    followup: 'Stepping down a leader revokes active cloud sessions immediately and schedules a 30-day check-in for their group.'
  }
];

export const ROLE_TOUR_BRANCHES = {
  l1: [
    {
      id: 'l1_startup',
      title: '1. Home & The 4 Care Doors',
      desc: 'Ask for practical help, share prayer or good news, talk privately with a pastor, or open step-by-step crisis guides.',
      lofi: 'doors',
      steps: [
        {
          tab: 'home',
          selector: '.hero-doors',
          title: 'The 4 Care Doors',
          what: 'Four calm front doors for practical neighbor help, prayer, confidential pastor calls, and urgent crisis checklists.',
          when: 'Tap anytime your household needs a meal or ride, wants prayer, or faces an unexpected emergency.',
          how: 'Pick a door and tap 2–3 simple choices—you control whether a request stays Pastors-Only, Care Team, or Anonymous-Until-Claimed.',
          followup: 'Your street address is shared only with your matched neighbor and auto-erases 7 days after help finishes.',
          ctaLabel: 'Try Practical Help →',
          onCta: () => document.dispatchEvent(new CustomEvent('splice:open-door', { detail: 'help' }))
        },
        {
          tab: 'home',
          selector: '#l1-this-weeks-walk',
          title: 'This Week’s Walk & Good News',
          what: 'Carries Sunday into Monday with a 2-minute audio Prayer Pause, dinner-table questions, and real answered prayers.',
          when: 'Check mid-week for a quiet 2-minute reset or to celebrate an answered prayer with your church family.',
          how: 'Tap "2-Min Prayer Pause" to read or listen aloud, or tap "Share Good News" to post a short note of gratitude.',
          followup: 'Handing off any upcoming favor notifies the Care Team quietly—and 3 serves in 14 days turns on an automatic rest week.'
        }
      ]
    },
    {
      id: 'l1_mycare',
      title: '2. My House, Quiet Hours & Binders',
      desc: 'Set how this week feels, share skills at your own pace, and keep your offline Peace-of-Mind Binder ready.',
      lofi: 'stack',
      steps: [
        {
          tab: 'mycare',
          sub: 'card',
          selector: '#layerContent .card-emerald',
          title: 'My House & Serve Card',
          what: 'Shares your household allergies, porch drop notes, and practical skills or tools so matches fit your real life.',
          when: 'Set up in 60 seconds when joining—or adjust your weekly margin anytime life feels full.',
          how: 'Tap how this week feels at the top, then tap any skill, tool, or language chips you enjoy offering.',
          followup: 'Sensitive lived experiences stay locked to Pastors-Only until you explicitly approve a 1-on-1 introduction.'
        },
        {
          tab: 'mycare',
          sub: 'boundaries',
          selector: '#layerContent .card-harbor',
          title: 'Quiet Hours, Rest Day & Data Control',
          what: 'Protects your weekly Sabbath, custom shift-worker sleep hours, 3 text categories, and 1-tap data export or exit.',
          when: 'Use whenever you need a 7-day Quiet Week, work night shifts, or want a copy of your information.',
          how: 'Routine alerts always pause 8 PM–9 AM; toggle any category off or pick a "Season Off Until" date in one tap.',
          followup: 'Leaving Cleanly erases your profile right away while preserving your 10-year text opt-out lock.'
        }
      ]
    },
    {
      id: 'l1_serve_gather',
      title: '3. Pitch In + Together',
      desc: 'Cover quick neighborhood favors, borrow from the Tool Shed, save a Sunday seat, or join a Shared Table.',
      lofi: 'doors',
      steps: [
        {
          tab: 'serve',
          sub: 'needs',
          selector: '.workspace-subbar',
          title: 'Pitch In (20-Min Favors, Shed & Ask-a-Pro)',
          what: 'Switch cleanly between open neighbor favors, Errand Radar & Tool Shed loans, and 20-minute Ask-a-Pro check-ins.',
          when: 'Open when you have 15–60 minutes on your free day or before heading out on a grocery run.',
          how: 'Filter by open day, tap "Cover This" or "+1 Ride-Along" to team up with a seasoned buddy.',
          followup: 'Drop-off addresses stay hidden until confirmed and clear automatically 7 days after you check out.'
        },
        {
          tab: 'gather',
          sub: 'weekend',
          selector: '#layerContent .card-emerald',
          title: 'Shared Tables, Sunday Seats & Care Pages',
          what: 'Save an Open Seat for Sunday, rally around a recovering family’s Care Page, or share an unhurried meal table.',
          when: 'Use ahead of Sunday worship or whenever hosting or joining a neighborhood meal.',
          how: 'Tap "Sit With Us," preview a Shared Table’s 4-line host note, or claim a Week 2–4 Care Page meal slot.',
          followup: 'Open Seats expire 2 hours after service, and Care Pages generate printable allergen dish labels.'
        }
      ]
    }
  ],
  l15: [
    {
      id: 'l15_queue',
      title: '1. Assigned Households & Milestone Check-Ins',
      desc: 'Walk steadily with entrusted households and remember Day 30, 60, 90, and 1-year milestones.',
      lofi: 'stack',
      steps: [
        {
          tab: 'queue',
          anchor: 'l15-starters',
          selector: '#l15-starters',
          title: 'My Assigned Households',
          what: 'Keeps your assigned households and their practical porch preferences in one calm view.',
          when: 'Review weekly before making a 10-minute phone check-in or porch drop.',
          how: 'Tap "Log Warm Touch" to save a brief logistical note so the household never has to repeat preferences.',
          followup: 'Need pastoral or Care Fund backup? Tap "Hand to Care Team" to escalate cleanly in one tap.'
        },
        {
          tab: 'kit',
          anchor: 'l15-pocket',
          selector: '#l15-pocket',
          title: 'Pocket Visit Guide & Tap-and-Talk Note',
          what: 'Parked-car Scripture & listening guide with screen wake-lock, 30-second voice check-in, and private Coach support.',
          when: 'Open for 60 seconds in your parked car before a hospital or home visit, or right afterward to dictate a quick note.',
          how: 'Tap "Open Pocket Card" or use Tap & Talk (auto-stops after 8s of silence; zero cloud voiceprints stored).',
          followup: 'Your Walking Partner Partner check-in stays completely private from leadership metrics.'
        }
      ]
    }
  ],
  l2: [
    {
      id: 'l2_triage',
      title: '1. Needs Attention Now & Visitor Welcomes',
      desc: 'Coordinate incoming requests, 8-hour backup safety nets, and 48-hour newcomer welcomes.',
      lofi: 'stack',
      steps: [
        {
          tab: 'active',
          anchor: 'l2-queue',
          selector: '#l2-queue',
          title: 'Open Care Requests & Shared Follow-Up',
          what: 'Pairs every open request with a primary owner and 8-hour backup lead so no neighbor request sits unseen.',
          when: 'Check daily and during quick Sunday huddles.',
          how: 'Assign an owner, review any 3rd-in-30-days soft cooldown holds, and mark completed loops covered.',
          followup: 'Closing a loop starts the 7-day street-address deletion clock automatically.'
        },
        {
          tab: 'carefund',
          anchor: 'l2-vault',
          selector: '#l2-vault',
          title: 'Direct Store Vouchers & Small Neighbor Receipts (Up to $50)',
          what: 'Issues two-leader direct-to-vendor vouchers and logs itemized <=$50 volunteer grocery/supply receipts.',
          when: 'Use whenever bridging a utility/rent bill or reimbursing a pre-approved porch meal drop.',
          how: 'Enforces 2026 IRS $2,000 W-9 tracking (and $600 attorney / early medical W-9 checks) with 1-click CPA CSV export.',
          followup: 'Zero donor giving data or recipient SSNs are ever stored in Splice.'
        }
      ]
    }
  ],
  l3: [
    {
      id: 'l3_overview',
      title: '1. Monday 3-2-1 Brief & Shepherd’s Watch',
      desc: 'Start Monday in 5 minutes: 3 priority calls, 2 quiet helpers to thank, and 1 answered prayer for Sunday.',
      lofi: 'stack',
      steps: [
        {
          tab: 'overview',
          anchor: 'l3-monday-321',
          selector: '#l3-monday-321',
          title: 'Monday 3-2-1 Shepherd Care Brief',
          what: 'Distills church-wide care into 3 households to call, 2 quiet helpers to thank, and 1 Sunday-approved praise.',
          when: 'Open Monday morning for a calm 5-minute pastoral rhythm.',
          how: 'Tap "Thank →" to send personal encouragement, rotate weekly On-Call Pastor duty, and check Staff Rest Shields.',
          followup: 'Delegated lanes escalate back automatically if unacknowledged past 24 hours.'
        },
        {
          tab: 'mission',
          anchor: 'l3-map',
          selector: '#l3-map',
          title: 'Community Map & Neighborhood Care Leads',
          what: 'Overlays live weather alerts, public Census/211 pressure, adopted local landmarks, and corridor readiness bands.',
          when: 'Use ahead of severe weather or seasonal outreach.',
          how: 'Assign Neighborhood Care Leads to corridors, launch 3-Wave storm response, or queue a Zero-Name School Bridge drop.',
          followup: 'Zero private home pins ever appear—all counts are privacy-banded.'
        }
      ]
    },
    {
      id: 'l3_setup',
      title: '2. 5-Min App-Tab Coexistence & Quiet Launch',
      desc: 'Add Splice inside your existing church app (?embed=1), customize vocabulary, and run a 14-Day Quiet Launch.',
      lofi: 'doors',
      steps: [
        {
          tab: 'setup',
          anchor: 'l3-coexistence',
          selector: '#l3-coexistence',
          title: 'Add a Care Tab to Your Existing Church App',
          what: 'Generates your ready-to-paste ?embed=1 Care Tab link for Church Center, Subsplash, Tithe.ly, or Pushpay.',
          when: 'Use during initial setup alongside your 1-way .ics church calendar link and custom church vocabulary.',
          how: 'Copy your embed URL, test the Sound-Desk Live Caption Broadcaster, and walk through the 14-Day Quiet Launch checklist.',
          followup: 'Keeps online giving, kids check-in, and your church database untouched with zero double data entry.'
        }
      ]
    }
  ]
};

let activeTour = null;
let dockEl = null;
let highlightedEl = null;
let longPressWired = false;
let resizeRepositionWired = false;

function clearHighlight() {
  if (highlightedEl) {
    highlightedEl.classList.remove('tour-highlight', 'tour-spotlight-target');
    highlightedEl = null;
  }
}

export function stopRoleSpotlightTour() {
  clearHighlight();
  if (dockEl && dockEl.isConnected) dockEl.remove();
  dockEl = null;
  activeTour = null;
}

/**
 * Scrolls the target card into the unobstructed viewport zone OPPOSITE the docked coachmark
 * so the tour bar never covers the subject matter on mobile portrait or landscape screens.
 */
function positionTargetAndChooseDockEdge(target, forceFlip = false) {
  if (!target || typeof window === 'undefined') return 'bottom';

  const headerH = document.getElementById('appHeader')?.offsetHeight || 68;
  const jumpH = document.querySelector('.mobile-jump-strip')?.offsetHeight || 0;
  const topClearance = headerH + jumpH + 14;

  const rect = target.getBoundingClientRect();
  const absTop = window.scrollY + rect.top;
  const docHeight = Math.max(
    document.documentElement?.scrollHeight || 0,
    document.body?.scrollHeight || 0
  );
  const viewH = window.innerHeight || 800;

  // Default: place target cleanly at topClearance and dock coachmark at the bottom.
  // If the target sits near the very bottom of the page (cannot scroll up to topClearance),
  // dock the coachmark at the top instead!
  const desiredScrollY = Math.max(0, absTop - topClearance);
  const maxPossibleScrollY = Math.max(0, docHeight - viewH);
  const willSitInLowerHalf = desiredScrollY > maxPossibleScrollY + 40;

  let dockEdge = willSitInLowerHalf ? 'top' : 'bottom';
  if (forceFlip) {
    dockEdge = dockEdge === 'bottom' ? 'top' : 'bottom';
  }

  const finalScrollY = dockEdge === 'bottom'
    ? Math.max(0, absTop - topClearance)
    : Math.max(0, absTop - Math.round(viewH * 0.36));

  window.scrollTo({ top: finalScrollY, behavior: 'smooth' });
  return dockEdge;
}

export function scrollAndFocusAnchor(anchorId, selector) {
  const target = (anchorId ? document.getElementById(anchorId) : null)
    || (selector ? document.querySelector(selector) : null)
    || document.querySelector('#layerContent .card');
  if (target) {
    positionTargetAndChooseDockEdge(target, false);
  }
  return target;
}

function waitForTarget(anchorId, selector, attemptsLeft, onFound) {
  const target = (anchorId ? document.getElementById(anchorId) : null)
    || (selector ? document.querySelector(selector) : null)
    || document.querySelector('#layerContent .card');
  if (target || attemptsLeft <= 0) {
    onFound(target);
    return;
  }
  window.setTimeout(() => waitForTarget(anchorId, selector, attemptsLeft - 1, onFound), 110);
}

function renderTourStep() {
  if (!activeTour) return;
  const branches = ROLE_TOUR_BRANCHES[activeTour.layer] || ROLE_TOUR_BRANCHES.l1;
  const branch = branches[activeTour.branchIdx];
  if (!branch) { stopRoleSpotlightTour(); return; }
  const step = branch.steps[activeTour.stepIdx];
  if (!step) { stopRoleSpotlightTour(); return; }

  if (state.layer !== activeTour.layer) {
    setLayer(activeTour.layer, step.tab || undefined);
  }
  if (activeTour.layer === 'l1' && step.sub) {
    dispatchL1SubView(step.tab, step.sub);
  }
  if (step.tab && state.tab !== step.tab) {
    setTab(step.tab);
  }

  requestAnimationFrame(() => {
    if (!activeTour) return;
    waitForTarget(step.anchor, step.selector, 6, target => {
      if (!activeTour) return;
      clearHighlight();

      let dockEdge = 'bottom';
      if (target) {
        highlightedEl = target;
        highlightedEl.classList.add('tour-highlight', 'tour-spotlight-target');
        dockEdge = positionTargetAndChooseDockEdge(highlightedEl, Boolean(activeTour.flipEdge));
      } else if (activeTour.flipEdge) {
        dockEdge = 'top';
      }

      const dockCls = `tour-dock tour-coachmark ${dockEdge === 'top' ? 'tour-pos-top' : 'tour-pos-bottom'}`;
      if (!dockEl) {
        dockEl = el('aside', {
          class: dockCls,
          role: 'dialog',
          'aria-label': 'Interactive Step-by-Step Guide'
        });
        document.body.appendChild(dockEl);
      } else {
        dockEl.className = dockCls;
      }

      clear(dockEl);
      const isLastInBranch = activeTour.stepIdx >= branch.steps.length - 1;
      const hasNextBranch = activeTour.branchIdx < branches.length - 1;

      // Line 1: Compact Step Counter + Title + Flip Edge + Skip
      dockEl.appendChild(el('div', { class: 'tour-coachmark-head' }, [
        el('div', { class: 'tour-coachmark-title-wrap' }, [
          el('span', { class: 'badge badge-amber', text: `${activeTour.stepIdx + 1}/${branch.steps.length}` }),
          el('strong', { text: step.title })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm tour-icon-btn',
            title: 'Move guide bar to opposite edge of screen',
            text: dockEdge === 'bottom' ? '↑ Top' : '↓ Bottom',
            onClick: () => {
              activeTour.flipEdge = !activeTour.flipEdge;
              renderTourStep();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm tour-icon-btn',
            text: 'Skip ✕',
            onClick: () => stopRoleSpotlightTour()
          })
        ])
      ]));

      // Line 2: Single Crisp Sentence (Never buries the live card!)
      dockEl.appendChild(el('p', { class: 'tour-coachmark-summary', text: step.what }));

      // Optional 1-Tap Fold for When / How / Privacy (Collapsed by default so mobile viewport stays open)
      dockEl.appendChild(el('details', { class: 'tour-more-fold' }, [
        el('summary', { text: 'How it works & privacy details ▾' }),
        el('div', { class: 'tour-more-body' }, [
          el('p', { class: 'muted', text: `When to use: ${step.when}` }),
          el('p', { class: 'muted', text: `How it works: ${step.how}` }),
          el('p', { class: 'muted', text: `Privacy & follow-up: ${step.followup}` })
        ])
      ]));

      // Compact Bottom Navigation Row
      const actionButtons = [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'All Guides',
          onClick: () => {
            const lyr = activeTour.layer;
            stopRoleSpotlightTour();
            startRoleSpotlightTour(lyr);
          }
        }),
        activeTour.stepIdx > 0
          ? el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: '← Back',
              onClick: () => { activeTour.stepIdx -= 1; renderTourStep(); }
            })
          : null,
        step.ctaLabel && typeof step.onCta === 'function'
          ? el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: step.ctaLabel,
              onClick: () => {
                const fn = step.onCta;
                stopRoleSpotlightTour();
                fn();
              }
            })
          : null,
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: !isLastInBranch
            ? 'Next →'
            : (hasNextBranch ? 'Next Guide →' : 'Done ✓'),
          onClick: () => {
            if (!isLastInBranch) {
              activeTour.stepIdx += 1;
              renderTourStep();
            } else if (hasNextBranch) {
              activeTour.branchIdx += 1;
              activeTour.stepIdx = 0;
              renderTourStep();
            } else {
              const lbl = LAYERS[activeTour.layer]?.label || 'Splice';
              stopRoleSpotlightTour();
              showToast(`${lbl} tour complete — press & hold any card for 0.5s anytime for a quick guide.`);
            }
          }
        })
      ].filter(Boolean);

      dockEl.appendChild(el('div', { class: 'tour-coachmark-actions' }, actionButtons));
    });
  });
}

function wireTourViewportListeners() {
  if (resizeRepositionWired || typeof window === 'undefined') return;
  resizeRepositionWired = true;
  const onViewportShift = () => {
    if (!activeTour || !highlightedEl) return;
    renderTourStep();
  };
  window.addEventListener('orientationchange', onViewportShift, { passive: true });
}

function launchBranch(layerId, branchIdx = 0) {
  wireTourViewportListeners();
  activeTour = {
    layer: ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1',
    branchIdx,
    stepIdx: 0,
    flipEdge: false
  };
  renderTourStep();
}

export function launchQuick60SecOverview(layerId = state.layer) {
  const targetLayer = ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1';
  closeShell(true);
  launchBranch(targetLayer, 0);
}

export function startRoleSpotlightTour(layerId = state.layer) {
  const targetLayer = ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1';
  const branches = ROLE_TOUR_BRANCHES[targetLayer];
  const layerLabel = LAYERS[targetLayer]?.label || 'Splice';
  let activeGear = 'quick';
  const gearHost = el('div', { class: 'data-list' });

  const repaintGear = () => {
    clear(gearHost);
    gearHost.appendChild(el('div', { class: 'seg-toggle block-gap-sm', role: 'group', 'aria-label': 'Walkthrough pace gear' }, [
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(activeGear === 'quick'),
        text: '⚡ Gear 1: 60-Sec Quick Tour',
        onClick: () => { activeGear = 'quick'; repaintGear(); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(activeGear === 'chapters'),
        text: `📖 Gear 2: ${branches.length} Deep-Dive Chapters`,
        onClick: () => { activeGear = 'chapters'; repaintGear(); }
      })
    ]));
    gearHost.appendChild(el('div', {
      class: 'notice-bar',
      text: 'Safe Practice: Highlighting live tools on screen never sends real messages or changes church records.'
    }));
    if (activeGear === 'quick') {
      const first = branches[0];
      gearHost.appendChild(el('div', { class: 'tour-branch-card' }, [
        lofiTourCard(first?.lofi || 'doors'),
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: '60-Second Essentials' }),
          el('strong', { class: 'block-gap-sm', text: `${layerLabel} Fast Start` }),
          el('p', { class: 'muted block-gap-sm', text: 'Frames the top everyday essentials on your screen in under a minute — ideal for Sunday morning or first-time visitors.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Start 60-Sec Quick Tour →',
          onClick: () => launchQuick60SecOverview(targetLayer)
        })
      ]));
    } else {
      gearHost.appendChild(el('div', { class: 'tour-branch-grid' }, branches.map((br, idx) =>
        el('div', { class: 'tour-branch-card' }, [
          lofiTourCard(br.lofi || 'doors'),
          el('div', {}, [
            el('span', { class: 'badge badge-harbor', text: `Chapter ${idx + 1} of ${branches.length} · ~${Math.max(30, br.steps.length * 15)}s` }),
            el('strong', { class: 'block-gap-sm', text: br.title }),
            el('p', { class: 'muted block-gap-sm', text: br.desc })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: `Open Chapter ${idx + 1} (${br.steps.length} steps) →`,
            onClick: () => { closeShell(true); launchBranch(targetLayer, idx); }
          })
        ])
      )));
    }
  };
  repaintGear();

  openSheet({
    title: `${layerLabel} — Two-Gear Interactive Walkthrough`,
    subtitle: 'Choose a 60-second overview or step through individual chapters at your own pace.',
    bodyNodes: [gearHost],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Start 60-Sec Tour →',
        onClick: () => launchQuick60SecOverview(targetLayer)
      })
    ]
  });
}

/**
 * First-Visit Welcome Curtain (Warm Hospitality Voice — Zero Shame/Guilt Negation)
 * Automatically bypassed on deep links (?door=, ?carepage=, ?mode=pew, ?go=, ?invite_role=)
 */
export function openWelcomeCurtain() {
  const tenant = getTenant();
  const pillars = [
    {
      title: '1. Easily Get the Right Help',
      desc: 'Meals, rides, prayer, a confidential pastor call, or calm step-by-step guidance in a hard week — private until a neighbor steps in.'
    },
    {
      title: '2. Serve at a Sustainable Pace',
      desc: 'Share the skills, tools, or hospitality you enjoy offering. Quiet Hours, your weekly rest day, and Quiet Weeks protect your family’s margin.'
    },
    {
      title: '3. Belong Around Real Tables',
      desc: 'Save a friendly seat for Sunday, pull up a chair at a neighborhood Shared Table, or rally around a recovering household.'
    }
  ];

  openSheet({
    title: `Welcome to ${tenant.name}`,
    bottomSheet: false,
    subtitle: 'A calm, private front porch for everyday neighbor care, prayer, and real community.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'empty-state' }, [
          spotArt('welcome-porch', { variant: 'two-tone', label: 'Warm front porch illustration' }),
          el('strong', { text: 'No ads. No social feed. Zero donor or giving tracking.' }),
          el('p', { class: 'muted', text: 'Look around freely — nothing is ever shared publicly without your permission.' })
        ]),
        botanicalDivider(),
        ...pillars.map(p =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: p.title }),
              el('p', { class: 'muted', text: p.desc })
            ])
          ])
        ),
        el('div', { class: 'card card-emerald block-gap-sm' }, [
          el('strong', { text: 'Where would you like to start today? (Optional)' }),
          el('p', { class: 'muted block-gap-sm', text: 'Choose what fits best, or explore the porch at your own pace.' }),
          el('div', { class: 'stack-row block-gap-sm' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'I’m Part of This Church',
              onClick: () => {
                markWelcomeSeen('member');
                closeShell(true);
                setLayer('l1', 'home');
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-emerald btn-sm',
              text: 'Coming Back After Time Away',
              onClick: () => {
                markWelcomeSeen('returning');
                closeShell(true);
                setLayer('guest', 'welcome');
                showToast('Glad you’re here — move at your own pace, zero spotlight.');
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Visiting / First Time',
              onClick: () => {
                markWelcomeSeen('guest');
                closeShell(true);
                setLayer('guest', 'welcome');
              }
            })
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: '60-Sec Spotlight Tour',
        onClick: () => {
          markWelcomeSeen('tour');
          closeShell(true);
          launchBranch(state.layer, 0);
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Open Church Porch →',
        onClick: () => {
          markWelcomeSeen('explore');
          closeShell(true);
        }
      })
    ]
  });
}

export function maybeShowWelcomeCurtain() {
  if (state.welcomeSeen || state.bypassWelcome || state.calmMode || isShellOpen()) return;
  openWelcomeCurtain();
}

function resolveRichGuideForCard(cardNode) {
  const rawHeading = cardNode.querySelector('h2, .door-title, strong')?.textContent?.trim() || '';
  const fullText = `${rawHeading} ${cardNode.textContent?.slice(0, 220) || ''}`;
  for (const entry of CARD_GUIDE_REGISTRY) {
    const re = new RegExp(entry.match, 'i');
    if (re.test(fullText)) return entry;
  }
  return {
    title: rawHeading || 'Splice Care Card',
    what: 'Coordinates practical neighborly care and pastoral follow-up while protecting household privacy.',
    when: 'Use whenever stepping into a practical need, welcoming a newcomer, or checking care readiness.',
    how: 'Follow the primary button on the card; addresses and personal notes stay protected by your church’s privacy rules.',
    followup: 'Street addresses erase automatically 7 days after completion, Quiet Week pauses routine alerts, and giving data is never touched.'
  };
}

function openCardGuideForElement(cardNode) {
  const guide = resolveRichGuideForCard(cardNode);

  openSheet({
    title: `Quick Field Guide — ${guide.title}`,
    subtitle: 'Opened via 0.5s press-and-hold · Zero personal data changed',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '1. What It Does' }), el('p', { class: 'muted', text: guide.what })])]),
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '2. When You Would Use It' }), el('p', { class: 'muted', text: guide.when })])]),
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '3. How It Works' }), el('p', { class: 'muted', text: guide.how })])]),
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '4. Privacy & What Happens Next' }), el('p', { class: 'muted', text: guide.followup })])])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Spotlight Tour',
        onClick: () => { closeShell(true); startRoleSpotlightTour(state.layer); }
      }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Got It', onClick: () => closeShell(true) })
    ]
  });
}

export function initLongPressCardGuides() {
  if (longPressWired) return;
  longPressWired = true;

  let pressTimer = null;
  let startX = 0;
  let startY = 0;

  const cancelPress = () => {
    if (pressTimer) {
      window.clearTimeout(pressTimer);
      pressTimer = null;
    }
  };

  document.addEventListener('pointerdown', e => {
    if (state.calmMode || activeTour) return;
    if (e.target.closest('input, textarea, select, a, button, summary, .shell-panel, .tour-dock')) return;
    const card = e.target.closest('#layerContent .card, #layerContent .door-card');
    if (!card) return;

    startX = e.clientX;
    startY = e.clientY;
    cancelPress();
    pressTimer = window.setTimeout(() => {
      pressTimer = null;
      openCardGuideForElement(card);
    }, LONG_PRESS_MS);
  }, { passive: true });

  document.addEventListener('pointermove', e => {
    if (!pressTimer) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > MOVE_CANCEL_PX) {
      cancelPress();
    }
  }, { passive: true });

  ['pointerup', 'pointercancel', 'scroll'].forEach(evt => {
    window.addEventListener(evt, cancelPress, { passive: true });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && activeTour) {
      stopRoleSpotlightTour();
    }
  });
}