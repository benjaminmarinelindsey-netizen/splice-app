/**
 * Splice™ v24.0.2 — Wave 3 Milk-Run Multi-Stop Batcher, Offline SVG Invite Postcards,
 * Blind-Table 4-6 Matcher & Two-Adult Homework / Respite / Carpool Safety Validators.
 * Tier-2 Service Module (imports strictly from ../core/* and ./safety.js — Gate 6 DAG compliant).
 */
import { detectPeerOvershare, isVolunteerClearedForRole } from './safety.js';

export const POSTCARD_THEMES = Object.freeze({
  linen_coffee: { label: 'Sunday Linen & Coffee', bg: '#FAF6EE', accent: '#1B5E43', ink: '#1E2A23', badge: '#C9822B' },
  botanical_table: { label: 'Garden Supper Table', bg: '#F2F7F3', accent: '#276749', ink: '#1A2821', badge: '#B7791F' },
  campfire_porch: { label: 'Autumn Firepit & Porch', bg: '#FDF4EB', accent: '#9C4221', ink: '#2B1B12', badge: '#1B5E43' },
  winter_hearth: { label: 'Warm Winter Hearth', bg: '#F3F6FA', accent: '#2C5282', ink: '#1A2433', badge: '#B7791F' }
});

export const FIRST_FIVE_MINUTE_STARTERS = Object.freeze([
  'What is one small highlight from your week outside of work?',
  'What town or state did you grow up in, and what brought you to this area?',
  'If you suddenly had a completely free Saturday with zero chores, how would you spend it?'
]);

export const WALKING_PRAYER_ROUTES = Object.freeze([
  { id: 'rt_park_loop', title: '1.6-Mile Paved Park & Stroller Loop', grade: 'Flat Paved · Stroller & Wheelchair Friendly', mins: 32, trailhead: 'Central Park Pavilion Parking Lot (Public Hub)' },
  { id: 'rt_church_block', title: '0.9-Mile Sunday Morning Prayer Walk Around Church', grade: 'Sidewalks · Easy Pace', mins: 20, trailhead: 'Church Main Canopy Bench (Public Hub)' },
  { id: 'rt_river_path', title: '2.2-Mile Saturday Morning Coffee & Trail Loop', grade: 'Crushed Limestone · Dog-Friendly', mins: 42, trailhead: 'North Regional Trailhead Kiosk (Public Hub)' }
]);

function parseStopWindowSignature(item = {}) {
  const raw = String(item.window_label || item.dayTag || "flexible").toLowerCase();
  if (/anytime|flexible|porch cooler anytime/i.test(raw) && !/\b(sun|mon|tue|wed|thu|fri|sat|tomorrow|tonight|today)\b/i.test(raw)) {
    return { flexible: true, slotKey: "flexible", displayWindow: "Flexible Porch Drop" };
  }
  const dayMatch = raw.match(/\b(sun|mon|tue|wed|thu|fri|sat|today|tomorrow|tonight)\b/i);
  const day = dayMatch ? dayMatch[1].slice(0, 3).toLowerCase() : "day";
  const normalizedDay = day === "ton" ? "tod" : day;
  let part = "daytime";
  if (/morning|\bam\b|8:|9:|10:|11:/i.test(raw)) part = "morning";
  else if (/afternoon|12:|1:|2:|3:|4:/i.test(raw)) part = "afternoon";
  else if (/evening|night|\bpm\b|5:|6:|7:|8:/i.test(raw)) part = "evening";
  return { flexible: false, slotKey: `${normalizedDay}_${part}`, displayWindow: String(item.window_label || "Same Window") };
}

export function clusterNearbyMilkRunLoops(openNeeds = [], { defaultCorridor = 'Central Area' } = {}) {
  const eligible = (Array.isArray(openNeeds) ? openNeeds : []).filter(n => n && n.status === 'open' && (n.quick15 || !n.hazardous));
  if (eligible.length < 2) return [];
  const byCorridor = new Map();
  for (const item of eligible) {
    const area = String(item.corridor || item.area || defaultCorridor).trim();
    if (!byCorridor.has(area)) byCorridor.set(area, []);
    byCorridor.get(area).push({ item, sig: parseStopWindowSignature(item) });
  }
  const loops = [];
  for (const [corridor, entries] of byCorridor.entries()) {
    const flexPool = entries.filter(e => e.sig.flexible).map(e => e.item);
    const timedBuckets = new Map();
    for (const e of entries) {
      if (e.sig.flexible) continue;
      if (!timedBuckets.has(e.sig.slotKey)) timedBuckets.set(e.sig.slotKey, []);
      timedBuckets.get(e.sig.slotKey).push(e.item);
    }
    for (const [slotKey, stops] of timedBuckets.entries()) {
      const merged = [...stops];
      for (const fl of flexPool) {
        if (merged.length < 3 && !merged.includes(fl)) merged.push(fl);
      }
      if (merged.length >= 2) {
        const finalStops = merged.slice(0, 3);
        loops.push({
          key: `${corridor}::${slotKey}`,
          corridor,
          dayTag: slotKey,
          stops: finalStops,
          requiresDriving: finalStops.some(s => Boolean(s.requiresDriving || s.category === 'rides')),
          estMinutes: finalStops.length * 12 + 8
        });
      }
    }
    if (!loops.some(l => l.corridor === corridor) && flexPool.length >= 2) {
      const finalFlex = flexPool.slice(0, 3);
      loops.push({
        key: `${corridor}::flexible`,
        corridor,
        dayTag: 'flexible',
        stops: finalFlex,
        requiresDriving: finalFlex.some(s => Boolean(s.requiresDriving || s.category === 'rides')),
        estMinutes: finalFlex.length * 12 + 8
      });
    }
  }
  return loops;
}

export function validateTwoAdultHomeworkTable({ adultLeadOne = '', adultLeadTwo = '', locationType = 'church_open_room', childFullNameEntered = false } = {}) {
  if (childFullNameEntered) return { ok: false, error: 'coppa_no_child_full_names' };
  if (locationType === 'private_home_1on1') return { ok: false, error: 'two_adult_open_room_required' };
  if (!String(adultLeadOne || '').trim() || !String(adultLeadTwo || '').trim() || adultLeadOne.trim().toLowerCase() === adultLeadTwo.trim().toLowerCase()) {
    return { ok: false, error: 'two_distinct_screened_adults_required' };
  }
  return { ok: true };
}

export function validateSoloParentCarpoolBackup({ driverScreened = false, parentAuthorized = false, occupancyRule = 'two_youth_or_two_adults' } = {}) {
  if (!driverScreened) return { ok: false, error: 'driver_screening_required' };
  if (!parentAuthorized) return { ok: false, error: 'explicit_parent_authorization_required' };
  if (occupancyRule === 'one_adult_one_unrelated_minor') return { ok: false, error: 'prohibited_1on1_minor_transport' };
  return { ok: true };
}

export function canClaimScreenedRespiteShift(viewerLayer = 'l1', volunteerRecord = null) {
  if (viewerLayer === 'l2' || viewerLayer === 'l3' || viewerLayer === 'l15') return { ok: true };
  if (volunteerRecord && isVolunteerClearedForRole(volunteerRecord, 'respite')) return { ok: true };
  return { ok: false, error: 'screened_care_helper_required' };
}

const AMP = String.fromCharCode(38);
function escXml(str) {
  return String(str || '')
    .replaceAll(AMP, AMP + 'amp;')
    .replaceAll(String.fromCharCode(60), AMP + 'lt;')
    .replaceAll(String.fromCharCode(62), AMP + 'gt;')
    .replaceAll('\x22', AMP + 'quot;')
    .replaceAll('\x27', AMP + '#39;');
}

export function buildInvitePostcardSvgString({
  themeId = 'linen_coffee',
  churchName = 'Local Church',
  title = 'Sunday Coffee & Conversation',
  whenWhere = 'This Sunday 10:45 AM · Lobby Coffee Table',
  kidsCareBadge = 'Kid-Friendly · Bring the Kids'
} = {}) {
  const over = detectPeerOvershare(title + ' ' + whenWhere, { maxChars: 180 });
  const safeWhen = over.flagged ? 'Public Meeting Spot (Details Inside Care Porch)' : whenWhere;
  const th = POSTCARD_THEMES[themeId] || POSTCARD_THEMES.linen_coffee;
  const O = String.fromCharCode(60);
  const C = String.fromCharCode(62);
  return [
    O + 'svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360" role="img" aria-label="Gathering Invite Postcard"' + C,
    O + 'rect width="640" height="360" rx="24" fill="' + th.bg + '" stroke="' + th.accent + '" stroke-width="4"/' + C,
    O + 'rect x="28" y="26" width="248" height="32" rx="16" fill="' + th.accent + '"/' + C,
    O + 'text x="44" y="47" fill="#FFFFFF" font-family="Georgia, serif" font-size="14" font-weight="bold"' + C + escXml(churchName.slice(0, 30)) + O + '/text' + C,
    O + 'text x="32" y="112" fill="' + th.ink + '" font-family="Georgia, serif" font-size="27" font-weight="bold"' + C + escXml(title.slice(0, 38)) + O + '/text' + C,
    O + 'text x="32" y="158" fill="' + th.ink + '" font-family="system-ui, sans-serif" font-size="17"' + C + escXml(safeWhen.slice(0, 56)) + O + '/text' + C,
    O + 'rect x="32" y="196" width="310" height="36" rx="18" fill="' + th.badge + '"/' + C,
    O + 'text x="48" y="219" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="14" font-weight="bold"' + C + '✓ ' + escXml(kidsCareBadge.slice(0, 38)) + O + '/text' + C,
    O + 'text x="32" y="316" fill="' + th.accent + '" font-family="system-ui, sans-serif" font-size="14"' + C + 'Zero app download · Zero ads · RSVP in 1 tap on Splice' + O + '/text' + C,
    O + '/svg' + C
  ].join('');
}

export function assignBlindTableGroup({ socialEnergy = 'relaxed_small', dayChoice = 'Sun Lunch', kidsMode = 'adults_or_older' } = {}) {
  const spots = {
    'Sun Lunch': 'Local Corner Cafe — Reserved Back Table (12:00 PM)',
    'Sat Coffee': 'Main Street Bakery & Roasters — Patio Table (9:30 AM)',
    'Wed Supper': 'Church Fellowship Porch — Potluck Table 2 (6:00 PM)'
  };
  return {
    tableCode: 'TBL-' + socialEnergy.slice(0, 3).toUpperCase() + '-42',
    seatCount: 5,
    composition: '1 Long-Time Household + 1 Newer Household + Shared Schedule Fit (Zero Profile Browsing)',
    meetingSpot: spots[dayChoice] || spots['Sun Lunch'],
    kidsBadge: kidsMode === 'with_kids' ? '✓ Kid-Friendly Family Table' : 'Adults & Conversation Table',
    starters: [...FIRST_FIVE_MINUTE_STARTERS]
  };
}