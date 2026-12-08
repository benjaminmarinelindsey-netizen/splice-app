/**
 * Splice™ v19.8 — Single Source of Truth Navigation & 3-Ring Manifest (nav-manifest.js)
 * Drives:
 *  - L1 4-Door Mobile Dock & Desktop Rail (Home & Help, Serve & Share, People & Groups, My Care & Growth)
 *  - L1.5, L2 & L3 Collapsible Nested Left-Hand Rail with Sub-Anchors
 *  - Unified Ctrl+K / Mobile Search Palette
 *  - Ring 1 / Ring 2 / Ring 3 Reachability Metadata for tests/verify-ledger.mjs
 */

import { state, getAuthorizedHats } from './state.js';

export const L1_SUB_PILLS = {
  serve: [
    { id: 'needs', label: 'Needs & Favors', purpose: 'Open-day calendar, 15-min, From-Home, Non-Sunday & Kid-Friendly favors, +1 Ride-Along, and While You’re Nearby add-ons.' },
    { id: 'gear', label: 'Tools & Free Gear', purpose: 'Errand Radar, Tool & Gear Shed (with hosting kits), and Free Gear & Hand-Me-Downs.' },
    { id: 'services', label: 'Services & Ask-a-Pro', purpose: 'Member Services & Favors, Ask-a-Pro benches, Fix-It Saturday, and Before-You-Sign Scam-Shield.' }
  ],
  gather: [
    { id: 'weekend', label: 'This Weekend', purpose: 'Sunday Preview, Synced Calendar, After-Church Hang, Open Seat Next to Me, Walk In / Sunday Buddy, Carpool & Family Care Pages.' },
    { id: 'groups', label: 'Groups & Tables', purpose: 'Drop-In & 3-Week Try-It Groups, Shared Tables, Weekday Open Hall, Phone-Free Family Nights, Table for 6, and My 5 Neighbors.' },
    { id: 'bridges', label: 'Connections & Youth', purpose: 'People Like Me, Job Transition Circle, Bonus Grandparent, 18–26 Launch Bridge, Parent Tech Pact, Study Table, and New in Town.' }
  ],
  mycare: [
    { id: 'card', label: 'My Care & Serve Card', purpose: '7 focused decks (Rhythm, Skills, Shed, Business & Lodging, Languages, Heart & Hard Roads), commute area, guided dictation, and privacy locks.' },
    { id: 'boundaries', label: 'Alerts & Boundaries', purpose: 'Alert Diet, shift/nap quiet window, Sabbath, Take a Season Off, Sign Out All Devices, and Download/Leave Cleanly.' },
    { id: 'growth', label: 'Resiliency & Growth', purpose: 'Life & Faith Shelf, Honest Questions, Mentoring, 5-Check Storm Ready, On-Device Binders, and My Strengths & Interests.' }
  ]
};

export const NESTED_RAIL_SECTIONS = {
  l15: [
    {
      tabId: 'queue',
      icon: '🗓',
      label: 'My Care Queue',
      anchors: [
        { id: 'l15-starters', label: '2 Starter Households & Check-In' },
        { id: 'l15-anchors', label: 'Ongoing Check-Ins (30/60/90d & 1-Yr)' },
        { id: 'l15-discharge', label: 'Empty Chair, Hospital 72h & Prayer Pledge' }
      ]
    },
    {
      tabId: 'kit',
      icon: '📋',
      label: 'Visit Tools',
      anchors: [
        { id: 'l15-pocket', label: 'Pocket Visit Card (Dementia Tips) & 7-Step' },
        { id: 'l15-handoff', label: 'Soul-Care Partner & 3-Min Check-In' }
      ]
    },
    {
      tabId: 'residency',
      icon: '🌱',
      label: '90-Day Onboarding',
      anchors: [
        { id: 'l15-residency', label: '90-Day Guided Onboarding' },
        { id: 'l15-coach', label: 'Observed-Visit Checklist' }
      ]
    },
    {
      tabId: 'academy',
      icon: '🎓',
      label: 'Academy & Drills',
      anchors: [
        { id: 'l15-drills', label: '2-Min Scenario Drills' },
        { id: 'l15-courses', label: '6 Core Care Modules' }
      ]
    }
  ],
  l2: [
    {
      tabId: 'active',
      icon: '🚨',
      label: 'Needs Attention Now',
      anchors: [
        { id: 'l2-queue', label: 'Active Queue (Primary + Backup)' },
        { id: 'l2-guest-bridge', label: '3-Step Visitor Welcome Track' },
        { id: 'l2-valley', label: 'Peer Care Bridge Review' },
        { id: 'l2-safety-flags', label: 'Post-Help & Safety Flags' }
      ]
    },
    {
      tabId: 'fieldops',
      icon: '📅',
      label: 'Weekend Coverage & Field Ops',
      anchors: [
        { id: 'l2-shuffler', label: 'Weekend & Team Coverage' },
        { id: 'l2-huddle', label: '10-Min Huddle & Day-Of Boards' },
        { id: 'l2-manual', label: 'Care Team Field Manual' }
      ]
    },
    {
      tabId: 'carefund',
      icon: '💛',
      label: 'Care Fund & Safety Ops',
      anchors: [
        { id: 'l2-vault', label: '2026 IRS Benevolence Vault & Vouchers' },
        { id: 'l2-screening', label: 'State Volunteer Safety & Screening' },
        { id: 'l2-safety-team', label: 'Safety Team & Lobby Kiosk' }
      ]
    },
    {
      tabId: 'drift',
      icon: '🧭',
      label: 'Care Watch & Visit Loops',
      anchors: [
        { id: 'l2-visit-loops', label: 'Shared Visit Loops & Co-Visitors' },
        { id: 'l2-pray-today', label: 'Today’s 1 Household to Pray For' },
        { id: 'l2-drift', label: 'Shepherd’s Watch Check-Ins' },
        { id: 'l2-cues', label: 'Care Helper Continuity Cues' }
      ]
    }
  ],
  l3: [
    {
      tabId: 'overview',
      icon: '📊',
      label: 'Pastor Home',
      anchors: [
        { id: 'l3-pulse', label: 'Today’s Pulse & On-Call Rotation' },
        { id: 'l3-delegation', label: 'Delegation & Pastor Load Guard' },
        { id: 'l3-watch', label: 'Shepherd’s Watch & Quiet Heroes' },
        { id: 'l3-board', label: 'Weekly Pastor Care Summary & Partners' }
      ]
    },
    {
      tabId: 'mission',
      icon: '🗺',
      label: 'Community Map',
      anchors: [
        { id: 'l3-map', label: 'Live Street Map & Snapshot Tiles' },
        { id: 'l3-scouts', label: 'Area Scouts' },
        { id: 'l3-waves', label: '3-Wave Relief & Lead Pairing' },
        { id: 'l3-rollcall', label: 'Severe Weather Roll Call & Hub' }
      ]
    },
    {
      tabId: 'outreach',
      icon: '🌍',
      label: 'Outreach & Comms',
      anchors: [
        { id: 'l3-playbooks', label: 'Guide Studio, Voice & Shelf' },
        { id: 'l3-calendar', label: 'Outreach Planner & 12-Mo Calendar' },
        { id: 'l3-hubs', label: 'Local Landmarks & Cultural Bridges' },
        { id: 'l3-mesh', label: 'Regional Church Network & QR/SMS' }
      ]
    },
    {
      tabId: 'setup',
      icon: '⚙',
      label: 'Church Setup & Governance',
      anchors: [
        { id: 'l3-launch-studio', label: 'About Our Church & Auto-Fill' },
        { id: 'l3-multisite', label: 'Church App Connections & Multi-Site' },
        { id: 'l3-governance', label: 'Keys & Trust, Break-Glass & Retention' }
      ]
    }
  ]
};

/**
 * Canonical 3-Ring Registry:
 * Ring 1 = Permanent Everyday Navigation
 * Ring 2 = Contextual Trigger (surfaces only when real-world event occurs)
 * Ring 3 = Church Capability / Governance Switch
 * Note: `path` values stay aligned with docs/SPLICE-CANONICAL-LEDGER.json for mechanical verification.
 */
export const NAV_MANIFEST = [
  // Ring 1 — Member Everyday Doors
  { id: 'nav_l1_home', ring: 1, layer: 'l1', tab: 'home', path: 'L1 > Home & Help', label: 'Home & Help', keywords: 'home help prayer pastor crisis care pages milestones welcome calendar', action: { type: 'layer', layer: 'l1', tab: 'home' } },
  { id: 'nav_l1_serve_needs', ring: 1, layer: 'l1', tab: 'serve', sub: 'needs', path: 'L1 > Serve & Share > Needs & Favors', label: 'Serve & Share — Needs & Favors', keywords: 'serve favors from home kid friendly non sunday walk bless while nearby ride along', action: { type: 'layer', layer: 'l1', tab: 'serve', sub: 'needs' } },
  { id: 'nav_l1_serve_gear', ring: 1, layer: 'l1', tab: 'serve', sub: 'gear', path: 'L1 > Serve & Share > Tools & Free Gear', label: 'Errand Radar, Tool Shed & Free Gear', keywords: 'errand radar shed snowblower tools hosting kit free gear hand me downs recall', action: { type: 'layer', layer: 'l1', tab: 'serve', sub: 'gear' } },
  { id: 'nav_l1_serve_services', ring: 1, layer: 'l1', tab: 'serve', sub: 'services', path: 'L1 > Serve & Share > Services & Ask-a-Pro', label: 'Member Services, Ask-a-Pro & Scam-Shield', keywords: 'babysitting mowing neighbor services ask a pro scam shield fix it saturday car care', action: { type: 'layer', layer: 'l1', tab: 'serve', sub: 'services' } },
  { id: 'nav_l1_gather_weekend', ring: 1, layer: 'l1', tab: 'gather', sub: 'weekend', path: 'L1 > People & Groups > This Weekend', label: 'Sunday Preview, After-Church Hang, Open Seat & Care Pages', keywords: 'open seat sunday thursday sit with us carpool walk in sunday buddy after church hang senior circle', action: { type: 'layer', layer: 'l1', tab: 'gather', sub: 'weekend' } },
  { id: 'nav_l1_gather_groups', ring: 1, layer: 'l1', tab: 'gather', sub: 'groups', path: 'L1 > People & Groups > Groups & Tables', label: 'Small Groups, Shared Tables & Table for 6', keywords: 'small groups life groups drop in shared tables open tables try it group weekday open hall table for 6 my 5 neighbors', action: { type: 'layer', layer: 'l1', tab: 'gather', sub: 'groups' } },
  { id: 'nav_l1_gather_bridges', ring: 1, layer: 'l1', tab: 'gather', sub: 'bridges', path: 'L1 > People & Groups > Connections & Youth', label: 'People Like Me, Job Transition, Bonus Grandparent & Youth', keywords: 'people like me job transition career pivot bonus grandparent grandfamilies parent tech pact 18-26 study table youth new in town', action: { type: 'layer', layer: 'l1', tab: 'gather', sub: 'bridges' } },
  { id: 'nav_l1_mycare_card', ring: 1, layer: 'l1', tab: 'mycare', sub: 'card', path: 'L1 > My Care & Growth > My Care Card', label: 'My Care & Serve Card (7 Focused Decks)', keywords: 'my care card 7 decks business lodging commute area voice dictation vouch privacy locks backup helper', action: { type: 'layer', layer: 'l1', tab: 'mycare', sub: 'card' } },
  { id: 'nav_l1_mycare_bounds', ring: 1, layer: 'l1', tab: 'mycare', sub: 'boundaries', path: 'L1 > My Care & Growth > Alerts & Boundaries', label: 'Alert Diet, Quiet Window & Download/Leave', keywords: 'alert diet quiet window shift nap sabbath season off export delete leave cleanly sign out', action: { type: 'layer', layer: 'l1', tab: 'mycare', sub: 'boundaries' } },
  { id: 'nav_l1_mycare_growth', ring: 1, layer: 'l1', tab: 'mycare', sub: 'growth', path: 'L1 > My Care & Growth > Resiliency & Growth', label: 'Life & Faith Shelf, Mentoring & My Strengths & Interests', keywords: 'life and faith shelf honest questions books counselors mentoring storm ready fridge binder peace of mind strengths interests', action: { type: 'layer', layer: 'l1', tab: 'mycare', sub: 'growth' } },

  // Ring 1 — L1.5 / L2 / L3 Primary & Nested Destinations
  { id: 'nav_l15_queue', ring: 1, layer: 'l15', tab: 'queue', path: 'L1.5 > My Care Queue', label: 'Care Helper — My Care Queue & Care Story', keywords: 'care helper ongoing check ins empty chair hospital discharge dementia visit card living voices', action: { type: 'layer', layer: 'l15', tab: 'queue' } },
  { id: 'nav_l15_academy', ring: 1, layer: 'l15', tab: 'academy', path: 'L1.5 > Academy & Drills', label: 'Care Helper — 2-Min Scenario Drills', keywords: 'academy drills scenario training what would you do', action: { type: 'layer', layer: 'l15', tab: 'academy' } },
  { id: 'nav_l2_active', ring: 1, layer: 'l2', tab: 'active', path: 'L2 > Active Care & Triage', label: 'Care Team — Needs Attention Now & Visitor Track', keywords: 'triage active care visitor welcome 3 step primary backup safety flags', action: { type: 'layer', layer: 'l2', tab: 'active' } },
  { id: 'nav_l2_visit_loops', ring: 1, layer: 'l2', tab: 'drift', anchor: 'l2-visit-loops', path: 'L2 > Care Watch & Visit Loops', label: 'Shared Visit Loops, Care Story & Daily Prayer', keywords: 'visit loops co visitor hospital homebound pray today household care story shepherd watch', action: { type: 'layer', layer: 'l2', tab: 'drift', anchor: 'l2-visit-loops' } },
  { id: 'nav_l2_shuffler', ring: 1, layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler', path: 'L2 > Shift Shuffler & Field Ops', label: 'Weekend & Team Coverage', keywords: 'weekend team coverage backup helper peer swap roster staffing minimums', action: { type: 'layer', layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler' } },
  { id: 'nav_l2_carefund', ring: 1, layer: 'l2', tab: 'carefund', path: 'L2 > Benevolence & Safety Ops', label: 'Care Fund Vault, Vouchers & Safety Screening', keywords: 'benevolence vault vouchers youth sports camp irs 1099 screening', action: { type: 'layer', layer: 'l2', tab: 'carefund' } },
  { id: 'nav_l3_overview', ring: 1, layer: 'l3', tab: 'overview', path: 'L3 > Overview & Health', label: 'Pastor & Elders — Pastor Home & Care Summary', keywords: 'pastor home overview on call rotation delegation shepherd watch quiet heroes mission partners summary', action: { type: 'layer', layer: 'l3', tab: 'overview' } },
  { id: 'nav_l3_mission', ring: 1, layer: 'l3', tab: 'mission', path: 'L3 > Mission Field', label: 'Community Map, Live Needs & Local Landmarks', keywords: 'community map mission field census landmarks nursing homes schools area scouts 3 wave relief roll call', action: { type: 'layer', layer: 'l3', tab: 'mission' } },
  { id: 'nav_l3_outreach', ring: 1, layer: 'l3', tab: 'outreach', path: 'L3 > Outreach & Equip', label: 'Outreach & Comms — Calendar, Print Packs & Network', keywords: 'outreach pastor voice shelf curation regional network qr sms respite fix it grocery', action: { type: 'layer', layer: 'l3', tab: 'outreach' } },
  { id: 'nav_l3_setup', ring: 3, layer: 'l3', tab: 'setup', path: 'L3 > Church Setup & Governance', label: 'About Our Church, Connections & Governance', keywords: 'about our church launch studio capability studio church apps keys trust break glass sanctuary lock', action: { type: 'layer', layer: 'l3', tab: 'setup' } },

  // Ring 2 — Contextual Triggers (Zero Permanent Menu Chrome; Verified by Host Wiring)
  { id: 'nav_r2_post_help', ring: 2, layer: 'l1', path: 'Ring 2 > Post-Help Check-Out', triggerHost: 'js/layers/l1-post-help.js', label: '20-Sec Post-Help Check-Out & Safety Flag' },
  { id: 'nav_r2_nearby_addon', ring: 2, layer: 'l1', path: 'Ring 2 > While You’re Nearby Add-On', triggerHost: 'js/layers/l1-service-sync.js', label: 'While You’re Nearby Privacy-Shielded Add-On Matcher' },
  { id: 'nav_r2_prayer_first', ring: 2, layer: 'l1', path: 'Ring 2 > Intercessory Prayer First', triggerHost: 'js/layers/l1-member.js', label: 'Auto Prayer Watch on Crisis/Private Pastor Talk' },
  { id: 'nav_r2_hold_hope', ring: 2, layer: 'l1', path: 'Ring 2 > Hold Onto Hope Drawer', triggerHost: 'js/layers/l1-resiliency.js', label: 'Hold Onto Hope Crisis Scripture & Walked-That-Road' },
  { id: 'nav_r2_hospital_sheet', ring: 2, layer: 'l1', path: 'Ring 2 > Local Hospital Cheat Sheet', triggerHost: 'js/layers/l1-service-sync.js', label: 'Hospital Parking & Entrance Cheat Sheet on Hospital Shifts' },
  { id: 'nav_r2_roll_call', ring: 2, layer: 'l1', path: 'Ring 2 > Severe Weather Roll Call', triggerHost: 'js/layers/l1-resiliency.js', label: 'Severe Weather I Am Safe / Need Help Roll Call' },
  { id: 'nav_r2_empty_chair', ring: 2, layer: 'l15', path: 'Ring 2 > Empty Chair Holiday Radar', triggerHost: 'js/layers/l15-helper.js', label: '5-Day Pre-Holiday & Loss Anniversary Radar' },
  { id: 'nav_r2_wave_debrief', ring: 2, layer: 'l3', path: 'Ring 2 > 30-Sec Playbook Debrief', triggerHost: 'js/layers/l3-wave-mentor.js', label: '30-Sec Post-Wave Lesson Capture' }
];

export const LEGACY_ROUTE_ALIASES = {
  village: { layer: 'l1', tab: 'gather', sub: 'groups' },
  pods: { layer: 'l1', tab: 'gather', sub: 'groups' },
  'open-table': { layer: 'l1', tab: 'gather', sub: 'groups' },
  'shared-table': { layer: 'l1', tab: 'gather', sub: 'groups' },
  shed: { layer: 'l1', tab: 'serve', sub: 'gear' },
  bulletin: { layer: 'l1', tab: 'serve', sub: 'services' },
  recon: { layer: 'l3', tab: 'mission', anchor: 'l3-scouts' },
  waves: { layer: 'l3', tab: 'mission', anchor: 'l3-waves' },
  shelf: { layer: 'l1', tab: 'mycare', sub: 'growth' },
  mentoring: { layer: 'l1', tab: 'mycare', sub: 'growth' },
  shape: { layer: 'l1', tab: 'mycare', sub: 'growth' },
  'strengths-interests': { layer: 'l1', tab: 'mycare', sub: 'growth' },
  shuffler: { layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler' },
  coverage: { layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler' },
  visitloops: { layer: 'l2', tab: 'drift', anchor: 'l2-visit-loops' },
  launchpad: { layer: 'l3', tab: 'setup', anchor: 'l3-launch-studio' },
  'smart-tribes': { layer: 'l3', tab: 'setup', anchor: 'l3-launch-studio' },
  'about-church': { layer: 'l3', tab: 'setup', anchor: 'l3-launch-studio' }
};

export function getSearchableManifestEntries() {
  const authorized = new Set(getAuthorizedHats());
  return NAV_MANIFEST.filter(item => item.ring !== 2 && authorized.has(item.layer));
}

export function resolveLegacyAlias(slug) {
  const key = String(slug || '').trim().toLowerCase();
  return LEGACY_ROUTE_ALIASES[key] || null;
}

export function getSubPillsForTab(tabId) {
  return L1_SUB_PILLS[tabId] || [];
}

export function getNestedSectionsForLayer(layerId = state.layer) {
  return NESTED_RAIL_SECTIONS[layerId] || [];
}