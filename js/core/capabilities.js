/**
 * Splice™ v26.0 — Stage 2/3 Zero-Byte Capability Registry (js/core/capabilities.js)
 * Keeps inactive guilds out of a small church's cold-boot bundle via dynamic import().
 * Launch Studio inherits sane defaults from Size Band x Community Setting x Mode.
 */

const CAPABILITY_LOADERS = Object.freeze({
  'shepherd-analytics': () => import('../services/shepherd-analytics.js'),
  'tag-along':          () => import('../layers/l1-whole-person-care.js'),
  'group-of-3':         () => import('../layers/l1-discipleship.js'),
  'porch-pantry':       () => import('../layers/w13-build-a-analytics-pantry.js'),
  'mission-field':      () => import('../layers/l3-mission-field.js'),
  'launch-studio':      () => import('../layers/l3-launch-studio.js'),
  'shepherds-watch':    () => import('../layers/l3-shepherds-watch.js')
});

const loadedCache = new Map();
const warmedSet = new Set();

export function deriveDefaultCapabilities(profile = {}) {
  const size = String(profile.sizeBand || 'small_95');
  const isLarge = ['large_420', 'larger_850', 'regional_1800', 'multicampus_900'].includes(size);
  const mode = String(profile.appMode || 'standalone'); // 'standalone' | 'alongside'
  const overrides = (profile.capabilityOverrides && typeof profile.capabilityOverrides === 'object')
    ? profile.capabilityOverrides
    : {};

  return {
    porchCore: true,
    pitchInCore: true,
    togetherCore: true,
    myHouseCore: true,
    deskCore: true,
    tagAlong: false,
    groupOf3: isLarge,
    kettlesOn: false,
    pickYourBrain: isLarge,
    porchPantry: false,
    laundromatNight: false,
    fixItCafe: false,
    buildSprint: isLarge,
    communitySkillGaps: isLarge,
    townVolunteerBoard: false,
    alongsideEmbed: mode === 'alongside',
    ...overrides
  };
}

export function isCapabilityEnabled(id, profile = {}) {
  const caps = deriveDefaultCapabilities(profile);
  return Boolean(caps[id]);
}

export function warmCapability(id) {
  if (warmedSet.has(id) || loadedCache.has(id)) return;
  const loader = CAPABILITY_LOADERS[id];
  if (!loader) return;
  warmedSet.add(id);
  loader().then(mod => loadedCache.set(id, mod)).catch(() => {
    warmedSet.delete(id);
  });
}

export async function loadCapability(id) {
  if (loadedCache.has(id)) return loadedCache.get(id);
  const loader = CAPABILITY_LOADERS[id];
  if (!loader) {
    throw new Error(`SP-CAP-01: Unknown capability "${id}"`);
  }
  const mod = await loader();
  loadedCache.set(id, mod);
  return mod;
}

export function bindPointerWarm(el, capabilityId) {
  if (!el || !CAPABILITY_LOADERS[capabilityId]) return el;
  el.addEventListener('pointerdown', () => warmCapability(capabilityId), { once: true, passive: true });
  return el;
}