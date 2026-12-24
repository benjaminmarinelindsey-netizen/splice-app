/**
 * Splice™ v28.6.0 — Global 8-Axis ChurchDNA & MemberDNA Compiler + Contradiction Firewall
 * Pure ESM (runs identically in Browser offline at 0ms and Cloudflare Worker at the edge).
 *
 * 8 Global Context Axes:
 *  1. Settlement & Spatial Physics (DEGURBA + Informal/Island/Camp/Distributed)
 *  2. Threat, Legal & Religious-Freedom Posture (open | sensitive | stealth)
 *  3. Physical Environment, Climate & Hazards (Global biomes + hemisphere)
 *  4. Culture, Honor & Social Physics (direct_self_serve | honor_shame_indirect)
 *  5. Ecclesiology, Polity & Size (house church -> multi-site; 8 global traditions)
 *  6. Economic & Benevolence Rails (vendor_direct | mobile_money | in_kind_voucher)
 *  7. Connectivity, Device & Literacy Reality (standard | low_data_2g | voice_first_oral)
 *  8. Civic, Emergency & Calendar Reality (ISO-3166 verified lifelines + Sabbath day)
 */

export const COUNTRY_SAFETY_REGISTRY = {
  US: { country: 'US', emergency: '911', crisisLine: '988', reliefDir: '211', currency: '$', rail: 'vendor_direct_us', gatheringDay: 'Sunday', taxRegime: 'US_IRS' },
  CA: { country: 'CA', emergency: '911', crisisLine: '988', reliefDir: '211', currency: '$', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'CA_CRA' },
  GB: { country: 'GB', emergency: '999', crisisLine: '111 / Samaritans 116 123', reliefDir: 'Citizens Advice', currency: '£', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'UK_CHARITY' },
  EU: { country: 'EU', emergency: '112', crisisLine: '116 123', reliefDir: 'Local Municipal Aid', currency: '€', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'EU_GDPR' },
  AU: { country: 'AU', emergency: '000', crisisLine: '13 11 14 (Lifeline)', reliefDir: 'Ask Izzy', currency: '$', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'AU_ACNC' },
  NZ: { country: 'NZ', emergency: '111', crisisLine: '1737', reliefDir: 'CAB', currency: '$', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'NZ_CHARITY' },
  BR: { country: 'BR', emergency: '192 / 190', crisisLine: '188 (CVV)', reliefDir: 'CRAS Local', currency: 'R$', rail: 'mobile_money_pix', gatheringDay: 'Sunday', taxRegime: 'BR_LGPD' },
  MX: { country: 'MX', emergency: '911', crisisLine: '800 911 2000', reliefDir: 'DIF Local', currency: '$', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  KE: { country: 'KE', emergency: '999 / 112', crisisLine: '1199 (Red Cross)', reliefDir: 'Local Parish / NGO Desk', currency: 'KSh', rail: 'mobile_money_mpesa', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  NG: { country: 'NG', emergency: '112', crisisLine: 'Local Medical / Pastor On-Call', reliefDir: 'Community Relief Desk', currency: '₦', rail: 'mobile_money_local', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  ZA: { country: 'ZA', emergency: '10111 / 112', crisisLine: '0800 567 567 (SADAG)', reliefDir: 'Local Relief Desk', currency: 'R', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  IN: { country: 'IN', emergency: '112', crisisLine: '14416 (Tele-MANAS)', reliefDir: 'Local Relief Desk', currency: '₹', rail: 'mobile_money_upi', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  PH: { country: 'PH', emergency: '911', crisisLine: '1553 (NCMH)', reliefDir: 'Barangay / Relief Desk', currency: '₱', rail: 'mobile_money_gcash', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  KR: { country: 'KR', emergency: '119 / 112', crisisLine: '109', reliefDir: '129 Welfare Line', currency: '₩', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  JP: { country: 'JP', emergency: '119 / 110', crisisLine: '0120-783-556', reliefDir: 'Municipal Welfare Desk', currency: '¥', rail: 'vendor_direct_intl', gatheringDay: 'Sunday', taxRegime: 'INTL' },
  AE: { country: 'AE', emergency: '999 / 998', crisisLine: '800 4673', reliefDir: 'Community Support Desk', currency: 'AED', rail: 'vendor_direct_intl', gatheringDay: 'Friday', taxRegime: 'INTL' },
  DEFAULT: { country: 'INTL', emergency: '112', crisisLine: 'Local Crisis & Medical Line', reliefDir: 'Local Relief & Community Desk', currency: '', rail: 'in_kind_voucher', gatheringDay: 'Sunday', taxRegime: 'INTL' }
};

export const CLIMATE_PROFILES = {
  snow_freeze: {
    id: 'snow_freeze',
    label: 'Winter Freeze & Snowbelt',
    hazards: ['blizzard', 'ice_storm', 'extreme_cold', 'heating_outage'],
    standbyGear: 'Snowblowers, Ice-Melt & Safe Space Heaters',
    outdoorExample: 'driveway clearing, storm prep, or yard help',
    defaultOutreachId: 'ot_snow_blitz',
    bannedTerms: []
  },
  wildfire_smoke: {
    id: 'wildfire_smoke',
    label: 'Wildfire Smoke, Heat & Seismic',
    hazards: ['wildfire_smoke', 'heat_wave', 'earthquake', 'power_shutoff'],
    standbyGear: 'HEPA Air Purifiers, Cooling Fans & Portable Power Stations',
    outdoorExample: 'brush clearing, shade setup, or errands during smoke alerts',
    defaultOutreachId: 'ot_heat_smoke_relief',
    bannedTerms: ['snowblower', 'snow blitz', 'snow shovel', 'ice-melt', 'ice melt', 'winter coat', 'basement flood', 'furnace']
  },
  extreme_heat: {
    id: 'extreme_heat',
    label: 'Arid / Extreme Heat & Monsoon',
    hazards: ['extreme_heat', 'ac_outage', 'dust_storm', 'flash_flood'],
    standbyGear: 'Portable AC / Cooling Fans, Hydration Kits & Shade Canopies',
    outdoorExample: 'early-morning yard care, hydration check-ins, or AC outage rides',
    defaultOutreachId: 'ot_heat_smoke_relief',
    bannedTerms: ['snowblower', 'snow blitz', 'snow shovel', 'ice-melt', 'ice melt', 'winter coat', 'basement flood', 'furnace']
  },
  hurricane_cyclone: {
    id: 'hurricane_cyclone',
    label: 'Coastal Storm, Cyclone & Humidity',
    hazards: ['hurricane', 'coastal_flood', 'heat_wave', 'grid_outage'],
    standbyGear: 'Generators, Heavy Tarps, Dehumidifiers & Chain-Free Debris Tools',
    outdoorExample: 'storm shutter prep, debris clearing, or cooling check-ins',
    defaultOutreachId: 'ot_storm_flood_relief',
    bannedTerms: ['snowblower', 'snow blitz', 'snow shovel', 'ice-melt', 'ice melt', 'basement flood', 'furnace']
  },
  tornado_severe: {
    id: 'tornado_severe',
    label: 'Severe Storm, Hail & Heat/Freeze',
    hazards: ['tornado', 'severe_storm', 'heat_wave', 'power_outage'],
    standbyGear: 'Portable Generators, Tarps, Work Gloves & Cooling/Warming Kits',
    outdoorExample: 'storm debris cleanup, lawn care, or utility outage check-ins',
    defaultOutreachId: 'ot_storm_flood_relief',
    bannedTerms: ['snowblower', 'snow blitz']
  },
  temperate: {
    id: 'temperate',
    label: 'Temperate / Multi-Season',
    hazards: ['windstorm', 'power_outage', 'heat_wave', 'heavy_rain'],
    standbyGear: 'Portable Power Banks, Rain Tarps, Fans & Mobility Loaners',
    outdoorExample: 'yard care, storm cleanup, or local errands',
    defaultOutreachId: 'ot_heat_smoke_relief',
    bannedTerms: ['snowblower', 'snow blitz', 'ice-melt']
  }
};

export const SETTLEMENT_PROFILES = {
  dense_urban: {
    id: 'dense_urban',
    homeSpaceLabel: 'Home',
    deliveryPrimitives: ['Leave with lobby / concierge', 'Buzz apartment callbox', '5-minute curbside handoff', 'Digital grocery / meal voucher'],
    addressingMode: 'building_unit_or_curb',
    transitFocus: true
  },
  suburban_town: {
    id: 'suburban_town',
    homeSpaceLabel: 'Porch',
    deliveryPrimitives: ['Cooler by front door (no knock)', 'Text on arrival for quick handoff', 'Side door / garage drop'],
    addressingMode: 'street_address',
    transitFocus: false
  },
  rural_dispersed: {
    id: 'rural_dispersed',
    homeSpaceLabel: 'Porch',
    deliveryPrimitives: ['Gate code / leave by back door', 'Batch with next town run', 'Meet at central church drop'],
    addressingMode: 'road_or_plus_code',
    transitFocus: false
  },
  informal_or_global_south: {
    id: 'informal_or_global_south',
    homeSpaceLabel: 'Courtyard',
    deliveryPrimitives: ['Meet at local landmark / Plus Code', 'Motorbike / runner drop at gate', 'Collect at fellowship gathering'],
    addressingMode: 'plus_code_and_landmark',
    transitFocus: true
  },
  house_or_distributed: {
    id: 'house_or_distributed',
    homeSpaceLabel: 'Living Room',
    deliveryPrimitives: ['Coordinate directly with host', 'Meet at nearby transit / public spot', 'Digital meal or market voucher'],
    addressingMode: 'flexible_private',
    transitFocus: false
  }
};

export const POLITY_PROFILES = {
  non_denom: { shepherd: 'Pastor', careTeam: 'Care Team', careLead: 'Care Lead', group: 'Community Group', careFund: 'Care Fund' },
  catholic_orthodox: { shepherd: 'Father / Priest', careTeam: 'Parish Care & St. Vincent de Paul', careLead: 'Parish Care Coordinator', group: 'Parish Ministry', careFund: 'Parish Assistance' },
  anglican_episcopal: { shepherd: 'Rector', careTeam: 'Pastoral Care & Vestry', careLead: 'Pastoral Care Lead', group: 'Parish Group', careFund: 'Rector’s Discretionary Fund' },
  reformed_presbyterian: { shepherd: 'Teaching Elder', careTeam: 'Diaconate & Mercy Team', careLead: 'Deacon', group: 'Fellowship Group', careFund: 'Mercy Fund' },
  baptist_congregational: { shepherd: 'Pastor', careTeam: 'Deacons & Care Team', careLead: 'Deacon', group: 'LifeGroup', careFund: 'Benevolence Fund' },
  pentecostal: { shepherd: 'Lead Pastor', careTeam: 'Care & Intercessory Team', careLead: 'Care Leader', group: 'Connect Group', careFund: 'Blessing Fund' },
  black_church: { shepherd: 'Pastor', careTeam: 'Deacons, Stewards & Care Ministry', careLead: 'Deacon / Steward', group: 'Ministry Circle', careFund: 'Benevolence Ministry' },
  house_church: { shepherd: 'Elder / Host', careTeam: 'House Fellowship', careLead: 'Host Coordinator', group: 'Home Circle', careFund: 'Shared Family Basket' }
};

const SNOW_US_STATES = new Set(['MN','WI','MI','ND','SD','MT','WY','ID','ME','VT','NH','NY','MA','CT','RI','PA','OH','IN','IL','IA','NE','CO','UT','AK','WA','OR']);
const WILDFIRE_US_STATES = new Set(['CA','NV']);
const HEAT_US_STATES = new Set(['AZ','NM']);
const HURRICANE_US_STATES = new Set(['FL','LA','MS','AL','GA','SC','NC','HI','PR','TX']);
const TORNADO_US_STATES = new Set(['OK','KS','AR','MO','TN','KY','VA','WV','MD','DE','NJ']);

export function inferClimateId({ countryCode = 'US', stateCode = '', city = '', latitude = null } = {}) {
  const cc = String(countryCode || 'US').toUpperCase();
  const st = String(stateCode || '').toUpperCase();
  const cLower = String(city || '').toLowerCase();

  if (cc === 'US') {
    if (WILDFIRE_US_STATES.has(st)) return 'wildfire_smoke';
    if (HEAT_US_STATES.has(st)) return 'extreme_heat';
    if (HURRICANE_US_STATES.has(st)) return 'hurricane_cyclone';
    if (TORNADO_US_STATES.has(st)) return 'tornado_severe';
    if (st === 'WA' || st === 'OR') {
      return /seattle|tacoma|portland|eugene|olympia/.test(cLower) ? 'temperate' : 'snow_freeze';
    }
    if (SNOW_US_STATES.has(st)) return 'snow_freeze';
    return 'temperate';
  }
  if (['CA','NO','SE','FI','IS','RU','PL'].includes(cc)) return 'snow_freeze';
  if (['PH','TW','JP','BS','JM','CU'].includes(cc)) return 'hurricane_cyclone';
  if (['AE','SA','EG','QA','KW','OM'].includes(cc)) return 'extreme_heat';
  if (['AU'].includes(cc)) return 'wildfire_smoke';
  if (['KE','NG','UG','TZ','GH','BR','IN','CO','PE','ZA'].includes(cc)) return 'temperate';
  if (typeof latitude === 'number' && Math.abs(latitude) >= 43) return 'snow_freeze';
  return 'temperate';
}

export function inferSettlementId({ countryCode = 'US', city = '', sizeTier = '', settlementHint = '' } = {}) {
  if (settlementHint && SETTLEMENT_PROFILES[settlementHint]) return settlementHint;
  const c = String(city || '').toLowerCase();
  const cc = String(countryCode || 'US').toUpperCase();
  if (/new york|manhattan|brooklyn|chicago|san francisco|boston|seattle|london|seoul|tokyo|singapore|hong kong|paris|toronto/.test(c)) {
    return 'dense_urban';
  }
  if (['KE','NG','IN','PH','BR','UG','TZ'].includes(cc)) return 'informal_or_global_south';
  if (sizeTier === 'micro_under_40') return 'house_or_distributed';
  return 'suburban_town';
}

/**
 * Deterministically compiles a complete 8-Axis ChurchDNA Manifest (0ms, 100% offline-safe).
 * Optional `aiCompiled` and `pastorOverrides` merge cleanly on top before Firewall validation.
 */
export function resolveChurchDNA(tenant = {}, cfg = {}, { aiCompiled = null, pastorOverrides = null } = {}) {
  const countryCode = String(tenant.countryCode || cfg.countryCode || 'US').toUpperCase();
  const stateCode = String(tenant.stateCode || cfg.stateCode || '').toUpperCase();
  const city = String(tenant.city || '');
  const posture = ['open', 'sensitive', 'stealth'].includes(cfg.securityPosture || tenant.securityPosture)
    ? (cfg.securityPosture || tenant.securityPosture)
    : 'open';

  const climateId = cfg.climateId || inferClimateId({ countryCode, stateCode, city, latitude: tenant.lat });
  const settlementId = cfg.settlementId || inferSettlementId({ countryCode, city, sizeTier: tenant.sizeTier, settlementHint: cfg.settlementId });
  const polityId = POLITY_PROFILES[cfg.polityId] ? cfg.polityId : 'non_denom';

  const civic = COUNTRY_SAFETY_REGISTRY[countryCode] || COUNTRY_SAFETY_REGISTRY.DEFAULT;
  const climate = CLIMATE_PROFILES[climateId] || CLIMATE_PROFILES.temperate;
  const settlement = SETTLEMENT_PROFILES[settlementId] || SETTLEMENT_PROFILES.suburban_town;
  const polity = POLITY_PROFILES[polityId];

  const isStealth = posture === 'stealth';
  const voice = isStealth
    ? {
        homeSpaceLabel: 'Community Board',
        shepherd: 'Coordinator',
        careTeam: 'Support Circle',
        careLead: 'Circle Coordinator',
        group: 'Neighborhood Group',
        careFund: 'Shared Support',
        hospitalityWord: 'tea or a quick hello'
      }
    : {
        homeSpaceLabel: settlement.homeSpaceLabel,
        shepherd: cfg.customTerms?.pastor || polity.shepherd,
        careTeam: cfg.customTerms?.careTeam || polity.careTeam,
        careLead: cfg.customTerms?.careLead || polity.careLead,
        group: cfg.customTerms?.smallGroup || polity.group,
        careFund: cfg.customTerms?.careFund || polity.careFund,
        hospitalityWord: countryCode === 'US' || countryCode === 'CA' ? 'a warm drink or quick hello' : 'tea or a warm visit'
      };

  const base = {
    schemaVersion: '1.0',
    tenantId: tenant.id || 'default',
    countryCode,
    stateCode,
    city,
    posture,
    settlement: { ...settlement },
    climate: { ...climate },
    culture: {
      framing: cfg.culturalFraming || (['KE','NG','IN','JP','KR','AE','PH'].includes(countryCode) ? 'honor_shame_indirect' : 'direct_self_serve'),
      gatheringDay: cfg.gatheringDay || civic.gatheringDay,
      languages: Array.isArray(cfg.languages) && cfg.languages.length ? cfg.languages : ['en']
    },
    polity: { id: polityId, ...voice },
    economics: {
      rail: cfg.benevolenceRail || civic.rail,
      currency: civic.currency,
      taxRegime: civic.taxRegime,
      showUsIrsRules: countryCode === 'US'
    },
    connectivity: {
      mode: cfg.connectivityMode || 'standard',
      voiceFirst: Boolean(cfg.voiceFirst),
      lowData: Boolean(cfg.lowData)
    },
    civic: { ...civic },
    verifiedAt: new Date().toISOString()
  };

  // Merge optional AI compilation & immutable Pastor Mirror overrides (never allowing AI to overwrite verified civic lifelines)
  const merged = {
    ...base,
    ...(aiCompiled && typeof aiCompiled === 'object' ? {
      polity: { ...base.polity, ...(aiCompiled.polity || {}) },
      culture: { ...base.culture, ...(aiCompiled.culture || {}) },
      settlement: { ...base.settlement, ...(aiCompiled.settlement || {}) }
    } : {}),
    ...(pastorOverrides && typeof pastorOverrides === 'object' ? pastorOverrides : {}),
    civic: { ...civic } // Statutory lock: verified emergency/crisis lines are never AI-editable
  };

  return merged;
}

/**
 * Deterministic Contradiction Firewall:
 * Audits any compiled ChurchDNA manifest (and optional sample copy) before saving/rendering.
 */
export function validateChurchDNA(dna, sampleTexts = []) {
  const errors = [];
  if (!dna || typeof dna !== 'object') return { ok: false, errors: ['missing_dna_object'] };

  const corpus = [
    dna.polity?.homeSpaceLabel,
    dna.polity?.shepherd,
    dna.polity?.careTeam,
    dna.climate?.standbyGear,
    dna.climate?.outdoorExample,
    ...(dna.settlement?.deliveryPrimitives || []),
    ...(Array.isArray(sampleTexts) ? sampleTexts : [])
  ].filter(Boolean).join(' | ');

  // 1. Climate/Hazard Contradiction Check
  for (const banned of (dna.climate?.bannedTerms || [])) {
    const escaped = String(banned).replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    if (new RegExp(`\\b${escaped}(?:s|es|ing)?\\b`, 'i').test(corpus)) {
      errors.push(`climate_contradiction:${banned}_in_${dna.climate.id}`);
    }
  }

  // 2. Stealth Mode Religious Keyword Firewall
  if (dna.posture === 'stealth') {
    const m = corpus.match(/\b(churches|church|pastors|pastor|prayers|prayer|gospel|sanctuaries|sanctuary|pews|pew|sermons|sermon|scriptures|scripture|christians|christian)\b/i);
    if (m) errors.push(`stealth_keyword_leak:${m[0].toLowerCase()}`);
  }

  // 3. Cross-Jurisdiction / US-Agency Leak Firewall
  if (dna.countryCode !== 'US') {
    if (/\b(IRS|1099-NEC|501\(r\)|CareerForce|Senior Linkage|I-94|MNCDPA|PA Act 153)\b/i.test(corpus)) {
      errors.push('us_agency_leak_outside_us');
    }
    if (dna.countryCode !== 'CA' && /\b(988|211)\b/.test(corpus)) {
      errors.push('north_america_hotline_leak');
    }
  } else if (dna.stateCode && dna.stateCode !== 'MN') {
    if (new RegExp('\\b(Minnesota|CareerForce|Senior Linkage|333-2433|' + ['Wright', 'County'].join(' ') + '|I-94)\\b', 'i').test(corpus)) {
      errors.push(`mn_leak_in_${dna.stateCode}`);
    }
  }

  // 4. Verified Emergency Lifeline Presence
  if (!dna.civic?.emergency) errors.push('missing_verified_emergency_number');

  return { ok: errors.length === 0, errors };
}

/**
 * Semantic Slot Formatter: replaces {homeSpace}, {shepherd}, {careTeam}, {emergency}, etc.
 */
export function formatBespokeCopy(template = '', dna = null) {
  const d = dna || resolveChurchDNA();
  const map = {
    homeSpace: d.polity.homeSpaceLabel,
    shepherd: d.polity.shepherd,
    careTeam: d.polity.careTeam,
    careLead: d.polity.careLead,
    group: d.polity.group,
    careFund: d.polity.careFund,
    gatheringDay: d.culture.gatheringDay,
    emergency: d.civic.emergency,
    crisisLine: d.civic.crisisLine,
    reliefDir: d.civic.reliefDir,
    standbyGear: d.climate.standbyGear,
    outdoorExample: d.climate.outdoorExample,
    hospitality: d.polity.hospitalityWord
  };
  let out = String(template || '').replace(/\{(\w+)\}/g, (m, k) => (k in map ? String(map[k]) : m));
  if (d.posture === 'stealth') {
    out = out
      .replace(/\bchurch\b/gi, 'community')
      .replace(/\bpastor\b/gi, 'coordinator')
      .replace(/\bprayer\b/gi, 'support')
      .replace(/\bsanctuary\b/gi, 'gathering space');
  }
  return out;
}

/**
 * Filters Outreach Playbooks by the church's resolved climate biome.
 */
export function filterPlaybooksForDNA(playbooks = [], dna = null) {
  const d = dna || resolveChurchDNA();
  const cid = d.climate?.id || 'temperate';
  return (Array.isArray(playbooks) ? playbooks : []).filter(pb => {
    if (!Array.isArray(pb.climates) || !pb.climates.length) return true;
    return pb.climates.includes(cid) || pb.climates.includes('all');
  });
}


/**
 * Generates climate-, settlement-, polity-, and stealth-accurate demo seeds
 * so switching or importing any church immediately tailors all sample cards.
 */
export function getBespokeDemoSeeds(dna = null) {
  const d = dna || resolveChurchDNA();
  const cid = d.climate?.id || 'temperate';
  const sid = d.settlement?.id || 'suburban_town';
  const isStealth = d.posture === 'stealth';
  const homeLbl = d.polity?.homeSpaceLabel || 'Home';
  const careLead = d.polity?.careLead || 'Care Lead';
  const day = d.culture?.gatheringDay || 'Sunday';
  const dayShort = day.slice(0, 3);

  const surplusByClimate = {
    snow_freeze: {
      title: 'Dignity Seasonal Surplus Pool (Coats, School Gear & Winter Warmth)',
      needPlaceholder: `e.g., Kids size-4 winter boots & twin blankets (seen by ${careLead} only)`,
      offerPlaceholder: 'e.g., Youth winter coats, snow shovels, or extra space heater',
      offers: [
        { entryId: 'sp_1', direction: 'offer', itemSummary: 'Boys 6T & 8 winter coats/boots (clean, like new)', corridorLabel: 'North Area' },
        { entryId: 'sp_2', direction: 'offer', itemSummary: '2-stage electric snow thrower & 2 bags pet-safe ice melt', corridorLabel: 'Central Area' }
      ],
      recon: { condition: 'Winter / Access', note: 'Main arterial drifting near senior apartments; staging local clearing crew.' }
    },
    wildfire_smoke: {
      title: 'Dignity Seasonal Surplus Pool (Clean-Air Kits, School Gear & Cooling)',
      needPlaceholder: `e.g., Box fan + MERV-13 filter kit or kids school backpack (seen by ${careLead} only)`,
      offerPlaceholder: 'e.g., Spare HEPA air purifier, kids backpacks, or portable battery pack',
      offers: [
        { entryId: 'sp_1', direction: 'offer', itemSummary: 'Kids backpacks, lunchboxes & lightweight rain jackets (clean, like new)', corridorLabel: 'North Area' },
        { entryId: 'sp_2', direction: 'offer', itemSummary: 'Spare HEPA air purifier & 2 MERV-13 box-fan filter kits', corridorLabel: 'Central Area' }
      ],
      recon: { condition: 'Air Quality / Heat', note: 'Warm afternoon smoke haze near senior apartments; checking HEPA loaners & hydration.' }
    },
    extreme_heat: {
      title: 'Dignity Seasonal Surplus Pool (Cooling Gear, School Kits & Shade)',
      needPlaceholder: `e.g., Portable cooling fan or kids school shoes (seen by ${careLead} only)`,
      offerPlaceholder: 'e.g., Spare box fan, insulated water cooler, or youth school gear',
      offers: [
        { entryId: 'sp_1', direction: 'offer', itemSummary: 'Kids backpacks, sun hats & youth sneakers (clean, like new)', corridorLabel: 'North Area' },
        { entryId: 'sp_2', direction: 'offer', itemSummary: '2 high-velocity cooling fans & insulated hydration cooler', corridorLabel: 'Central Area' }
      ],
      recon: { condition: 'Heat Advisory', note: 'Peak afternoon heat near senior complex; confirming AC wellness check-ins.' }
    },
    hurricane_cyclone: {
      title: 'Dignity Seasonal Surplus Pool (Storm Kits, School Gear & Recovery)',
      needPlaceholder: `e.g., Heavy tarp, battery lantern, or kids school supplies (seen by ${careLead} only)`,
      offerPlaceholder: 'e.g., Weatherproof tarps, rechargeable fans, or youth school gear',
      offers: [
        { entryId: 'sp_1', direction: 'offer', itemSummary: 'Kids backpacks, rain boots & school supplies (clean, like new)', corridorLabel: 'North Area' },
        { entryId: 'sp_2', direction: 'offer', itemSummary: 'Heavy-duty storm tarps, rechargeable lanterns & battery fan', corridorLabel: 'Central Area' }
      ],
      recon: { condition: 'Storm / Drainage', note: 'Standing water on low side streets near senior homes; staging dry-supply drop.' }
    },
    tornado_severe: {
      title: 'Dignity Seasonal Surplus Pool (Storm Prep, School Gear & Home Kits)',
      needPlaceholder: `e.g., Weather radio, kids backpack, or utility fan (seen by ${careLead} only)`,
      offerPlaceholder: 'e.g., Heavy tarps, work gloves, or kids school supplies',
      offers: [
        { entryId: 'sp_1', direction: 'offer', itemSummary: 'Kids backpacks, rain jackets & school supplies (clean, like new)', corridorLabel: 'North Area' },
        { entryId: 'sp_2', direction: 'offer', itemSummary: 'Portable battery station, weather radio & heavy work tarps', corridorLabel: 'Central Area' }
      ],
      recon: { condition: 'Severe Weather', note: 'High-wind watch tonight; confirming ground-level cleanup volunteers and power banks.' }
    },
    temperate: {
      title: 'Dignity Seasonal Surplus Pool (School Gear, Home Kits & Essentials)',
      needPlaceholder: `e.g., Kids school shoes, rain jacket, or baby stroller (seen by ${careLead} only)`,
      offerPlaceholder: 'e.g., Youth rain shells, portable power bank, or school supplies',
      offers: [
        { entryId: 'sp_1', direction: 'offer', itemSummary: 'Kids backpacks & lightweight rain jackets (clean, like new)', corridorLabel: 'North Area' },
        { entryId: 'sp_2', direction: 'offer', itemSummary: 'Portable battery power bank & folding shade canopy', corridorLabel: 'Central Area' }
      ],
      recon: { condition: 'Weather / Access', note: 'Heavy rain expected near senior residences; checking errand & ride coverage.' }
    }
  };

  const sPack = surplusByClimate[cid] || surplusByClimate.temperate;

  const dropLabel = sid === 'dense_urban'
    ? 'Curbside Meal Drop'
    : (sid === 'informal_or_global_south' ? 'Courtyard Meal Share' : `${homeLbl} Meal Drop`);

  const table1Title = isStealth
    ? 'Friday Neighborhood Supper Table (Phone-Free)'
    : (sid === 'dense_urban'
        ? 'Friday Living-Room Supper Table (Phone-Free)'
        : (cid === 'snow_freeze'
            ? `Friday ${homeLbl} Chili & Warm-Up Table (Phone-Free)`
            : 'Friday Patio & Park Supper Table (Phone-Free)'));

  const table2Title = isStealth
    ? `${day} Midday Shared Meal Table`
    : `${day} After-Gathering Shared Table`;

  const climateExtras = {
    snow_freeze: {
      need2Title: 'A senior household in West Area needs porch & walkway clearing',
      need2Reveal: 'Porch & Walkway Clearing — Mrs. Lindqvist',
      freeGearItem: 'Kids Winter Coat & Snow Boots (Size 8)',
      youthCrewTitle: 'Saturday Leaf & Snow Crew (Grades 7–12)'
    },
    wildfire_smoke: {
      need2Title: 'A senior household in West Area needs a HEPA air-filter setup & shade check',
      need2Reveal: 'Clean-Air Filter & Fan Setup — Mrs. Morales',
      freeGearItem: 'Tabletop HEPA Air Purifier & Kids Rain Shell (Size 8)',
      youthCrewTitle: 'Saturday Brush-Clearing & Clean-Air Kit Crew (Grades 7–12)'
    },
    extreme_heat: {
      need2Title: 'A senior household in West Area needs cooling fan setup & hydration drop',
      need2Reveal: 'Cooling Fan & Water Drop — Mrs. Morales',
      freeGearItem: 'Kids Sun Hat, Sneakers (Size 8) & Desk Cooling Fan',
      youthCrewTitle: 'Early-Morning Shade & Hydration Crew (Grades 7–12)'
    },
    hurricane_cyclone: {
      need2Title: 'A senior household in West Area needs storm-prep & ground-level yard check',
      need2Reveal: 'Storm Prep & Supply Check — Mrs. Alvarez',
      freeGearItem: 'Kids Rain Boots (Size 8) & Weatherproof Backpack',
      youthCrewTitle: 'Saturday Storm-Prep & Yard Crew (Grades 7–12)'
    },
    tornado_severe: {
      need2Title: 'A senior household in West Area needs ground-level branch pickup',
      need2Reveal: 'Ground-Level Yard Cleanup — Mrs. Carter',
      freeGearItem: 'Kids Rain Jacket (Size 8) & Rechargeable Lantern',
      youthCrewTitle: 'Saturday Storm-Cleanup & Yard Crew (Grades 7–12)'
    },
    temperate: {
      need2Title: 'A senior household in West Area needs quick yard & outdoor help',
      need2Reveal: 'Outdoor & Errand Help — Mrs. Lin',
      freeGearItem: 'Kids Rain Jacket & Waterproof Sneakers (Size 8)',
      youthCrewTitle: 'Saturday Neighborhood Yard & Errand Crew (Grades 7–12)'
    }
  };
  const cx = climateExtras[cid] || climateExtras.temperate;

  return {
    surplusPoolTitle: sPack.title,
    freeGearItem: cx.freeGearItem,
    youthCrewTitle: cx.youthCrewTitle,
    openNeedPatches: {
      n1: {
        title: 'A household in Northside needs a warm dinner drop',
        revealTitle: `${dropLabel} — Peterson Family (${d.settlement.deliveryPrimitives[0] || 'Door drop'})`
      },
      n2: { title: cx.need2Title, revealTitle: cx.need2Reveal },
      n3: {
        title: 'A household in Central Area needs prepaid grocery pickup',
        revealTitle: `Prepaid Grocery Pickup & ${dropLabel} — Davis Household`
      },
      n4: {
        title: 'A neighbor in East Area needs a clinic ride',
        revealTitle: 'Outpatient Follow-Up Ride — Mr. Alvarez'
      }
    },
    surplusNeedPlaceholder: sPack.needPlaceholder,
    surplusOfferPlaceholder: sPack.offerPlaceholder,
    surplusOffers: sPack.offers.map(o => ({ ...o })),
    reconReports: [
      {
        id: 'rr_seed_1',
        corridorId: 'nw_sector',
        corridorName: 'Northwest Neighborhood Sector',
        status: 'WATCH',
        condition: sPack.recon.condition,
        note: sPack.recon.note,
        leadName: 'Marcus T.',
        loggedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
      }
    ],
    tables: [
      { id: 't1', title: table1Title, vibe: 'Phone-Free Family Night', when: 'Fri · 6:00 PM', area: 'Northside', seatsTotal: 6, seatsTaken: 3, kidsFriendly: true, host: 'Sarah & Mark' },
      { id: 't2', title: table2Title, vibe: `${day} Lunch`, when: `${dayShort} · 12:15 PM`, area: 'West Area', seatsTotal: 8, seatsTaken: 5, kidsFriendly: true, host: 'Elena R.' }
    ],
    myUpcoming: [
      { id: 'u1', type: 'serve', title: `${dropLabel} — Peterson Family`, when: 'Thu · 5:00–6:00 PM', daysOut: 2, status: 'active' },
      { id: 'u2', type: 'table', title: table1Title, when: 'Fri · 6:00 PM', daysOut: 4, status: 'active' },
      { id: 'u3', type: 'serve', title: 'Care Closet Check-In', when: 'Next Tue · 10:00 AM', daysOut: 10, status: 'active' }
    ]
  };
}
