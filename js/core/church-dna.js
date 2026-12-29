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

const GLOBAL_COUNTRY_DEFAULTS = {
  US: { primaryLanguage: 'en', secondaryLanguages: ['es'], unitSystem: 'imperial', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h12', timeOrientation: 'monochronic', worldviewPrimary: 'guilt_innocence', trustStyle: 'task_cognitive', hospitalityStyle: 'quiet_drop', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'us_fda_9', privacyRegime: 'us_tcpa', screeningScheme: 'us_tiered', primaryChannel: 'sms_rcs', paymentRail: 'us_ach_check', nameOrder: 'given_first', honorificCulture: 'casual' },
  CA: { primaryLanguage: 'en', secondaryLanguages: ['fr'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h12', timeOrientation: 'monochronic', worldviewPrimary: 'guilt_innocence', trustStyle: 'task_cognitive', hospitalityStyle: 'quiet_drop', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'ca_11', privacyRegime: 'ca_pipeda', screeningScheme: 'ca_vsc', primaryChannel: 'sms_rcs', paymentRail: 'ca_interac', nameOrder: 'given_first', honorificCulture: 'casual' },
  GB: { primaryLanguage: 'en', secondaryLanguages: [], unitSystem: 'uk_hybrid', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h24', timeOrientation: 'monochronic', worldviewPrimary: 'guilt_innocence', trustStyle: 'task_cognitive', hospitalityStyle: 'brief_visit', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'eu_uk_14', privacyRegime: 'eu_uk_gdpr', screeningScheme: 'uk_dbs', primaryChannel: 'whatsapp', paymentRail: 'uk_fps', nameOrder: 'given_first', honorificCulture: 'moderate' },
  AU: { primaryLanguage: 'en', secondaryLanguages: [], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h12', timeOrientation: 'monochronic', worldviewPrimary: 'guilt_innocence', trustStyle: 'task_cognitive', hospitalityStyle: 'quiet_drop', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'au_nz_peal', privacyRegime: 'au_privacy', screeningScheme: 'au_wwcc', primaryChannel: 'whatsapp', paymentRail: 'au_npp', nameOrder: 'given_first', honorificCulture: 'casual' },
  NZ: { primaryLanguage: 'en', secondaryLanguages: ['mi'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h12', timeOrientation: 'monochronic', worldviewPrimary: 'guilt_innocence', trustStyle: 'relational_affective', hospitalityStyle: 'brief_visit', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'au_nz_peal', privacyRegime: 'au_privacy', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'nz_bank', nameOrder: 'given_first', honorificCulture: 'casual' },
  BR: { primaryLanguage: 'pt', secondaryLanguages: ['en', 'es'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h24', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'any_vetted', postpartumTradition: 'cuarentena_40', griefMilestones: [7, 30, 365], allergenStandard: 'codex', privacyRegime: 'br_lgpd', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'pix', nameOrder: 'given_first', honorificCulture: 'warm_familial' },
  MX: { primaryLanguage: 'es', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'any_vetted', postpartumTradition: 'cuarentena_40', griefMilestones: [9, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'spei', nameOrder: 'given_first', honorificCulture: 'warm_familial' },
  CO: { primaryLanguage: 'es', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'any_vetted', postpartumTradition: 'cuarentena_40', griefMilestones: [9, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'cash_voucher', nameOrder: 'given_first', honorificCulture: 'warm_familial' },
  PE: { primaryLanguage: 'es', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'any_vetted', postpartumTradition: 'cuarentena_40', griefMilestones: [9, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'cash_voucher', nameOrder: 'given_first', honorificCulture: 'warm_familial' },
  DE: { primaryLanguage: 'de', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h24', timeOrientation: 'monochronic', worldviewPrimary: 'guilt_innocence', trustStyle: 'task_cognitive', hospitalityStyle: 'quiet_drop', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'eu_uk_14', privacyRegime: 'eu_uk_gdpr', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'sepa_inst', nameOrder: 'given_first', honorificCulture: 'formal' },
  FR: { primaryLanguage: 'fr', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h24', timeOrientation: 'monochronic', worldviewPrimary: 'guilt_innocence', trustStyle: 'relational_affective', hospitalityStyle: 'brief_visit', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'eu_uk_14', privacyRegime: 'eu_uk_gdpr', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'sepa_inst', nameOrder: 'given_first', honorificCulture: 'formal' },
  ES: { primaryLanguage: 'es', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h24', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'any_vetted', postpartumTradition: 'cuarentena_40', griefMilestones: [7, 30, 365], allergenStandard: 'eu_uk_14', privacyRegime: 'eu_uk_gdpr', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'sepa_inst', nameOrder: 'given_first', honorificCulture: 'warm_familial' },
  JP: { primaryLanguage: 'ja', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h24', timeOrientation: 'monochronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'brief_visit', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 49, 365], allergenStandard: 'jp_8_20', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'line', paymentRail: 'jp_bank', nameOrder: 'family_first', honorificCulture: 'high_deference' },
  KR: { primaryLanguage: 'ko', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h12', timeOrientation: 'monochronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'brief_visit', visitModestyDefault: 'any_vetted', postpartumTradition: 'zuo_yuezi_30', griefMilestones: [3, 49, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'kakaotalk', paymentRail: 'kr_bank', nameOrder: 'family_first', honorificCulture: 'high_deference' },
  VN: { primaryLanguage: 'vi', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'mon', hourCycle: 'h24', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'same_gender_preferred', postpartumTradition: 'zuo_yuezi_30', griefMilestones: [49, 100, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'zalo', paymentRail: 'cash_voucher', nameOrder: 'family_first', honorificCulture: 'high_deference' },
  PH: { primaryLanguage: 'tl', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'any_vetted', postpartumTradition: 'cuarentena_40', griefMilestones: [9, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'messenger_viber', paymentRail: 'gcash_instapay', nameOrder: 'given_first', honorificCulture: 'warm_familial' },
  IN: { primaryLanguage: 'hi', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'same_gender_or_couple', postpartumTradition: 'cuarentena_40', griefMilestones: [13, 30, 365], allergenStandard: 'codex', privacyRegime: 'in_dpdp', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'upi', nameOrder: 'given_first', honorificCulture: 'high_deference' },
  KE: { primaryLanguage: 'sw', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'landmark_pluscode', weekStart: 'sun', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'same_gender_preferred', postpartumTradition: 'cuarentena_40', griefMilestones: [7, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'mpesa', nameOrder: 'given_first', honorificCulture: 'high_deference' },
  NG: { primaryLanguage: 'en', secondaryLanguages: ['ha', 'yo', 'ig'], unitSystem: 'metric', addressModel: 'landmark_pluscode', weekStart: 'mon', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'power_fear', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'same_gender_preferred', postpartumTradition: 'cuarentena_40', griefMilestones: [7, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'cash_voucher', nameOrder: 'given_first', honorificCulture: 'high_deference' },
  ZA: { primaryLanguage: 'en', secondaryLanguages: ['zu', 'xh', 'af'], unitSystem: 'metric', addressModel: 'street_postal', weekStart: 'sun', hourCycle: 'h24', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'brief_visit', visitModestyDefault: 'any_vetted', postpartumTradition: 'standard', griefMilestones: [7, 30, 365], allergenStandard: 'codex', privacyRegime: 'za_popia', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'za_eft', nameOrder: 'given_first', honorificCulture: 'moderate' },
  AE: { primaryLanguage: 'ar', secondaryLanguages: ['en'], unitSystem: 'metric', addressModel: 'po_box', weekStart: 'mon', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'honor_shame', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'same_gender_or_couple', postpartumTradition: 'cuarentena_40', griefMilestones: [3, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'cash_voucher', nameOrder: 'single_display', honorificCulture: 'high_deference' },
  UG: { primaryLanguage: 'en', secondaryLanguages: ['sw'], unitSystem: 'metric', addressModel: 'landmark_pluscode', weekStart: 'mon', hourCycle: 'h12', timeOrientation: 'polychronic', worldviewPrimary: 'power_fear', trustStyle: 'relational_affective', hospitalityStyle: 'shared_table', visitModestyDefault: 'same_gender_preferred', postpartumTradition: 'cuarentena_40', griefMilestones: [7, 40, 365], allergenStandard: 'codex', privacyRegime: 'global_min', screeningScheme: 'local_reference', primaryChannel: 'whatsapp', paymentRail: 'mpesa', nameOrder: 'given_first', honorificCulture: 'high_deference' }
};

const SOUTHERN_HEMISPHERE_COUNTRIES = new Set(['AU','NZ','ZA','BR','AR','CL','PE','UY','PY','BO','BW','NA','ZW','MZ','MG','ID','PG','FJ','EC','TZ','ZM','MW','AO']);
const NO_POSTAL_COUNTRIES = new Set(['AE','HK','UG','AO','JM','BS','BO','QA','GH','ZW','FJ','GY','SR','TZ','RW','BI']);
const RTL_LANGS = new Set(['ar','he','fa','ur']);

export function getSeasonForHemisphere(monthIndex = new Date().getMonth(), hemisphere = 'N') {
  const m = ((Number(monthIndex) % 12) + 12) % 12;
  const northSeason = (m === 11 || m <= 1) ? 'winter' : (m <= 4 ? 'spring' : (m <= 7 ? 'summer' : 'autumn'));
  if (hemisphere !== 'S') return northSeason;
  const flip = { winter: 'summer', spring: 'autumn', summer: 'winter', autumn: 'spring' };
  return flip[northSeason];
}

export function inferHazards({ countryCode = 'US', stateCode = '', postalCode = '', city = '', latitude = null } = {}) {
  const cc = String(countryCode || 'US').toUpperCase();
  const st = String(stateCode || '').toUpperCase();
  const z3 = /^\d{3}/.test(String(postalCode || '').trim()) ? Number(String(postalCode).trim().slice(0, 3)) : null;
  const cLower = String(city || '').toLowerCase();

  if (cc === 'US') {
    // Intra-state US 3-digit ZIP microclimate overrides
    if (st === 'CA' || (z3 !== null && z3 >= 900 && z3 <= 961)) {
      if (z3 === 961 || z3 === 957 || /tahoe|truckee|mammoth|big bear|soda springs|quincy|susanville/.test(cLower)) {
        return ['snow_freeze', 'wildfire_smoke', 'earthquake_tsunami', 'power_outage'];
      }
      if (z3 === 922 || /palm springs|indio|el centro|blythe|coachella/.test(cLower)) {
        return ['extreme_heat', 'earthquake_tsunami', 'power_outage'];
      }
      return ['wildfire_smoke', 'extreme_heat', 'earthquake_tsunami', 'power_outage'];
    }
    if (st === 'TX' || (z3 !== null && z3 >= 750 && z3 <= 799)) {
      if ((z3 !== null && ((z3 >= 770 && z3 <= 779) || (z3 >= 783 && z3 <= 785))) || /houston|galveston|beaumont|corpus christi|brownsville/.test(cLower)) {
        return ['hurricane_cyclone', 'extreme_heat', 'flood_monsoon', 'power_outage'];
      }
      if ((z3 !== null && z3 >= 797 && z3 <= 799) || /el paso|midland|odessa/.test(cLower)) {
        return ['extreme_heat', 'power_outage'];
      }
      return ['tornado_severe', 'extreme_heat', 'power_outage'];
    }
    if (st === 'HI' || (z3 !== null && z3 >= 967 && z3 <= 969)) {
      return ['hurricane_cyclone', 'earthquake_tsunami', 'temperate'];
    }
    if (st === 'AK' || (z3 !== null && z3 >= 995 && z3 <= 999)) {
      return ['snow_freeze', 'earthquake_tsunami'];
    }
    if (st === 'WA' || st === 'OR') {
      if ((z3 !== null && ((z3 >= 980 && z3 <= 986) || (z3 >= 970 && z3 <= 974))) || /seattle|tacoma|portland|eugene|olympia|bellingham|salem/.test(cLower)) {
        return ['temperate', 'earthquake_tsunami', 'wildfire_smoke'];
      }
      return ['wildfire_smoke', 'snow_freeze'];
    }
    if (st === 'AZ' || st === 'NV') {
      if (z3 === 860 || (z3 !== null && z3 >= 894 && z3 <= 898) || /flagstaff|reno|carson|tahoe/.test(cLower)) {
        return ['snow_freeze', 'wildfire_smoke'];
      }
      return ['extreme_heat', 'power_outage'];
    }
    if (WILDFIRE_US_STATES.has(st)) return ['wildfire_smoke', 'extreme_heat', 'power_outage'];
    if (HEAT_US_STATES.has(st)) return ['extreme_heat', 'power_outage'];
    if (HURRICANE_US_STATES.has(st)) return ['hurricane_cyclone', 'flood_monsoon', 'extreme_heat'];
    if (TORNADO_US_STATES.has(st)) return ['tornado_severe', 'extreme_heat'];
    if (SNOW_US_STATES.has(st)) return ['snow_freeze', 'tornado_severe'];
    if (!st && z3 === null) return ['temperate'];
    return ['temperate'];
  }
  if (['CA','NO','SE','FI','IS','RU','PL'].includes(cc)) return ['snow_freeze'];
  if (['JP','TW','PH'].includes(cc)) return ['hurricane_cyclone', 'earthquake_tsunami', 'flood_monsoon'];
  if (['BS','JM','CU'].includes(cc)) return ['hurricane_cyclone', 'flood_monsoon'];
  if (['AE','SA','EG','QA','KW','OM'].includes(cc)) return ['extreme_heat'];
  if (cc === 'AU') return ['wildfire_smoke', 'extreme_heat', 'flood_monsoon'];
  if (['NZ','CL','ID','TR','PE'].includes(cc)) return ['temperate', 'earthquake_tsunami'];
  if (cc === 'ZA') return ['temperate', 'power_outage'];
  if (['GB','IE','FR','DE','NL','BE'].includes(cc)) return ['temperate', 'flood_monsoon'];
  if (['KE','NG','UG','TZ','GH','BR','IN','CO'].includes(cc)) return ['temperate', 'flood_monsoon'];
  if (typeof latitude === 'number' && latitude >= 43) return ['snow_freeze'];
  return ['temperate'];
}

// 4D Chrono-Climate Resolver (Location x Hemisphere x Current Month)
export function resolveChronoClimate({ countryCode = 'US', stateCode = '', postalCode = '', city = '', latitude = null, monthIndex = new Date().getMonth(), overrideClimateId = '' } = {}) {
  const cc = String(countryCode || 'US').toUpperCase();
  const lat = Number.isFinite(Number(latitude)) ? Number(latitude) : null;
  const hemisphere = (lat !== null && lat < 0) || SOUTHERN_HEMISPHERE_COUNTRIES.has(cc) ? 'S' : 'N';
  const activeSeason = getSeasonForHemisphere(monthIndex, hemisphere);
  const hazards = inferHazards({ countryCode: cc, stateCode, postalCode, city, latitude: lat });
  const basePrimary = (overrideClimateId && CLIMATE_PROFILES[overrideClimateId])
    ? overrideClimateId
    : (hazards.find(h => CLIMATE_PROFILES[h]) || 'temperate');

  // Shift active seasonal gear/seeds out of winter-only snow during warm summer months
  let activeSeasonalFocus = basePrimary;
  if (basePrimary === 'snow_freeze' && activeSeason === 'summer') {
    activeSeasonalFocus = hazards.includes('wildfire_smoke')
      ? 'wildfire_smoke'
      : (hazards.includes('tornado_severe') ? 'tornado_severe' : 'temperate');
  }
  return {
    hemisphere,
    monthIndex: ((Number(monthIndex) % 12) + 12) % 12,
    activeSeason,
    primaryHazard: basePrimary,
    activeSeasonalFocus,
    hazards: Array.from(new Set([basePrimary, ...hazards]))
  };
}

export function inferClimateId({ countryCode = 'US', stateCode = '', postalCode = '', city = '', latitude = null } = {}) {
  const hazards = inferHazards({ countryCode, stateCode, postalCode, city, latitude });
  const primary = hazards.find(h => CLIMATE_PROFILES[h]);
  return primary || 'temperate';
}

export function inferSettlementId({ countryCode = 'US', city = '', sizeTier = '', settlementHint = '' } = {}) {
  const hintMap = {
    urban: 'dense_urban',
    dense_urban: 'dense_urban',
    suburban: 'suburban_town',
    small_town: 'suburban_town',
    suburban_town: 'suburban_town',
    rural: 'rural_township',
    rural_township: 'rural_township',
    house_or_distributed: 'house_or_distributed',
    informal_or_global_south: 'informal_or_global_south'
  };
  const mappedHint = hintMap[String(settlementHint || '').toLowerCase()];
  if (mappedHint && SETTLEMENT_PROFILES[mappedHint]) return mappedHint;
  const c = String(city || '').toLowerCase();
  const cc = String(countryCode || 'US').toUpperCase();
  if (/new york|manhattan|brooklyn|queens|bronx|chicago|san francisco|san jose|oakland|los angeles|san diego|sacramento|boston|seattle|portland|houston|dallas|austin|san antonio|fort worth|phoenix|miami|atlanta|denver|minneapolis|saint paul|st\. paul|philadelphia|washington|baltimore|detroit|charlotte|nashville|london|seoul|tokyo|singapore|hong kong|paris|toronto|sydney|melbourne|s[aã]o paulo|mexico city|nairobi|lagos|manila/.test(c)) {
    return 'dense_urban';
  }
  if (['KE','NG','IN','PH','BR','UG','TZ'].includes(cc)) return 'informal_or_global_south';
  if (sizeTier === 'micro_under_40' || sizeTier === 'micro_25') return 'house_or_distributed';
  return 'suburban_town';
}

/**
 * Deterministically compiles a complete 8-Axis ChurchDNA Manifest (0ms, 100% offline-safe).
 * Optional `aiCompiled` and `pastorOverrides` merge cleanly on top before Firewall validation.
 */
export function resolveChurchDNA(tenant = {}, cfg = {}, { aiCompiled = null, pastorOverrides = null, monthIndex = null } = {}) {
  const countryCode = String(cfg.countryCode || tenant.countryCode || 'US').toUpperCase();
  const stateCode = String(tenant.stateCode || cfg.stateCodeOverride || cfg.stateCode || '').toUpperCase();
  const postalCode = String(tenant.zipCode || cfg.zipCode || cfg.churchZip || '').trim();
  const city = String(tenant.city || '');
  const lat = Number.isFinite(Number(tenant.lat)) ? Number(tenant.lat) : null;
  const lng = Number.isFinite(Number(tenant.lng)) ? Number(tenant.lng) : null;
  const posture = ['open', 'sensitive', 'stealth'].includes(cfg.securityPosture || tenant.securityPosture)
    ? (cfg.securityPosture || tenant.securityPosture)
    : 'open';

  const effectiveMonth = (typeof monthIndex === 'number' && Number.isFinite(monthIndex))
    ? monthIndex
    : (typeof cfg._monthOverride === 'number' ? cfg._monthOverride : new Date().getMonth());

  // Zone 1 Deterministic 4D Chrono-Climate (never overridden by unverified AI)
  const chrono = resolveChronoClimate({
    countryCode,
    stateCode,
    postalCode,
    city,
    latitude: lat,
    monthIndex: effectiveMonth,
    overrideClimateId: cfg.climateId || ''
  });
  const climateId = chrono.primaryHazard;
  const hazards = chrono.hazards;

  const settlementId = inferSettlementId({
    countryCode,
    city,
    sizeTier: tenant.sizeTier || cfg.sizeTier || '',
    settlementHint: cfg.settlementId || ''
  });
  const polityId = POLITY_PROFILES[cfg.polityId] ? cfg.polityId : 'non_denom';

  const civic = COUNTRY_SAFETY_REGISTRY[countryCode] || COUNTRY_SAFETY_REGISTRY.DEFAULT;
  const countryMeta = GLOBAL_COUNTRY_DEFAULTS[countryCode] || {
    primaryLanguage: 'en',
    secondaryLanguages: [],
    unitSystem: countryCode === 'US' ? 'imperial' : 'metric',
    addressModel: NO_POSTAL_COUNTRIES.has(countryCode) ? 'landmark_pluscode' : 'street_postal',
    weekStart: 'mon',
    hourCycle: 'h24',
    timeOrientation: 'monochronic',
    worldviewPrimary: 'guilt_innocence',
    trustStyle: 'relational_affective',
    hospitalityStyle: 'brief_visit',
    visitModestyDefault: 'any_vetted',
    postpartumTradition: 'standard',
    griefMilestones: [7, 30, 365],
    allergenStandard: 'codex',
    privacyRegime: 'global_min',
    screeningScheme: 'local_reference',
    primaryChannel: 'whatsapp',
    paymentRail: 'cash_voucher',
    nameOrder: 'given_first',
    honorificCulture: 'moderate'
  };
  const climate = CLIMATE_PROFILES[climateId] || CLIMATE_PROFILES.temperate;
  const settlement = SETTLEMENT_PROFILES[settlementId] || SETTLEMENT_PROFILES.suburban_town;
  const polity = POLITY_PROFILES[polityId];

  const density = settlementId === 'dense_urban'
    ? 'dense_urban'
    : (settlementId === 'rural_township' ? 'rural' : 'suburban');
  const deliverySurface = settlementId === 'dense_urban'
    ? 'lobby_curbside'
    : (settlementId === 'informal_or_global_south' ? 'hand_to_hand' : 'front_porch');
  const mobility = settlementId === 'dense_urban' ? 'transit_walk' : 'car';

  const polityFamilyMap = {
    anglican: 'episcopal',
    catholic: 'episcopal',
    orthodox: 'episcopal',
    episcopal: 'episcopal',
    methodist: 'connexional',
    lutheran: 'connexional',
    reformed: 'presbyterian',
    presbyterian: 'presbyterian',
    baptist: 'congregational',
    pentecostal: 'pentecostal',
    house_church: 'house',
    non_denom: 'non_denom'
  };
  const rawPolityKey = String(cfg.polityId || '').toLowerCase();
  const polityFamily = cfg.polityFamily || polityFamilyMap[rawPolityKey] || polityFamilyMap[polityId] || 'non_denom';
  const sacramentalCare = Boolean(cfg.sacramentalCare || cfg.liturgicalHomeboundCommunion || polityFamily === 'episcopal');

  const primaryLanguage = String(cfg.primaryLanguage || countryMeta.primaryLanguage || 'en').toLowerCase();
  const baseLangs = Array.isArray(cfg.languages) && cfg.languages.length
    ? cfg.languages
    : Array.from(new Set([primaryLanguage, ...countryMeta.secondaryLanguages, 'en']));
  const secondaryLanguages = baseLangs.filter(l => l !== primaryLanguage);

  const sizeTier = tenant.sizeTier || cfg.sizeTier || 'mid_200';
  const topology = cfg.topology || (cfg.multiCampusDetected || sizeTier === 'multicampus_900'
    ? 'multi_campus'
    : (settlementId === 'house_or_distributed' ? 'house_network' : 'single_site'));
  const staffBench = cfg.staffBench || (['micro_25', 'micro_under_40', 'small_45', 'chapel_45'].includes(sizeTier) ? 'solo_bivoc' : 'multi_staff');
  const venueType = cfg.venueType || (topology === 'house_network' ? 'house_network' : 'owned_building');
  const lifecycleStage = cfg.lifecycleStage || 'established';
  const worldviewPrimary = cfg.worldviewPrimary || countryMeta.worldviewPrimary || 'guilt_innocence';
  const helpSeekingMode = cfg.helpSeekingMode || (worldviewPrimary === 'honor_shame' ? 'reverse_offer_first' : 'direct_self_serve');
  const insuranceShield = {
    volunteerDriving: cfg.insuranceShield?.volunteerDriving !== false,
    laddersAndPowerTools: Boolean(cfg.insuranceShield?.laddersAndPowerTools),
    inHomeChildcare: Boolean(cfg.insuranceShield?.inHomeChildcare),
    homeCookedMeals: cfg.insuranceShield?.homeCookedMeals !== false,
    layMentoring: cfg.insuranceShield?.layMentoring !== false
  };
  const benevolenceSpectrum = cfg.benevolenceSpectrum || 'guided_stewardship';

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

  const geo = {
    countryCode,
    admin1: stateCode,
    postalCode,
    city,
    lat,
    lng,
    hemisphere: chrono.hemisphere,
    unitSystem: cfg.unitSystem || countryMeta.unitSystem,
    addressModel: cfg.addressModel || countryMeta.addressModel
  };
  const time = {
    timezone: tenant.timezone || cfg.timezone || 'UTC',
    weekStart: cfg.weekStart || countryMeta.weekStart,
    hourCycle: cfg.hourCycle || countryMeta.hourCycle,
    timeOrientation: cfg.timeOrientation || countryMeta.timeOrientation,
    gatheringDay: cfg.gatheringDay || civic.gatheringDay,
    liturgicalCalendar: cfg.liturgicalCalendar || (polityId === 'orthodox' ? 'orthodox' : (polityFamily === 'episcopal' ? 'western' : 'standard'))
  };
  const organization = {
    sizeBand: sizeTier,
    topology,
    governanceModel: cfg.governanceModel || (topology === 'multi_campus' ? 'hub_and_spoke' : 'single'),
    venueType,
    lifecycleStage,
    staffBench,
    rhythmArchetype: cfg.rhythmArchetype || 'standard',
    copyRegister: cfg.copyRegister || 'neighborly_practical',
    chmsStack: cfg.detectedPlatform?.id || null
  };
  const culture = {
    framing: cfg.culturalFraming || (worldviewPrimary === 'honor_shame' ? 'honor_shame_indirect' : 'direct_self_serve'),
    worldviewPrimary,
    helpSeekingMode,
    trustStyle: cfg.trustStyle || countryMeta.trustStyle,
    hospitalityStyle: cfg.hospitalityStyle || countryMeta.hospitalityStyle,
    visitModestyDefault: cfg.visitModestyDefault || countryMeta.visitModestyDefault,
    postpartumTradition: cfg.postpartumTradition || countryMeta.postpartumTradition,
    griefMilestones: Array.isArray(cfg.griefMilestones) && cfg.griefMilestones.length ? cfg.griefMilestones : countryMeta.griefMilestones,
    gatheringDay: cfg.gatheringDay || civic.gatheringDay,
    careUnit: cfg.careUnit || (['KE','NG','IN','PH','MX','BR','CO','PE','AE'].includes(countryCode) ? 'extended_multigen' : 'nuclear'),
    allergenStandard: cfg.allergenStandard || countryMeta.allergenStandard,
    dietaryBaseline: cfg.dietaryBaseline || (countryCode === 'IN' ? 'veg_aware' : (countryCode === 'AE' ? 'pork_free_aware' : 'standard')),
    primaryLanguage,
    secondaryLanguages,
    autoSelectHostLocale: cfg.autoSelectHostLocale !== false,
    communicationModality: cfg.communicationModality || (cfg.voiceFirst ? 'oral_first' : 'literate_text'),
    nameOrder: cfg.nameOrder || countryMeta.nameOrder,
    honorificCulture: cfg.honorificCulture || countryMeta.honorificCulture,
    dir: RTL_LANGS.has(primaryLanguage) ? 'rtl' : 'ltr',
    languages: baseLangs
  };
  const compliance = {
    privacyRegime: cfg.privacyRegime || countryMeta.privacyRegime,
    screeningScheme: cfg.screeningScheme || countryMeta.screeningScheme,
    mandatoryReportingJurisdiction: countryCode === 'US' && stateCode ? `US-${stateCode}` : countryCode,
    sharedDeviceMode: Boolean(cfg.sharedDeviceMode),
    insuranceShield,
    benevolenceSpectrum
  };
  const messaging = {
    primaryChannel: cfg.primaryChannel || countryMeta.primaryChannel,
    fallbackChannel: countryCode === 'US' ? 'email' : 'sms_rcs'
  };

  const base = {
    schemaVersion: '1.0',
    dnaVersion: '2.0',
    tenantId: tenant.id || 'default',
    campusId: cfg._activeCampusId || 'main',
    countryCode,
    stateCode,
    city,
    posture,
    geo,
    time,
    chrono,
    hazards,
    settlement: { ...settlement, density, deliverySurface, mobility },
    climate: { ...climate, primaryHazard: hazards[0], activeSeasonalFocus: chrono.activeSeasonalFocus, hazards },
    organization,
    culture,
    polity: { id: polityId, family: polityFamily, sacramentalCare, ...voice },
    compliance,
    messaging,
    economics: {
      rail: cfg.benevolenceRail || civic.rail,
      paymentRail: cfg.paymentRail || countryMeta.paymentRail,
      currency: civic.currency,
      taxRegime: civic.taxRegime,
      benevolenceSpectrum,
      showUsIrsRules: countryCode === 'US'
    },
    connectivity: {
      mode: cfg.connectivityMode || 'standard',
      voiceFirst: Boolean(cfg.voiceFirst),
      lowData: Boolean(cfg.lowData)
    },
    civic: { ...civic },
    pillars: {
      place: { geo, time, chrono, hazards, settlement: { density, deliverySurface, mobility } },
      church: { ...organization, polity: { id: polityId, family: polityFamily, sacramentalCare } },
      people: { ...culture },
      guardrails: { posture, ...compliance, civic: { ...civic }, overflowCovenantEnabled: Boolean(cfg.overflowCovenantEnabled) }
    },
    provenance: {
      location: cfg.stateCodeOverride || cfg.zipCode ? (cfg._dnaProvenance?.location || 'override') : (stateCode ? 'default' : 'unknown'),
      climate: cfg.climateId ? 'pastor_override' : (stateCode || postalCode ? 'geo_inferred' : 'default'),
      polity: cfg.polityId || cfg.vocabPreset ? 'inferred_or_override' : 'default',
      venueType: cfg._dnaProvenance?.venueType || (cfg.venueType ? 'override' : 'default')
    },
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
  // 4D Chrono-Climate drives seasonal seeds so MN does not show snow shovels in July
  const cid = d.chrono?.activeSeasonalFocus || d.climate?.activeSeasonalFocus || d.climate?.id || 'temperate';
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
      youthCrewTitle: 'Saturday Leaf & Snow Crew (Grades 7–12)',
      bulkCoopItem: '50-lb Bag Pet-Safe Sidewalk Ice Melt (4-Way At-Cost Split)',
      bulkCoopNote: '~$6 per bucket · Zero markup',
      bulkCoopSubtitle: 'Team up with 2–4 families to split orchard crates, pantry staples, or sidewalk salt strictly at receipt cost.',
      bulkCoopPlaceholder: 'e.g., 50-lb King Arthur Flour, Case of Paper Towels, or Sidewalk Salt',
      bulletin1Title: 'Snow Shoveling, Lawn Mowing & Dog Walking',
      aidEnergyNote: 'Peak winter heating backlog — apply early',
      starterHousehold2NextStep: 'Bring large-print Sunday bulletin & check sidewalk salt bucket',
      quietHeroContribution: 'Mark D. (3 early snow clearings & clinic ride)'
    },
    wildfire_smoke: {
      need2Title: 'A senior household in West Area needs a HEPA air-filter setup & shade check',
      need2Reveal: 'Clean-Air Filter & Fan Setup — Mrs. Morales',
      freeGearItem: 'Tabletop HEPA Air Purifier & Kids Rain Shell (Size 8)',
      youthCrewTitle: 'Saturday Brush-Clearing & Clean-Air Kit Crew (Grades 7–12)',
      bulkCoopItem: '4-Pack MERV-13 Clean-Air Filters & N95 Masks (4-Way At-Cost Split)',
      bulkCoopNote: '~$9 per household · Hardware case split at cost',
      bulkCoopSubtitle: 'Team up with 2–4 families to split produce crates, pantry staples, or clean-air filters strictly at receipt cost.',
      bulkCoopPlaceholder: 'e.g., Bulk Rice or Flour, Case of Paper Towels, or MERV-13 Filter Pack',
      bulletin1Title: 'Yard Clearing, Errands & Dog Walking',
      aidEnergyNote: 'Peak cooling & clean-air utility backlog — apply early',
      starterHousehold2NextStep: 'Bring large-print Sunday bulletin & check room air-filter indicator',
      quietHeroContribution: 'Mark D. (3 senior HEPA clean-air setups & clinic ride)'
    },
    extreme_heat: {
      need2Title: 'A senior household in West Area needs cooling fan setup & hydration drop',
      need2Reveal: 'Cooling Fan & Water Drop — Mrs. Morales',
      freeGearItem: 'Kids Sun Hat, Sneakers (Size 8) & Desk Cooling Fan',
      youthCrewTitle: 'Early-Morning Shade & Hydration Crew (Grades 7–12)',
      bulkCoopItem: 'Electrolyte Hydration Cases & Shade Tarps (4-Way At-Cost Split)',
      bulkCoopNote: '~$7 per household · Wholesale receipt split at cost',
      bulkCoopSubtitle: 'Team up with 2–4 families to split produce crates, pantry staples, or hydration cases strictly at receipt cost.',
      bulkCoopPlaceholder: 'e.g., Bulk Rice or Flour, Case of Paper Towels, or Hydration Pack',
      bulletin1Title: 'Early-Morning Yard Work, Errands & Dog Walking',
      aidEnergyNote: 'Peak summer cooling utility backlog — apply early',
      starterHousehold2NextStep: 'Bring large-print Sunday bulletin & check cooling fan & hydration',
      quietHeroContribution: 'Mark D. (3 senior AC & hydration checks & clinic ride)'
    },
    hurricane_cyclone: {
      need2Title: 'A senior household in West Area needs storm-prep & ground-level yard check',
      need2Reveal: 'Storm Prep & Supply Check — Mrs. Alvarez',
      freeGearItem: 'Kids Rain Boots (Size 8) & Weatherproof Backpack',
      youthCrewTitle: 'Saturday Storm-Prep & Yard Crew (Grades 7–12)',
      bulkCoopItem: 'Heavy Storm Tarps & Lantern Battery Case (4-Way At-Cost Split)',
      bulkCoopNote: '~$8 per household · Bulk supply split at cost',
      bulkCoopSubtitle: 'Team up with 2–4 families to split produce crates, pantry staples, or storm-prep supplies strictly at receipt cost.',
      bulkCoopPlaceholder: 'e.g., Bulk Rice or Flour, Case of Paper Towels, or Storm Battery Pack',
      bulletin1Title: 'Yard Cleanup, Storm Prep & Dog Walking',
      aidEnergyNote: 'Post-storm utility relief backlog — apply early',
      starterHousehold2NextStep: 'Bring large-print Sunday bulletin & check storm lantern batteries',
      quietHeroContribution: 'Mark D. (3 senior storm-prep porch checks & clinic ride)'
    },
    tornado_severe: {
      need2Title: 'A senior household in West Area needs ground-level branch pickup',
      need2Reveal: 'Ground-Level Yard Cleanup — Mrs. Carter',
      freeGearItem: 'Kids Rain Jacket (Size 8) & Rechargeable Lantern',
      youthCrewTitle: 'Saturday Storm-Cleanup & Yard Crew (Grades 7–12)',
      bulkCoopItem: 'Weather-Radio Battery Brick & Heavy Work Tarps (4-Way At-Cost Split)',
      bulkCoopNote: '~$7 per household · Bulk case split at cost',
      bulkCoopSubtitle: 'Team up with 2–4 families to split orchard crates, pantry staples, or storm-prep supplies strictly at receipt cost.',
      bulkCoopPlaceholder: 'e.g., Bulk Flour, Case of Paper Towels, or Storm Battery Pack',
      bulletin1Title: 'Yard Cleanup, Lawn Mowing & Dog Walking',
      aidEnergyNote: 'Seasonal utility assistance backlog — apply early',
      starterHousehold2NextStep: 'Bring large-print Sunday bulletin & check weather-radio batteries',
      quietHeroContribution: 'Mark D. (3 post-storm senior yard checks & clinic ride)'
    },
    temperate: {
      need2Title: 'A senior household in West Area needs quick yard & outdoor help',
      need2Reveal: 'Outdoor & Errand Help — Mrs. Lin',
      freeGearItem: 'Kids Rain Jacket & Waterproof Sneakers (Size 8)',
      youthCrewTitle: 'Saturday Neighborhood Yard & Errand Crew (Grades 7–12)',
      bulkCoopItem: 'Pantry Broth, Soup & Paper-Goods Case (4-Way At-Cost Split)',
      bulkCoopNote: '~$8 per household · Exact wholesale receipt split',
      bulkCoopSubtitle: 'Team up with 2–4 families to split produce crates, pantry staples, or household supplies strictly at receipt cost.',
      bulkCoopPlaceholder: 'e.g., Bulk Flour or Rice, Case of Paper Towels, or Soup Pantry Case',
      bulletin1Title: 'Lawn Mowing, Yard Help & Dog Walking',
      aidEnergyNote: 'Seasonal utility assistance — apply early',
      starterHousehold2NextStep: 'Bring large-print Sunday bulletin & check porch light bulb',
      quietHeroContribution: 'Mark D. (3 early senior porch drops & clinic ride)'
    }
  };
  const cx = climateExtras[cid] || climateExtras.temperate;
  const isPortableVenue = ['portable_school', 'portable_other', 'house_network'].includes(d.organization?.venueType);
  const foodRescuePickupSpot = isPortableVenue ? 'Host Household Cooler Pickup' : 'Church Kitchen Side Door';
  const foodRescueAllergenNote = d.geo?.unitSystem === 'metric' || d.geo?.unitSystem === 'uk_hybrid'
    ? 'Contains Wheat, Milk · Kept chilled at 3°C'
    : 'Contains Wheat, Milk · Kept chilled at 37°F';

  return {
    surplusPoolTitle: sPack.title,
    freeGearItem: cx.freeGearItem,
    youthCrewTitle: cx.youthCrewTitle,
    bulkCoopItem: cx.bulkCoopItem,
    bulkCoopNote: cx.bulkCoopNote,
    bulkCoopSubtitle: cx.bulkCoopSubtitle,
    bulkCoopPlaceholder: cx.bulkCoopPlaceholder,
    bulletin1Title: cx.bulletin1Title,
    aidEnergyNote: cx.aidEnergyNote,
    starterHousehold2NextStep: cx.starterHousehold2NextStep,
    quietHeroContribution: cx.quietHeroContribution,
    foodRescuePickupSpot,
    foodRescueAllergenNote,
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

/**
 * Region-, Polity-, and Imported-Staff-Aware Seed & Local Resource Resolver (v30.7.0)
 * Eliminates hardcoded Minnesota / demo leader leakage for custom and out-of-state churches.
 */
export function resolveRegionalSeedPack(dna = null, cfg = null, tenant = null) {
  const d = dna || resolveChurchDNA();
  const c = cfg || {};
  const t = tenant || {};
  const tid = String(t.id || t.slug || "").trim().toLowerCase();
  const stateCode = String(c.stateCodeOverride || d.geo?.admin1 || t.stateCode || "MN").trim().toUpperCase() || "MN";
  const postalCode = String(c.zipCode || c.churchZip || d.geo?.postalCode || t.zipCode || "").trim();
  const rawCity = String(c.cityOverride || d.geo?.city || t.city || "")
    .replace(/\(Sample\)/gi, "")
    .split(",")[0]
    .trim();
  const isBuiltInMnDemo = (tid === "westbridge" || tid === "grace" || !tid) &&
    !c.churchNameOverride && !c.churchWebsiteUrl && !c.websiteUrl && stateCode === "MN";
  const cityLabel = rawCity || (isBuiltInMnDemo ? "Meadowbrook" : (stateCode + " Local"));

  const GROCERY_BY_STATE = {
    PA: "Weis Markets / Giant Grocery", MD: "Giant Food / Weis Grocery", VA: "Food Lion / Kroger Grocery", WV: "Kroger / Weis Grocery",
    NY: "Wegmans / Tops Friendly Market", NJ: "ShopRite / Wegmans Grocery", MA: "Market Basket / Stop & Shop", CT: "Stop & Shop / ShopRite",
    NH: "Hannaford Supermarket", ME: "Hannaford Supermarket", VT: "Hannaford Supermarket", RI: "Stop & Shop Grocery",
    TX: "H-E-B Neighborhood Grocery", OK: "Crest Foods / Homeland Grocery",
    FL: "Publix Super Market", GA: "Publix / Kroger Grocery", SC: "Publix / Food Lion", NC: "Food Lion / Harris Teeter", AL: "Publix / Winn-Dixie", TN: "Kroger / Publix Grocery",
    CA: "Safeway / Vons Grocery", WA: "Fred Meyer / Safeway", OR: "Fred Meyer / Safeway", AZ: "Fry’s / Safeway Grocery", NV: "Smith’s / Safeway", CO: "King Soopers / Safeway",
    IL: "Jewel-Osco / Mariano’s", IN: "Meijer / Kroger Grocery", OH: "Kroger / Giant Eagle", MI: "Meijer / SpartanNash", WI: "Festival Foods / Pick ’n Save",
    IA: "Hy-Vee Grocery", MO: "Schnucks / Hy-Vee Grocery", KS: "Dillons / Hy-Vee Grocery", NE: "Hy-Vee / Bakers Grocery", KY: "Kroger Grocery",
    MN: isBuiltInMnDemo ? "Coborn’s Grocery" : "Cub / Coborn’s Grocery", ND: "Hornbacher’s / Family Fare", SD: "Hy-Vee / Family Fare"
  };

  const staff = Array.isArray(c.importedStaff) ? c.importedStaff.filter(s => s && s.name) : [];
  const shepherdTitle = d.polity?.shepherd || "Lead Pastor";
  const careLeadTitle = d.polity?.careLead || "Care Lead";
  const careTeamTitle = d.polity?.careTeam || "Care Team";

  const primaryLeader = String(c.primaryLeaderName || staff[0]?.name || (isBuiltInMnDemo ? "Pastor Eli" : shepherdTitle)).trim();
  const backupLeader = String(c.backupLeaderName || staff[1]?.name || (isBuiltInMnDemo ? "Deacon Sarah" : ("On-Call " + careLeadTitle))).trim();
  const thirdLeader = String(staff[2]?.name || (isBuiltInMnDemo ? "Deacon Mark" : ("2nd " + careLeadTitle))).trim();
  const fourthLeader = String(staff[3]?.name || (isBuiltInMnDemo ? "Elder Tim" : (careTeamTitle + " Reviewer"))).trim();
  const sabbaticalBench = String(
    c.sabbaticalBackupLead ||
    (staff[1]?.name ? (staff[1].name + " & " + careTeamTitle + " Bench") : (isBuiltInMnDemo ? "Pastor Jeremiah & Senior Elder Bench" : ("On-Call " + careLeadTitle + " & " + careTeamTitle + " Bench")))
  ).trim();
  const activeRosterNames = staff.length
    ? staff.slice(0, 5).map(s => s.name)
    : (isBuiltInMnDemo ? ["Pastor Eli", "Sarah M.", "Mark D.", "Rachel K."] : [primaryLeader, backupLeader]);

  const STATE_211_URLS = {
    PA: "https://www.pa211.org", MN: "https://www.211unitedway.org", TX: "https://www.211texas.org",
    CA: "https://www.211ca.org", FL: "https://www.fl211.org", NY: "https://www.211nys.org",
    OH: "https://www.211oh.org", MI: "https://www.mi211.org", WI: "https://211wisconsin.communityos.org",
    NC: "https://nc211.org", VA: "https://www.211virginia.org", WA: "https://wa211.org"
  };
  const STATE_UTILITY_URLS = {
    PA: "https://www.compass.state.pa.us", MN: "https://mn.gov/commerce/energy/consumer-assistance/energy-assistance/",
    TX: "https://www.tdhca.texas.gov/comprehensive-energy-assistance-program-ceap", NY: "https://otda.ny.gov/programs/heap/"
  };

  return {
    isBuiltInMnDemo,
    stateCode,
    postalCode,
    cityLabel,
    groceryVendor: String(c.preferredGroceryPartner || GROCERY_BY_STATE[stateCode] || (cityLabel + " Local Grocery Partner")),
    autoVendor: isBuiltInMnDemo ? "Meadowbrook Auto & Tire" : (cityLabel + " Auto & Tire"),
    landlordVendor: isBuiltInMnDemo ? "Valley View Rentals LLC" : (cityLabel + " Housing Rentals LLC"),
    foodShelfName: isBuiltInMnDemo ? "Riverview Area Food Shelf" : (cityLabel + " Area Food Pantry"),
    utilityAgencyName: stateCode + " LIHEAP & County Energy Assistance",
    housingAgencyName: stateCode + " 211 Emergency Housing Bridge",
    primaryLeader,
    backupLeader,
    thirdLeader,
    fourthLeader,
    sabbaticalBench,
    activeRosterNames,
    state211Label: stateCode + " 211 Local Food, Rent & Utility Directory" + (postalCode ? (" (ZIP " + postalCode + ")") : ""),
    state211Url: STATE_211_URLS[stateCode] || "https://www.211.org",
    stateUtilityLabel: stateCode + " LIHEAP Heating / Cooling & Utility Shutoff Grant",
    stateUtilityUrl: STATE_UTILITY_URLS[stateCode] || "https://www.acf.hhs.gov/ocs/programs/liheap",
    stateAgingLabel: cityLabel + " / " + stateCode + " Area Agency on Aging & Caregiver Respite",
    stateAgingUrl: "https://eldercare.acl.gov",
    stateVsoLabel: stateCode + " Accredited County Veterans Service Office (VSO)",
    stateVsoUrl: "https://www.va.gov/get-help-from-accredited-representative/find-rep/"
  };
}
