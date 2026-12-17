/**
 * Splice™ v24.1.0 — "Fixed Porch, Infinite Pantry" 0-Pixel Capability Registry, 6/3/1 Slot-Budget Engine
 * & 7-Role + New-vs.-Veteran Pastoral Analytics Models (Zero Individual Donor/Attendance Surveillance).
 * Tier-2 Service Module (imports strictly from ./zip-climate-resolver.js — Gate 6 DAG compliant).
 */
import { resolvePostalToRegionAndPlaybooks } from './zip-climate-resolver.js';

export const SLOT_BUDGET_CEILING = Object.freeze({
  focalActions: 1,
  activeContextualCards: 3,
  pantryDrawers: 1
});

export const DORMANT_CAPABILITY_PANTRY = Object.freeze([
  { id: 'cap_milkrun_loop', space: 'pitchin', title: '35-Min Nearby Errand Loop', minScale: 45, triggers: ['Saturday', 'multiple_open_needs'] },
  { id: 'cap_homework_tables', space: 'pitchin', title: 'Two-Adult Supervised Study Table', minScale: 45, triggers: ['school_year', 'solo_parent'] },
  { id: 'cap_pitcrew_blitz', space: 'pitchin', title: '60-Min Home & Car Blitz', minScale: 45, triggers: ['seasonal_turn', 'solo_parent', 'senior'] },
  { id: 'cap_surplus_pool', space: 'pitchin', title: 'Dignity Seasonal Coat & Gear Pool', minScale: 45, triggers: ['winter', 'back_to_school'] },
  { id: 'cap_blind_table', space: 'together', title: 'Blind-Table 4–6 Matchmaker', minScale: 80, triggers: ['newcomer_assimilation', 'weekend'] },
  { id: 'cap_sensory_passport', space: 'together', title: 'Sunday Sensory Quiet-Entry Cue', minScale: 45, triggers: ['sunday', 'neuro_family'] },
  { id: 'cap_screened_respite', space: 'together', title: '2-Hour Screened Caregiver Breather', minScale: 80, triggers: ['caregiver_fatigue'] },
  { id: 'cap_vendor_verify', space: 'desk', title: '20-Min Direct Vendor Bill-Verify', minScale: 45, triggers: ['utility_or_rent_aid'] },
  { id: 'cap_building_qr_vault', space: 'desk', title: 'Building Shutoff & Boiler-Room QR', minScale: 45, triggers: ['facilities', 'winter_freeze'] },
  { id: 'cap_kiosk_tablet', space: 'desk', title: 'Fellowship-Hall Shared Tablet Kiosk', minScale: 80, triggers: ['sunday_lobby'] }
]);

export function queryActivePantryCapabilities({
  space = 'porch',
  memberCount = 180,
  plainWordsQuery = '',
  postalCode = '55101'
} = {}) {
  const region = resolvePostalToRegionAndPlaybooks(postalCode);
  const q = String(plainWordsQuery || '').trim().toLowerCase();
  const matched = DORMANT_CAPABILITY_PANTRY.filter(c => {
    if (space && c.space !== space && !q) return false;
    if (Number(memberCount || 180) < c.minScale && !q) return false;
    if (q) return c.title.toLowerCase().includes(q) || c.triggers.some(t => t.includes(q));
    return true;
  });
  return {
    region,
    visibleActive: matched.slice(0, SLOT_BUDGET_CEILING.activeContextualCards),
    dormantPantry: matched.slice(SLOT_BUDGET_CEILING.activeContextualCards),
    dormantZeroPixelCount: Math.max(0, DORMANT_CAPABILITY_PANTRY.length - Math.min(matched.length, SLOT_BUDGET_CEILING.activeContextualCards))
  };
}

export const SEVEN_PASTORAL_ANALYTICS_ROLES = Object.freeze([
  {
    id: 'lead_solo_pastor',
    label: '1. Lead / Solo Pastor',
    headline: 'Flock Coverage & Healthy Load Sharing',
    series13w: [72, 74, 76, 75, 79, 82, 84, 83, 86, 88, 89, 91, 93],
    primaryStat: '93% Neighbor Needs Covered',
    secondaryStat: '34% of Households Active (Up from 14%)',
    coachTakeaway: 'Healthy load balance: helpers are rotating cleanly rather than burning out the same 10% of regulars.',
    coachFiveMinAction: 'Send 1 personal thank-you text to your 2 newest first-time meal helpers before Sunday.',
    boardSummaryLine: '93% of practical care requests covered within 24 hours across 34% active household participation (zero burnout alerts).'
  },
  {
    id: 'executive_ops',
    label: '2. Executive Pastor (XP)',
    headline: 'Response Windows & Rest-Shield Health',
    series13w: [81, 82, 85, 84, 87, 89, 90, 91, 92, 94, 94, 95, 96],
    primaryStat: '96% Within Response Goal',
    secondaryStat: '100% Screening & Rest Breathers Current',
    coachTakeaway: 'Crisis (<15m), Pastor (<4h), and Favor (<24h) response windows are holding green with 4 helpers on automatic 7-day rest.',
    coachFiveMinAction: 'Renew 1 upcoming 30-day volunteer screening reminder in Squads & Screening.',
    boardSummaryLine: '96% on-time care response; 100% active youth/respite screening parity; automatic 7-day volunteer rest breathers active.'
  },
  {
    id: 'care_visitation',
    label: '3. Care & Visitation Pastor',
    headline: 'Week-2 Recovery Dip & Grief Continuity',
    series13w: [58, 60, 64, 67, 70, 72, 75, 78, 80, 82, 85, 86, 88],
    primaryStat: '88% Week-2 & Day-30 Follow-Through',
    secondaryStat: '3 Households in Active Care Tides',
    coachTakeaway: 'Support usually drops off on Days 8–21 after hospital discharge; 1 recovering household has 2 open dinner spots next Tuesday/Thursday.',
    coachFiveMinAction: 'Drop the 3-tap Care Tide reminder into your corridor squad so Week-2 meals fill before Friday.',
    boardSummaryLine: '88% longitudinal 30/60/90-day post-crisis follow-through; 3 households currently wrapped in multi-day Care Tides.'
  },
  {
    id: 'nextgen_family',
    label: '4. Kids & Youth (NextGen)',
    headline: 'Solo-Parent Backup & Childcare Clarity',
    series13w: [45, 48, 52, 55, 60, 64, 68, 72, 75, 79, 82, 85, 89],
    primaryStat: '89% Gatherings Have Kids-Care Clarity',
    secondaryStat: '11 Homework Table & Blitz Touches',
    coachTakeaway: 'Explicit Kid-Friendly / Screened Kids Care badges lifted young-family & solo-parent RSVP participation by 31%.',
    coachFiveMinAction: 'Confirm 2 screened co-hosts for Wednesday evening’s open-room Homework & Reading Table.',
    boardSummaryLine: '100% Two-Adult open-room compliance across youth study tables; 89% of church gatherings badged for childcare clarity.'
  },
  {
    id: 'groups_hospitality',
    label: '5. Groups & Hospitality',
    headline: 'Newcomer Third-Sunday Bridge & Tables',
    series13w: [50, 52, 54, 58, 61, 63, 67, 70, 73, 76, 78, 81, 84],
    primaryStat: '84% Guests Invited to a Table in 21 Days',
    secondaryStat: '1 Corridor Needs a Saturday Coffee Host',
    coachTakeaway: '2 newer households attended twice this month without joining a Shared Table yet — warm casual coffee beats formal group sign-ups.',
    coachFiveMinAction: 'Seat those 2 newer households into Sunday’s 5-person Blind-Table Lunch match.',
    boardSummaryLine: '84% newcomer-to-table bridge velocity within 21 days under the 30-Day No-Ask Welcome Promise.'
  },
  {
    id: 'deacons_facilities',
    label: '6. Deacons, Care Fund & Building',
    headline: '20-Min Direct Vendor Aid & Facility Readiness',
    series13w: [62, 65, 68, 71, 74, 77, 80, 84, 86, 89, 91, 93, 95],
    primaryStat: '22-Min Avg Vendor Bill Verification',
    secondaryStat: '100% Direct-to-Vendor · $2,000 W-9 Safe',
    coachTakeaway: 'Single-use vendor bill-verify links cut utility/rent relief turnaround from 6 days down to 22 minutes with full Two-Key Elder control.',
    coachFiveMinAction: 'Check quarterly HVAC filter & winter spigot QR checklist in Building Continuity Vault.',
    boardSummaryLine: '100% IRS Pub. 3833 direct-to-vendor benevolence compliance; $500+ Two-Key Elder co-sign and tamper-evident audit seal verified.'
  },
  {
    id: 'worship_comms',
    label: '7. Worship & Sunday Comms',
    headline: 'Sensory Welcome & Zero-PII Celebration',
    series13w: [60, 62, 65, 66, 69, 72, 74, 77, 79, 81, 84, 86, 88],
    primaryStat: '6 Families Using Quiet-Entry Passport',
    secondaryStat: '1920×1080 Sunday Slide Ready in 1 Tap',
    coachTakeaway: 'Sharing monthly aggregate care & answered-prayer counts on Sunday morning consistently sparks 3–4 new helpers each week.',
    coachFiveMinAction: 'Download this Sunday’s 1920×1080 Celebration Slide and paste the 3-line bulletin paragraph.',
    boardSummaryLine: 'Sensory-friendly Sunday quiet-entry active; weekly zero-PII congregation celebration slide & pew QR engagement steady.'
  }
]);

export function getRoleAnalyticsView(roleId = 'lead_solo_pastor') {
  return SEVEN_PASTORAL_ANALYTICS_ROLES.find(r => r.id === roleId) || SEVEN_PASTORAL_ANALYTICS_ROLES[0];
}