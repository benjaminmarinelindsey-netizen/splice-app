/**
 * Splice v25.6.8 — 3-Tier Device-Adaptive Guided Tours, Wavetop Adopter Walkthrough,
 * Complete Interactive Tutorial, Non-Occluding 4-Quadrant Spotlight & Try-and-Resume Pill.
 * Tier 1 Core Module (strictly imports ./dom.js, ./state.js, ./shells.js, ./art.js only).
 */

import { el, clear, showToast } from './dom.js';
import { state, LAYERS, getTenant, getConfig, setLayer, setTab, markWelcomeSeen } from './state.js';
import { openSheet, closeShell, isShellOpen, speakTextSafely, stopSpeakingSafely } from './shells.js';
import { spotArt, botanicalDivider, lofiTourCard } from './art.js';

const LONG_PRESS_MS = 500;
const MOVE_CANCEL_PX = 12;
const TOUR_STORAGE_KEY = 'splice_v2567_tour_progress';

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
    title: 'Quiet Hours, Texts & Clean Exit',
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
    what: 'Lists practical, verified ways to encourage a neighbor this week—from 15-minute door drops to seasonal outdoor help—plus "+1 Ride-Along" buddy spots.',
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
    how: 'Log a Warm Touch with practical notes (porch cooler, meal preferences), hand complex needs up to the Care Team in 1 tap, or check in with your Walking Partner.',
    followup: 'Logistical cues carry forward cleanly so families never repeat their story, while your Walking Partner stays private from staff reports.'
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
    when: 'Use when planning seasonal neighborhood care, staging local weather or outage check-ins, or supporting local schools and senior homes.',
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
          selector: '#l1-this-week',
          title: 'This Week’s Walk & Good News',
          what: 'Carries Sunday into Monday with a 2-minute audio Prayer Pause, dinner-table questions, and real answered prayers.',
          when: 'Check mid-week for a quiet 2-minute reset or to celebrate an answered prayer with your church family.',
          how: 'Open "This Week" for a calm mid-week reset, or tap "Prayer & Good News" above to share an answered prayer.',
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
          selector: '#layerContent section.card, #v295MyHouseContinuityCard',
          title: 'My House & Serve Card',
          what: 'Shares your household allergies, porch drop notes, and practical skills or tools so matches fit your real life.',
          when: 'Set up in 60 seconds when joining—or adjust your weekly margin anytime life feels full.',
          how: 'Tap how this week feels at the top, then tap any skill, tool, or language chips you enjoy offering.',
          followup: 'Sensitive lived experiences stay locked to Pastors-Only until you explicitly approve a 1-on-1 introduction.'
        },
        {
          tab: 'mycare',
          sub: 'boundaries',
          selector: '#layerContent .card, #layerContent .workspace-subbar',
          title: 'Quiet Hours, Rest Day & Data Control',
          what: 'Protects your weekly Sabbath, custom shift-worker sleep hours, 3 text categories, and 1-tap data export or exit.',
          when: 'Use whenever you need a 7-day Quiet Week, work night shifts, or want a copy of your information.',
          how: 'Routine alerts always pause 8 PM–9 AM; toggle any category off, set a seasonal pause, or export your data in one tap.',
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
          selector: '#layerContent nav.pinned-section-strip, #l1-serve-needs',
          title: 'Pitch In (20-Min Favors, Shed & Ask-a-Pro)',
          what: 'Switch cleanly between open neighbor favors, Errand Radar & Tool Shed loans, and 20-minute Ask-a-Pro check-ins.',
          when: 'Open when you have 15–60 minutes on your free day or before heading out on a grocery run.',
          how: 'Filter by open day and tap "Cover This Stop →" on any favor, or switch to Tools & Neighbor Sharing and Skills, Trades & Advice.',
          followup: 'Drop-off addresses stay hidden until confirmed and clear automatically 7 days after you check out.'
        },
        {
          tab: 'gather',
          sub: 'weekend',
          selector: '#l1-gather-weekend, #layerContent nav.sub-bar',
          title: 'Shared Tables, Sunday Seats & Care Pages',
          what: 'Save an Open Seat for Sunday, rally around a recovering family’s Care Page, or share an unhurried meal table.',
          when: 'Use ahead of Sunday worship or whenever hosting or joining a neighborhood meal.',
          how: 'Tap "Save Chair ✓" on a Shared Table, switch to "🍲 Care Tides" for meal calendars, or tap "⛪ This Sunday" for an Open Seat.',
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
          how: 'Tap "My Households" to review assigned families and save a brief warm check-in so they never have to repeat preferences.',
          followup: 'Need pastoral or Care Fund backup? Tap "Hand to Care Team" to escalate cleanly in one tap.'
        },
        {
          tab: 'kit',
          anchor: 'l15-pocket',
          selector: '#l15-pocket',
          title: 'Pocket Visit Guide & Tap-and-Talk Note',
          what: 'Parked-car Scripture & listening guide with screen wake-lock, 30-second voice check-in, and private Coach support.',
          when: 'Open for 60 seconds in your parked car before a hospital or home visit, or right afterward to dictate a quick note.',
          how: 'Tap "Visit Kit & Cards" for a parked-car listening guide or use Tap & Talk (auto-stops after 8s of silence; zero cloud voiceprints stored).',
          followup: 'Your Walking Partner check-in stays completely private from leadership metrics.'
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
          how: 'Enforces 2026 IRS $2,000 W-9 tracking (and $600 attorney / early medical W-9 checks) with 1-click accountant spreadsheet export.',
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
          anchor: 'l3-tile-quiet-heroes',
          selector: '#layerContent .gui-inset-group, #l3-tile-quiet-heroes',
          title: 'Monday 3-2-1 Shepherd Care Brief',
          what: 'Distills church-wide care into 3 households to call, 2 quiet helpers to thank, and 1 Sunday-approved praise.',
          when: 'Open Monday morning for a calm 5-minute pastoral rhythm.',
          how: 'Review Today’s 3-Touch Shepherd Shortlist, tap "Thank a Steady Helper" to encourage a volunteer, or open "3-Min Morning Brief".',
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
          anchor: 'l3-multisite',
          selector: '#l3-multisite, #l3-tile-interop-hub',
          title: 'Add a Care Tab to Your Existing Church App',
          what: 'Generates your ready-to-paste ?embed=1 Care Tab link for Church Center, Subsplash, Tithe.ly, or Pushpay.',
          when: 'Use during initial setup alongside your 1-way .ics church calendar link and custom church vocabulary.',
          how: 'Copy your church app link, test the Sound-Desk Live Caption Broadcaster, and walk through the 14-Day Quiet Launch checklist.',
          followup: 'Keeps online giving, kids check-in, and your church database untouched with zero double data entry.'
        }
      ]
    }
  ]
};





// ============================================================================
// TIER 2: 3-MINUTE WAVETOP ALL-APP WALKTHROUGH (CHURCH ADOPTER EVALUATION ARC)
// ============================================================================
export const WAVETOP_ALL_APP_STEPS = [
  {
    id: 'wt_1_startup',
    chapterLabel: '1. Add Church',
    layer: 'l3',
    tab: 'setup',
    anchorId: 'l3-launch-studio',
    selector: '#l3-launch-studio, #l3-setup-identity',
    title: '1. Start in 60 Seconds (Launchpad & Church Setup)',
    summary: 'Import your church website and 5-digit ZIP to set your name, local map, and rollout pace — while keeping your current church app for giving and check-in.',
    why: 'Churches should never have to rip out Planning Center, Subsplash, or Tithe.ly just to care well for hurting neighbors during the week.',
    how: 'Tap "Open Launchpad →" (or click Splice Launchpad directly) to test importing a church website or choosing your Crawl → Walk → Run pace.',
    reassurance: 'Practice Sandbox: Exploring here never sends real texts or emails to your congregation.'
  },
  {
    id: 'wt_2_porch',
    chapterLabel: '2. Member Porch',
    layer: 'l1',
    tab: 'home',
    anchorId: 'l1-core-doors',
    selector: '#l1-core-doors',
    title: '2. Everyday Member Front Porch (The 4 Care Doors)',
    summary: 'Members open four calm doors: Practical Help, Prayer & Good News, Private Pastor Talk, and Crisis & Care — plus 1-tap Simple View and Say Thanks.',
    why: 'Most church families hesitate to ask for a meal or ride because they do not want to be a spectacle. Clear, private doors help the quiet 80% speak up early.',
    how: 'Tap any Care Door to preview the calm 2-step request flow (the tour minimizes into a corner pill so you can click around and come right back).',
    reassurance: 'Street addresses stay hidden until one trusted helper confirms, then erase automatically 7 days after completion.'
  },
  {
    id: 'wt_3_house',
    chapterLabel: '3. My House',
    layer: 'l1',
    tab: 'mycare',
    sub: 'card',
    selector: '#layerContent section.card, #v295MyHouseContinuityCard',
    title: '3. My House & Belonging Around Real Tables',
    summary: 'Each household sets its own quiet hours, allergies, and weekly margin once, and checks off everyday skills, tools, or hospitality they enjoy sharing.',
    why: 'Prevents routing the same 10 volunteers to every need by quietly discovering who has a truck, standby storm gear, second language, or lived wisdom.',
    how: 'Look over how members control their own message pace, rest weeks, and allergy notes with zero public social feed.',
    reassurance: 'Zero donor or giving tracking exists anywhere in Splice.'
  },
  {
    id: 'wt_4_helper',
    chapterLabel: '4. Care Helper',
    layer: 'l15',
    tab: 'queue',
    anchorId: 'l15-starters',
    selector: '#l15-starters, #layerContent .gui-tile-section, #layerContent .gui-inset-group',
    title: '4. Pitching In Safely as a Care Helper',
    summary: 'Approved helpers claim 20-minute porch drops, invite a +1 Ride-Along buddy, check out church Shed gear, and warm up with 5-Minute Practice scenarios.',
    why: 'Concrete scopes ("drop soup on porch cooler between 5–6 PM") and automatic 7-day rest breathers keep ordinary members serving joyfully without burnout.',
    how: 'Try opening a helper card or 5-Minute Practice scenario to see how allergy locks and 20-second check-outs work.',
    reassurance: 'Completing 3 favors in 14 days automatically grants a 7-day rest breather.'
  },
  {
    id: 'wt_5_careteam',
    chapterLabel: '5. Care Team',
    layer: 'l2',
    tab: 'active',
    anchorId: 'l2-queue',
    selector: '#l2-queue',
    title: '5. Holding the Line on the Care Team',
    summary: 'Deacons and Care Leads assign Primary + Backup owners, log 20-second phone calls, check Shepherd’s Watch for quiet stepping back, and verify utility bills directly.',
    why: 'Replaces scattered pastor text threads and sticky notes with focused single-purpose tools — while keeping private pastoral counseling locked away from lay leads.',
    how: 'Tap "Open Care Requests" to see how focused Care Team sheets keep daily care requests organized without clutter onto one screen.',
    reassurance: 'Direct-to-vendor bill verification pays landlords or utilities without handling cash or Social Security numbers.'
  },
  {
    id: 'wt_6_pastor',
    chapterLabel: '6. Pastor Desk',
    layer: 'l3',
    tab: 'board',
    anchorId: 'l3-tile-involvement-dial',
    selector: '#l3-tile-involvement-dial, #l3-board',
    title: '6. Protecting the Shepherd & Briefing Elders',
    summary: 'Pastors set their 5-stop Care Control dial, guard weekly Sabbath rest, spot local blind spots on the Community Outreach Map, and print a 1-page Elder Board Brief.',
    why: 'Protects pastoral time for prayer, preaching, and true bedside crises while giving elders clear proof of care velocity and stewardship.',
    how: 'Tap "Pastor Care Control" or switch to "Map & Weather" to explore the Community Outreach Map.',
    reassurance: '100% church-owned archive exportable as a full backup anytime with zero lock-in.'
  }
];

// ============================================================================
// TIER 3: COMPLETE INTERACTIVE SPLICE TUTORIAL (6 MODULES / 18 HANDS-ON LESSONS)
// ============================================================================
export const COMPLETE_TUTORIAL_MODULES = [
  {
    id: 'mod_startup',
    badge: 'Module 1 · ~2 min',
    title: '1. Church Startup & App Coexistence',
    desc: 'Import your church website and ZIP, link your existing church app in 2 minutes, and match Care Switches to real volunteer capacity.',
    lofi: 'doors',
    steps: [
      {
        id: 'tut_1_1',
        layer: 'l3',
        tab: 'setup',
        anchorId: 'l3-launch-studio',
        selector: '#l3-launch-studio',
        title: '1.1 Auto-Import Your Church in Launchpad',
        summary: 'Open Splice Launchpad to scan your public church website, pull your city/state/ZIP, center your Community Map, and set your Crawl → Walk → Run rollout phase.',
        why: 'Saves 30 minutes of manual typing and tailors terminology (Deacons, Care Team, Small Groups) to your congregation size.',
        how: 'Click the highlighted Splice Launchpad tile to test website/ZIP import, then close the sheet to auto-resume here.',
        reassurance: 'If a homepage omits a ZIP code, Splice checks /contact automatically or prompts for your 5-digit ZIP inline.'
      },
      {
        id: 'tut_1_2',
        layer: 'l3',
        tab: 'setup',
        anchorId: 'l3-multisite',
        selector: '#l3-multisite',
        title: '1.2 Plug Into Your Current Church App',
        summary: 'Add Church App Tab generates a 2-minute embed link for Planning Center (Church Center), Subsplash, Tithe.ly, or Rock plus one-way calendar sync.',
        why: 'Members keep one familiar Sunday app on their phone while gaining weekday neighbor care.',
        how: 'Tap "Add Church App Tab" to preview step-by-step instructions for your church platform.',
        reassurance: 'Splice never touches online giving, tithing records, or child check-in databases.'
      },
      {
        id: 'tut_1_3',
        layer: 'l3',
        tab: 'setup',
        anchorId: 'l3-tile-capabilities',
        selector: '#l3-tile-capabilities',
        title: '1.3 Match Care Switches to Real Capacity',
        summary: 'Care Category Switches let you turn individual help lanes (like rides or minor home fixes) on or off before inviting members.',
        why: 'A healthy church never promises more front doors than its current volunteers can faithfully carry.',
        how: 'Open "Care Category Switches" to see how a smaller church can launch with just Meals & Prayer in week one.',
        reassurance: 'Paused categories disappear cleanly from the Member Porch until you turn them on.'
      }
    ]
  },
  {
    id: 'mod_member',
    badge: 'Module 2 · ~2 min',
    title: '2. Member Porch, Tables & My House',
    desc: 'Experience Splice as an everyday church member asking for help, joining a Shared Table, using Simple View, or sending a 1-Tap Thank-You Echo.',
    lofi: 'doors',
    steps: [
      {
        id: 'tut_2_1',
        layer: 'l1',
        tab: 'home',
        anchorId: 'l1-core-doors',
        selector: '#l1-core-doors',
        title: '2.1 The 4 Care Doors & Privacy Choices',
        summary: 'Every member sees four plain-English doors above the fold: Ask for Practical Help, Prayer & Good News, Private Pastor Talk, and Crisis & Care.',
        why: 'Separating routine meals from confidential pastor talks ensures sensitive struggles never land in a lay volunteer queue.',
        how: 'Tap "Ask for Practical Help" or "Private Pastor Talk" to inspect the privacy receipt at the bottom of the request.',
        reassurance: 'Every form displays a clear "Who sees it / How we reach out / Your control" receipt before sending.'
      },
      {
        id: 'tut_2_2',
        layer: 'l1',
        tab: 'home',
        selector: '.porch-quick-controls, .porch-top-bar',
        title: '2.2 Larger Text & Calm Porch Controls',
        summary: 'Right at the top of the Porch, members can tap Larger Text for instant senior-friendly zoom and 52px buttons—plus quick access to Bright Daylight and Urgent Guides.',
        why: 'Seniors, tired parents, and recovering patients need zero-clutter controls and zero pressure to navigate tiny menus.',
        how: 'Tap "Larger Text" right at the top of the Porch to feel the instant zoom and button expansion.',
        reassurance: 'Splice never sends automated reminders nagging a recovering family to say thank you.'
      },
      {
        id: 'tut_2_3',
        layer: 'l1',
        tab: 'gather',
        selector: '#l1-gather-weekend, #layerContent nav.sub-bar',
        title: '2.3 Together: Open Seats, Shared Tables & Care Pages',
        summary: 'The Together space helps solo attenders find a friendly Sunday seat, gathers neighbors around casual Shared Tables, and coordinates multi-week Family Care Pages.',
        why: 'Moves people from sitting alone in a row to belonging around a real kitchen table before a crisis ever hits.',
        how: 'Browse the Together cards on screen to see how newcomers and regulars connect without awkwardness.',
        reassurance: 'Host addresses stay private until a guest RSVP is confirmed.'
      }
    ]
  },
  {
    id: 'mod_helper',
    badge: 'Module 3 · ~2 min',
    title: '3. Pitching In as a Care Helper',
    desc: 'See how approved neighbors claim concrete 20-minute favors, bring a +1 buddy, loan Shed gear, and warm up with 5-Minute Practice.',
    lofi: 'doors',
    steps: [
      {
        id: 'tut_3_1',
        layer: 'l15',
        tab: 'queue',
        anchorId: 'l15-starters',
        selector: '#l15-starters, #layerContent .gui-inset-group, #layerContent .gui-tile-section',
        title: '3.1 Claiming Scoped Needs & +1 Buddy Spots',
        summary: 'Care Helpers browse verified, time-bounded favors near their route — with allergy notes, porch-drop instructions, and +1 Ride-Along spots for newer members.',
        why: 'Clear start-and-finish boundaries make it safe and easy for busy working families to say yes.',
        how: 'Explore the open Care Helper tools on screen to see how helpers claim or hand off a slot cleanly.',
        reassurance: 'If plans change, a 1-tap "Hand Off Shift" alerts a backup neighbor quietly and smoothly.'
      },
      {
        id: 'tut_3_2',
        layer: 'l15',
        tab: 'academy',
        anchorId: 'l15-drills',
        selector: '#l15-drills, #layerContent .gui-tile-section',
        title: '3.2 5-Minute Practice (Short Real-Life Scenarios)',
        summary: 'Short, practical 5-minute real-life care scenarios teach porch-drop privacy, grief etiquette, and healthy two-adult boundaries right on a phone.',
        why: 'Equips volunteers with common-sense wisdom in 5 minutes without turning your church app into a 40-video corporate training portal.',
        how: 'Open a 5-Minute Practice scenario to test a quick real-world hospital or porch-drop decision.',
        reassurance: 'Helpers learn practical do-and-do-not habits before their first visit.'
      },
      {
        id: 'tut_3_3',
        layer: 'l1',
        tab: 'mycare',
        sub: 'card',
        selector: '#layerContent section.card, #v295MyHouseContinuityCard',
        title: '3.3 My House Pace & Automatic Rest Breathers',
        summary: 'In My House, every helper controls weekly pace (like "Resting Right Now"), quiet hours, night-shift sleep windows, and seasonal pauses.',
        why: 'Burnout happens when dependable volunteers feel trapped. Built-in rest weeks protect faithful helpers for the long haul.',
        how: 'Check the pace and quiet-hours controls in My House.',
        reassurance: 'Routine notifications automatically pause overnight from 8:00 PM to 9:00 AM local time.'
      }
    ]
  },
  {
    id: 'mod_careteam',
    badge: 'Module 4 · ~3 min',
    title: '4. Care Team Operations & Shepherd’s Watch',
    desc: 'Handle daily care requests in focused single-purpose windows, catch quiet back-door drift early, and verify Care Fund utility bills safely.',
    lofi: 'doors',
    steps: [
      {
        id: 'tut_4_1',
        layer: 'l2',
        tab: 'active',
        anchorId: 'l2-queue',
        selector: '#l2-queue',
        title: '4.1 Focused Open Care Requests & 20-Sec Phone Intake',
        summary: 'Each Care Team tile opens its own focused window: Open Care Requests handles open needs and 8-hour backup checks, while 20-Sec Phone Intake logs front-desk calls fast.',
        why: 'Volunteer leads should go straight to the exact job they clicked without wading through five unrelated menus.',
        how: 'Tap "Open Care Requests" or "20-Sec Phone Intake" to test a single-purpose Care Team sheet.',
        reassurance: 'Every open item pairs a Primary Owner with a Named Backup so nothing falls through the cracks.'
      },
      {
        id: 'tut_4_2',
        layer: 'l2',
        tab: 'drift',
        anchorId: 'l2-drift',
        selector: '#l2-drift',
        title: '4.2 Shepherd’s Watch (Warm Check-Ins Before People Slip Away)',
        summary: 'Shepherd’s Watch notices sustained stepping back from tables or serving early — while honoring two-weekend-a-month rhythms, shift workers, and rest weeks.',
        why: 'Helps care teams send a warm "thinking of you, no pressure" check-in months before a family quietly slips out the back door.',
        how: 'Open "Shepherd’s Watch" to review the rest-safe check-in guide and household cards.',
        reassurance: 'Zero attendance grading or point scoring — built strictly for warm relationship care.'
      },
      {
        id: 'tut_4_3',
        layer: 'l2',
        tab: 'carefund',
        anchorId: 'l2-tile-vendor-verify',
        selector: '#l2-tile-vendor-verify, #l2-vault',
        title: '4.3 Direct Bill Relief, Vouchers & Screening Renewals',
        summary: 'Verify a utility or rent bill directly with the clerk in 20 minutes, unlock 5x public/veteran grants, issue grocery vouchers, and track 30-day background renewals.',
        why: 'Protects both household dignity and church stewardship with two-key elder thresholds and clean treasurer exports.',
        how: 'Tap "Verify Utility or Rent" or "Vouchers & Treasurer" to preview accountable Care Fund workflows.',
        reassurance: 'Zero cash handoffs and zero Social Security numbers stored.'
      }
    ]
  },
  {
    id: 'mod_pastor',
    badge: 'Module 5 · ~3 min',
    title: '5. Pastor Desk, Outreach Map & Elder Board',
    desc: 'Navigate the frequency-ordered Pastor Desk: daily bedside briefs, weekly Sunday welcome, monthly Team & Board reports, and the Community Outreach Map.',
    lofi: 'doors',
    steps: [
      {
        id: 'tut_5_1',
        layer: 'l3',
        tab: 'overview',
        anchorId: 'l3-tile-clergy-inbox',
        selector: '#l3-tile-clergy-inbox, #l3-watch',
        title: '5.1 Pastor Home: Locked Notes & 10-Second Walk-In Briefs',
        summary: 'Pastor Home puts daily shepherding first: Private Pastor Notes (unlocked only by ordained pastors), Shepherd’s Watch, Walk-In Hospital Briefs, and Who Do We Have?.',
        why: 'Gives a pastor a 10-second memory refresh before walking into a hospital room while keeping confidential counseling strictly sealed.',
        how: 'Tap "Walk-In Care Briefs" or "Who Do We Have?" to test daily pastoral tools.',
        reassurance: 'Private Pastor Notes remain inaccessible to lay Care Leads and IT admins.'
      },
      {
        id: 'tut_5_2',
        layer: 'l3',
        tab: 'board',
        anchorId: 'l3-tile-involvement-dial',
        selector: '#l3-tile-involvement-dial, #l3-board',
        title: '5.2 Pastor Care Control, Workload Balance & Elder Brief',
        summary: 'In Team & Board, tune your 5-stop Pastor Care Control dial, protect weekly staff Sabbath rest, check Team Workload Balance, and print the 1-Page Elder Board Brief.',
        why: 'Lets bi-vocational and solo pastors delegate everyday logistics confidently while staying first in line for hospital, grief, and crisis care.',
        how: 'Open "Pastor Care Control" or "1-Page Elder Board Brief" to inspect the printable board summary.',
        reassurance: 'Elder Board summaries show aggregate care fruit and stewardship totals with zero private household gossip.'
      },
      {
        id: 'tut_5_3',
        layer: 'l3',
        tab: 'mission',
        anchorId: 'l3-map',
        selector: '#l3-map',
        title: '5.3 Community Outreach Map (Guide, Live Streets & Local Gaps)',
        summary: 'Switch freely between the Community Outreach Map, Live Street Map, and Area Gap Matrix — with a built-in plain-English guide and severe-weather-only roll call alerts.',
        why: 'Pairs public neighborhood need signals (solo seniors, tight-budget renters) with your church’s helper coverage so outreach turns into concrete Saturday action.',
        how: 'Open the "How This Map Works" bar or click "Live Street Map" and "Area Gap Matrix" to test live map views.',
        reassurance: 'Zero individual home pins — small counts automatically group into privacy-safe ranges, and weather hides completely on clear days.'
      }
    ]
  },
  {
    id: 'mod_guardrails',
    badge: 'Module 6 · ~2 min',
    title: '6. Safety Guardrails, Accessibility & Going Live',
    desc: 'Review Sunday tools, Team Keys & 24-hour emergency access rules, Simple View/Read-Aloud accessibility, and wiping demo data cleanly.',
    lofi: 'doors',
    steps: [
      {
        id: 'tut_6_1',
        layer: 'l3',
        tab: 'outreach',
        anchorId: 'l3-tile-sunday-slide',
        selector: '#l3-tile-sunday-slide, #l3-tile-welcome-kit',
        title: '6.1 Sunday Slide, Bulletin Snap & 8-Language Captions',
        summary: 'Sunday & Bridges equips weekly worship with a widescreen Sunday invitation slide, 10-second paper bulletin photo snap, 30-day guest welcome, and live translated captions.',
        why: 'Meets paper-bulletin seniors, first-time guests, and multilingual neighbors right where they already are on Sunday morning.',
        how: 'Tap "Sunday Slide & Pew Cards" or "30-Day Guest Welcome" to preview Sunday-ready materials.',
        reassurance: 'Paper tear-off stubs and front-desk calls enter the exact same care safety net as smartphone requests.'
      },
      {
        id: 'tut_6_2',
        layer: 'l3',
        tab: 'setup',
        anchorId: 'l3-governance',
        selector: '#l3-governance',
        title: '6.2 Team Keys, Role Lenses & Safety Locks',
        summary: 'Team Keys & Locks lets elders issue revocable role keys (Pastor, Care Team, Care Helper, Setup Admin) with instant step-down rotation and audit transparency.',
        why: 'Ensures leadership transitions stay graceful and sensitive records remain protected by clear two-deep accountability.',
        how: 'Tap "Team Keys & Locks" to review how role permissions and 7-day address auto-erase work.',
        reassurance: 'Revoking a key ends active leader access immediately.'
      },
      {
        id: 'tut_6_3',
        layer: 'l3',
        tab: 'setup',
        anchorId: 'l3-tile-reset-blank',
        selector: '#l3-tile-reset-blank',
        title: '6.3 Reset Practice Clicks or Start Your Live Blank Slate',
        summary: 'When you finish testing, Reset / Blank Slate lets you either refresh sample demo data for another leader preview or clear all sample rows to launch live.',
        why: 'Gives pastors and boards total confidence to click every button during evaluation knowing cleanup takes one tap.',
        how: 'Tap "Reset / Blank Slate" anytime to see the two safe reset options.',
        reassurance: 'Resetting member test clicks preserves your imported church name, ZIP, and theme settings.'
      }
    ]
  }
];

export const TOUR_GLOSSARY_AND_FAQ = [
  { q: 'Will clicking around during a tour text or email real church members?', a: 'No. Practice Mode and tour highlights run safely inside your workspace with zero real outbound messages.' },
  { q: 'Does Splice replace Planning Center, Subsplash, or Tithe.ly?', a: 'No. Keep your existing church system for giving, check-in, and databases; add Splice as a 2-minute weekday Care Tab.' },
  { q: 'What is Shepherd’s Watch?', a: 'A warm, rest-safe check-in list that notices when an involved household quietly steps back, while honoring bi-weekly schedules, shift work, and rest weeks.' },
  { q: 'What is 12-Home Care Teams?', a: 'Small neighborhood circles of 8 to 12 nearby homes so everyday meals and favors stay close to home and nobody burns out.' },
  { q: 'What is 5-Minute Practice?', a: 'Quick, practical 5-minute care scenarios (porch-drop privacy, hospital etiquette, two-adult safety) for volunteers on their phone.' },
  { q: 'Can lay volunteers or deacons read Private Pastor Talk notes?', a: 'Never. Private Pastor Notes stay locked strictly to ordained pastors.' },
  { q: 'Why did the weather bar disappear on the Community Outreach Map?', a: 'By design: weather takes 0 pixels on clear days and appears only when an active severe weather alert hits your church region, paired with Senior Roll Call.' }
];

// ============================================================================
// TOUR STATE, PERSISTENCE & STEP NORMALIZATION
// ============================================================================
let activeTour = null;
let highlightedEl = null;
let dockEl = null;
let pillEl = null;
let resizeRepositionWired = false;
let longPressWired = false;
let shellObserver = null;
let targetClickCleanup = null;
let routeTimer = null;

function loadTourProgress() {
  try {
    if (typeof localStorage === 'undefined') return { completed: {} };
    const raw = localStorage.getItem(TOUR_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' ? { completed: parsed.completed || {}, lastMode: parsed.lastMode || '' } : { completed: {} };
  } catch {
    return { completed: {} };
  }
}

function saveTourStepCompleted(stepId, mode = '') {
  if (!stepId) return;
  try {
    if (typeof localStorage === 'undefined') return;
    const cur = loadTourProgress();
    cur.completed[stepId] = true;
    if (mode) cur.lastMode = mode;
    localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(cur));
  } catch { /* ignore private-browsing quota */ }
}

function resolveTabHint(layerId, tabHint) {
  if (!tabHint) return '';
  const tabs = LAYERS[layerId]?.tabs || [];
  const direct = tabs.find(t => t.id === tabHint);
  if (direct) return direct.id;
  if (tabHint === 'mycare') {
    const m = tabs.find(t => /care|pass|house/i.test(t.id + ' ' + t.label));
    return m ? m.id : (tabs[tabs.length - 1]?.id || '');
  }
  if (tabHint === 'practice') {
    const p = tabs.find(t => /ready|practice|drill|equip|train/i.test(t.id + ' ' + t.label));
    return p ? p.id : (tabs[tabs.length - 1]?.id || '');
  }
  return '';
}

export function normalizeTourStep(raw = {}, fallbackLayer = 'l1', idx = 0) {
  const layer = raw.layer || fallbackLayer || 'l1';
  const tab = raw.tab || resolveTabHint(layer, raw.tabHint) || '';
  const anchorId = raw.anchorId || raw.anchor || raw.targetId || '';
  const selector = raw.selector || raw.target || (anchorId ? '#' + anchorId : '');
  const title = String(raw.title || raw.heading || 'Step ' + (idx + 1)).trim();
  const summary = String(raw.summary || raw.text || raw.body || raw.what || raw.desc || 'Explore this tool on screen.').trim();
  const why = String(raw.why || raw.when || raw.detail || raw.more || '').trim();
  const how = String(raw.how || raw.tryIt || raw.actionHint || '').trim();
  const reassurance = String(raw.reassurance || raw.followup || raw.privacy || '').trim();
  return {
    id: raw.id || (layer + '_' + (tab || 'main') + '_' + (anchorId || idx)),
    chapterLabel: raw.chapterLabel || '',
    layer,
    tab,
    sub: raw.sub || '',
    anchorId,
    selector,
    title,
    summary,
    why,
    how,
    reassurance,
    ctaLabel: raw.ctaLabel || '',
    onCta: typeof raw.onCta === 'function' ? raw.onCta : null
  };
}

function clearHighlight() {
  if (targetClickCleanup) {
    targetClickCleanup();
    targetClickCleanup = null;
  }
  if (highlightedEl) {
    highlightedEl.classList.remove('tour-spotlight-target');
    highlightedEl = null;
  }
  if (typeof document !== 'undefined') {
    for (const node of document.querySelectorAll('.tour-spotlight-target')) {
      node.classList.remove('tour-spotlight-target');
    }
  }
}

function removeDockAndPill() {
  if (dockEl) {
    dockEl.remove();
    dockEl = null;
  }
  if (pillEl) {
    pillEl.remove();
    pillEl = null;
  }
}

export function stopRoleSpotlightTour() {
  if (routeTimer) {
    clearTimeout(routeTimer);
    routeTimer = null;
  }
  stopSpeakingSafely();
  clearHighlight();
  removeDockAndPill();
  activeTour = null;
}

// ============================================================================
// DEVICE-ADAPTIVE NON-OCCLUDING GEOMETRY (DESKTOP, TABLET, MOBILE PORTRAIT/LANDSCAPE)
// ============================================================================
function getViewportBox() {
  if (typeof window === 'undefined') return { w: 1280, h: 800, headerH: 60, bottomDockH: 0 };
  const vv = window.visualViewport;
  const w = Math.round(vv?.width || window.innerWidth || 1280);
  const h = Math.round(vv?.height || window.innerHeight || 800);
  const hdr = document.querySelector('.app-header');
  const headerH = hdr ? Math.max(48, Math.round(hdr.getBoundingClientRect().bottom)) : 60;
  const mDock = document.getElementById('mobileDock');
  let bottomDockH = 0;
  if (mDock) {
    const mr = mDock.getBoundingClientRect();
    if (mr.height > 0 && mr.top < h) bottomDockH = Math.round(h - mr.top);
  }
  return { w, h, headerH, bottomDockH };
}

function rectOverlapArea(a, b) {
  const xOverlap = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const yOverlap = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return xOverlap * yOverlap;
}

function chooseAdaptiveDockClassAndScroll(target, dockNode, flipIndex = 0) {
  const POS_CLASSES = [
    'tour-pos-top',
    'tour-pos-br',
    'tour-pos-bl',
    'tour-pos-tr',
    'tour-pos-tl',
    'tour-pos-landscape-right',
    'tour-pos-landscape-left',
    'tour-pos-center'
  ];
  if (dockNode) dockNode.classList.remove(...POS_CLASSES);
  if (!target || typeof window === 'undefined') {
    if (dockNode) dockNode.classList.add('tour-pos-br');
    return 'tour-pos-br';
  }

  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const scrollBehavior = reducedMotion ? 'auto' : 'smooth';
  const { w, h, headerH, bottomDockH } = getViewportBox();
  const cardH = Math.min(310, Math.max(176, Math.round(dockNode?.getBoundingClientRect().height || 210)));
  const cardW = Math.min(430, Math.max(290, Math.round(dockNode?.getBoundingClientRect().width || 380)));

  const isLandscapePhone = h <= 520 && w > h && w < 1024;
  const isMobilePortrait = !isLandscapePhone && w < 768;

  // 1. Mobile Landscape: side-dock left or right so vertical height is preserved
  if (isLandscapePhone) {
    const r0 = target.getBoundingClientRect();
    if (r0.top < headerH + 8 || r0.bottom > h - 12) {
      const targetMid = window.scrollY + r0.top - Math.max(headerH + 10, Math.round((h - Math.min(r0.height, h - headerH - 20)) / 2));
      window.scrollTo({ top: Math.max(0, targetMid), behavior: 'auto' });
    }
    const r = target.getBoundingClientRect();
    const targetCenterX = (r.left + r.right) / 2;
    let cls = targetCenterX > w * 0.52 ? 'tour-pos-landscape-left' : 'tour-pos-landscape-right';
    if (flipIndex % 2 === 1) {
      cls = cls === 'tour-pos-landscape-left' ? 'tour-pos-landscape-right' : 'tour-pos-landscape-left';
    }
    if (dockNode) dockNode.classList.add(cls);
    return cls;
  }

  // 2. Mobile Portrait: scroll target into unobstructed safe band above bottom card (or below top card)
  if (isMobilePortrait) {
    const preferTop = flipIndex % 2 === 1;
    if (!preferTop) {
      const safeTop = headerH + 12;
      const safeBottom = h - bottomDockH - cardH - 18;
      const bandH = Math.max(90, safeBottom - safeTop);
      const r0 = target.getBoundingClientRect();
      const desiredTop = r0.height > bandH ? safeTop : Math.round(safeTop + (bandH - r0.height) * 0.35);
      const deltaY = r0.top - desiredTop;
      if (Math.abs(deltaY) > 10) {
        window.scrollBy({ top: deltaY, behavior: 'auto' });
      }
      const r1 = target.getBoundingClientRect();
      if (r1.top >= safeTop - 16 && Math.min(r1.bottom, r1.top + 130) <= safeBottom + 14) {
        return '';
      }
    }
    // Flip to top edge and scroll target into lower unobstructed band
    const topCardBottom = headerH + cardH + 16;
    const r2 = target.getBoundingClientRect();
    if (r2.top < topCardBottom) {
      window.scrollBy({ top: r2.top - topCardBottom - 8, behavior: scrollBehavior });
    }
    if (dockNode) dockNode.classList.add('tour-pos-top');
    return 'tour-pos-top';
  }

  // 3. Tablet, Laptop & Desktop (>= 768px): scroll target on-screen, then pick best non-overlapping corner
  const rInit = target.getBoundingClientRect();
  const viewTop = headerH + 18;
  const viewBottom = h - bottomDockH - 24;
  if (rInit.top < viewTop || rInit.bottom > viewBottom) {
    const fitTop = rInit.height > (viewBottom - viewTop - cardH * 0.45)
      ? viewTop + 6
      : Math.round(viewTop + ((viewBottom - viewTop) - rInit.height) * 0.28);
    window.scrollBy({ top: rInit.top - fitTop, behavior: 'auto' });
  }

  let r = target.getBoundingClientRect();
  const pad = 16;
  const paddedTarget = {
    left: r.left - pad,
    top: r.top - pad,
    right: r.right + pad,
    bottom: r.bottom + pad
  };

  const marginX = 20;
  const topY = headerH + 14;
  const botY = h - bottomDockH - 22;

  const candidates = [
    { cls: 'tour-pos-br', box: { left: w - cardW - marginX, right: w - marginX, top: botY - cardH, bottom: botY } },
    { cls: 'tour-pos-bl', box: { left: marginX, right: marginX + cardW, top: botY - cardH, bottom: botY } },
    { cls: 'tour-pos-tr', box: { left: w - cardW - marginX, right: w - marginX, top: topY, bottom: topY + cardH } },
    { cls: 'tour-pos-tl', box: { left: marginX, right: marginX + cardW, top: topY, bottom: topY + cardH } }
  ];

  const tCx = (r.left + r.right) / 2;
  const tCy = (r.top + r.bottom) / 2;

  const scored = candidates.map(c => {
    const overlap = rectOverlapArea(paddedTarget, c.box);
    const cCx = (c.box.left + c.box.right) / 2;
    const cCy = (c.box.top + c.box.bottom) / 2;
    const dist = Math.hypot(cCx - tCx, cCy - tCy);
    return { ...c, overlap, dist };
  }).sort((a, b) => (a.overlap - b.overlap) || (b.dist - a.dist));

  // If a very wide & tall target overlaps all 4 corners, nudge scroll so its primary controls sit clear above bottom-right
  if (scored[0].overlap > 0 && flipIndex === 0) {
    const clearAboveBotCard = (botY - cardH - 18) - Math.min(r.bottom, r.top + Math.min(r.height, 240));
    if (clearAboveBotCard < 0) {
      window.scrollBy({ top: -clearAboveBotCard, behavior: 'auto' });
    }
  }

  const chosen = scored[flipIndex % scored.length] || scored[0];
  if (dockNode) dockNode.classList.add(chosen.cls);
  return chosen.cls;
}

export function scrollAndFocusAnchor(anchorId, selector) {
  if (typeof document === 'undefined') return null;
  const target = (anchorId && document.getElementById(anchorId)) || (selector ? document.querySelector(selector) : null);
  if (!target) return null;
  const { h, headerH } = getViewportBox();
  const rect = target.getBoundingClientRect();
  if (rect.top < headerH + 12 || rect.bottom > h - 40) {
    const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    window.scrollBy({ top: rect.top - (headerH + 28), behavior: reduced ? 'auto' : 'smooth' });
  }
  target.classList.add('tour-highlight');
  window.setTimeout(() => target.classList.remove('tour-highlight'), 2200);
  return target;
}

function revealIfInClosedDetails(node) {
  if (!node || typeof node.closest !== 'function') return;
  let d = node.closest('details');
  while (d) {
    if (!d.open) d.open = true;
    d = d.parentElement?.closest?.('details') || null;
  }
}

function findStepElement(step) {
  if (typeof document === 'undefined') return null;
  if (step.anchorId) {
    const byId = document.getElementById(step.anchorId);
    if (byId) {
      revealIfInClosedDetails(byId);
      if (byId.offsetParent !== null) return byId;
    }
  }
  if (step.selector) {
    const parts = String(step.selector).split(',').map(s => s.trim()).filter(Boolean);
    for (const sel of parts) {
      try {
        const node = document.querySelector(sel);
        if (node) {
          revealIfInClosedDetails(node);
          if (node.offsetParent !== null) return node;
        }
      } catch { /* ignore invalid selector */ }
    }
  }
  const fallback = document.querySelector('#layerContent .door-card, #layerContent .gui-tile-card, #layerContent .gui-inset-group, #layerContent .card');
  return (fallback && fallback.offsetParent !== null) ? fallback : null;
}

function waitForStepElement(step, attemptsLeft, onDone) {
  const found = findStepElement(step);
  if (found || attemptsLeft <= 0) {
    onDone(found || null);
    return;
  }
  routeTimer = window.setTimeout(() => {
    waitForStepElement(step, attemptsLeft - 1, onDone);
  }, 65);
}

// ============================================================================
// TRY-IT-AND-COME-BACK FLOATING PILL & SHELL LIFECYCLE OBSERVER
// ============================================================================
export function pauseRoleSpotlightTourToPill({ reason = 'manual', markCompleted = false } = {}) {
  if (!activeTour) return;
  stopSpeakingSafely();
  clearHighlight();
  if (dockEl) {
    dockEl.remove();
    dockEl = null;
  }
  const steps = activeTour.steps || [];
  const curStep = steps[activeTour.stepIdx];
  if (markCompleted && curStep?.id) {
    saveTourStepCompleted(curStep.id, activeTour.mode);
  }
  activeTour.paused = true;
  activeTour.pauseReason = reason;
  renderResumePill();
}

export function resumeRoleSpotlightTour() {
  if (!activeTour) return;
  activeTour.paused = false;
  activeTour.pauseReason = '';
  if (pillEl) {
    pillEl.remove();
    pillEl = null;
  }
  if (isShellOpen()) closeShell(true);
  renderTourStep();
}

function advanceTourStep(delta = 1) {
  if (!activeTour) return;
  const steps = activeTour.steps || [];
  const curStep = steps[activeTour.stepIdx];
  if (delta > 0 && curStep?.id) {
    saveTourStepCompleted(curStep.id, activeTour.mode);
  }
  const nextIdx = activeTour.stepIdx + delta;
  if (nextIdx >= 0 && nextIdx < steps.length) {
    activeTour.stepIdx = nextIdx;
    activeTour.flipIndex = 0;
    activeTour.paused = false;
    activeTour.pauseReason = '';
    if (pillEl) { pillEl.remove(); pillEl = null; }
    if (isShellOpen()) closeShell(true);
    renderTourStep();
    return;
  }
  if (delta > 0 && activeTour.onTrackComplete) {
    const nextFn = activeTour.onTrackComplete;
    nextFn();
    return;
  }
  const finishedTitle = activeTour.trackTitle || 'Splice Guided Tour';
  stopRoleSpotlightTour();
  showToast(finishedTitle + ' complete ✓ — reopen Guided Tours anytime or press & hold any card for 0.5s.');
}

function renderResumePill() {
  if (!activeTour || typeof document === 'undefined') return;
  if (!pillEl) {
    pillEl = el('aside', {
      class: 'tour-resume-pill',
      role: 'region',
      'aria-label': 'Paused Splice Guided Tour'
    });
    document.body.appendChild(pillEl);
  }
  clear(pillEl);
  const total = activeTour.steps.length;
  const stepNum = activeTour.stepIdx + 1;
  const hasNext = stepNum < total;

  pillEl.appendChild(el('button', {
    type: 'button',
    class: 'btn btn-amber btn-sm tour-pill-main',
    text: '▶ Back to Tour (' + stepNum + '/' + total + ')',
    onClick: () => resumeRoleSpotlightTour()
  }));

  if (hasNext) {
    pillEl.appendChild(el('button', {
      type: 'button',
      class: 'btn btn-harbor btn-sm',
      text: 'Next →',
      onClick: () => advanceTourStep(1)
    }));
  }

  pillEl.appendChild(el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm tour-icon-btn',
    'aria-label': 'Exit tour',
    title: 'Exit Guided Tour',
    text: '✕',
    onClick: () => stopRoleSpotlightTour()
  }));
}

function triggerTryTargetLive(step, targetNode) {
  if (!activeTour) return;
  if (step.onCta) {
    pauseRoleSpotlightTourToPill({ reason: 'try_cta', markCompleted: true });
    step.onCta();
    return;
  }
  if (!targetNode) {
    pauseRoleSpotlightTourToPill({ reason: 'explore', markCompleted: true });
    showToast('Tour minimized to corner pill — explore freely and tap "Back to Tour" anytime.');
    return;
  }
  const clickable = targetNode.matches('button, a, summary, [role="button"]')
    ? targetNode
    : targetNode.querySelector('.door-card, .gui-tile-card, button:not([disabled]), summary, [role="button"]');
  pauseRoleSpotlightTourToPill({ reason: 'shell_try', markCompleted: true });
  if (clickable && typeof clickable.click === 'function') {
    clickable.click();
  } else {
    showToast('Tour paused so you can try this section — tap "Back to Tour" when ready.');
  }
}

function wireShellAndViewportObservers() {
  if (resizeRepositionWired || typeof window === 'undefined') return;
  resizeRepositionWired = true;

  let rafPending = false;
  const scheduleReposition = () => {
    if (!activeTour || activeTour.paused || !dockEl || rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      if (!activeTour || activeTour.paused || !dockEl) return;
      chooseAdaptiveDockClassAndScroll(highlightedEl, dockEl, activeTour.flipIndex || 0);
    });
  };

  window.addEventListener('resize', scheduleReposition, { passive: true });
  window.addEventListener('orientationchange', scheduleReposition, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleReposition, { passive: true });
  }

  // Watch #shellRoot so opening a sheet pauses to the corner pill and closing that sheet auto-resumes!
  const shellRoot = document.getElementById('shellRoot');
  if (shellRoot && typeof MutationObserver !== 'undefined' && !shellObserver) {
    shellObserver = new MutationObserver(() => {
      if (!activeTour) return;
      const shellNowOpen = !shellRoot.hidden;
      if (shellNowOpen && !activeTour.paused) {
        pauseRoleSpotlightTourToPill({ reason: 'shell_try', markCompleted: true });
      } else if (!shellNowOpen && activeTour.paused && activeTour.pauseReason === 'shell_try') {
        window.setTimeout(() => {
          if (activeTour && activeTour.paused && activeTour.pauseReason === 'shell_try' && shellRoot.hidden) {
            resumeRoleSpotlightTour();
          }
        }, 180);
      }
    });
    shellObserver.observe(shellRoot, { attributes: true, attributeFilter: ['hidden'] });
  }
}

// ============================================================================
// TOUR STEP RENDERER
// ============================================================================
function routeToStepDestination(step) {
  let switched = false;
  const desiredTab = step.tab || resolveTabHint(step.layer, step.tabHint) || '';
  if (step.layer && state.layer !== step.layer) {
    setLayer(step.layer, desiredTab || undefined);
    switched = true;
  } else if (desiredTab && state.tab !== desiredTab) {
    setTab(desiredTab);
    switched = true;
  }
  if (step.layer === 'l1' && step.sub) {
    dispatchL1SubView(desiredTab || state.tab, step.sub);
    switched = true;
  }
  return switched;
}

function renderTourStep() {
  if (!activeTour || activeTour.paused || typeof document === 'undefined') return;
  stopSpeakingSafely();
  clearHighlight();
  if (pillEl) {
    pillEl.remove();
    pillEl = null;
  }

  const steps = activeTour.steps || [];
  const step = steps[activeTour.stepIdx];
  if (!step) {
    stopRoleSpotlightTour();
    return;
  }

  const didSwitch = routeToStepDestination(step);
  const initialAttempts = didSwitch ? 12 : 6;

  waitForStepElement(step, initialAttempts, target => {
    if (!activeTour || activeTour.paused) return;

    if (target) {
      highlightedEl = target;
      target.classList.add('tour-spotlight-target');
      const onTargetTap = e => {
        if (!activeTour || activeTour.paused) return;
        const interactive = e.target?.closest?.('button, a, input, select, textarea, summary, .door-card, .gui-tile-card');
        if (interactive) {
          window.setTimeout(() => {
            if (activeTour && !activeTour.paused) {
              pauseRoleSpotlightTourToPill({ reason: isShellOpen() ? 'shell_try' : 'target_tap', markCompleted: true });
            }
          }, 40);
        }
      };
      target.addEventListener('click', onTargetTap, true);
      targetClickCleanup = () => target.removeEventListener('click', onTargetTap, true);
    }

    if (!dockEl) {
      dockEl = el('aside', {
        class: 'tour-dock tour-coachmark',
        role: 'dialog',
        'aria-modal': 'false',
        'aria-live': 'polite',
        'aria-label': 'Splice Interactive Tour Guide'
      });
      document.body.appendChild(dockEl);
    }
    clear(dockEl);

    const progress = loadTourProgress();
    const isDone = Boolean(progress.completed[step.id]);
    const total = steps.length;
    const stepNum = activeTour.stepIdx + 1;

    // Optional Chapter Jump Bar for Wavetop / Multi-Step Tracks
    const showChapterPills = activeTour.mode === 'wavetop' || (activeTour.mode === 'tutorial' && total > 1);
    const chapterStrip = showChapterPills
      ? el('div', { class: 'tour-chapter-strip', role: 'tablist', 'aria-label': 'Tour steps' }, steps.map((s, idx) => {
          const done = Boolean(progress.completed[s.id]);
          const current = idx === activeTour.stepIdx;
          const lbl = s.chapterLabel || ('Step ' + (idx + 1));
          return el('button', {
            type: 'button',
            role: 'tab',
            'aria-selected': String(current),
            class: 'tour-step-pill' + (current ? ' is-current' : '') + (done ? ' is-done' : ''),
            text: done && !current ? ('✓ ' + lbl) : lbl,
            onClick: () => {
              activeTour.stepIdx = idx;
              activeTour.flipIndex = 0;
              renderTourStep();
            }
          });
        }))
      : null;

    const modeBadgeText = activeTour.mode === 'wavetop'
      ? ('Wavetop ' + stepNum + '/' + total)
      : (activeTour.mode === 'tutorial' ? ('Lesson ' + stepNum + '/' + total) : (stepNum + '/' + total));

    const headRow = el('div', { class: 'tour-coachmark-head' }, [
      el('div', { class: 'tour-coachmark-title-wrap' }, [
        el('span', { class: isDone ? 'badge badge-emerald' : 'badge badge-amber', text: isDone ? ('✓ ' + modeBadgeText) : modeBadgeText }),
        el('strong', { text: step.title })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm tour-icon-btn',
          title: 'Read this step aloud',
          'aria-label': 'Read step aloud',
          text: '🔊',
          onClick: () => {
            const speech = [step.title, step.summary, step.why ? ('Why this matters: ' + step.why) : '', step.how ? ('Try it: ' + step.how) : ''].filter(Boolean).join('. ');
            speakTextSafely(speech);
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm tour-icon-btn',
          title: 'Move tour card to another corner',
          'aria-label': 'Move tour card position',
          text: '⇅',
          onClick: () => {
            activeTour.flipIndex = (activeTour.flipIndex || 0) + 1;
            chooseAdaptiveDockClassAndScroll(highlightedEl, dockEl, activeTour.flipIndex);
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm tour-icon-btn',
          title: 'Minimize tour to try this screen freely',
          'aria-label': 'Minimize tour to corner pill',
          text: 'Try',
          onClick: () => pauseRoleSpotlightTourToPill({ reason: 'manual', markCompleted: false })
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm tour-icon-btn',
          title: 'Exit Guided Tour',
          'aria-label': 'Exit Guided Tour',
          text: '✕',
          onClick: () => stopRoleSpotlightTour()
        })
      ])
    ]);

    dockEl.appendChild(headRow);
    if (chapterStrip) dockEl.appendChild(chapterStrip);

    dockEl.appendChild(el('p', { class: 'tour-coachmark-summary', text: step.summary }));

    if (!target) {
      dockEl.appendChild(el('p', {
        class: 'muted tour-missing-note',
        text: 'Note: This specific card is currently tucked inside another role filter or paused category — tap Next to continue smoothly.'
      }));
    }

    const hasDeepContext = Boolean(step.why || step.how || step.reassurance);
    if (hasDeepContext) {
      const openByDefault = activeTour.mode === 'tutorial' && getViewportBox().h >= 660;
      const detailsEl = el('details', { class: 'tour-more-fold', ...(openByDefault ? { open: '' } : {}) }, [
        el('summary', { text: activeTour.mode === 'tutorial' ? 'Why It Matters, Hands-On Tip & Privacy' : 'Why It Matters & How to Try It' }),
        el('div', { class: 'tour-more-body' }, [
          step.why ? el('p', {}, [el('strong', { text: 'Why it matters: ' }), el('span', { text: step.why })]) : null,
          step.how ? el('p', {}, [el('strong', { text: 'Try it yourself: ' }), el('span', { text: step.how })]) : null,
          step.reassurance ? el('p', { class: 'muted' }, [el('strong', { text: 'Guardrail: ' }), el('span', { text: step.reassurance })]) : null
        ].filter(Boolean))
      ]);
      dockEl.appendChild(detailsEl);
    }

    const isFirst = activeTour.stepIdx === 0;
    const isLast = activeTour.stepIdx >= total - 1;

    const actionButtons = [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'All Tours',
        onClick: () => {
          const curMode = activeTour?.mode || 'wavetop';
          stopRoleSpotlightTour();
          startRoleSpotlightTour(state.layer, curMode);
        }
      }),
      !isFirst
        ? el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '← Back',
            onClick: () => advanceTourStep(-1)
          })
        : null,
      (target || step.onCta)
        ? el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: step.ctaLabel || '⚡ Try It Live',
            onClick: () => triggerTryTargetLive(step, target)
          })
        : null,
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: !isLast
          ? 'Next →'
          : (activeTour.nextTrackLabel || 'Finish ✓'),
        onClick: () => advanceTourStep(1)
      })
    ].filter(Boolean);

    dockEl.appendChild(el('div', { class: 'tour-coachmark-actions' }, actionButtons));

    // Position after content is in DOM so actual height/width are measured accurately
    chooseAdaptiveDockClassAndScroll(target, dockEl, activeTour.flipIndex || 0);
  });
}

// ============================================================================
// TOUR LAUNCHERS (SPOTLIGHT, WAVETOP ALL-APP, COMPLETE TUTORIAL & CHAPTERS)
// ============================================================================
function startNormalizedTrack({ mode, trackTitle, steps, startIdx = 0, nextTrackLabel = '', onTrackComplete = null }) {
  wireShellAndViewportObservers();
  closeShell(true);
  activeTour = {
    mode,
    trackTitle,
    steps,
    stepIdx: Math.max(0, Math.min(steps.length - 1, Number(startIdx) || 0)),
    flipIndex: 0,
    paused: false,
    pauseReason: '',
    nextTrackLabel,
    onTrackComplete
  };
  renderTourStep();
}

function launchBranch(layerId, branchIdx = 0) {
  const safeLayer = ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1';
  const branches = ROLE_TOUR_BRANCHES[safeLayer] || ROLE_TOUR_BRANCHES.l1;
  const br = branches[branchIdx] || branches[0];
  const hasNextBranch = branchIdx < branches.length - 1;
  const normSteps = (br.steps || []).map((s, idx) => normalizeTourStep(s, safeLayer, idx));

  startNormalizedTrack({
    mode: branchIdx === 0 ? 'quick' : 'chapters',
    trackTitle: br.title || ((LAYERS[safeLayer]?.label || 'Splice') + ' Guide'),
    steps: normSteps,
    startIdx: 0,
    nextTrackLabel: hasNextBranch ? 'Next Chapter →' : 'Done ✓',
    onTrackComplete: hasNextBranch ? () => launchBranch(safeLayer, branchIdx + 1) : null
  });
}

export function launchQuick60SecOverview(layerId = state.layer) {
  const targetLayer = ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1';
  closeShell(true);
  launchBranch(targetLayer, 0);
}

export function launchWavetopTour(startIdx = 0) {
  const steps = WAVETOP_ALL_APP_STEPS.map((s, idx) => normalizeTourStep(s, s.layer, idx));
  startNormalizedTrack({
    mode: 'wavetop',
    trackTitle: 'Splice Wavetop All-App Walkthrough',
    steps,
    startIdx
  });
}

export function launchCompleteTutorial(moduleIdx = 0, stepIdx = 0) {
  const safeModIdx = Math.max(0, Math.min(COMPLETE_TUTORIAL_MODULES.length - 1, Number(moduleIdx) || 0));
  const mod = COMPLETE_TUTORIAL_MODULES[safeModIdx];
  const hasNextMod = safeModIdx < COMPLETE_TUTORIAL_MODULES.length - 1;
  const steps = mod.steps.map((s, idx) => normalizeTourStep({
    ...s,
    chapterLabel: 'Lesson ' + (safeModIdx + 1) + '.' + (idx + 1)
  }, s.layer, idx));

  startNormalizedTrack({
    mode: 'tutorial',
    trackTitle: mod.title,
    steps,
    startIdx: stepIdx,
    nextTrackLabel: hasNextMod ? ('Module ' + (safeModIdx + 2) + ' →') : 'Complete Tutorial ✓',
    onTrackComplete: hasNextMod ? () => launchCompleteTutorial(safeModIdx + 1, 0) : null
  });
}

function buildQuickStartCheatSheetText(tenantName) {
  return [
    tenantName + ' — Splice 1-Page Quick-Start Guide',
    '1. Everyday Members (Porch & My House): Open the 4 Care Doors to ask for meals/rides, request prayer, or message a pastor privately. Toggle Simple View anytime for bigger text.',
    '2. Care Helpers (Pitch In): Claim concrete 20-minute favors near your route, invite a +1 buddy, or try a 5-Minute Practice scenario. Addresses auto-erase 7 days after completion.',
    "3. Care Team (Care Desk): Assign Primary + Backup coverage in Open Care Requests, check Shepherd's Watch for warm rhythm check-ins, and verify utility/rent bills directly.",
    '4. Pastors & Elders (Pastor Desk): Tune your 5-stop Pastor Care Control dial, check the Community Outreach Map for local gaps, and print the 1-Page Elder Board Brief.',
    'Tip: Press and hold any card for 0.5 seconds anywhere in Splice to open its Quick Field Guide.'
  ].join('\n\n');
}

export function startRoleSpotlightTour(layerId = state.layer, initialTab = '') {
  const targetLayer = ROLE_TOUR_BRANCHES[layerId] ? layerId : 'l1';
  const branches = ROLE_TOUR_BRANCHES[targetLayer];
  const layerLabel = LAYERS[targetLayer]?.label || 'Splice';
  const tenant = getTenant();
  const saved = loadTourProgress();
  let activeGear = initialTab || (saved.lastMode === 'tutorial' ? 'tutorial' : (saved.lastMode === 'wavetop' ? 'wavetop' : 'wavetop'));
  if (!['quick', 'wavetop', 'tutorial', 'chapters', 'glossary'].includes(activeGear)) activeGear = 'wavetop';

  const gearHost = el('div', { class: 'data-list' });
  const primaryFooterBtn = el('button', { type: 'button', class: 'btn btn-amber', text: 'Start Tour →' });
  const setFooterAction = (label, handler) => {
    primaryFooterBtn.textContent = label;
    primaryFooterBtn.onclick = handler;
  };

  const repaintGear = () => {
    clear(gearHost);
    const prog = loadTourProgress();
    const totalTutorialLessons = COMPLETE_TUTORIAL_MODULES.reduce((n, m) => n + m.steps.length, 0);
    const doneTutorialLessons = COMPLETE_TUTORIAL_MODULES.reduce(
      (n, m) => n + m.steps.filter(s => prog.completed[s.id]).length,
      0
    );

    gearHost.appendChild(el('div', { class: 'seg-toggle tour-hub-tabs block-gap-sm', role: 'group', 'aria-label': 'Walkthrough pace gear' }, [
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(activeGear === 'quick'),
        text: '⚡ 1. 60-Sec Spotlight',
        onClick: () => { activeGear = 'quick'; repaintGear(); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(activeGear === 'wavetop'),
        text: '🌊 2. Wavetop All-App (3m)',
        onClick: () => { activeGear = 'wavetop'; repaintGear(); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(activeGear === 'tutorial'),
        text: '🎓 3. Complete Tutorial (' + doneTutorialLessons + '/' + totalTutorialLessons + ')',
        onClick: () => { activeGear = 'tutorial'; repaintGear(); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(activeGear === 'chapters'),
        text: '📖 Deep-Dive Chapters',
        onClick: () => { activeGear = 'chapters'; repaintGear(); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(activeGear === 'glossary'),
        text: '🧭 FAQ & Cheat Sheet',
        onClick: () => { activeGear = 'glossary'; repaintGear(); }
      })
    ]));

    gearHost.appendChild(el('div', {
      class: 'notice-bar',
      text: 'Practice Sandbox & Try-Live Mode: Every tour positions itself clear of what it highlights, lets you click real buttons without losing your place, and never sends real congregation texts.'
    }));

    if (activeGear === 'quick') {
      setFooterAction('Start 60-Sec ' + layerLabel + ' Spotlight →', () => launchQuick60SecOverview(targetLayer));
      const first = branches[0];
      gearHost.appendChild(el('div', { class: 'tour-branch-card' }, [
        lofiTourCard(first?.lofi || 'doors'),
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: 'Tier 1 · 60-Second Screen Preview' }),
          el('strong', { class: 'block-gap-sm', text: layerLabel + ' Fast Start' }),
          el('p', { class: 'muted block-gap-sm', text: 'Highlights the core everyday essentials on your current ' + layerLabel + ' screen in under a minute — ideal for a quick Sunday morning look.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Start 60-Sec ' + layerLabel + ' Spotlight →',
          onClick: () => launchQuick60SecOverview(targetLayer)
        })
      ]));
      return;
    }

    if (activeGear === 'wavetop') {
      setFooterAction('Start 3-Min Wavetop Walkthrough →', () => launchWavetopTour(0));
      gearHost.appendChild(el('div', { class: 'card card-amber block-gap-sm' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-amber', text: 'Recommended for Pastors, Elders & Evaluators · ~3 Min' }),
          el('span', { class: 'badge badge-emerald', text: 'All 5 Layers Connected' })
        ]),
        el('strong', { class: 'block-gap-sm', text: 'Wavetop All-App Walkthrough: Startup to Shepherd Desk' }),
        el('p', { class: 'muted block-gap-sm', text: 'Follows a real church week from 60-second Church Startup/ZIP import through Member Porch, My House, Care Helper, Care Team, and Pastor Desk. Start from Stop 1 or jump to any stop below:' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Start Full 6-Stop Wavetop Walkthrough →',
            onClick: () => launchWavetopTour(0)
          })
        ])
      ]));

      gearHost.appendChild(el('div', { class: 'tour-branch-grid' }, WAVETOP_ALL_APP_STEPS.map((st, idx) => {
        const done = Boolean(prog.completed[st.id]);
        return el('div', { class: 'tour-branch-card' }, [
          el('div', {}, [
            el('span', { class: done ? 'badge badge-emerald' : 'badge badge-harbor', text: done ? ('✓ Stop ' + (idx + 1) + ' Viewed') : ('Stop ' + (idx + 1) + ' of ' + WAVETOP_ALL_APP_STEPS.length) }),
            el('strong', { class: 'block-gap-sm', text: st.title }),
            el('p', { class: 'muted block-gap-sm', text: st.summary })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Jump to Stop ' + (idx + 1) + ' →',
            onClick: () => launchWavetopTour(idx)
          })
        ]);
      })));
      return;
    }

    if (activeGear === 'tutorial') {
      setFooterAction('Start Complete Tutorial →', () => launchCompleteTutorial(0, 0));
      gearHost.appendChild(el('div', { class: 'card card-emerald block-gap-sm' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: 'Self-Paced Interactive Tutorial · ' + doneTutorialLessons + '/' + totalTutorialLessons + ' Completed' }),
          doneTutorialLessons > 0
            ? el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Reset Checkmarks',
                onClick: () => {
                  try { localStorage.removeItem(TOUR_STORAGE_KEY); } catch {}
                  repaintGear();
                  showToast('Tutorial progress checkmarks cleared.');
                }
              })
            : null
        ].filter(Boolean)),
        el('strong', { class: 'block-gap-sm', text: 'Complete A-to-Z Splice Walkthrough & Hands-On Tutorial' }),
        el('p', { class: 'muted block-gap-sm', text: 'Six plain-English modules covering initial church setup, everyday member care, helper safety, Care Team operations, Pastor Desk leadership, and going live. Try real buttons during any lesson and pick back up right where you paused.' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Start Module 1 (Full A-to-Z Tutorial) →',
            onClick: () => launchCompleteTutorial(0, 0)
          })
        ])
      ]));

      gearHost.appendChild(el('div', { class: 'tour-branch-grid' }, COMPLETE_TUTORIAL_MODULES.map((mod, mIdx) => {
        const modDoneCount = mod.steps.filter(s => prog.completed[s.id]).length;
        const allModDone = modDoneCount === mod.steps.length;
        return el('div', { class: 'tour-branch-card' }, [
          lofiTourCard(mod.lofi || 'doors'),
          el('div', {}, [
            el('span', {
              class: allModDone ? 'badge badge-emerald' : 'badge badge-harbor',
              text: mod.badge + ' · ' + modDoneCount + '/' + mod.steps.length + ' ✓'
            }),
            el('strong', { class: 'block-gap-sm', text: mod.title }),
            el('p', { class: 'muted block-gap-sm', text: mod.desc }),
            el('div', { class: 'stack-row block-gap-xs' }, mod.steps.map((ls, lIdx) =>
              el('button', {
                type: 'button',
                class: 'chip-btn chip-compact',
                text: (prog.completed[ls.id] ? '✓ ' : '') + (mIdx + 1) + '.' + (lIdx + 1),
                title: ls.title,
                onClick: () => launchCompleteTutorial(mIdx, lIdx)
              })
            ))
          ]),
          el('button', {
            type: 'button',
            class: allModDone ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
            text: allModDone ? ('Review Module ' + (mIdx + 1) + ' →') : ('Start Module ' + (mIdx + 1) + ' (' + mod.steps.length + ' Lessons) →'),
            onClick: () => launchCompleteTutorial(mIdx, 0)
          })
        ]);
      })));
      return;
    }

    if (activeGear === 'chapters') {
      setFooterAction('Start ' + layerLabel + ' Chapter 1 →', () => { closeShell(true); launchBranch(targetLayer, 0); });
      gearHost.appendChild(el('div', { class: 'tour-branch-grid' }, branches.map((br, idx) =>
        el('div', { class: 'tour-branch-card' }, [
          lofiTourCard(br.lofi || 'doors'),
          el('div', {}, [
            el('span', { class: 'badge badge-harbor', text: layerLabel + ' Chapter ' + (idx + 1) + ' of ' + branches.length + ' · ~' + Math.max(30, br.steps.length * 15) + 's' }),
            el('strong', { class: 'block-gap-sm', text: br.title }),
            el('p', { class: 'muted block-gap-sm', text: br.desc })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Open Chapter ' + (idx + 1) + ' (' + br.steps.length + ' steps) →',
            onClick: () => { closeShell(true); launchBranch(targetLayer, idx); }
          })
        ])
      )));
      return;
    }

    // Glossary, Common Fears Answered & 1-Page Quick-Start Cheat Sheet
    setFooterAction('Copy 1-Page Quick-Start Guide', async () => {
      const summaryTxt = buildQuickStartCheatSheetText(tenant.name);
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(summaryTxt);
        showToast('Copied 1-Page Quick-Start Guide for ' + tenant.name + ' ✓');
      } catch { showToast('Quick-Start summary ready.'); }
    });
    gearHost.appendChild(el('div', { class: 'card card-amber block-gap-sm' }, [
      el('strong', { text: '1-Page Sunday Quick-Start Summary (Share With Elders or Deacons)' }),
      el('p', { class: 'muted block-gap-sm', text: 'Copy a clean plain-English summary of all 4 church roles to paste into an elder email or print for Sunday morning.' }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Copy 1-Page Quick-Start Guide',
        onClick: async () => {
          const summaryTxt = buildQuickStartCheatSheetText(tenant.name);
          try {
            if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(summaryTxt);
            showToast('Copied 1-Page Quick-Start Guide for ' + tenant.name + ' ✓');
          } catch {
            showToast('Quick-Start summary ready.');
          }
        }
      })
    ]));

    gearHost.appendChild(el('div', { class: 'data-list' }, TOUR_GLOSSARY_AND_FAQ.map(item =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: item.q }),
          el('p', { class: 'muted', text: item.a })
        ])
      ])
    )));
  };

  repaintGear();

  openSheet({
    title: 'Splice Guided Tours & Interactive Tutorial',
    subtitle: 'Choose a 60-second screen preview, a 3-minute all-app wavetop flyover, or the complete hands-on tutorial.',
    bodyNodes: [gearHost],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      primaryFooterBtn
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
    title: 'Welcome to ' + tenant.name,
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
          el('p', { class: 'muted block-gap-sm', text: 'Choose what fits best, or take a guided tour across Splice.' }),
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
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: '🌊 Evaluating for Our Church (3-Min Wavetop)',
              onClick: () => {
                markWelcomeSeen('tour');
                launchWavetopTour(0);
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
        text: 'Guided Tours (60s · Wavetop · Full)',
        onClick: () => {
          markWelcomeSeen('tour');
          closeShell(true);
          startRoleSpotlightTour(state.layer, 'wavetop');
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
  const fullText = rawHeading + ' ' + (cardNode.textContent?.slice(0, 220) || '');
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
    title: 'Quick Field Guide — ' + guide.title,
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
        text: 'Guided Tours & Tutorial',
        onClick: () => { closeShell(true); startRoleSpotlightTour(state.layer); }
      }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Got It', onClick: () => closeShell(true) })
    ]
  });
}

export function initLongPressCardGuides() {
  if (longPressWired || typeof document === 'undefined') return;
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
    if (e.target.closest('input, textarea, select, a, button, summary, .shell-panel, .tour-dock, .tour-resume-pill')) return;
    const card = e.target.closest('#layerContent .card, #layerContent .door-card, #layerContent .gui-tile-card');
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
    if (!activeTour) return;
    const tag = String(e.target?.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(e.target?.isContentEditable);
    if (e.key === 'Escape') {
      if (isShellOpen()) return; // Let open sheet close first so tour auto-resumes!
      if (!activeTour.paused) {
        pauseRoleSpotlightTourToPill({ reason: 'esc_minimize', markCompleted: false });
        showToast('Tour minimized to corner pill — press Esc again or tap X to exit.');
      } else {
        stopRoleSpotlightTour();
      }
      return;
    }
    if (typing || activeTour.paused || isShellOpen()) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      advanceTourStep(1);
    } else if (e.key === 'ArrowLeft' && activeTour.stepIdx > 0) {
      e.preventDefault();
      advanceTourStep(-1);
    }
  });
}
