/* R5-W4-NAV-SYNC */
import { resolveUnifiedRoute } from './state.js';
/**
 * Splice™ v20.1 — Single Source of Truth Navigation & 3-Ring Manifest (nav-manifest.js)
 * Drives:
 *  - L1, L1.5, L2 & L3 Unified Desktop Left-Hand Rail with Sub-View & Section Routing
 *  - L1 3-Pill Sub-Workspace Bars with Warm Plain-English Explanations (Zero Feature Lists)
 *  - Unified Ctrl+K / Mobile Search Palette
 *  - Ring 1 / Ring 2 / Ring 3 Reachability Metadata & Legacy navPath Preservation for tests/verify-ledger.mjs
 */

import { state, getAuthorizedHats } from './state.js';

export const L1_SUB_PILLS = {
  serve: [
    {
      id: 'needs',
      label: 'Open Neighbor Needs',
      purpose: 'Pick up a practical favor that fits your week—from 15-minute errands on your drive home to Saturday yard help.'
    },
    {
      id: 'gear',
      label: 'Tools & Neighbor Sharing',
      purpose: 'Borrow equipment from the church tool shed, pass along free household items, post a small wish, or split bulk staples.'
    },
    {
      id: 'services',
      label: 'Skills, Trades & Advice',
      purpose: 'Ask a trusted church pro a 20-minute question, review a confusing bill before signing, or explore career shadowing.'
    }
  ],
  gather: [
    { id: 'tables', label: 'Tables', purpose: 'Pull up a chair for coffee, a walking group, or a casual supper.' },
    { id: 'tides', label: 'Meal & Care Trains', purpose: '14-day meal and practical recovery calendars for church families.' },
    { id: 'sunday', label: 'This Sunday', purpose: 'Meet a friendly host at the door, share a ride, or find quiet seating.' },
    { id: 'circles', label: '1-on-1 & Neighbors', purpose: '1-on-1 mentoring, parent bridges, block kits, and answered prayer.' }
  ],
  mycare: [
    {
      id: 'card',
      label: 'My Pace & How I Help',
      purpose: 'Share how your household enjoys helping—and how neighbors can best support you when a heavy week hits.'
    },
    {
      id: 'boundaries',
      label: 'Privacy, Alerts & Readiness',
      purpose: 'Choose how often we message you, protect your rest day and sleep hours, manage privacy shields, or export your data.'
    },
    {
      id: 'growth',
      label: 'Faith & Weekly Walk',
      purpose: 'Read pastor-chosen encouragement for hard seasons, prepare your private household binder, and walk alongside a mentor.'
    }
  ]
};

export const NESTED_RAIL_SECTIONS = {
  l1: [
    {
      tabId: 'home',
      icon: '🏠',
      label: 'Porch',
      anchors: []
    },
    {
      tabId: 'serve',
      icon: '🤝',
      label: 'Pitch In',
      anchors: [
        { id: 'l1-serve-needs', sub: 'needs', label: 'Open Neighbor Needs' },
        { id: 'l1-serve-gear', sub: 'gear', label: 'Tools & Neighbor Sharing' },
        { id: 'l1-serve-services', sub: 'services', label: 'Skills, Trades & Advice' }
      ]
    },
    {
      tabId: 'gather',
      icon: '🍲',
      label: 'Together',
      anchors: [
        { id: 'l1-gather-weekend', sub: 'tables', label: 'Tables' },
        { id: 'l1-gather-groups', sub: 'tides', label: 'Meal & Care Trains' },
        { id: 'l1-gather-sunday', sub: 'sunday', label: 'This Sunday' },
        { id: 'l1-gather-bridges', sub: 'circles', label: '1-on-1 & Neighbors' }
      ]
    },
    {
      tabId: 'mycare',
      icon: '💛',
      label: 'My House',
      anchors: [
        { id: 'l1-mycare-card', sub: 'card', label: 'My Pace & How I Help' },
        { id: 'l1-mycare-boundaries', sub: 'boundaries', label: 'Privacy, Alerts & Readiness' },
        { id: 'l1-mycare-growth', sub: 'growth', label: 'Faith & Weekly Walk' }
      ]
    }
  ],
  l15: [
    {
      tabId: 'queue',
      icon: '🗓',
      label: 'My Assigned Households',
      anchors: [
        { id: 'l15-starters', label: 'Active Households & Continuity', matchText: 'Starter' },
        { id: 'l15-anchors', label: 'Milestone & Tender-Date Check-Ins', matchText: '30' },
        { id: 'l15-discharge', label: 'Hospital Recovery & Holiday Care', matchText: 'Hospital' }
      ]
    },
    {
      tabId: 'kit',
      icon: '📋',
      label: 'Visit & Check-In Tools',
      anchors: [
        { id: 'l15-pocket', label: 'Pocket Visit Guide & Safety Steps', matchText: 'Pocket' },
        { id: 'l15-handoff', label: 'Ask My Coach & Walking Partner', matchText: 'Walking Partner' }
      ]
    },
    {
      tabId: 'residency',
      icon: '🌱',
      label: 'First 90 Days Path',
      anchors: [
        { id: 'l15-residency', label: 'Step-by-Step Helper Path', matchText: 'Residency' },
        { id: 'l15-coach', label: 'Ride-Along Visit Notes', matchText: 'Observed' }
      ]
    },
    {
      tabId: 'academy',
      icon: '🎓',
      label: '5-Minute Practice',
      anchors: [
        { id: 'l15-drills', label: '5-Minute Real-Life Scenarios', matchText: 'Scenario' },
        { id: 'l15-courses', label: 'Core Care Foundations', matchText: 'Core' }
      ]
    }
  ],
  l2: [
    {
      tabId: 'active',
      icon: '🚨',
      label: 'Needs Attention',
      anchors: [
        { id: 'l2-queue', label: 'Open Care Requests & Backups', matchText: 'Queue' },
        { id: 'l2-guest-bridge', label: 'Newcomer & First-90-Days Welcome', matchText: 'Welcome' },
        { id: 'l2-valley', label: 'Walked-This-Road Introductions', matchText: 'Bridge' },
        { id: 'l2-safety-flags', label: 'Follow-Up Notes & Safety Review', matchText: 'Follow' }
      ]
    },
    {
      tabId: 'fieldops',
      icon: '📅',
      label: 'Teams & Weekend Teams',
      anchors: [
        { id: 'l2-shuffler', label: 'Weekend & Team Coverage', matchText: 'Coverage' },
        { id: 'l2-huddle', label: '10-Minute Team Huddle & Exit Hosts', matchText: 'Huddle' },
        { id: 'l2-manual', label: 'Care Team Field Manual', matchText: 'Manual' }
      ]
    },
    {
      tabId: 'carefund',
      icon: '💛',
      label: 'Relief & Safety',
      anchors: [
        { id: 'l2-vault', label: 'Direct Vendor Relief & Counseling Aid', matchText: 'Vault' },
        { id: 'l2-screening', label: 'Volunteer Screening & Renewal Radar', matchText: 'Screening' },
        { id: 'l2-safety-team', label: 'Sunday Safety & Lobby Check-In', matchText: 'Safety' }
      ]
    },
    {
      tabId: 'drift',
      icon: '🧭',
      label: 'Care Watch & Visits',
      anchors: [
        { id: 'l2-visit-loops', label: 'Hospital & Homebound Visit Schedule', matchText: 'Visit' },
        { id: 'l2-pray-today', label: 'Today’s Household Prayer Focus', matchText: 'Pray' },
        { id: 'l2-drift', label: 'Quiet Reconnection Check-Ins', matchText: 'Watch' },
        { id: 'l2-cues', label: 'Helper Notes & Season Transitions', matchText: 'Continuity' }
      ]
    }
  ],
  l3: [
    {
      tabId: 'overview',
      icon: '🩺',
      label: 'Pastor Home',
      anchors: [
        { id: 'l3-tile-clergy-inbox', label: 'Private Pastor Notes', matchText: 'Notes' },
        { id: 'l3-watch', label: 'Shepherd’s Watch Check-Ins', matchText: 'Drift' },
        { id: 'l3-care-story-and-blindspots', label: 'Hospital Walk-In Care Briefs', matchText: 'Briefs' },
        { id: 'l3-beyond-walls-flock-pantry', label: 'Homebound & Care-Center Card Sheet', matchText: 'Homebound' }
      ]
    },
    {
      tabId: 'mission',
      icon: '🗺️',
      label: 'Map & Weather',
      anchors: [
        { id: 'l3-map', label: 'Interactive Neighborhood Map', matchText: 'Map' },
        { id: 'l3-scouts', label: 'Area Care Leads', matchText: 'Leads' },
        { id: 'l3-waves', label: '3-Wave Storm Response', matchText: 'Storm' },
        { id: 'l3-rollcall', label: 'Weather Outage Roll Call', matchText: 'Weather' }
      ]
    },
    {
      tabId: 'outreach',
      icon: '⛪',
      label: 'Sunday & Bridges',
      anchors: [
        { id: 'l3-tile-sunday-slide', label: 'Sunday Slide & Pew Cards', matchText: 'Sunday' },
        { id: 'l3-playbooks', label: 'Pastor Voice & Faith Shelf', matchText: 'Voice' },
        { id: 'l3-hubs', label: 'School & Foster Bridge', matchText: 'School' },
        { id: 'l3-calendar', label: '12-Month Care Planner', matchText: 'Planner' }
      ]
    },
    {
      tabId: 'board',
      icon: '🏛️',
      label: 'Team & Board',
      anchors: [
        { id: 'l3-tile-involvement-dial', label: 'Pastor Care Control Dial', matchText: 'Control' },
        { id: 'l3-pulse', label: 'On-Call & Staff Rest Shield', matchText: 'Rest' },
        { id: 'l3-seven-role-analytics', label: '7-Role Ministry Health', matchText: 'Health' },
        { id: 'l3-tile-trust-billing', label: 'Elder Board Trust Pack', matchText: 'Board' }
      ]
    },
    {
      tabId: 'setup',
      icon: '🚀',
      label: 'Launchpad & Setup',
      anchors: [
        { id: 'l3-launch-studio', label: 'Splice Launchpad Rollout', matchText: 'Launchpad' },
        { id: 'l3-multisite', label: 'Add Care Tab to Church App', matchText: 'App' },
        { id: 'l3-tile-capabilities', label: 'Care Category Switches', matchText: 'Switches' },
        { id: 'l3-governance', label: 'Team Keys & Building QRs', matchText: 'Keys' }
      ]
    }
  ]
};

/**
 * Preserved canonical ledger navPath tokens for mechanical tests/verify-ledger.mjs verification.
 * User-facing UI always reads `displayGroup` and `label` so zero internal path jargon leaks to screens.
 */
export const LEGACY_CANONICAL_NAV_PATHS = Object.freeze([
  'L3 > Mission Field Map',
  'L1 > My Care & Growth > My Care Card',
  'L1 > My Care & Growth > Alerts & Boundaries',
  'L1 > My Care & Growth > Resiliency & Growth',
  'L1 > People & Groups > This Weekend',
  'L2 > Shift Shuffler & Field Ops',
  'L3 > Church Setup & Governance',
  'L3 > Overview & Health',
  'Ring 2 > Post-Help Check-Out'
]);

/**
 * Canonical 3-Ring Registry:
 * Ring 1 = Permanent Everyday Navigation
 * Ring 2 = Contextual Trigger (surfaces only when real-world event occurs)
 * Ring 3 = Church Capability / Governance Switch
 */
export const NAV_MANIFEST = [
  // Ring 1 — Member Everyday Doors
  {
    id: 'nav_l1_home',
    ring: 1,
    layer: 'l1',
    tab: 'home',
    path: 'L1 > Home & Help',
    displayGroup: 'Porch',
    label: 'Home — Meals, Rides, Prayer & Good News',
    keywords: 'home help prayer good news answered pastor crisis care progress this week calendar',
    action: { type: 'layer', layer: 'l1', tab: 'home' }
  },
  {
    id: 'nav_l1_serve_needs',
    ring: 1,
    layer: 'l1',
    tab: 'serve',
    sub: 'needs',
    path: 'L1 > Serve & Share > Needs & Favors',
    displayGroup: 'Pitch In',
    label: 'Open Neighbor Needs — Pick Up a Practical Favor',
    keywords: 'serve favors 15 minute errands from home kid friendly saturday yard snow rides buddy',
    action: { type: 'layer', layer: 'l1', tab: 'serve', sub: 'needs' }
  },
  {
    id: 'nav_l1_serve_gear',
    ring: 1,
    layer: 'l1',
    tab: 'serve',
    sub: 'gear',
    path: 'L1 > Serve & Share > Tools & Free Gear',
    displayGroup: 'Pitch In',
    label: 'Tools & Neighbor Sharing — Shed, Free Items & Small Wishes',
    keywords: 'tool shed borrow snowblower ramp free items wishes bulk buy food rescue errand radar',
    action: { type: 'layer', layer: 'l1', tab: 'serve', sub: 'gear' }
  },
  {
    id: 'nav_l1_serve_services',
    ring: 1,
    layer: 'l1',
    tab: 'serve',
    sub: 'services',
    path: 'L1 > Serve & Share > Services & Ask-a-Pro',
    displayGroup: 'Pitch In',
    label: 'Skills, Trades & Advice — Ask a Pro or Check a Contract',
    keywords: 'skills trusted trades ask a pro scam shield before you sign career shadowing babysitting',
    action: { type: 'layer', layer: 'l1', tab: 'serve', sub: 'services' }
  },
  {
    id: 'nav_l1_gather_weekend',
    ring: 1,
    layer: 'l1',
    tab: 'gather',
    sub: 'weekend',
    path: 'L1 > People & Groups > This Weekend',
    displayGroup: 'Together',
    label: 'This Weekend & Family Care Pages',
    keywords: 'sunday visit walk in with me open seat carpool family care pages meals surgery new baby',
    action: { type: 'layer', layer: 'l1', tab: 'gather', sub: 'weekend' }
  },
  {
    id: 'nav_l1_gather_groups',
    ring: 1,
    layer: 'l1',
    tab: 'gather',
    sub: 'groups',
    path: 'L1 > People & Groups > Groups & Tables',
    displayGroup: 'Together',
    label: 'Shared Meals & Small Groups',
    keywords: 'shared dinner table small groups life groups drop in phone free analog evening',
    action: { type: 'layer', layer: 'l1', tab: 'gather', sub: 'groups' }
  },
  {
    id: 'nav_l1_gather_bridges',
    ring: 1,
    layer: 'l1',
    tab: 'gather',
    sub: 'bridges',
    path: 'L1 > People & Groups > Connections & Youth',
    displayGroup: 'Together',
    label: 'Circles, Family Back-Up Pods, Prayer Walks & Good News',
    keywords: 'family backup circle bonus grandparent living saints job transition young adults prayer walk good news',
    action: { type: 'layer', layer: 'l1', tab: 'gather', sub: 'bridges' }
  },
  {
    id: 'nav_l1_mycare_card',
    ring: 1,
    layer: 'l1',
    tab: 'mycare',
    sub: 'card',
    path: 'L1 > My Care & Growth > My Care Card',
    displayGroup: 'My House',
    label: 'My House & Serve Card — Skills, Porch Preferences & Pace',
    keywords: 'my care card 7 decks skills tools languages hospitality hard roads how this week feels',
    action: { type: 'layer', layer: 'l1', tab: 'mycare', sub: 'card' }
  },
  {
    id: 'nav_l1_mycare_bounds',
    ring: 1,
    layer: 'l1',
    tab: 'mycare',
    sub: 'boundaries',
    path: 'L1 > My Care & Growth > Alerts & Boundaries',
    displayGroup: 'My House',
    label: 'Quiet Hours, Texts & Privacy Controls',
    keywords: 'messages how often quiet hours rest day sabbath quiet week privacy download delete leave cleanly',
    action: { type: 'layer', layer: 'l1', tab: 'mycare', sub: 'boundaries' }
  },
  {
    id: 'nav_l1_mycare_growth',
    ring: 1,
    layer: 'l1',
    tab: 'mycare',
    sub: 'growth',
    path: 'L1 > My Care & Growth > Resiliency & Growth',
    displayGroup: 'My House',
    label: 'Faith Shelf, Mentoring & Household Peace-of-Mind Binder',
    keywords: 'faith shelf scripture prayer pause mentoring storm ready emergency fridge binder legacy wishes',
    action: { type: 'layer', layer: 'l1', tab: 'mycare', sub: 'growth' }
  },

  {
    id: 'nav_l1_gather_friendships',
    ring: 1,
    layer: 'l1',
    tab: 'gather',
    sub: 'weekend',
    path: 'L1 > Together > Common Ground & Kids Parent Bridge',
    displayGroup: 'Together',
    label: 'Common-Ground Friendships, 30-Min Hangouts & Sunday School Parent Bridge',
    keywords: 'friends friendship common ground compatible kids sunday school youth class mom dad parent coffee playground dog walk veteran',
    action: { type: 'layer', layer: 'l1', tab: 'gather', sub: 'weekend', anchor: 'l1-gather-friendships' }
  },

  // Ring 1 — L1.5 / L2 / L3 Primary & Nested Destinations
  {
    id: 'nav_l15_queue',
    ring: 1,
    layer: 'l15',
    tab: 'queue',
    path: 'L1.5 > My Care Queue',
    displayGroup: 'Pitch In \u00B7 Care Helper',
    label: 'My Assigned Households & Follow-Up Check-Ins',
    keywords: 'care helper assigned households continuity tender dates hospital check in visit card',
    action: { type: 'layer', layer: 'l15', tab: 'queue' }
  },
  {
    id: 'nav_l15_academy',
    ring: 1,
    layer: 'l15',
    tab: 'academy',
    path: 'L1.5 > Academy & Drills',
    displayGroup: 'Pitch In \u00B7 Care Helper',
    label: '5-Minute Practice — 5-Minute Real-Life Care Scenarios',
    keywords: 'ready table practice scenarios training huddle',
    action: { type: 'layer', layer: 'l15', tab: 'academy' }
  },
  {
    id: 'nav_l2_active',
    ring: 1,
    layer: 'l2',
    tab: 'active',
    path: 'L2 > Active Care & Triage',
    displayGroup: 'Care Team',
    label: 'Needs Attention Now — Open Care & Newcomer Follow-Up',
    keywords: 'needs attention triage active care newcomer welcome sponsor unclaimed follow up',
    action: { type: 'layer', layer: 'l2', tab: 'active' }
  },
  {
    id: 'nav_l2_visit_loops',
    ring: 1,
    layer: 'l2',
    tab: 'drift',
    anchor: 'l2-visit-loops',
    path: 'L2 > Care Watch & Visit Loops',
    displayGroup: 'Care Team',
    label: 'Hospital & Homebound Visits + Quiet Reconnection',
    keywords: 'visits hospital homebound daily prayer reconnection care story',
    action: { type: 'layer', layer: 'l2', tab: 'drift', anchor: 'l2-visit-loops' }
  },
  {
    id: 'nav_l2_shuffler',
    ring: 1,
    layer: 'l2',
    tab: 'fieldops',
    anchor: 'l2-shuffler',
    path: 'L2 > Shift Shuffler & Field Ops',
    displayGroup: 'Care Team',
    label: 'Neighborhood Care Teams & Weekend Team Coverage',
    keywords: 'neighborhood squads weekend team coverage backup helper swap exit hospitality',
    action: { type: 'layer', layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler' }
  },
  {
    id: 'nav_l2_carefund',
    ring: 1,
    layer: 'l2',
    tab: 'carefund',
    path: 'L2 > Benevolence & Safety Ops',
    displayGroup: 'Care Team',
    label: 'Care Fund Vault, Direct Vendor Relief & Volunteer Screening',
    keywords: 'care fund benevolence vouchers counseling scholarship irs 1099 volunteer screening',
    action: { type: 'layer', layer: 'l2', tab: 'carefund' }
  },
  {
    id: 'nav_l3_overview',
    ring: 1,
    layer: 'l3',
    tab: 'overview',
    path: 'L3 > Overview & Health',
    displayGroup: 'Pastor & Elders',
    label: 'Pastor Home — Monday 3-2-1 Shortlist & Monthly Pulse',
    keywords: 'pastor home monday 3-2-1 shortlist on call delegation sabbath monthly pulse elder digest',
    action: { type: 'layer', layer: 'l3', tab: 'overview' }
  },
  {
    id: 'nav_l3_mission',
    ring: 1,
    layer: 'l3',
    tab: 'mission',
    path: 'L3 > Mission Field Map',
    displayGroup: 'Pastor & Elders',
    label: 'Community Map — Local Landmarks, Care Leads & Partners',
    keywords: 'community map local landmarks schools senior living neighborhood care leads planner storm pack',
    action: { type: 'layer', layer: 'l3', tab: 'mission' }
  },
  {
    id: 'nav_l3_outreach',
    ring: 1,
    layer: 'l3',
    tab: 'outreach',
    path: 'L3 > Outreach & Equip',
    displayGroup: 'Pastor & Elders',
    label: 'Outreach Planner, Pastor Voice & Neighboring Churches',
    keywords: 'outreach calendar pastor voice faith shelf neighboring churches relocation relay print cards',
    action: { type: 'layer', layer: 'l3', tab: 'outreach' }
  },
  {
    id: 'nav_l3_setup',
    ring: 3,
    layer: 'l3',
    tab: 'setup',
    path: 'L3 > Church Setup & Governance',
    displayGroup: 'Pastor & Elders',
    label: 'Church Setup, Add Care Tab Guides & Role Permissions',
    keywords: 'church setup quiet seed add care tab planning center subsplash tithely calendar sync roles',
    action: { type: 'layer', layer: 'l3', tab: 'setup' }
  },

  // Ring 2 — Contextual Triggers (Zero Permanent Menu Chrome; Verified by Host Wiring)
  { id: 'nav_r2_post_help', ring: 2, layer: 'l1', path: 'Ring 2 > Post-Help Check-Out', triggerHost: 'js/layers/l1-post-help.js', label: 'Warm Care Follow-Up & Safety Flag' },
  { id: 'nav_r2_nearby_addon', ring: 2, layer: 'l1', path: 'Ring 2 > While You’re Nearby Add-On', triggerHost: 'js/layers/l1-service-sync.js', label: 'While You’re Nearby Privacy-Shielded Add-On Matcher' },
  { id: 'nav_r2_prayer_first', ring: 2, layer: 'l1', path: 'Ring 2 > Intercessory Prayer First', triggerHost: 'js/layers/l1-member.js', label: 'Auto Prayer Watch on Crisis & Private Pastor Talk' },
  { id: 'nav_r2_hold_hope', ring: 2, layer: 'l1', path: 'Ring 2 > Hold Onto Hope Drawer', triggerHost: 'js/layers/l1-resiliency.js', label: 'Hold Onto Hope Crisis Scripture & Walked-This-Road' },
  { id: 'nav_r2_hospital_sheet', ring: 2, layer: 'l1', path: 'Ring 2 > Local Hospital Cheat Sheet', triggerHost: 'js/layers/l1-service-sync.js', label: 'Hospital Parking & Entrance Guide on Hospital Visits' },
  { id: 'nav_r2_roll_call', ring: 2, layer: 'l1', path: 'Ring 2 > Severe Weather Roll Call', triggerHost: 'js/layers/l1-resiliency.js', label: 'Severe Weather Safe / Need a Hand Check-In' },
  { id: 'nav_r2_empty_chair', ring: 2, layer: 'l15', path: 'Ring 2 > Empty Chair Holiday Radar', triggerHost: 'js/layers/l15-helper.js', label: 'Tender Dates & Pre-Holiday Care Reminder' },
  { id: 'nav_r2_wave_debrief', ring: 2, layer: 'l3', path: 'Ring 2 > 30-Sec Playbook Debrief', triggerHost: 'js/layers/l3-wave-mentor.js', label: 'Quick Post-Response Lesson Note' }
];

export const LEGACY_ROUTE_ALIASES = {
  village: { layer: 'l1', tab: 'gather', sub: 'bridges' },
  pods: { layer: 'l1', tab: 'gather', sub: 'bridges' },
  'good-news': { layer: 'l1', tab: 'gather', sub: 'bridges' },
  'open-table': { layer: 'l1', tab: 'gather', sub: 'groups' },
  'shared-table': { layer: 'l1', tab: 'gather', sub: 'groups' },
  shed: { layer: 'l1', tab: 'serve', sub: 'gear' },
  wishes: { layer: 'l1', tab: 'serve', sub: 'gear' },
  bulletin: { layer: 'l1', tab: 'serve', sub: 'services' },
  guild: { layer: 'l1', tab: 'serve', sub: 'services' },
  boundaries: { layer: 'l1', tab: 'mycare', sub: 'boundaries' },
  messages: { layer: 'l1', tab: 'mycare', sub: 'boundaries' },
  recon: { layer: 'l3', tab: 'mission', anchor: 'l3-scouts' },
  'care-leads': { layer: 'l3', tab: 'mission', anchor: 'l3-scouts' },
  waves: { layer: 'l3', tab: 'mission', anchor: 'l3-waves' },
  shelf: { layer: 'l1', tab: 'mycare', sub: 'growth' },
  mentoring: { layer: 'l1', tab: 'mycare', sub: 'growth' },
  shape: { layer: 'l1', tab: 'mycare', sub: 'growth' },
  'strengths-interests': { layer: 'l1', tab: 'mycare', sub: 'growth' },
  shuffler: { layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler' },
  coverage: { layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler' },
  squads: { layer: 'l2', tab: 'fieldops', anchor: 'l2-shuffler' },
  visitloops: { layer: 'l2', tab: 'drift', anchor: 'l2-visit-loops' },
  launchpad: { layer: 'l3', tab: 'setup', anchor: 'l3-launch-studio' },
  'care-tab': { layer: 'l3', tab: 'setup', anchor: 'l3-multisite' },
  'smart-tribes': { layer: 'l3', tab: 'setup', anchor: 'l3-launch-studio' },
  'about-church': { layer: 'l3', tab: 'setup', anchor: 'l3-launch-studio' }
};

export function getSearchableManifestEntries() {
  const authorized = new Set(getAuthorizedHats());
  return NAV_MANIFEST.filter(item => item.ring !== 2 && authorized.has(item.layer));
}

function _baseResolveLegacyAlias(slug) {
  const key = String(slug || '').trim().toLowerCase();
  return LEGACY_ROUTE_ALIASES[key] || null;
}

export function getSubPillsForTab(tabId) {
  return L1_SUB_PILLS[tabId] || [];
}

export function getNestedSectionsForLayer(layerId = state.layer) {
  return NESTED_RAIL_SECTIONS[layerId] || [  ,{
    id: 'nav_v293_interop_hub',
    ring: 1,
    path: 'Desk > Setup > App Connections',
    displayGroup: 'Desk · Setup',
    label: 'App Connections — Webhooks, .ics & Companion/Standalone Mode',
    keywords: 'app connections interop webhooks ics standalone companion planning center subsplash tithely',
    action: { type: 'layer', layer: 'l3', tab: 'setup' }
  },
  {
    id: 'nav_v294_sermon_street',
    ring: 1,
    path: 'Desk > Pastor Home > Sermon to Street',
    displayGroup: 'Desk · Pastor',
    label: 'Sermon to Street — Monday Neighbor Action Bridge',
    keywords: 'sermon to street monday steps preach action pitch in',
    action: { type: 'layer', layer: 'l3', tab: 'pastor' }
  },
  {
    id: 'nav_v294_civic_impact',
    ring: 1,
    path: 'Desk > Team & Board > Civic Impact Receipt',
    displayGroup: 'Desk · Board',
    label: 'Civic Impact Receipt — Zero-PII Quarterly Community Summary',
    keywords: 'civic impact receipt quarterly board summary meals rides',
    action: { type: 'layer', layer: 'l3', tab: 'board' }
  },
  {
    id: 'nav_v294_standalone_dir',
    ring: 1,
    path: 'Desk > Team & Board > Standalone Directory',
    displayGroup: 'Desk · Board',
    label: 'Standalone Directory — Households, Headcount Pulse & Small Groups',
    keywords: 'standalone directory households headcount pulse small groups',
    action: { type: 'layer', layer: 'l3', tab: 'board' }
  },
  {
    id: 'nav_v295_moving_pass',
    ring: 1,
    path: 'My House > Warm Welcome Moving Pass',
    displayGroup: 'My House',
    label: 'Warm Welcome Moving Pass — 14-Day Relocation Introduction Code',
    keywords: 'moving pass relocation welcome new town new church',
    action: { type: 'space', space: 'my-household' }
  },
  {
    id: 'nav_v295_talk_prep',
    ring: 1,
    path: 'My House > Gentle & Honest Talk Prep',
    displayGroup: 'My House',
    label: 'Gentle & Honest Talk Prep — Private Local-Only Conversation Scratchpad',
    keywords: 'gentle honest talk prep conflict conversation private local',
    action: { type: 'space', space: 'my-household' }
  },
  {
    id: 'nav_v295_care_circle',
    ring: 1,
    path: 'Desk > Team & Board > Neighboring Care Circle',
    displayGroup: 'Desk · Board',
    label: 'Neighboring Care Circle — Local Pastor Overflow & Weekend On-Call Swap',
    keywords: 'neighboring care circle pastor coalition on-call swap overflow',
    action: { type: 'layer', layer: 'l3', tab: 'board' }
  },
  {
    id: 'nav_v295_unseen_pulse',
    ring: 1,
    path: 'Desk > Pastor Home > Unseen Neighbors Pulse',
    displayGroup: 'Desk · Pastor',
    label: 'Unseen Neighbors Pulse — Optional Monday Quiet-Area Contrast',
    keywords: 'unseen neighbors pulse quiet area homebound monday reminder',
    action: { type: 'layer', layer: 'l3', tab: 'pastor' }
  },
  {
    id: 'nav_v302_care_transitions',
    ring: 1,
    path: 'Desk > Care Team > Hospital & Grief Transitions',
    displayGroup: 'Desk · Care',
    label: 'Hospital & Grief Transitions — 48-Hr Landing Strip, CARE-PASS & T-6 Rescue Bench',
    keywords: 'hospital discharge 48 hour landing strip day 16 second wind care pass rescue bench freezer cap',
    action: { type: 'layer', layer: 'l2', tab: 'drift' }
  },
  {
    id: 'nav_v302_dignity_guard',
    ring: 1,
    path: 'Desk > Pastor Home > Deceased-Member Dignity Guard',
    displayGroup: 'Desk · Pastor',
    label: 'Deceased-Member Dignity Guard — Silence Automated Birthday & Rota Prompts',
    keywords: 'deceased bereavement dignity guard memorial silence automated reminders tender date',
    action: { type: 'layer', layer: 'l3', tab: 'pastor' }
  },
  {
    id: 'nav_v302_paper_print',
    ring: 1,
    path: 'Desk > Setup & Keys > Print Kits & Landlines',
    displayGroup: 'Desk · Setup',
    label: 'Print Kits & Landlines — Avery 5160/5371 Labels, 6-Card Pew Snaps & Reply DONE Bridge',
    keywords: 'avery 5160 5371 print labels pocket cards pew snaps landline flip phone reply done email',
    action: { type: 'layer', layer: 'l3', tab: 'setup' }
  },
  {
    id: 'nav_v302_concentric_rings',
    ring: 1,
    path: 'Desk > Care Team > Neighborhood Care Rings',
    displayGroup: 'Desk · Care',
    label: 'Neighborhood Care Rings — 4 Concentric Support Circles (Inner Circle to Community Bridges)',
    keywords: 'concentric rings buurtzorg neighborhood care circle inner circle street neighbors community bridges',
    action: { type: 'layer', layer: 'l2', tab: 'drift' }
  },
  {
    id: 'nav_v303_popup_porch',
    ring: 1,
    path: 'Desk > Setup & Keys > Emergency Porch & Offline Sync',
    displayGroup: 'Desk · Setup',
    label: '60-Second Emergency Pop-Up Porch & Live Edge Share Cards',
    keywords: 'emergency popup porch storm power outage opengraph share card crisis',
    action: { type: 'layer', layer: 'l3', tab: 'setup' }
  },
  {
    id: 'nav_v303_fountain_sync',
    ring: 1,
    path: 'Desk > Care Team > Air-Gapped Offline Disaster Sync',
    displayGroup: 'Desk · Care',
    label: 'Air-Gapped Offline Disaster Sync & On-Device Browser Translator',
    keywords: 'fountain code qr offline disaster sync air gapped translator language',
    action: { type: 'layer', layer: 'l2', tab: 'fieldops' }
  },
  {
    id: 'nav_v303_crypto_trust',
    ring: 1,
    path: 'Desk > Setup & Keys > Security & Trust Vault',
    displayGroup: 'Desk · Setup',
    label: 'Security & Trust Vault — Sealed Pastor Notes, DBSC Hardware Locks & Privacy Pass',
    keywords: 'security trust vault post quantum ml-kem x25519 sealed pastor notes dbsc tpm privacy pass',
    action: { type: 'layer', layer: 'l3', tab: 'setup' }
  },
  {
    id: 'nav_v303_screening_vc',
    ring: 1,
    path: 'Desk > Setup & Keys > Portable Volunteer Screening Passes',
    displayGroup: 'Desk · Setup',
    label: 'Portable Volunteer Screening Passes — W3C Selective-Disclosure SD-JWT',
    keywords: 'volunteer screening pass sd-jwt digital credentials background check portable',
    action: { type: 'layer', layer: 'l3', tab: 'setup' }
  },
  {
    id: 'nav_v303_wallet_pass',
    ring: 1,
    path: 'Desk > Setup & Keys > Wallet Care Passes',
    displayGroup: 'Desk · Setup',
    label: 'Wallet Care Passes — Apple & Google Wallet Lock-Screen Care Porch Cards',
    keywords: 'apple wallet google wallet pkpass dynamic care pass lock screen qr card',
    action: { type: 'layer', layer: 'l3', tab: 'setup' }
  }
];
}
export function resolveLegacyAlias(slug) {
  const hit = _baseResolveLegacyAlias(slug);
  if (hit) return hit;
  return resolveUnifiedRoute(slug);
}
