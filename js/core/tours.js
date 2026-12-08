/**
 * Splice™ v19.8 — Welcome Curtain, Interactive Spotlight Tours & 500ms Long-Press Field Guides
 * Tier 1 Core Module (strictly imports ./dom.js, ./state.js, ./shells.js, ./art.js only).
 * Every tour step and long-press card explains:
 *  1. What It Does
 *  2. When You Would Need It
 *  3. How It Works
 *  4. What Happens Next (Follow-Up & Privacy)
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
    match: '4 Core Doors|Practical Help|Request Prayer|Private Pastor Talk|Crisis & Care',
    title: 'The 4 Core Care Doors',
    what: 'Four clear front doors for everyday church life: Practical Help (meals, rides, snow, fixes), Prayer, Private Pastor Talk, and Crisis & Care.',
    when: 'Use anytime your household hits a practical pinch, needs prayer, wants a confidential pastor call, or faces an urgent medical, family, or storm crisis.',
    how: 'Tap any door to open a calm 2–3 step guide. You choose who sees it (Pastors only, Care Team review first, or Church Board) and how it is safe to reach you.',
    followup: 'Your street address is shared only with the single matched helper and automatically deletes 7 days after completion. Crisis & Pastor alerts trigger prayer first.'
  },
  {
    match: 'Your Next 7 Days|Your Next 14 Days|This Week at',
    title: 'This Week at Church & Your Next 7–14 Days',
    what: 'Shows upcoming church events alongside the favors you agreed to cover and the Shared Tables or Care Page slots you joined.',
    when: 'Check before the weekend to save a calendar invite (.ics), finish a 20-second check-out after serving, or hand off a shift if life comes up.',
    how: 'Tap "Done ✓" after helping to log a quick check-out, or tap "Hand Off Shift" to reopen the slot cleanly for a backup neighbor.',
    followup: 'Handing off a shift notifies the Care Team quietly with zero guilt or explanation required. Completing 3 favors in 14 days automatically turns on a 7-day rest week.'
  },
  {
    match: 'My Care Card|My Care & Serve Card|7 Focused Decks|Garage, Vehicles|Trades, Licenses|Hard Roads Walked|Languages, Doors',
    title: 'My Care & Serve Card (7 Focused Decks)',
    what: 'A 60-second way to share what God has placed in your hands (rhythm, tools, trades, languages, lived experience, or hospitality) with per-deck privacy locks.',
    when: 'Fill out once when joining Splice or whenever your season changes—so your church only pings you when a neighbor need actually matches your gifts and schedule.',
    how: 'Open one deck at a time, tap any chips that fit, set who can see that deck, and tap "Save & Next Deck →" to move cleanly at your own pace.',
    followup: 'Nothing is ever broadcast publicly without your chosen lock. If you select a "Hard Road Walked," leaders always ask you privately before introducing you to someone.'
  },
  {
    match: 'Alert Diet|Quiet Hours|Rest, Sabbath|Download My Info|Leave Cleanly',
    title: 'Alerts, Quiet Hours & Clean Exit',
    what: 'Gives you full control over when Splice can message you, personal shift-worker sleep windows, seasonal breaks, and full data export/deletion.',
    when: 'Use if you work night shifts, have a newborn or busy travel season, want critical-only alerts, or ever want to download or delete your info.',
    how: 'Pick your Alert Diet, set a custom daytime/nighttime quiet window, or pick a "Season Off Until" date. Routine messages are always paused from 8:00 PM to 9:00 AM.',
    followup: 'Leaving Cleanly wipes your profile and local storage immediately while keeping your SMS opt-out and safety separation locks active so you are never contacted again.'
  },
  {
    match: 'Resiliency Track|Storm Ready|Life & Faith Mentoring|Life & Faith Shelf|My Strengths & Interests|Sunday Accessibility',
    title: 'Resiliency, Mentoring & Growth',
    what: 'Equips your household before storms hit, pairs you with a pastor-approved mentor, offers 9 seasons of Scripture & counseling guides, and stores an offline Fridge Binder.',
    when: 'Use to check your 5-point Storm Ready list, print an emergency EMS sheet for your fridge, request a 6-month mentor, or quietly flag a Caregiver Battery or Tight Month check-in.',
    how: 'Check off your 5 Storm Ready steps, open your 100% on-device Emergency Fridge Binder to print, or tap "Hold Onto Hope" for audio Scripture comfort.',
    followup: 'Your Emergency Fridge Binder never leaves your phone/browser unless you print it. Mentoring requests go straight to Pastors for vetted same-gender or couples matching.'
  },
  {
    match: 'Open Neighbor Needs|Ride-Along',
    title: 'Open Neighbor Needs & +1 Ride-Along',
    what: 'Lists practical, verified ways to bless a neighbor this week—from 15-minute porch drops to snow shoveling—plus "+1 Ride-Along" spots to learn alongside a buddy.',
    when: 'Open on your free day when you have 15–60 minutes to step into a concrete need near your neighborhood or commute.',
    how: 'Filter by day of the week or "15-Min Quick Favors," check the tier badge, and tap "Cover This" or "+1 Ride-Along."',
    followup: 'Once you claim a favor, only you see the porch instructions. Afterward, a 20-second check-out lets you flag if the family needs more help next week.'
  },
  {
    match: 'Errand Radar|Free Gear|Tool & Gear Shed',
    title: 'Errand Radar, Tool Shed & Free Gear',
    what: 'Turns routine grocery runs into effortless care, lets neighbors borrow recovery/storm tools from the church Shed, and passes along free household blessings.',
    when: 'Use before heading to the store ("I’m Running Out"), when recovering from surgery (knee scooter/ramp), or when passing along furniture or kids gear.',
    how: 'Post a 2–4 hour Errand Radar beacon, borrow Shed gear under grace-first policies, or list free household items (regulated items like used car seats and medications are automatically blocked).',
    followup: 'Errand Radar beacons auto-expire after 2–4 hours so boards never go stale. Shed loans check back cleanly at 72 hours.'
  },
  {
    match: 'Member Services|Ask-a-Pro|Senior Scam-Shield',
    title: 'Member Services & Ask-a-Pro Benches',
    what: 'A plan-ahead directory for neighbor chores, parent-managed teen work, and private babysitting—paired with free 20-minute second opinions from skilled church pros.',
    when: 'Use when planning ahead for yard/pet help, looking for a trusted teen babysitter, or getting a second pair of eyes before signing a contractor bid or paying a hospital bill.',
    how: 'Browse by lane, message parents directly for teen listings (zero under-18 direct messaging), or tap "Senior Scam-Shield" for a quick second opinion before wiring money or signing contracts.',
    followup: 'Strict 30-Day No-Pitch promise: pros never solicit business through Splice, and any private work arranged later happens strictly off-platform.'
  },
  {
    match: 'Open Seat Next to Me|Carpool|Family Care Pages|Walk In With Me',
    title: 'Weekend Welcome, Open Seats & Care Pages',
    what: 'Helps newcomers and solo attendees find a friendly seat or ride to church, and coordinates multi-week meals and errands for families after surgery, birth, or loss.',
    when: 'Use before Sunday to save a seat with a welcoming family, share a ride along your corridor, or sign up for a Week 2–4 meal slot on a Family Care Page.',
    how: 'Tap "Sit With Us" on an Open Seat (auto-clears 2 hours after service), request a front-door greeter via "Walk In With Me," or open a Care Page calendar to claim a meal or send a local grocery e-gift.',
    followup: 'Care Pages hide street addresses until you claim a slot and include printable FDA Top-9 allergen dish labels and a "Freezer Is Full" converter.'
  },
  {
    match: 'Small Groups|Shared Tables|Open Tables|Table for 6|My 5 Neighbors',
    title: 'Small Groups, Shared Tables & My 5 Neighbors',
    what: 'Connects you into ongoing Bible studies, low-pressure Shared Tables, rotating 6-household supper clubs, and an on-device prayer list for 5 neighbors on your street.',
    when: 'Use when looking for genuine Christian community without awkward icebreakers, or when hosting 2–8 open chairs around your dinner table.',
    how: 'Read the 4-item First-Timer Preview before joining a Table for 6, host your own Shared Table with Address Shield, or jot down 5 neighbors on your block on your own device.',
    followup: 'First-time hosts can request a Co-Pilot buddy or quiet grocery support so budget never keeps anyone from practicing hospitality.'
  },
  {
    match: 'Assigned Starter Households|Long-Tail Care Queue|Empty Chair|Pocket Visit|Soul-Care|90-Day Care Helper|Scenario Drills|Academy',
    title: 'Care Helper Equipping & Ongoing Check-Ins',
    what: 'Equips trained Care Helpers to walk steadily with 2 starter households and follow up at Day 30, 60, 90, and 1-year milestones long after initial meals stop.',
    when: 'Use before a visit to print your Pocket Visit Card, after a visit to leave a 1-line practical cue for the next helper, or during onboarding to practice 2-minute scenario drills.',
    how: 'Log a Warm Touch with a brief practical note (porch rules, freezer status), hand off complex needs to the Care Team in 1 tap, or meet privately with your Soul-Care Partner.',
    followup: 'Continuity cues sync straight to the Care Team so families never have to repeat their story, while your Soul-Care Partner stays 100% walled off from staff reports.'
  },
  {
    match: 'Weekend & Late-Night|Needs Attention Now|Visitor Welcome|1-Hr Parking Lot|Peer Care Bridge|Post-Help Check-Outs',
    title: 'Care Team Triage & Late-Night Response',
    what: 'Gives Deacons and Care Team leads one calm workspace for active care requests, 11 PM emergency lifelines, 1-hour Sunday guest welcomes, and double-blind peer matching.',
    when: 'Use during Sunday huddles, when an urgent late-night call comes in, or within 1 hour of service to send a warm human hello to first-time guests.',
    how: 'Assign an owner to open requests, toggle Weather Phone-Visit Mode during ice storms, send nameless previews for Peer Care matches, and review sealed safety flags.',
    followup: 'Marking a request covered starts the 7-day street-address deletion clock and 90-day routine note cleanup automatically.'
  },
  {
    match: 'Business Vouchers|Local 211|Benevolence Vault|Volunteer Safety|Screening Radar|Safety Team Companion|Weekend & Team Coverage',
    title: 'Care Fund Stewardship, Weekend Coverage & Safety Ops',
    what: 'Manages direct-to-vendor benevolence vouchers, 2026 IRS 1099/W-9 tracking, Sunday volunteer coverage swaps, and volunteer screening renewal dates.',
    when: 'Use when paying a landlord/utility directly, swapping a Sunday nursery/safety shift, or exporting clean CSV batches to QuickBooks, Aplos, Realm, or your CPA.',
    how: 'Require two distinct leader approvers on every voucher/disbursement, track W-9s clearly for 2026 thresholds, and swap Sunday shifts using only active background-cleared substitutes.',
    followup: 'Zero raw background reports, SSNs, or donor giving records are ever stored—keeping church audit trails clean and member privacy protected.'
  },
  {
    match: 'Today’s Pulse|Pastor Home|Delegation|Shepherd’s Watch|Quiet Heroes|Weekly Pastor Care Summary|Mission Partners',
    title: 'Pastor & Elders Executive Overview',
    what: 'Surfaces church-wide care health cleanly: weekly On-Call Pastor rotation & delegated tasks, Shepherd’s Watch drift signals, Mission Partners, and Elder Board summaries.',
    when: 'Review Monday morning or before Elder meetings to spot silent member drift early, verify delegated follow-through, and thank behind-the-scenes volunteers.',
    how: 'Rotate the weekly On-Call Pastor in 1 tap, check why a household surfaced on Shepherd’s Watch, and print the Weekly Pastor Care Summary.',
    followup: 'Delegated tasks auto-escalate if unacknowledged before their deadline so no hurting household falls through the cracks.'
  },
  {
    match: 'Community Map|Mission Field Map|Area Scouts|3-Wave Relief|Weather Roll Call',
    title: 'Community Map & Storm Response',
    what: 'Combines live weather advisories, Census baselines, and privacy-shielded neighborhood zones with local Area Scouts and 3-Wave storm/crisis relief plans.',
    when: 'Use when planning seasonal outreach, responding to a winter storm or outage, or scouting where solo seniors and renters need practical backup.',
    how: 'Toggle map layers, assign Area Scouts to log CLEAR/WATCH/ACTION updates, schedule 3-Wave relief (0–72h, Days 4–21, Days 22–90), or launch Severe Weather Roll Call.',
    followup: 'Zero private home addresses ever appear on the map—helper counts hide below 5 households and care demand hides below 11 households.'
  },
  {
    match: 'Pastor Voice|Chair-Back QR|Language & Hospitality|Regional Church|About Our Church|Keys & Trust',
    title: 'Outreach Tools, About Our Church & Governance',
    what: 'Customizes your church’s Scripture & hope messages, generates seatback QR & 1-word SMS cards, tailors Splice to your church size, and manages leadership keys.',
    when: 'Use during initial church launch, when onboarding a new pastor/deacon, or when coordinating storm sectors with neighboring partner churches.',
    how: 'Tailor About Our Church (Size, Campus Model, Setting, Accent), auto-fill public info from your website, and manage dual-approved Clergy Locks or 24-hour Break-Glass access.',
    followup: 'Stepping down a leader immediately revokes active sessions and queues a 30-day check-in for their group so nobody drifts unseen.'
  }
];

export const ROLE_TOUR_BRANCHES = {
  l1: [
    {
      id: 'l1_startup',
      title: '1. Home & The 4 Core Care Doors',
      desc: 'How to ask for help, request prayer, talk privately with a pastor, or open Calm Mode crisis guides.',
      lofi: 'doors',
      steps: [
        {
          tab: 'home',
          selector: '.hero-doors',
          title: 'The 4 Core Care Doors',
          what: 'Your four front doors for practical help, prayer, private pastoral care, and step-by-step crisis support.',
          when: 'Tap whenever your family needs a meal or ride, wants prayer, needs a confidential pastor call, or hits an urgent emergency.',
          how: 'Choose a door and answer 2–3 simple prompts. You control who sees your request and whether it is safe to call or text.',
          followup: 'Street addresses share only with your matched helper and auto-delete 7 days after completion. Crisis & Pastor alerts trigger prayer first.',
          ctaLabel: 'Preview Practical Help Door →',
          onCta: () => document.dispatchEvent(new CustomEvent('splice:open-door', { detail: 'help' }))
        },
        {
          tab: 'home',
          selector: '#layerContent .card:last-child',
          title: 'This Week at Church & Next 7–14 Days',
          what: 'Your personal schedule of favors you are covering and Shared Tables or Care Page slots you joined.',
          when: 'Check before the weekend to save a calendar invite (.ics), check out after helping, or hand off a shift if plans change.',
          how: 'Tap "Done ✓" for a 20-second check-out or "Hand Off Shift" to reopen the slot for a backup neighbor.',
          followup: 'Handing off notifies the Care Team quietly with zero guilt. Covering 3 favors in 14 days automatically gives you a 7-day rest week.'
        }
      ]
    },
    {
      id: 'l1_mycare',
      title: '2. My Care Card, Boundaries & Resiliency',
      desc: 'Build your 60-second Care & Serve Card, set quiet hours, and prepare your offline Fridge Binder.',
      lofi: 'stack',
      steps: [
        {
          tab: 'mycare',
          sub: 'card',
          selector: '#layerContent .card-emerald',
          title: 'My Care & Serve Card (7 Focused Decks)',
          what: 'A single, calm card where you open one deck at a time to share your rhythm, tools, skills, languages, and life roads.',
          when: 'Set up once in 60 seconds so your church only pings you when a need matches your neighborhood, schedule, and comfort level.',
          how: 'Pick your neighborhood area, tap chips that fit inside each deck, choose who can see it, and tap "Save & Next Deck →".',
          followup: 'Nothing is shared outside your chosen lock. "Hard Roads Walked" stay strictly Pastors-Only until you consent to an introduction.'
        },
        {
          tab: 'mycare',
          sub: 'boundaries',
          selector: '#layerContent .card-harbor',
          title: 'Alerts, Shift Quiet Window & Clean Exit',
          what: 'Controls your Alert Diet, custom sleep/shift quiet hours, seasonal breaks, and one-tap data export or deletion.',
          when: 'Use if you work night shifts, need a 7-day Quiet Week or a whole season off, or want to download/delete your info.',
          how: 'Routine texts are always paused 8:00 PM–9:00 AM. Add a custom daytime quiet window or pick a "Season Off Until" date anytime.',
          followup: 'Downloading exports a full JSON copy; Leaving Cleanly wipes your profile while keeping your SMS opt-out and safety locks active.'
        },
        {
          tab: 'mycare',
          sub: 'growth',
          selector: '#layerContent .card-harbor',
          title: 'Resiliency, Life & Faith Shelf & Fridge Binder',
          what: '5-Check Storm Ready list, on-device printable EMS Fridge Binder, Pastor-approved mentoring, My Strengths & Interests, and 9 seasons of Scripture & counseling guides.',
          when: 'Use to prepare your home for winter outages, print an emergency magnet sheet for EMS/babysitters, or request a 6-month mentor.',
          how: 'Check off your 5 Storm Ready steps, open the Fridge Binder to print, or tap "Hold Onto Hope" for audio Scripture comfort.',
          followup: 'Your Fridge Binder stays 100% on your device (never uploaded to church servers) and can be printed and wiped in one tap.'
        }
      ]
    },
    {
      id: 'l1_serve_gather',
      title: '3. Serve & Share + People & Groups',
      desc: 'Cover 15-min favors, post Errand Radar runs, save an Open Seat Sunday, or join a Shared Table.',
      lofi: 'doors',
      steps: [
        {
          tab: 'serve',
          sub: 'needs',
          selector: '.workspace-subbar',
          title: 'Serve & Share (Needs, Shed & Services)',
          what: 'Three clean tabs for open neighbor favors (+1 Ride-Along), Errand Radar & Tool Shed loans, and Member Services / Ask-a-Pro.',
          when: 'Open on your free day to cover a 15-minute favor, post a 2-hour grocery run, or get a free Before-You-Sign second opinion.',
          how: 'Filter by open day, tap "Cover This" or "+1 Ride-Along" to shadow a buddy, or switch to Tools & Free Gear to borrow recovery gear.',
          followup: 'After serving, a 20-second check-out lets you privately flag if the family needs more help next week.'
        },
        {
          tab: 'gather',
          sub: 'weekend',
          selector: '#layerContent .card-emerald',
          title: 'People & Groups (Open Seats, Shared Tables & 5 Neighbors)',
          what: 'Save an Open Seat next to a friendly family Sunday, share a carpool, join a Shared Table or Table for 6, or pray for 5 neighbors on your block.',
          when: 'Use before the weekend so nobody walks into church alone, or when looking for an unhurried dinner table or small group.',
          how: 'Tap "Sit With Us" on an Open Seat (auto-clears 2 hours after service), read the 4-item First-Timer Preview on Table for 6, or start a Family Care Page.',
          followup: 'Open Seats and Carpools auto-expire after service; Family Care Pages hide street addresses until a neighbor claims a slot.'
        }
      ]
    }
  ],
  l15: [
    {
      id: 'l15_queue',
      title: '1. Starter Households & Ongoing Check-Ins',
      desc: 'How Care Helpers walk steadily with 2 starter households and follow up at Day 30, 60, 90, and 1-year milestones.',
      lofi: 'stack',
      steps: [
        {
          tab: 'queue',
          anchor: 'l15-starters',
          selector: '#l15-starters',
          title: '2 Assigned Starter Households',
          what: 'New Care Helpers start with just 2 steady households backed by a named Care Helper Coach.',
          when: 'Check weekly to log a quick porch drop or 10-minute phone check-in and leave a 1-line practical cue for the next helper.',
          how: 'Tap "Log Warm Touch" to record a visit and add a practical cue (like "Freezer full — soup next week"), or ping your Coach anytime.',
          followup: 'Your practical cue syncs straight to the Care Team so the family never has to repeat their story.'
        },
        {
          tab: 'queue',
          anchor: 'l15-anchors',
          selector: '#l15-anchors',
          title: 'Ongoing Check-Ins & Empty Chair Radar',
          what: 'Tracks Day 30, 60, 90, 1-year anniversary, and 5-day pre-holiday check-ins long after the first week of casseroles ends.',
          when: 'Use when a grieving or recovering household hits a quiet milestone or holiday week.',
          how: 'Tap "Log Warm Touch" after dropping a card/meal, or tap "Hand to Care Team" if a financial or pastoral need surfaces.',
          followup: 'Handing to Care Team moves the item straight to Layer 2 Needs Attention Now and marks your card Handed Off ✓.'
        }
      ]
    },
    {
      id: 'l15_kit_academy',
      title: '2. Printable Field Kit, Soul-Care & 2-Min Drills',
      desc: 'Offline pocket cards with Wake Lock, private Soul-Care encouragement, and practical scenario drills.',
      lofi: 'doors',
      steps: [
        {
          tab: 'kit',
          anchor: 'l15-pocket',
          selector: '#l15-pocket',
          title: 'Printable Pocket Visit & 7-Step High-Risk Cards',
          what: 'Offline printable cards with Scripture prompts, Dementia Visit Tips, listening posture, and 911/988/mandatory reporting red lines.',
          when: 'Print once to keep in your glovebox or phone before knocking on a hospital or home door.',
          how: 'Tap "Print Pocket Visit Card" or "7-Step High-Risk Card" for a clean print-formatted sheet, or connect with your private Soul-Care Partner.',
          followup: 'Your Soul-Care Partner is strictly walled off from leadership reports so you can share honestly without being graded.'
        },
        {
          tab: 'academy',
          anchor: 'l15-drills',
          selector: '#l15-drills',
          title: '2-Minute "What Would You Do?" Scenario Drills',
          what: 'Short real-world practice drills covering porch boundaries, cash requests, and immediate safety reporting.',
          when: 'Review during your 90-day onboarding or before stepping into a new care lane.',
          how: 'Read each scenario, check the Best Next Move, and complete the 6 short Care Training modules below.',
          followup: 'Completing all 6 modules and your 4-point Observed-Visit Checklist commissions you into steady Care Helper rotation.'
        }
      ]
    }
  ],
  l2: [
    {
      id: 'l2_triage',
      title: '1. Needs Attention Now, 11 PM Quick Help & Visitor Track',
      desc: 'How Deacons and Care Team leads triage active requests, late-night calls, and 1-hour Sunday visitor welcomes.',
      lofi: 'stack',
      steps: [
        {
          tab: 'active',
          anchor: 'l2-queue',
          selector: '#l2-queue',
          title: 'Needs Attention Now & Weekend Quick Help',
          what: 'Central triage board for open household requests, 11 PM crisis lifelines, and Weather Phone-Visit Mode.',
          when: 'Check daily and during Sunday huddles to ensure every request has an owner within your church’s check-in goal.',
          how: 'Tap "Assign to Me" to own a request, toggle Weather Phone-Visit Mode during ice storms, or tap "Mark Covered ✓" when complete.',
          followup: 'Marking a request covered starts the 7-day street-address deletion timer and 90-day routine note sunset automatically.'
        },
        {
          tab: 'active',
          anchor: 'l2-guest-bridge',
          selector: '#l2-guest-bridge',
          title: '3-Step Visitor Welcome Track',
          what: 'Sends one warm, personal hello from a real greeter within 1 hour of Sunday service with zero volunteer asks.',
          when: 'Run right after Sunday services for first-time guests who filled out a Pew QR or Lobby Kiosk card.',
          how: 'Review the pre-written warm hello and tap "Send Warm Hello ✓" (automatically queues cleanly during 8 PM–9 AM quiet hours).',
          followup: 'Enforces the 30-Day No-Ask Shield so new visitors are welcomed warmly before ever being asked to serve.'
        }
      ]
    },
    {
      id: 'l2_ops',
      title: '2. Weekend Coverage, Benevolence Vault & Safety Screening',
      desc: 'Policy-guarded Sunday shift swaps, 2026 IRS 1099/W-9 stewardship, and state volunteer clearance tracking.',
      lofi: 'doors',
      steps: [
        {
          tab: 'fieldops',
          anchor: 'l2-shuffler',
          selector: '#l2-shuffler',
          title: 'Weekend & Team Coverage',
          what: 'Lets teams swap Sunday shifts safely while enforcing active background clearances, Two-Adult floors, and practical handoff notes.',
          when: 'Use mid-week or Sunday morning when a nursery, welcome, or safety volunteer needs a cleared substitute.',
          how: 'Tap "Swap / Note" to pick from policy-cleared substitutes and leave a practical handoff note for the incoming volunteer.',
          followup: 'Works offline with automatic conflict detection so two people never double-book the same shift.'
        },
        {
          tab: 'carefund',
          anchor: 'l2-vault',
          selector: '#l2-vault',
          title: '2026 IRS Benevolence Vault & Exports',
          what: 'Tracks direct-to-vendor rent, utility, motel, and camp assistance with distinct dual-leader approval and 2026 IRS $2,000 W-9 rules.',
          when: 'Use whenever issuing a closed-loop business voucher or paying a landlord/utility directly, and at year-end for CPA/IRIS export.',
          how: 'Track vendor totals toward the 2026 federal $2,000 threshold, verify dual approval, and export 1-way CSVs to QuickBooks, Aplos, Realm, or IRS IRIS.',
          followup: 'Zero recipient SSNs, bank numbers, or donor giving records are ever stored in Splice.'
        }
      ]
    }
  ],
  l3: [
    {
      id: 'l3_overview',
      title: '1. Pastor Home & Executive Care Health',
      desc: 'Weekly On-Call Pastor rotation, delegated follow-through, Shepherd’s Watch drift signals, and Weekly Pastor Care Summary.',
      lofi: 'stack',
      steps: [
        {
          tab: 'overview',
          anchor: 'l3-pulse',
          selector: '#l3-pulse',
          title: 'Today’s Pulse, On-Call Rotation & Delegation',
          what: 'Shows open care requests, active On-Call Pastor rotation, and delegated tasks with automatic escalation.',
          when: 'Review Monday morning to rotate weekly on-call duty and verify every delegated pastoral task was acknowledged.',
          how: 'Tap "Rotate On-Call" to switch the primary on-call pastor, or assign a follow-through item with a 24-hour escalation guard.',
          followup: 'If a delegated task goes unacknowledged past its deadline, it escalates back automatically so nothing drops.'
        },
        {
          tab: 'overview',
          anchor: 'l3-watch',
          selector: '#l3-watch',
          title: 'Shepherd’s Watch & Quiet Heroes',
          what: 'Surfaces households showing early relational drift—showing exact observed reasons—plus weekly thank-yous for behind-the-scenes helpers.',
          when: 'Review weekly with Elders or Care Leads to reach out warmly before a family quietly slips out the back door.',
          how: 'Read the "Why They Surfaced" signal badges on each card, pick the right messenger, and log a 1-tap outreach outcome.',
          followup: 'Logging "Respect Space" or travel blockouts silences alerts cleanly so leaders never pester resting families.'
        }
      ]
    },
    {
      id: 'l3_mission_setup',
      title: '2. Community Map, About Our Church & Governance',
      desc: 'Read neighborhood needs safely, tailor About Our Church, and manage leadership keys.',
      lofi: 'doors',
      steps: [
        {
          tab: 'mission',
          anchor: 'l3-map',
          selector: '#l3-map',
          title: 'Privacy-Shielded Community Map & Area Scouts',
          what: 'Displays live weather alerts, Census baselines, adopted local landmarks, Area Scout reports, and 3-Wave relief schedules.',
          when: 'Use when planning seasonal outreach or staging storm/snow relief across local corridors.',
          how: 'Review the top action cards, check map markings, assign Area Scouts, or launch a 3-Wave relief plan.',
          followup: 'Zero home addresses ever appear—helper readiness hides below 5 households and care demand hides below 11 households.'
        },
        {
          tab: 'setup',
          anchor: 'l3-launch-studio',
          selector: '#l3-launch-studio',
          title: 'About Our Church & Keys & Trust',
          what: 'Tailors Splice to your church’s size, campus model, setting, and accent palette, auto-fills public info, and manages Clergy Locks.',
          when: 'Use during church setup, when onboarding a new pastor/deacon, or when stepping a leader down cleanly.',
          how: 'Select your Size Band, Campus Model, Setting, and Core Care Start preset, and manage dual-approved Clergy Locks.',
          followup: 'Stepping down a leader revokes active sessions immediately and queues a 30-day check-in for their group.'
        }
      ]
    }
  ]
};

const DOCK_POSITIONS = [
  { id: 'br', label: 'Bottom Right', cls: '' },
  { id: 'bl', label: 'Bottom Left', cls: 'tour-pos-left' },
  { id: 'tr', label: 'Top Right', cls: 'tour-pos-top' },
  { id: 'tl', label: 'Top Left', cls: 'tour-pos-top tour-pos-left' }
];

let activeTour = null;
let dockEl = null;
let highlightedEl = null;
let longPressWired = false;

function clearHighlight() {
  if (highlightedEl) {
    highlightedEl.classList.remove('tour-highlight');
    highlightedEl = null;
  }
}

export function stopRoleSpotlightTour() {
  clearHighlight();
  if (dockEl && dockEl.isConnected) dockEl.remove();
  dockEl = null;
  activeTour = null;
}

function scrollAndFocusAnchor(anchorId, selector) {
  const target = (anchorId ? document.getElementById(anchorId) : null)
    || (selector ? document.querySelector(selector) : null)
    || document.querySelector('#layerContent .card');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  window.setTimeout(() => waitForTarget(anchorId, selector, attemptsLeft - 1, onFound), 120);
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
    waitForTarget(step.anchor, step.selector, 5, target => {
      if (!activeTour) return;
      clearHighlight();
      if (target) {
        highlightedEl = target;
        highlightedEl.classList.add('tour-highlight');
        highlightedEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      const posObj = DOCK_POSITIONS[activeTour.posIdx] || DOCK_POSITIONS[0];
      if (!dockEl) {
        dockEl = el('aside', {
          class: `tour-dock ${posObj.cls}`.trim(),
          role: 'dialog',
          'aria-label': 'Interactive Field Guide'
        });
        document.body.appendChild(dockEl);
      } else {
        dockEl.className = `tour-dock ${posObj.cls}`.trim();
      }

      clear(dockEl);
      const isLastInBranch = activeTour.stepIdx >= branch.steps.length - 1;
      const hasNextBranch = activeTour.branchIdx < branches.length - 1;

      if (activeTour.minimized) {
        dockEl.appendChild(el('div', { class: 'card-head' }, [
          el('strong', { text: `Live Guide · ${step.title} (${activeTour.stepIdx + 1}/${branch.steps.length})` }),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Expand Guide',
              onClick: () => { activeTour.minimized = false; renderTourStep(); }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Done',
              onClick: () => stopRoleSpotlightTour()
            })
          ])
        ]));
        return;
      }

      dockEl.appendChild(el('div', { class: 'card-head' }, [
        el('strong', { text: `${branch.title} (${activeTour.stepIdx + 1}/${branch.steps.length})` }),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'See It Live',
            title: 'Minimize card so you can explore this live screen',
            onClick: () => { activeTour.minimized = true; renderTourStep(); }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: `Move (${posObj.label})`,
            onClick: () => {
              activeTour.posIdx = (activeTour.posIdx + 1) % DOCK_POSITIONS.length;
              renderTourStep();
            }
          })
        ])
      ]));

      dockEl.appendChild(el('strong', { text: step.title }));
      dockEl.appendChild(el('div', { class: 'data-list' }, [
        el('p', { class: 'muted', text: `What it does: ${step.what}` }),
        el('p', { class: 'muted', text: `When to use it: ${step.when}` }),
        el('p', { class: 'muted', text: `How it works: ${step.how}` }),
        el('p', { class: 'muted', text: `What happens next: ${step.followup}` })
      ]));

      const actionButtons = [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'All Tracks',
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
                activeTour.minimized = true;
                renderTourStep();
                step.onCta();
              }
            })
          : null,
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: !isLastInBranch
            ? 'Next Step →'
            : (hasNextBranch ? 'Next Track →' : 'Finish Guide ✓'),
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
              showToast(`${lbl} walkthrough complete — tip: press & hold any card for 0.5s anytime for a 4-part guide.`);
            }
          }
        })
      ].filter(Boolean);

      dockEl.appendChild(el('div', { class: 'stack-row' }, actionButtons));
    });
  });
}

function launchBranch(layerId, branchIdx = 0) {
  activeTour = {
    layer: ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1',
    branchIdx,
    stepIdx: 0,
    posIdx: 0,
    minimized: false
  };
  renderTourStep();
}

export function startRoleSpotlightTour(layerId = state.layer) {
  const targetLayer = ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1';
  const branches = ROLE_TOUR_BRANCHES[targetLayer];
  const layerLabel = LAYERS[targetLayer]?.label || 'Splice';

  openSheet({
    title: `${layerLabel} — Interactive Walkthroughs`,
    subtitle: 'Explains what each tool does, when you need it, how it works, and what happens next.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Safe Practice: Running a walkthrough never sends alerts or changes your church data. Tap "See It Live" on any step to explore, or press Esc to exit.' }),
        el('div', { class: 'tour-branch-grid' }, branches.map((br, idx) =>
          el('div', { class: 'tour-branch-card' }, [
            lofiTourCard(br.lofi || 'doors'),
            el('div', {}, [
              el('strong', { text: br.title }),
              el('p', { class: 'muted block-gap-sm', text: br.desc })
            ]),
            el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: `Start Guide (${br.steps.length} steps) →`,
              onClick: () => { closeShell(true); launchBranch(targetLayer, idx); }
            })
          ])
        ))
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Run Full Chained Guide →',
        onClick: () => { closeShell(true); launchBranch(targetLayer, 0); }
      })
    ]
  });
}

/**
 * First-Visit Welcome Curtain (Chunk 1B)
 * - 3 calm pillars with two-tone Warm Front Porch art & botanical divider
 * - Includes "Coming Back After Time Away" (Idea #5)
 * - Automatically bypassed on deep links (?door=, ?carepage=, ?mode=pew, ?go=)
 */
export function openWelcomeCurtain() {
  const tenant = getTenant();
  const pillars = [
    {
      title: '1. Ask Without Shame',
      desc: 'Meals, rides, prayer, a private pastor call, or calm step-by-step help in a crisis — with strict privacy locks you choose.'
    },
    {
      title: '2. Serve at Your Own Pace',
      desc: 'Share what you enjoy helping with on your Care & Serve Card. Quiet Hours, Sabbath, and Quiet Week always protect your rest.'
    },
    {
      title: '3. Belong Around Real Tables',
      desc: 'Save a seat for Sunday, join a low-pressure Shared Table, or walk alongside neighbors in your season of life.'
    }
  ];

  openSheet({
    title: `Welcome to ${tenant.name}`,
    subtitle: 'A quiet, private front porch for neighborly care, prayer, and real community.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'empty-state' }, [
          spotArt('welcome-porch', { variant: 'two-tone', label: 'Warm front porch illustration' }),
          el('strong', { text: 'No ads. No social feed. No giving or donor tracking.' }),
          el('p', { class: 'muted', text: 'You can browse freely right now — nothing is ever shared publicly without your permission.' })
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
          el('strong', { text: 'Which fits you best today? (Optional)' }),
          el('p', { class: 'muted block-gap-sm', text: 'Pick one to jump right in, or simply explore at your own pace.' }),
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
                showToast('Welcome back — unhurried pace, zero stage callouts.');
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
        text: 'Take a 60-Sec Tour',
        onClick: () => {
          markWelcomeSeen('tour');
          closeShell(true);
          startRoleSpotlightTour(state.layer);
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Explore Splice →',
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
    what: 'Coordinates practical neighborly care and pastoral follow-up without exposing private household details.',
    when: 'Use whenever stepping into a practical need, welcoming a newcomer, or checking care readiness.',
    how: 'Follow the primary action button on the card; any address or sensitive note stays protected by your church’s privacy locks.',
    followup: 'Street addresses auto-purge 7 days after completion, Quiet Week pauses all pings, and financial giving data is never pulled into Splice.'
  };
}

function openCardGuideForElement(cardNode) {
  const guide = resolveRichGuideForCard(cardNode);

  openSheet({
    title: `Quick Field Guide — ${guide.title}`,
    subtitle: 'Opened via 500ms press-and-hold · Zero personal data changed',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '1. What It Does' }), el('p', { class: 'muted', text: guide.what })])]),
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '2. When You Would Need It' }), el('p', { class: 'muted', text: guide.when })])]),
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '3. How It Works' }), el('p', { class: 'muted', text: guide.how })])]),
        el('div', { class: 'data-row' }, [el('div', {}, [el('strong', { text: '4. What Happens Next (Follow-Up & Privacy)' }), el('p', { class: 'muted', text: guide.followup })])])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Open Step-by-Step Walkthrough',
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
    if (e.target.closest('input, textarea, select, a, .shell-panel, .tour-dock')) return;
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

export { scrollAndFocusAnchor };