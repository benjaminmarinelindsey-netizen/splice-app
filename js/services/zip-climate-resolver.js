/**
 * Splice™ v24.1.0 — Deterministic US 3-Digit ZIP Prefix (005-999) & Global Postcode -> State + Climate/Playbook Resolver
 * Tier-2 Service Module (0 upward imports — Gate 6 DAG & Gate 22 neutral geography compliant).
 */
export const CLIMATE_PLAYBOOK_PROFILES = Object.freeze({
  northern_winter_frost: {
    id: 'northern_winter_frost',
    label: 'Northern Winter, Ice-Out & Wildfire-Smoke Belt',
    topHazards: ['Ice & Snow Porch Steps', 'Emergency Furnace / Boiler Outage', 'Spring Thaw & Basement Sump', 'Summer PM2.5 Smoke HEPA Air'],
    seasonalShedItems: [
      { item: '2-Stage Snow Thrower or Wide Pusher & Pet-Safe Ice Melt', season: 'Winter Standby', need: 'Clears senior ramps before clinic rides' },
      { item: 'UL-Listed Oil-Filled Space Heaters (2) & CO Detector', season: 'Furnace Outage Bridge', need: 'Keeps pipes & bedrooms warm overnight' },
      { item: 'HEPA Air Purifier / MERV-13 Box-Fan Filter Kit', season: 'Wildfire Smoke Days', need: 'Protects asthma/COPD elders during high-AQI plumes' },
      { item: 'Folding Aluminum Wheelchair / Walker Threshold Ramp', season: 'Year-Round Mobility', need: '72-hour hospital-to-home step-free entry' }
    ],
    crisisGroupPriority: ['Winter & Storm', 'Medical & Hospital', 'Grief & Loss', 'Home & Utility'],
    localCopy: {
      crisisTitle: 'Furnace Outage, Blizzard or Power Loss',
      crisisGearLabel: 'Standby Snowblowers',
      crisisRoomLabel: 'Outage Warm Rooms (≤72h)',
      crisisPingLabel: 'Ping Standby Snow & Outage Bench',
      crisisCardHint: 'Snowblowers · Motel Partners · Warm Rooms · ASL & 211',
      mapBriefTitle: 'Winter Driveway Support',
      mapBriefMissing: '0 snowblowers staged locally',
      mapBriefReady: 'standby snowblowers ready',
      mapBriefAct: 'Stage Snow & Driveway Crew',
      spatialGearPhrase: 'snowblowers, porch meal helpers',
      reverseOfferHint: 'Neighbors who hesitate to ask cold will gladly grab 1 of 2 extra spots when you’re already running the snowblower, mower, or making a grocery run.',
      reverseOfferBtn: '❄️ Firing Up Snowblower / Mower (2 Yards)',
      reverseOfferQueue: 'Reverse-Offer: Clearing Steps/Yards in Corridor — 2 Extra Homes Open'
    }
  },
  gulf_atlantic_hurricane: {
    id: 'gulf_atlantic_hurricane',
    label: 'Gulf & Atlantic Hurricane, Flood & Heat-Index Coast',
    topHazards: ['48-Hr Hurricane Shutter & Yard Prep', 'Flood Muck-Out & Roof Tarping', 'Power-Outage Oxygen/Insulin Cooling', 'Extreme Heat-Index AC Check'],
    seasonalShedItems: [
      { item: 'Inverter Generator & Heavy Outdoor Extension Cords', season: 'Storm Power Bridge', need: 'Runs fridge, CPAP, or medical oxygen safely outdoors' },
      { item: 'Wet/Dry Shop-Vacs, Box Fans & Dehumidifiers', season: '72-Hr Flood Recovery', need: 'Dries water-damaged rooms before mold sets in' },
      { item: 'Heavy Roof Tarps, Furring Strips & Portable Coolers', season: 'Post-Wind Stabilization', need: 'Protects interior ceilings & chilled medications' },
      { item: 'Folding Aluminum Wheelchair / Walker Threshold Ramp', season: 'Year-Round Mobility', need: '72-hour hospital-to-home step-free entry' }
    ],
    crisisGroupPriority: ['Storm & Flood', 'Medical & Hospital', 'Home & Utility', 'Grief & Loss'],
    localCopy: {
      crisisTitle: 'Hurricane Prep, Flood Muck-Out or Power Loss',
      crisisGearLabel: 'Standby Generators & Tarps',
      crisisRoomLabel: 'Evac & Cooling Rooms (≤72h)',
      crisisPingLabel: 'Ping Storm Prep & Generator Bench',
      crisisCardHint: 'Generators · Motel Partners · Cooling Rooms · ASL & 211',
      mapBriefTitle: 'Storm Prep & Generator Readiness',
      mapBriefMissing: '0 standby generators or shutter crews staged locally',
      mapBriefReady: 'storm-ready kits available',
      mapBriefAct: 'Stage Storm Prep & Limb Crew',
      spatialGearPhrase: 'standby generators, wet-vacs, porch meal helpers',
      reverseOfferHint: 'Neighbors who hesitate to ask cold will gladly grab 1 of 2 extra spots when you’re already hauling storm supplies, checking yards, or making a grocery run.',
      reverseOfferBtn: '🌀 Storm Prep / Yard & Debris Help (2 Homes)',
      reverseOfferQueue: 'Reverse-Offer: Storm Prep, Tarps or Yard Help in Corridor — 2 Extra Homes Open'
    }
  },
  western_wildfire_heat: {
    id: 'western_wildfire_heat',
    label: 'Western Wildfire Evacuation, AQI Smoke & Extreme-Heat Zone',
    topHazards: ['Ready-Set-Go Evacuation Host & Pet Relay', 'PM2.5 Smoke Clean-Air Indoor Shift', '105°F+ Heat-Wave AC & Hydration Check', 'Power Shutoff Backup'],
    seasonalShedItems: [
      { item: 'True-HEPA Room Air Purifiers & Spare N95 Packs', season: 'Smoke & Ash Season', need: 'Clean indoor air for seniors & infants' },
      { item: 'Portable Battery Power Station (CPAP / Phone / Fridge)', season: 'PSPS Power Shutoff', need: 'Zero-fume indoor medical backup' },
      { item: 'Collapsible Pet Crates & 5-Gallon Drinking Water Jugs', season: 'Evacuation Standby', need: 'Rapid family & pet relocation readiness' },
      { item: 'Folding Aluminum Wheelchair / Walker Threshold Ramp', season: 'Year-Round Mobility', need: '72-hour hospital-to-home step-free entry' }
    ],
    crisisGroupPriority: ['Wildfire & Heat', 'Medical & Hospital', 'Grief & Loss', 'Home & Utility'],
    localCopy: {
      crisisTitle: 'Wildfire Smoke, Extreme Heat or PSPS Power Shutoff',
      crisisGearLabel: 'HEPA Purifiers & Battery Packs',
      crisisRoomLabel: 'Cool / Clean-Air Rooms (≤72h)',
      crisisPingLabel: 'Ping Clean-Air & Power-Backup Bench',
      crisisCardHint: 'HEPA & Power Packs · Motel Partners · Cool Rooms · ASL & 211',
      mapBriefTitle: 'Heat-Wave & Clean-Air Senior Check',
      mapBriefMissing: '0 HEPA purifiers or backup batteries staged locally',
      mapBriefReady: 'clean-air & power-backup kits ready',
      mapBriefAct: 'Stage Clean-Air & Hydration Crew',
      spatialGearPhrase: 'HEPA purifiers, hydration drops, porch meal helpers',
      reverseOfferHint: 'Neighbors who hesitate to ask cold will gladly grab 1 of 2 extra spots when you’re already heading to the store, dropping off clean-air filters, or checking on a senior.',
      reverseOfferBtn: '🌬️ Clean-Air Filter / AC & Water Drop (2 Homes)',
      reverseOfferQueue: 'Reverse-Offer: Delivering HEPA Filters, Ice or Groceries — 2 Extra Homes Open'
    }
  },
  heartland_tornado_ridge: {
    id: 'heartland_tornado_ridge',
    label: 'Heartland Severe-Storm, Tornado, Ridge-Winter & River-Flood Belt',
    topHazards: ['Severe Storm & Downed-Limb Clearance', 'Winter Heating-Oil / Utility Bridge', 'Flash-Flood Basement Pump-Out', 'Summer Heat Check'],
    seasonalShedItems: [
      { item: 'Submersible Utility Pump, Wet-Vac & Heavy Extension Cord', season: 'Heavy Rain & Flood', need: 'Clears flooded basements quickly' },
      { item: 'Portable Space Heaters (UL-Listed) & Heavy Blankets', season: 'Winter Cold Snaps', need: '24-hour bridge while HVAC tech responds' },
      { item: ' Yard Cart, Rakes & Limbs/Debris Cleanup Kit', season: 'Post-Storm Yard Aid', need: 'Clears driveways for solo seniors' },
      { item: 'Folding Aluminum Wheelchair / Walker Threshold Ramp', season: 'Year-Round Mobility', need: '72-hour hospital-to-home step-free entry' }
    ],
    crisisGroupPriority: ['Storm & Utility', 'Medical & Hospital', 'Grief & Loss', 'Family & Care'],
    localCopy: {
      crisisTitle: 'Severe Storm, Flood or Heating/Power Outage',
      crisisGearLabel: 'Sump Pumps & Space Heaters',
      crisisRoomLabel: 'Outage Safe Rooms (≤72h)',
      crisisPingLabel: 'Ping Storm & Utility Outage Bench',
      crisisCardHint: 'Pumps & Heaters · Motel Partners · Safe Rooms · ASL & 211',
      mapBriefTitle: 'Storm Debris & Utility Check-In',
      mapBriefMissing: '0 standby pumps or storm kits staged locally',
      mapBriefReady: 'storm & utility kits ready',
      mapBriefAct: 'Stage Storm & Neighbor Aid Crew',
      spatialGearPhrase: 'utility pumps, yard crews, porch meal helpers',
      reverseOfferHint: 'Neighbors who hesitate to ask cold will gladly grab 1 of 2 extra spots when you’re already clearing storm limbs, running errands, or making a grocery run.',
      reverseOfferBtn: '⛈️ Yard / Storm Cleanup & Errands (2 Homes)',
      reverseOfferQueue: 'Reverse-Offer: Clearing Limbs/Walkways or Errands — 2 Extra Homes Open'
    }
  }
});

const STATE_BY_ZIP3_RANGES = Object.freeze([
  [5, 5, 'NY'], [6, 9, 'PR'], [10, 27, 'MA'], [28, 29, 'RI'], [30, 38, 'NH'], [39, 49, 'ME'],
  [50, 59, 'VT'], [60, 69, 'CT'], [70, 89, 'NJ'], [100, 149, 'NY'], [150, 196, 'PA'],
  [197, 199, 'DE'], [200, 205, 'DC'], [206, 219, 'MD'], [220, 246, 'VA'], [247, 268, 'WV'],
  [270, 289, 'NC'], [290, 299, 'SC'], [300, 319, 'GA'], [320, 349, 'FL'], [350, 369, 'AL'],
  [370, 385, 'TN'], [386, 397, 'MS'], [398, 399, 'GA'], [400, 427, 'KY'], [430, 459, 'OH'],
  [460, 479, 'IN'], [480, 499, 'MI'], [500, 528, 'IA'], [530, 549, 'WI'], [550, 567, 'MN'],
  [570, 577, 'SD'], [580, 588, 'ND'], [590, 599, 'MT'], [600, 629, 'IL'], [630, 658, 'MO'],
  [660, 679, 'KS'], [680, 693, 'NE'], [700, 714, 'LA'], [716, 729, 'AR'], [730, 749, 'OK'],
  [750, 799, 'TX'], [800, 816, 'CO'], [820, 831, 'WY'], [832, 838, 'ID'], [840, 847, 'UT'],
  [850, 865, 'AZ'], [870, 884, 'NM'], [885, 885, 'TX'], [889, 898, 'NV'], [900, 961, 'CA'],
  [967, 968, 'HI'], [970, 979, 'OR'], [980, 994, 'WA'], [995, 999, 'AK']
]);

const HURRICANE_STATES = new Set(['FL', 'LA', 'MS', 'AL', 'SC', 'NC', 'GA', 'HI', 'PR']);
const NORTHERN_FROST_STATES = new Set(['MN', 'WI', 'ND', 'SD', 'MI', 'ME', 'NH', 'VT', 'MT', 'WY', 'AK', 'NY', 'MA', 'CT', 'RI']);
const WESTERN_FIRE_STATES = new Set(['CA', 'AZ', 'NV', 'OR', 'WA', 'ID', 'NM', 'UT', 'CO']);

export function resolvePostalToRegionAndPlaybooks(rawPostal = '55101', manualStateOverride = '') {
  const clean = String(rawPostal || '').trim().toUpperCase();
  let derivedState = '';
  let countryCode = 'US';

  if (/^\d{5}(-\d{4})?$/.test(clean)) {
    const p3 = Number(clean.slice(0, 3));
    for (const [lo, hi, st] of STATE_BY_ZIP3_RANGES) {
      if (p3 >= lo && p3 <= hi) { derivedState = st; break; }
    }
    if (!derivedState && p3 >= 750 && p3 <= 799) derivedState = 'TX';
  } else if (/^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/.test(clean)) {
    countryCode = 'CA';
    derivedState = 'CA-PROVINCE';
  } else if (/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/.test(clean)) {
    countryCode = 'GB';
    derivedState = 'UK';
  } else if (/^\d{4}$/.test(clean)) {
    countryCode = 'AU';
    derivedState = 'AU';
  }

  const effectiveState = String(manualStateOverride || derivedState || 'MN').toUpperCase();
  let profileId = 'heartland_tornado_ridge';

  if (countryCode === 'CA' || NORTHERN_FROST_STATES.has(effectiveState)) {
    profileId = 'northern_winter_frost';
  } else if (HURRICANE_STATES.has(effectiveState) || (effectiveState === 'TX' && /^(?:770|774|775|776|777|783|784|785)/.test(clean))) {
    profileId = 'gulf_atlantic_hurricane';
  } else if (countryCode === 'AU' || WESTERN_FIRE_STATES.has(effectiveState)) {
    profileId = 'western_wildfire_heat';
  }

  const profile = CLIMATE_PLAYBOOK_PROFILES[profileId] || CLIMATE_PLAYBOOK_PROFILES.northern_winter_frost;
  return {
    postalCode: clean || '55101',
    countryCode,
    derivedState: derivedState || effectiveState,
    stateCode: effectiveState.length === 2 ? effectiveState : 'MN',
    climateProfileId: profile.id,
    climateLabel: profile.label,
    topHazards: [...profile.topHazards],
    seasonalShedItems: [...profile.seasonalShedItems],
    crisisGroupPriority: [...profile.crisisGroupPriority],
    localCopy: { ...profile.localCopy }
  };
}

// Permit / High-Hazard Volunteer Liability Firewall (Vicarious Negligence Guard)
const PROHIBITED_PERMIT_OR_HIGH_HAZARD_RE =
  /\b(?:breaker\s*panel|main\s*panel|220v|240v|rewire|gas\s*line|gas\s*valve|gas\s*leak|high[-\s]?pitch\s*roof|second[-\s]?story\s*roof|shingle\s*replacement|brake\s*line|brake\s*caliper|master\s*cylinder|felling\s*tree|widowmaker\s*limb|asbestos|load[-\s]?bearing\s*wall)\b/i;

export function checkHighHazardVolunteerBoundary(rawDescription = '') {
  const txt = String(rawDescription || '');
  if (PROHIBITED_PERMIT_OR_HIGH_HAZARD_RE.test(txt)) {
    return {
      blockedForPeerDispatch: true,
      reason: 'licensed_trade_or_high_hazard',
      safeRedirect: 'High-hazard or code-permitted work (electrical panels, gas lines, high roofs, brake hydraulics, tree felling) is routed strictly to a Licensed Pro Second-Opinion or Direct-to-Vendor Care Fund check so no volunteer or household is put at risk.'
    };
  }
  return { blockedForPeerDispatch: false, reason: '', safeRedirect: '' };
}