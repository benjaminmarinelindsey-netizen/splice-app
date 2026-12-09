import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];

function read(rel) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

function walkJs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJs(full, out);
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

// 1. Verify Canonical Ledger LIVE hooks (+ Ring 1-3 navPath in nav-manifest.js)
const ledgerRaw = read('docs/SPLICE-CANONICAL-LEDGER.json');
const navManifestRaw = read('js/core/nav-manifest.js');
if (!ledgerRaw) {
  errors.push('Missing docs/SPLICE-CANONICAL-LEDGER.json');
} else {
  const ledger = JSON.parse(ledgerRaw);
  const live = ledger.features.filter(f => f.status === 'LIVE');
  for (const f of live) {
    const content = read(f.file);
    if (!content) errors.push(`[${f.id}] Missing file: ${f.file}`);
    else if (f.hook && !content.includes(f.hook)) errors.push(`[${f.id}] Missing hook "${f.hook}" in ${f.file}`);
    if (navManifestRaw && f.navPath && !navManifestRaw.includes(f.navPath)) {
      errors.push(`[${f.id}] navPath "${f.navPath}" not registered in js/core/nav-manifest.js`);
    }
  }
  console.log(`Ledger check: ${live.length} LIVE, ${ledger.features.filter(f => f.status === 'QUEUED').length} QUEUED`);
}

// 2. Verify Manifest PWA Standalone & Separated Icons
const manifestRaw = read('manifest.json');
if (!manifestRaw) {
  errors.push('Missing manifest.json');
} else {
  const m = JSON.parse(manifestRaw);
  if (m.display !== 'standalone') errors.push('manifest.json display must be "standalone"');
  const icons = Array.isArray(m.icons) ? m.icons : [];
  if (!icons.some(i => i.sizes === '192x192' && i.purpose === 'any')) errors.push('manifest.json missing 192x192 any icon');
  if (!icons.some(i => i.sizes === '512x512' && i.purpose === 'any')) errors.push('manifest.json missing 512x512 any icon');
  if (!icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable')) errors.push('manifest.json missing 512x512 maskable icon');
  if (icons.some(i => String(i.purpose || '').includes('any maskable'))) errors.push('manifest.json must separate "any" and "maskable" icons');
  for (const ic of icons) {
    const rel = String(ic.src || '').replace(/^\//, '');
    if (!fs.existsSync(path.join(root, rel))) warnings.push(`Icon not generated yet: ${rel} (run: node tools/generate-icons.mjs)`);
  }
}

// 2b. Verify sw.js PRECACHE_URLS exist on disk
const swRaw = read('sw.js');
if (!swRaw) {
  errors.push('Missing sw.js');
} else {
  const precacheMatch = swRaw.match(/const\s+PRECACHE_URLS\s*=\s*\[([\s\S]*?)\];/);
  if (!precacheMatch) {
    errors.push('sw.js missing PRECACHE_URLS array');
  } else {
    const urlRe = /['"]([^'"]+)['"]/g;
    let um;
    while ((um = urlRe.exec(precacheMatch[1])) !== null) {
      const u = um[1];
      if (u === '/') continue;
      const rel = u.replace(/^\//, '');
      if (!fs.existsSync(path.join(root, rel))) {
        if (rel.startsWith('assets/fonts/')) {
          warnings.push(`Optional vendored font in sw.js not downloaded yet: ${rel}`);
        } else {
          errors.push(`Broken sw.js PRECACHE_URLS entry (file missing): ${u}`);
        }
      }
    }
  }
}

// 3. Verify Zero innerHTML & Zero Inline Styles in frontend JS
const jsFiles = walkJs(path.join(root, 'js'));
for (const full of jsFiles) {
  const rel = path.relative(root, full);
  const src = fs.readFileSync(full, 'utf8');
  if (/\.innerHTML\s*=/.test(src)) errors.push(`Forbidden innerHTML found in ${rel}`);
  if (/style\s*:\s*['"`]/.test(src) || /setAttribute\(\s*['"]style['"]/.test(src)) {
    errors.push(`Forbidden inline style attribute found in ${rel}`);
  }
}

// 4. Verify JSON UTF-8 / Zero Mojibake & Depth Floors
const dataDir = path.join(root, 'data');
if (fs.existsSync(dataDir)) {
  for (const f of fs.readdirSync(dataDir).filter(x => x.endsWith('.json'))) {
    const raw = fs.readFileSync(path.join(dataDir, f), 'utf8');
    try { JSON.parse(raw); } catch (e) { errors.push(`Invalid JSON in data/${f}: ${e.message}`); }
    if (/(?:ðŸ|Ã¢|Ã°|â€|ï¸)/.test(raw)) errors.push(`UTF-8 mojibake detected in data/${f}`);
  }
}

const needRaw = read('data/need_ladders.json');
if (needRaw) {
  const ladders = JSON.parse(needRaw);
  if (!Array.isArray(ladders) || ladders.length < 12) {
    errors.push(`Need ladders regression: expected >= 12 ladders, found ${Array.isArray(ladders) ? ladders.length : 0}`);
  } else {
    for (const l of ladders) {
      if (!Array.isArray(l.options) || l.options.length < 6) errors.push(`Need ladder "${l.id}" has fewer than 6 options`);
      if (!l.wheelhouseTier || !l.howGuideId) errors.push(`Need ladder "${l.id}" missing wheelhouseTier or howGuideId`);
    }
  }
}

const crisisRaw = read('data/crisis_checklists.json');
if (crisisRaw) {
  const crises = JSON.parse(crisisRaw);
  if (!Array.isArray(crises) || crises.length < 34) {
    errors.push(`Crisis catalog regression: expected >= 34 crises, found ${Array.isArray(crises) ? crises.length : 0}`);
  } else {
    for (const c of crises) {
      if (!Array.isArray(c.steps) || c.steps.length < 6) errors.push(`Crisis "${c.id}" has fewer than 6 steps`);
      if (!c.wheelhouseTier || !c.howGuideId) errors.push(`Crisis "${c.id}" missing wheelhouseTier or howGuideId`);
    }
  }
  if (crisisRaw.includes('Safe Valley Bridge')) errors.push('data/crisis_checklists.json still contains legacy "Safe Valley Bridge" term');
  if (crisisRaw.includes('warm overnight host home')) errors.push('data/crisis_checklists.json still contains prohibited informal crisis host home wording');
}

const shRaw = read('data/safeharbor_playbooks.json');
if (!shRaw) {
  errors.push('Missing data/safeharbor_playbooks.json');
} else {
  const sh = JSON.parse(shRaw);
  if (!Array.isArray(sh) || sh.length < 13) {
    errors.push('data/safeharbor_playbooks.json must have >= 13 playbooks');
  } else {
    for (const road of sh) {
      if (!Array.isArray(road.steps) || road.steps.length < 6) errors.push(`Pastor road "${road.id}" must have >= 6 concrete steps`);
      if (!road.resource) errors.push(`Pastor road "${road.id}" missing vetted resource referrals`);
    }
  }
  if (shRaw.includes('neighbor-7a4f')) errors.push('data/safeharbor_playbooks.json still contains hardcoded legacy alias "neighbor-7a4f"');
}

// 4z. Pseudo-Locale & Multi-Language Parity Gate (i18n_packs.json + /data/locales/{lang}.json)
const requiredLangs = ['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh'];
const extractVars = str => [...String(str || '').matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');

const i18nRaw = read('data/i18n_packs.json');
if (i18nRaw) {
  const packs = JSON.parse(i18nRaw);
  const enKeys = Object.keys(packs.en || {});
  for (const lang of requiredLangs) {
    if (!packs[lang]) { errors.push(`Missing language pack: ${lang}`); continue; }
    for (const k of enKeys) {
      if (!packs[lang][k]) errors.push(`Missing i18n key "${k}" in language "${lang}"`);
      else if (extractVars(packs.en[k]) !== extractVars(packs[lang][k])) {
        errors.push(`Placeholder mismatch on i18n key "${k}" in "${lang}" (expected {${extractVars(packs.en[k])}})`);
      }
    }
  }
}

const enLocaleRaw = read('data/locales/en.json');
if (enLocaleRaw) {
  const enLocale = JSON.parse(enLocaleRaw);
  const enLocaleKeys = Object.keys(enLocale);
  for (const lang of requiredLangs) {
    const locRaw = read(`data/locales/${lang}.json`);
    if (!locRaw) {
      errors.push(`Missing offline locale overlay file: data/locales/${lang}.json`);
      continue;
    }
    let locObj;
    try { locObj = JSON.parse(locRaw); } catch (e) { errors.push(`Invalid JSON in data/locales/${lang}.json: ${e.message}`); continue; }
    if (/(?:ðŸ|Ã¢|Ã°|â€|ï¸)/.test(locRaw)) errors.push(`UTF-8 mojibake detected in data/locales/${lang}.json`);
    for (const k of enLocaleKeys) {
      if (!locObj[k] || !String(locObj[k]).trim()) {
        errors.push(`Missing locale key "${k}" in data/locales/${lang}.json`);
      } else if (extractVars(enLocale[k]) !== extractVars(locObj[k])) {
        errors.push(`Placeholder mismatch on locale key "${k}" in data/locales/${lang}.json`);
      }
    }
  }
}

// 4a. Verify 51-Jurisdiction Compliance Pack (50 states + DC)
const statePacksRaw = read('data/state_compliance_packs.json');
if (!statePacksRaw) {
  errors.push('Missing data/state_compliance_packs.json (Q-95 50-state pack)');
} else {
  const sp = JSON.parse(statePacksRaw);
  const requiredCodes = [
    'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
    'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
    'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'
  ];
  if (!sp.effectiveAsOf) errors.push('data/state_compliance_packs.json missing effectiveAsOf stamp');
  for (const code of requiredCodes) {
    const j = sp.jurisdictions?.[code];
    if (!j) errors.push(`data/state_compliance_packs.json missing jurisdiction: ${code}`);
    else if (!j.childHotline || !j.adultHotline || !j.youthScreening || !j.tax1099) {
      errors.push(`data/state_compliance_packs.json incomplete entry for ${code}`);
    }
  }
}

// 4b. Verify all local ES module named imports exist, enforce 3-tier boundaries & acyclic dependency graph
function getTier(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  if (norm.startsWith('js/core/')) return 'core';
  if (norm.startsWith('js/services/')) return 'services';
  if (norm.startsWith('js/layers/')) return 'layers';
  if (norm.startsWith('js/ops/')) return 'ops';
  return 'root';
}

const importGraph = new Map();
for (const full of jsFiles) {
  const rel = path.relative(root, full).replace(/\\/g, '/');
  const srcTier = getTier(rel);
  const src = fs.readFileSync(full, 'utf8');
  const deps = [];
  const importRe = /import\s*(?:\{([^}]+)\}|[\w*,\s]+)\s*from\s*['"](\.[^'"]+)['"]/g;
  let m;
  while ((m = importRe.exec(src)) !== null) {
    const targetPath = path.resolve(path.dirname(full), m[2]);
    const targetRel = path.relative(root, targetPath).replace(/\\/g, '/');
    const targetTier = getTier(targetRel);
    deps.push(targetPath);

    if (!fs.existsSync(targetPath)) {
      errors.push(`Broken import path "${m[2]}" in ${rel}`);
      continue;
    }

    if (srcTier === 'core' && (targetTier === 'services' || targetTier === 'layers' || targetTier === 'ops')) {
      errors.push(`3-Tier boundary violation: Tier 1 (${rel}) must not import Tier "${targetTier}" (${targetRel})`);
    }
    if (srcTier === 'services' && (targetTier === 'layers' || targetTier === 'ops')) {
      errors.push(`3-Tier boundary violation: Tier 2 (${rel}) must not import Tier "${targetTier}" (${targetRel})`);
    }

    if (m[1]) {
      const names = m[1].split(',').map(s => s.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean);
      const targetSrc = fs.readFileSync(targetPath, 'utf8');
      for (const name of names) {
        const expRe = new RegExp(`export\\s+(?:async\\s+)?(?:function|const|let|var|class)\\s+${name}\\b|export\\s*\\{[^}]*\\b${name}\\b`);
        if (!expRe.test(targetSrc)) {
          errors.push(`Missing export "${name}" in ${targetRel} (imported by ${rel})`);
        }
      }
    }
  }
  importGraph.set(full, deps);
}

// Cycle detection (DFS)
const visitState = new Map();
function detectCycle(node, trail) {
  visitState.set(node, 1);
  for (const dep of importGraph.get(node) || []) {
    const st = visitState.get(dep) || 0;
    if (st === 1) {
      const cycle = [...trail.slice(trail.indexOf(dep)), dep].map(p => path.relative(root, p));
      errors.push(`Circular ES module import detected: ${cycle.join(' -> ')}`);
    } else if (st === 0 && importGraph.has(dep)) {
      detectCycle(dep, [...trail, dep]);
    }
  }
  visitState.set(node, 2);
}
for (const node of importGraph.keys()) {
  if (!visitState.get(node)) detectCycle(node, [node]);
}

// 4c. Lock canonical Splice woven emblem
const emblemSvg = read('assets/splice-arch.svg');
if (!emblemSvg || !emblemSvg.includes('M13 55C22 55 26 37 40 37C54 37 58 55 67 55') || !emblemSvg.includes('40,10 46.5,18.5 40,27 33.5,18.5')) {
  errors.push('Brand Emblem Drift Detected: assets/splice-arch.svg does not match the approved woven Splice emblem!');
}

// 4d. Verify Cloudflare Pages _headers ceilings
const headersRaw = read('_headers');
if (headersRaw) {
  const lines = headersRaw.split(/\r?\n/);
  let ruleCount = 0;
  lines.forEach((line, idx) => {
    if (line.length >= 2000) errors.push(`_headers line ${idx + 1} exceeds Cloudflare 2,000-char limit (${line.length} chars)`);
    if (line.trim() && !line.startsWith('#') && !/^\s/.test(line)) ruleCount++;
  });
  if (ruleCount > 100) errors.push(`_headers exceeds Cloudflare 100-rule limit (${ruleCount} rules)`);
}

// 4e. Verify Cloudflare Worker security headers, TCPA keywords & Spatial/Pace/Auth endpoints
const workerSrc = read('cloudflare/worker.js');
if (!workerSrc) {
  errors.push('Missing cloudflare/worker.js');
} else {
  for (const hdr of ['X-Frame-Options', 'Cache-Control', 'Referrer-Policy', 'X-Content-Type-Options']) {
    if (!workerSrc.includes(hdr)) errors.push(`cloudflare/worker.js missing security header: ${hdr}`);
  }
  for (const kw of ['STOP', 'QUIT', 'END', 'REVOKE', 'OPT OUT', 'CANCEL', 'UNSUBSCRIBE']) {
    if (!workerSrc.includes(`'${kw}'`)) errors.push(`cloudflare/worker.js missing FCC TCPA opt-out keyword: ${kw}`);
  }
  if (!workerSrc.includes('SameSite=Lax')) errors.push('cloudflare/worker.js missing SameSite=Lax cookie flag');
  if (!workerSrc.includes('/api/gis/weather')) errors.push('cloudflare/worker.js missing /api/gis/weather NOAA/NWS proxy');
  if (!workerSrc.includes('/api/gis/census')) errors.push('cloudflare/worker.js missing /api/gis/census ACS proxy');
  if (!workerSrc.includes('/api/gis/hexes')) errors.push('cloudflare/worker.js missing /api/gis/hexes k-anonymity endpoint');
  if (!workerSrc.includes('runPersonalBaselineDriftCheck')) errors.push('cloudflare/worker.js missing runPersonalBaselineDriftCheck cron helper');
  if (!workerSrc.includes('resetRollingMemberPace')) errors.push('cloudflare/worker.js missing rolling member_pace reset');
}

const schemaSrc = read('cloudflare/schema.sql');
if (!schemaSrc) {
  errors.push('Missing cloudflare/schema.sql');
} else {
  for (const tbl of ['care_events', 'tenant_configs', 'member_pace', 'keep_separate_pairs', 'guest_welcomes', 'long_tail_anchors', 'automation_tasks']) {
    if (!schemaSrc.includes(tbl)) errors.push(`cloudflare/schema.sql missing required table: ${tbl}`);
  }
}

// 4f. Verify Reach Playbooks & Straggler Scrub
const reachRaw = read('data/reach_playbooks.json');
if (!reachRaw) {
  errors.push('Missing data/reach_playbooks.json');
} else {
  const reach = JSON.parse(reachRaw);
  if (reachRaw.includes('(F-090)')) errors.push('data/reach_playbooks.json still contains internal ID "(F-090)" in visible text');
  if (!Array.isArray(reach.institutionalHubs) || reach.institutionalHubs.length < 6) errors.push('Missing 6 institutionalHubs');
  if (!Array.isArray(reach.missionCalendar) || reach.missionCalendar.length !== 12) errors.push('Missing 12-month missionCalendar');
  if (!Array.isArray(reach.fieldBoards) || reach.fieldBoards.length < 6) errors.push('Missing 6 Day-Of fieldBoards');
  if (!Array.isArray(reach.outreachTemplates) || reach.outreachTemplates.length < 8) {
    errors.push('data/reach_playbooks.json must include >= 8 outreachTemplates');
  } else {
    for (const tpl of reach.outreachTemplates) {
      if (!Array.isArray(tpl.inventory) || tpl.inventory.length < 6) errors.push(`Outreach template "${tpl.id}" must have >= 6 items`);
      if (!tpl.wheelhouseTier) errors.push(`Outreach template "${tpl.id}" missing wheelhouseTier`);
    }
  }
}

// 4g. Verify Core & Tier-2 Service Modules
const domSrc = read('js/core/dom.js');
for (const sym of ['safeHttpsUrl', 'runViewTransition', 'acquireWakeLock', 'nativeShareOrCopy', 'scheduleUndoableSend', 'compressPorchPhoto']) {
  if (!domSrc || !domSrc.includes(sym)) errors.push(`js/core/dom.js missing required helper: ${sym}`);
}

const artSrc = read('js/core/art.js');
for (const sym of ['uiIcon', 'spotArt', 'botanicalDivider', 'lofiTourCard']) {
  if (!artSrc || !artSrc.includes(sym)) errors.push(`js/core/art.js missing required helper: ${sym}`);
}

const safetySrc = read('js/services/safety.js');
for (const sym of ['filterSafePairs', 'isVolunteerClearedForRole', 'formatChurchVerifiedBadge', 'sanitizeCustomGiftTag', 'isBreakGlassAllowed', 'detectPeerOvershare']) {
  if (!safetySrc || !safetySrc.includes(sym)) errors.push(`js/services/safety.js missing required guard: ${sym}`);
}

const govSrc = read('js/services/notify-governor.js');
for (const sym of ['evaluateOutboundNudge', 'canSendBackupCallout', 'isStormSuppressionActive', 'formatTcpaDisclosure']) {
  if (!govSrc || !govSrc.includes(sym)) errors.push(`js/services/notify-governor.js missing required export: ${sym}`);
}

const idbSrc = read('js/core/storage-idb.js');
if (!idbSrc || !idbSrc.includes('onversionchange') || !idbSrc.includes('timeoutMs = 300')) {
  errors.push('js/core/storage-idb.js missing 300ms circuit breaker or onversionchange handler');
}

const ngSrc = read('js/core/notify-gate.js');
if (!ngSrc || !ngSrc.includes('SAFE_QUIET_START_HOUR = 20') || !ngSrc.includes('SAFE_QUIET_END_HOUR = 9') || !ngSrc.includes('solicitation_prohibited')) {
  errors.push('js/core/notify-gate.js missing 50-state quiet hours or zero-solicitation guard');
}

const mfSrc = read('js/layers/l3-mission-field.js');
const mfMountsLiveBarOnCard = Boolean(mfSrc) && (
  mfSrc.includes('card.appendChild(liveBar)') ||
  mfSrc.includes('card.append(liveBarHost')
);
if (!mfMountsLiveBarOnCard || mfSrc.includes('schematicDetails.appendChild(liveBar)')) {
  errors.push('js/layers/l3-mission-field.js still has schematicDetails placement bug (liveBar/header must mount on card)');
}

const busSrc = read('js/core/bus.js');
if (!busSrc) {
  errors.push('Missing js/core/bus.js');
} else {
  for (const sym of [
    'encodePlusCode', 'isEmployeeOrStaff', '200000',
    'getCombined2026VendorTotals', 'recordBenevolenceVaultEntry',
    'normalizeUnitAddress', 'getChurchProfile3Axis', 'addNeighborBulletinListing', 'parentManaged',
    'isSafetySeparated', 'BroadcastChannel', 'sessionStorage'
  ]) {
    if (!busSrc.includes(sym)) errors.push(`js/core/bus.js missing required safeguard/export: ${sym}`);
  }
}

// 4h. Verify 10-Guide Care Team Field Manual & Existing Gates
const manualRaw = read('data/field_manual.json');
if (!manualRaw) {
  errors.push('Missing data/field_manual.json');
} else {
  const manual = JSON.parse(manualRaw);
  if (!Array.isArray(manual) || manual.length < 10) errors.push('data/field_manual.json must include all 10 guides');
}

const benSrc = read('js/layers/l2-benevolence-ops.js');
if (!benSrc) {
  errors.push('Missing js/layers/l2-benevolence-ops.js');
} else {
  if (!benSrc.includes('IRIS')) errors.push('js/layers/l2-benevolence-ops.js missing IRS IRIS guidance');
  if (!benSrc.includes('exportAccountingBatchCsv')) errors.push('js/layers/l2-benevolence-ops.js missing QuickBooks/Aplos/Realm accounting batch export');
}

const careSrc = read('js/layers/l2-care.js');
if (careSrc && careSrc.includes('Non-PII')) {
  errors.push('js/layers/l2-care.js still contains internal jargon "Non-PII" in visible UI');
}

const ecoSrc = read('js/layers/l3-ecosystem.js');
if (!ecoSrc || !ecoSrc.includes('stripUnder13AndGiving')) {
  errors.push('js/layers/l3-ecosystem.js missing ChMS zero-under-13 & zero-giving privacy filter');
}

const oqSrc = read('js/core/offline-queue.js');
if (!oqSrc || !oqSrc.includes('409') || oqSrc.includes('/api/care/claim')) {
  errors.push('js/core/offline-queue.js missing 409 handler or still points to stale /api/care/claim');
}

const tourSrc = read('js/core/tours.js');
if (!tourSrc || !tourSrc.includes('500') || !tourSrc.includes('ROLE_TOUR_BRANCHES')) {
  errors.push('js/core/tours.js missing 500ms long-press guide or ROLE_TOUR_BRANCHES');
}

const l1Src = read('js/layers/l1-member.js');
if (l1Src && !l1Src.includes('setLayer1SubView')) {
  errors.push('js/layers/l1-member.js missing exported setLayer1SubView for branching tours');
}

// 4i. Verify Every Left-Rail Sub-Anchor Exists in Layer Code & Enforce Plain-English Vocabulary
if (navManifestRaw) {
  const layerBundle = fs.readdirSync(path.join(root, 'js/layers'))
    .filter(f => f.endsWith('.js'))
    .map(f => fs.readFileSync(path.join(root, 'js/layers', f), 'utf8'))
    .join('\n');
  const anchorRe = /\{\s*id:\s*'((?:l15|l2|l3)-[a-z0-9-]+)'/g;
  let am;
  while ((am = anchorRe.exec(navManifestRaw)) !== null) {
    if (!layerBundle.includes(`'${am[1]}'`) && !layerBundle.includes(`"${am[1]}"`)) {
      errors.push(`Broken left-rail anchor "${am[1]}" in js/core/nav-manifest.js — missing matching DOM id in js/layers/`);
    }
  }
}

const JARGON_BANS = [
  { term: 'Barney-style', label: 'internal nickname "Barney-style"' },
  { term: 'Recon Lead', label: 'military term "Recon Lead" (use "Neighborhood Care Lead")' },
  { term: 'Tactical Street', label: 'military term "Tactical Street" (use "Live Street")' },
  { term: 'Driveway Blitz', label: 'military term "Blitz" (use "Crew" or "Help Day")' },
  { term: 'Snow Blitz', label: 'military term "Blitz" (use "Crew" or "Help Day")' },
  { term: 'FERPA-safe', label: 'acronym jargon "FERPA-safe" (use "zero-name school safe")' },
  { term: 'Pinch-Hitter', label: 'sports slang "Pinch-Hitter" (use "Short-Notice Backup Helper")' },
  { term: 'Tail Walker', label: 'insider jargon "Tail Walker" (use "No-One-Alone Host")' },
  { term: 'ABCD Community', label: 'academic acronym "ABCD" (use "Church Connectors")' },
  { term: 'Social Prescribing', label: 'clinical term "Social Prescribing" (use "Clinic & School Welcome Sheet")' },
  { term: 'Luke 14 Respite', label: 'shorthand "Luke 14 Respite" (use "Family Respite Night")' },
  { term: '501(r) Charity Care Wizard', label: 'tax-code UI label (use "Hospital Bill Reduction Helper")' },
  { term: 'WIOA Free Training', label: 'agency acronym "WIOA" (use "Free Job Training & Paid Apprenticeships")' },
  { term: 'CRAFT Model', label: 'clinical acronym "CRAFT" (use "Loving Someone Through Addiction")' }
];

// Hard voice-regression bans on Wave-1 scrubbed files
const WAVE1_LOCKED_VOICE_BANS = [
  { file: 'js/layers/l1-my-care.js', term: 'Alert Diet', replacement: 'How Often We Message You' },
  { file: 'js/layers/l1-my-care.js', term: 'Zero guilt', replacement: 'Take a breather anytime' },
  { file: 'js/layers/l3-recon-leads.js', term: 'Area Scout', replacement: 'Neighborhood Care Lead' },
  { file: 'js/layers/l3-mission-field.js', term: 'Area Scouts', replacement: 'Neighborhood Care Leads' },
  { file: 'js/layers/l3-maplibre-basemap.js', term: 'Spatial Copilot', replacement: 'Neighborhood Care Planner' }
];

for (const rule of WAVE1_LOCKED_VOICE_BANS) {
  const src = read(rule.file);
  if (src && src.includes(rule.term)) {
    errors.push(`Editorial voice regression in ${rule.file}: found "${rule.term}" (use "${rule.replacement}")`);
  }
}

const LEGACY_COPY_WARNINGS = [
  { term: 'Smart Tribes', replacement: 'About Our Church' },
  { term: 'Open Table', replacement: 'Shared Table' },
  { term: 'Senior Sitting', replacement: 'Senior Companionship Visit' },
  { term: 'Sent-Out Missionaries', replacement: 'Mission Partners' },
  { term: 'Pastor Command Brief', replacement: 'Weekly Pastor Care Summary' },
  { term: 'Shift Shuffler', replacement: 'Weekend & Team Coverage' },
  { term: 'Asking without shame', replacement: 'Let your church family step in' },
  { term: 'Alert Diet', replacement: 'How Often We Message You' }
];

for (const fname of fs.readdirSync(path.join(root, 'js/layers')).filter(f => f.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(root, 'js/layers', fname), 'utf8');
  for (const ban of JARGON_BANS) {
    if (src.includes(ban.term)) {
      errors.push(`Plain-English vocabulary check failed in js/layers/${fname}: found ${ban.label}`);
    }
  }
  for (const leg of LEGACY_COPY_WARNINGS) {
    if (src.includes(leg.term)) {
      warnings.push(`Pending Wave 2 copy scrub in js/layers/${fname}: "${leg.term}" -> "${leg.replacement}"`);
    }
  }
}

// 5. Report
if (warnings.length) {
  console.log('\nWARNINGS:');
  warnings.forEach(w => console.log(`  ! ${w}`));
}
if (errors.length) {
  console.error('\nFAILED CHECKS:');
  errors.forEach(e => console.error(`  x ${e}`));
  process.exit(1);
}
console.log('\nALL SPLICE v20.1 LEDGER, ARCHITECTURE, ANCHOR & QC CHECKS PASSED.');