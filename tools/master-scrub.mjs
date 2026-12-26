import { runExtendedWave0Gates } from './wave0-gates-11-18.mjs';
import { runV26Gates } from './v26-gates-65-124.mjs';
/**
 * Splice™ Continuous 10-Gate Master Scrub & QC Harness (tools/master-scrub.mjs)
 * Run anytime via: node tools/master-scrub.mjs
 * Exits non-zero until every layer, data file, CSS rule, route, and tone check is 100% clean.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const errors = [];
const warnings = [];

function walk(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full, exts);
    return exts.some(ext => e.name.endsWith(ext)) ? [full] : [];
  });
}

const jsFiles = [...walk('js', ['.js']), ...walk('cloudflare', ['.js']), ...walk('tools', ['.mjs']), ...walk('tests', ['.mjs'])];
const uiFiles = ['index.html', ...walk('js', ['.js']), ...walk('data', ['.json'])].filter(
  f => fs.existsSync(f) && !f.replace(/\\/g, '/').startsWith('data/locales/') && !f.endsWith('master-scrub.mjs')
);

console.log('====================================================================');
console.log('  SPLICE™ 64-GATE CONTINUOUS MASTER SCRUB & FULL-STACK QC HARNESS');
console.log('====================================================================');

// GATE 1: Node Syntax Check Across Every JS/MJS File + sw.js
for (const file of [...jsFiles, 'sw.js'].filter(f => fs.existsSync(f))) {
  try {
    execSync(`node --check "${file}"`, { stdio: 'pipe' });
  } catch (err) {
    errors.push(`[GATE 1 · SYNTAX] ${file}: ${String(err.stderr || err.message).trim().split('\n')[0]}`);
  }
}

// GATE 2: Language, Tone & Internal Jargon Check ("ask without shame", "Deck 7", etc.)
const TONE_RULES = [
  { tag: 'DEFENSIVE_SHAME_GUILT', re: /\b(without shame|no shame|shame-free|zero-guilt|zero guilt|no guilt|zero-clout|zero clout|not an interrogation|burnout radar)\b/gi },
  { tag: 'INTERNAL_JARGON_LEAK', re: /\b(Open Table|Open Tables|Area Scout|Area Scouts|Valley Bridge|Deck [1-7]|Smart Tribes|SHAPE|Kotter)\b/g }
];

for (const file of uiFiles) {
  const rel = file.replace(/\\/g, '/');
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
    // Skip legacy alias dictionary keys in state.js
    if (rel === 'js/core/state.js' && /'open-table'|'smart-tribes'|'shape'/.test(trimmed)) return;
    for (const rule of TONE_RULES) {
      const hits = trimmed.match(rule.re);
      if (hits) {
        warnings.push(`[GATE 2 · TONE/${rule.tag}] ${rel}:${i + 1} -> "${hits.join(', ')}" :: ${trimmed.slice(0, 120)}`);
      }
    }
  });
}

// GATE 3: SEO, Snippet Shield & PWA Install Hook Check on index.html
if (fs.existsSync('index.html')) {
  const html = fs.readFileSync('index.html', 'utf8');
  if (!/<meta\s+name=["']description["']/i.test(html)) {
    warnings.push('[GATE 3 · SEO] index.html is missing <meta name="description"> (causes Googlebot to index ribbon/modal text).');
  }
  if (html.includes('id="practiceRibbon"') && !/id="practiceRibbon"[^>]*data-nosnippet/i.test(html)) {
    warnings.push('[GATE 3 · SEO] index.html #practiceRibbon is missing data-nosnippet attribute.');
  }
  const hasSyncCaptureScript = html.includes('/js/core/pwa-capture.js') &&
    fs.existsSync('js/core/pwa-capture.js') &&
    fs.readFileSync('js/core/pwa-capture.js', 'utf8').includes('beforeinstallprompt');
  if (!html.includes('beforeinstallprompt') && !hasSyncCaptureScript) {
    warnings.push('[GATE 3 · PWA_INSTALL] index.html <head> is missing synchronous beforeinstallprompt capture.');
  }
}

// GATE 4: CSS Portrait vs. Landscape Parity Check (Balanced-Brace <= 820px Scanner)
if (fs.existsSync('assets/splice.css')) {
  const cssSrc = fs.readFileSync('assets/splice.css', 'utf8');
  const mediaRe = /@media\s*\([^)]*max-width\s*:\s*(\d+)px[^)]*\)\s*\{/g;
  let m;
  while ((m = mediaRe.exec(cssSrc)) !== null) {
    const bp = Number(m[1]);
    if (bp > 820) continue;
    let depth = 1;
    let pos = m.index + m[0].length;
    while (pos < cssSrc.length && depth > 0) {
      if (cssSrc[pos] === '{') depth++;
      else if (cssSrc[pos] === '}') depth--;
      pos++;
    }
    const blockBody = cssSrc.slice(m.index + m[0].length, pos - 1);
    for (const ruleMatch of blockBody.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel = ruleMatch[1].trim();
      const decl = ruleMatch[2];
      if (!/display\s*:\s*none/i.test(decl)) continue;
      const parts = sel.split(',').map(s => s.trim()).filter(Boolean);
      const bad = parts.filter(p => !p.includes('[hidden]') && p !== '.kbd-hint' && !p.endsWith('-label'));
      if (bad.length) {
        warnings.push(`[GATE 4 · PORTRAIT_CLIFF] assets/splice.css @media (max-width: ${bp}px) hides functional UI: ${bad.join(', ')}`);
      }
    }
  }
}

// GATE 5: Zero Inline Styles Across Client JS
for (const file of walk('js', ['.js'])) {
  const src = fs.readFileSync(file, 'utf8');
  if (src.includes('.style.cssText') || /setAttribute\(\s*['"]style['"]/.test(src)) {
    errors.push(`[GATE 5 · INLINE_STYLE] Prohibited inline style mutation in ${file.replace(/\\/g, '/')}`);
  }
}

// GATE 6: ES Module Relative Import & Named Export Integrity
for (const file of [...walk('js', ['.js']), ...walk('cloudflare', ['.js'])]) {
  const src = fs.readFileSync(file, 'utf8');
  const dir = path.dirname(file);
  for (const m of src.matchAll(/import\s+(?:\{([^}]+)\}\s+from\s+)?['"](\.[^'"]+)['"]/g)) {
    const importedNames = m[1]
      ? m[1].split(',').map(s => s.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean)
      : [];
    const targetPath = path.resolve(dir, m[2]);
    if (!fs.existsSync(targetPath)) {
      errors.push(`[GATE 6 · BROKEN_IMPORT] ${file.replace(/\\/g, '/')} imports missing file ${m[2]}`);
      continue;
    }
    const targetSrc = fs.readFileSync(targetPath, 'utf8');
    for (const name of importedNames) {
      const exportRe = new RegExp(`export\\s+(?:async\\s+)?(?:function|const|let|var|class)\\s+${name}\\b|export\\s*\\{[^}]*\\b${name}\\b`);
      if (!exportRe.test(targetSrc)) {
        errors.push(`[GATE 6 · MISSING_EXPORT] ${file.replace(/\\/g, '/')} imports { ${name} } not exported by ${m[2]}`);
      }
    }
  }
}

// GATE 7: Client /api/* Endpoints vs. Cloudflare Worker Route Handlers
const workerCombined =
  (fs.existsSync('cloudflare/worker.js') ? fs.readFileSync('cloudflare/worker.js', 'utf8') : '') + '\n' +
  (fs.existsSync('cloudflare/coexistence-v203.js') ? fs.readFileSync('cloudflare/coexistence-v203.js', 'utf8') : '') + '\n' +
  (fs.existsSync('cloudflare/spatial-drift.js') ? fs.readFileSync('cloudflare/spatial-drift.js', 'utf8') : '');

for (const file of walk('js', ['.js'])) {
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(/['"`](\/api\/[a-zA-Z0-9/_-]+)(?:\?|\$|['"`])/g)) {
    const ep = m[1].replace(/\/$/, '');
    const basePrefix = ep.split('/').slice(0, 4).join('/');
    if (!workerCombined.includes(ep) && !workerCombined.includes(basePrefix)) {
      errors.push(`[GATE 7 · UNHANDLED_API] ${file.replace(/\\/g, '/')} calls ${ep} (no matching handler in cloudflare/)`);
    }
  }
}

// GATE 8: URL Query Parameters Generated vs. Parsed in state.js / app.js
const queryParsers =
  (fs.existsSync('js/core/state.js') ? fs.readFileSync('js/core/state.js', 'utf8') : '') + '\n' +
  (fs.existsSync('js/app.js') ? fs.readFileSync('js/app.js', 'utf8') : '') + '\n' +
  (fs.existsSync('js/core/api.js') ? fs.readFileSync('js/core/api.js', 'utf8') : '');

const KNOWN_SERVER_PARAMS = new Set(['url', 'text', 'tenant', 'tenantId', 'lang', 'region', 'zip', 'state', 'includeHeld', 'after', 'corridor', 'epoch', 'sinceSeq', 'code', 'lane', 'claimHash', 'syncToken', 'verifyToken', 'feedToken', 'country', 'postal', 'unsubToken', 'text', 'stopId', 'qbToken', 'householdKey', 'welcome_rx', 'peace_status', 'networkId', 'room', 'ticketCode']);
for (const file of ['index.html', ...walk('js', ['.js'])].filter(f => fs.existsSync(f))) {
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(/[?&]([a-zA-Z_][a-zA-Z0-9_]*)=/g)) {
    const param = m[1];
    if (KNOWN_SERVER_PARAMS.has(param)) continue;
    if (!queryParsers.includes(`'${param}'`) && !queryParsers.includes(`"${param}"`)) {
      warnings.push(`[GATE 8 · UNPARSED_QUERY_PARAM] ${file.replace(/\\/g, '/')} generates ?${param}= but state.js/app.js never reads '${param}'`);
    }
  }
}

// GATE 9: Service Worker 100% Client JS Precache Parity
if (fs.existsSync('sw.js')) {
  const sw = fs.readFileSync('sw.js', 'utf8');
  for (const file of walk('js', ['.js'])) {
    const urlPath = '/' + file.replace(/\\/g, '/');
    if (!sw.includes(`'${urlPath}'`)) {
      errors.push(`[GATE 9 · SW_PRECACHE_MISS] ${urlPath} is missing from sw.js PRECACHE_URLS`);
    }
  }
}

// GATE 10: Red Team Security Invariants on worker.js & coexistence-v203.js
if (workerCombined.includes("request.headers.get('X-Member-Id')")) {
  warnings.push('[GATE 10 · RED_TEAM] worker.js still accepts unsigned X-Member-Id header instead of verified HMAC X-Member-Token.');
}
if (fs.existsSync('cloudflare/coexistence-v203.js')) {
  const cx = fs.readFileSync('cloudflare/coexistence-v203.js', 'utf8');
  if (cx.includes("url.pathname === '/api/partners/ping'") && !/partners\/ping[\s\S]{0,180}isLeader/.test(cx)) {
    warnings.push('[GATE 10 · RED_TEAM] /api/partners/ping in coexistence-v203.js lacks isLeader authorization guard.');
  }
}

// GATE 19: Permanent 7-Tier Congregation Size Spectrum Lock (state.js + bus.js)
{
  const stRaw = fs.existsSync("js/core/state.js") ? fs.readFileSync("js/core/state.js", "utf8") : "";
  const requiredScaleIds = ["chapel_45", "small_95", "midsize_180", "large_420", "larger_850", "regional_1800", "multicampus_900"];
  for (const sid of requiredScaleIds) {
    if (!stRaw.includes("id: '" + sid + "'")) {
      errors.push(`[GATE 19 · 7_SIZE_LOCK] js/core/state.js PILOT_SCALE_PRESETS is missing required church size tier: ${sid}`);
    }
  }
  const busRaw = fs.existsSync("js/core/bus.js") ? fs.readFileSync("js/core/bus.js", "utf8") : "";
  const bandMatches = (busRaw.match(/flockTip:/g) || []).length;
  if (bandMatches < 7) {
    errors.push(`[GATE 19 · 7_SIZE_LOCK] js/core/bus.js CHURCH_SIZE_BANDS has ${bandMatches} bands (must be >= 7)`);
  }
}

// GATE 20: Plain Pastoral English, "My Pass" Tab Parity & ?ops=1 Founder Inbox Integrity
{
  const founderRaw = fs.existsSync("js/ops/founder.js") ? fs.readFileSync("js/ops/founder.js", "utf8") : "";
  const pubIdx = founderRaw.indexOf("const publishProposalPack");
  const drawFbIdx = founderRaw.indexOf("const drawFounderFeedback");
  if (drawFbIdx === -1 || (pubIdx !== -1 && drawFbIdx > pubIdx)) {
    errors.push("[GATE 20 · OPS_INBOX_SCOPE] drawFounderFeedback in js/ops/founder.js must be hoisted above publishProposalPack inside openFounderOps()");
  }
  const publicHtmlCheck = ["index.html", "privacy.html", "terms.html", ...walk("guides", [".html"])].filter(f => fs.existsSync(f));
  for (const hf of publicHtmlCheck) {
    const stripped = fs.readFileSync(hf, "utf8").replace(/<script type="application\/ld\+json"[\s\S]*?<\/script>/gi, "");
    if (/\b(ChMS|Sidecar|k-anonymity|burnout-protected|10DLC|AES-GCM)\b/i.test(stripped)) {
      errors.push(`[GATE 20 · PUBLIC_JARGON] ${hf.replace(/\\/g, "/")} exposes technical jargon in visible HTML copy`);
    }
  }
  for (const jf of [...walk("js", [".js"]), "cloudflare/coexistence-v203.js"].filter(f => fs.existsSync(f))) {
    const jsrc = fs.readFileSync(jf, "utf8");
    if (/\b(in My Care|inside My Care|on My Care Card|Open My Care Card)\b/.test(jsrc)) {
      errors.push(`[GATE 20 · STALE_MY_CARE_TAB] ${jf.replace(/\\/g, "/")} still references pre-Wave-1 "My Care" navigation`);
    }
  }
}


// GATE 21: 2026/2027 IRS Box 6 Accuracy & 5-Space Tab Label Parity
{
  const checkTaxAndNavFiles = ["index.html", ...walk("js", [".js"]), "data/locales/en.json"].filter(f => fs.existsSync(f));
  for (const tf of checkTaxAndNavFiles) {
    const rel = tf.replace(/\\/g, "/");
    const raw = fs.readFileSync(tf, "utf8");
    if (/\$600[^.\n]{0,45}Box 6|Box 6[^.\n]{0,45}\$600/i.test(raw)) {
      errors.push(`[GATE 21 \u00B7 STALE_BOX6_600] ${rel} pairs $600 with Box 6 Medical/Counseling (2026/2027 federal threshold is $2,000/$2,100)`);
    }
    if (rel === "js/core/nav-manifest.js") {
      const withoutCanonical = raw.replace(/export const LEGACY_CANONICAL_NAV_PATHS[\s\S]*?\]\);/, "").replace(/path:\s*'[^']+'/g, "");
      if (/\b(Serve & Share|My Care & Growth|Home Porch)\b/.test(withoutCanonical)) {
        errors.push(`[GATE 21 \u00B7 STALE_5SPACE_NAV] ${rel} exposes pre-Wave-1 tab label outside canonical path tokens`);
      }
    } else if (rel === "data/locales/en.json") {
      if (/\b(Serve & Share|My Care & Growth)\b/.test(raw)) {
        errors.push(`[GATE 21 \u00B7 STALE_LOCALE_TAB] ${rel} still contains pre-Wave-1 tab names`);
      }
    }
  }
}

// GATE 22: Neutral Demo Geography Firewall & CustomEvent Listener Parity
{
  const demoUiFiles = ["js/core/state.js", "js/core/bus.js", ...walk("js/layers", [".js"]), "data/need_ladders.json", "data/reach_playbooks.json"].filter(f => fs.existsSync(f));
  const realLocalLeakRe = /\b(Wright County|Trailblazer Transit|888-743-3828|320-963-6500|Great River Regional|Buffalo Hospital|Maple Grove Hospital|St\.\s*Michael-Albertville)\b/;
  for (const df of demoUiFiles) {
    const rel = df.replace(/\\/g, "/");
    const hit = fs.readFileSync(df, "utf8").match(realLocalLeakRe);
    if (hit) {
      errors.push(`[GATE 22 \u00B7 DEMO_GEO_LEAK] ${rel} leaks real local place/agency "${hit[1]}" into neutral demo defaults`);
    }
  }
  const allClientJs = walk("js", [".js"]).map(f => fs.readFileSync(f, "utf8")).join("\n");
  const dispatched = [...allClientJs.matchAll(/CustomEvent\(\s*['"](splice:[a-z0-9_:-]+)['"]/gi)].map(m => m[1]);
  const listened = new Set([...allClientJs.matchAll(/addEventListener\(\s*['"](splice:[a-z0-9_:-]+)['"]/gi)].map(m => m[1]));
  for (const evName of new Set(dispatched)) {
    if (!listened.has(evName)) {
      errors.push(`[GATE 22 \u00B7 UNLISTENED_EVENT] CustomEvent "${evName}" has no matching addEventListener in js/`);
    }
  }
}


// GATE 23: Pre-Freeze Self-Serve Provisioning, Watchtower Cron Radar & 5-Way Version Lock
{
  const cxRaw = fs.existsSync("cloudflare/coexistence-v203.js") ? fs.readFileSync("cloudflare/coexistence-v203.js", "utf8") : "";
  const wkRaw = fs.existsSync("cloudflare/worker.js") ? fs.readFileSync("cloudflare/worker.js", "utf8") : "";
  const stRaw = fs.existsSync("js/core/state.js") ? fs.readFileSync("js/core/state.js", "utf8") : "";
  const swRaw = fs.existsSync("sw.js") ? fs.readFileSync("sw.js", "utf8") : "";
  const pkgVer = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
  for (const ep of ["/api/tenants/provision", "/api/tenants/public", "/api/auth/pastor-key", "/api/push/declarative-subscribe", "/api/watchtower/radar-scan"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 23 \u00B7 MISSING_V232_ROUTE] cloudflare/coexistence-v203.js missing ${ep}`);
  }
  if (!wkRaw.includes("runWatchtowerHorizonRadarScan")) {
    errors.push("[GATE 23 \u00B7 MISSING_CRON_RADAR] cloudflare/worker.js scheduled() cron must run runWatchtowerHorizonRadarScan");
  }
  const wkVer = (wkRaw.match(/const BUILD_VERSION = 'v([^']+)'/) || [])[1];
  const swVer = (swRaw.match(/const CACHE_NAME = 'splice-v([^']+)'/) || [])[1];
  if (wkVer !== pkgVer || swVer !== pkgVer) {
    errors.push(`[GATE 23 \u00B7 VERSION_DRIFT] package.json (${pkgVer}), worker.js (${wkVer}), and sw.js (${swVer}) must match 100%`);
  }
  if (!stRaw.includes("registerDynamicTenant")) {
    errors.push("[GATE 23 \u00B7 DYNAMIC_TENANT_LOCK] js/core/state.js must export registerDynamicTenant for self-serve churches");
  }
}


// GATE 24: Wave 1 Zero-Scroller UI Lock, Cloudflare Monday Cron Lock, Multi-Device Posture & Textarea Fallback Guard
{
  const cssRaw = fs.existsSync("assets/splice.css") ? fs.readFileSync("assets/splice.css", "utf8") : "";
  const wrToml = fs.existsSync("wrangler.toml") ? fs.readFileSync("wrangler.toml", "utf8") : "";
  const wkRaw = fs.existsSync("cloudflare/worker.js") ? fs.readFileSync("cloudflare/worker.js", "utf8") : "";
  const swRaw = fs.existsSync("sw.js") ? fs.readFileSync("sw.js", "utf8") : "";
  const appRaw = fs.existsSync("js/app.js") ? fs.readFileSync("js/app.js", "utf8") : "";
  if (/\.(?:pilot-lens-bar|mobile-jump-strip|mosaic-archetype-strip|peek-strip)\s*\{[^}]*overflow-x\s*:\s*auto/s.test(cssRaw)) {
    errors.push("[GATE 24 \u00B7 HORIZONTAL_SCROLLER_REGRESSION] assets/splice.css reintroduced overflow-x: auto on a pill/navigation strip");
  }
  if (wrToml.includes("0 13 * * 1") || wkRaw.includes("cron === '0 13 * * 1'")) {
    errors.push("[GATE 24 \u00B7 SUNDAY_CRON_BUG] Cloudflare weekday 1 is Sunday — must use 0 13 * * MON");
  }
  if (!wkRaw.includes("appendAuditChainBatch")) {
    errors.push("[GATE 24 \u00B7 UNBATCHED_CRON_AUDIT] cloudflare/worker.js scheduled() must batch multi-tenant audit_chain writes");
  }
  if (!swRaw.includes("addEventListener('push'")) {
    errors.push("[GATE 24 \u00B7 MISSING_SW_PUSH_LISTENER] sw.js must handle push & notificationclick for Chrome/Android + iOS parity");
  }
  if (cssRaw.includes("field-sizing: content") && !appRaw.includes("supportsFieldSizing")) {
    errors.push("[GATE 24 \u00B7 MISSING_TEXTAREA_FALLBACK] field-sizing: content requires JS auto-grow fallback for Samsung Internet & pre-26.2 iOS");
  }
}


// GATE 25: Wave 2 Clergy E2EE Plaintext Rejection, Shepherd 4-Hr Safety Valve, 12 Private Struggle Lanes & Zero-Barter Lock
{
  const cxRaw = fs.existsSync("cloudflare/coexistence-v203.js") ? fs.readFileSync("cloudflare/coexistence-v203.js", "utf8") : "";
  const scRaw = fs.existsSync("js/services/pastor-sanctuary-crypto.js") ? fs.readFileSync("js/services/pastor-sanctuary-crypto.js", "utf8") : "";
  const stRaw = fs.existsSync("js/core/state.js") ? fs.readFileSync("js/core/state.js", "utf8") : "";
  for (const ep of ["/api/pastor-sanctuary/key", "/api/pastor-sanctuary/submit", "/api/pastor-sanctuary/inbox", "/api/pastor-sanctuary/reply", "/api/pastor-sanctuary/claim-status", "/api/care-tide/date-sync"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 25 \u00B7 MISSING_WAVE2_ROUTE] cloudflare/coexistence-v203.js missing ${ep}`);
  }
  if (!cxRaw.includes("plaintext_rejected_e2ee_required") || !cxRaw.includes("clergy_eyes_only_forbidden")) {
    errors.push("[GATE 25 \u00B7 CLERGY_E2EE_GUARD] /api/pastor-sanctuary/* must reject plaintext and enforce clergy_eyes_only_forbidden");
  }
  if (!stRaw.includes("releaseStaleHeldQueueItems") || !stRaw.includes("SHEPHERD_INVOLVEMENT_STOPS")) {
    errors.push("[GATE 25 \u00B7 MISSING_SAFETY_VALVE] js/core/state.js must enforce Shepherd Involvement 4-hour safety valve");
  }
  if (!scRaw.includes("identity_dysphoria") || !scRaw.includes("homegoing_96h")) {
    errors.push("[GATE 25 \u00B7 MISSING_STRUGGLE_OR_SEASON] pastor-sanctuary-crypto.js must define all 12 private struggles and 5 Care Tide seasons");
  }
}


// GATE 26: Wave 3 Two-Adult Homework Table Safety, Curb-to-Door Driver Pledge, Screened Respite & Double-Blind Surplus Pool Lock
{
  const cxRaw = fs.existsSync("cloudflare/coexistence-v203.js") ? fs.readFileSync("cloudflare/coexistence-v203.js", "utf8") : "";
  const vmRaw = fs.existsSync("js/services/village-milkrun-svg.js") ? fs.readFileSync("js/services/village-milkrun-svg.js", "utf8") : "";
  const ppRaw = fs.existsSync("js/layers/l1-porch-plus.js") ? fs.readFileSync("js/layers/l1-porch-plus.js", "utf8") : "";
  for (const ep of ["/api/gatherings/poll", "/api/surplus-pool"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 26 \u00B7 MISSING_WAVE3_ROUTE] cloudflare/coexistence-v203.js missing ${ep}`);
  }
  if (!vmRaw.includes("validateTwoAdultHomeworkTable") || !vmRaw.includes("canClaimScreenedRespiteShift")) {
    errors.push("[GATE 26 \u00B7 CHILD_AND_RESPITE_GUARD] village-milkrun-svg.js must enforce Two-Adult Homework Table and Screened Respite guards");
  }
  if (!ppRaw.includes("curb-to-door accompaniment only")) {
    errors.push("[GATE 26 \u00B7 DRIVER_PLEDGE_GUARD] l1-porch-plus.js must enforce curb-to-door volunteer driver medical-transfer boundary");
  }
}


// GATE 27: Wave 4 Direct Vendor Bill-Verify, Two-Key Elder Threshold, Merkle Verifier, ?mode=kiosk, Trusted Types & PWA Share-Target Lock
{
  const cxRaw = fs.existsSync("cloudflare/coexistence-v203.js") ? fs.readFileSync("cloudflare/coexistence-v203.js", "utf8") : "";
  const smRaw = fs.existsSync("js/services/stewardship-merkle-kiosk.js") ? fs.readFileSync("js/services/stewardship-merkle-kiosk.js", "utf8") : "";
  const hdrRaw = fs.existsSync("_headers") ? fs.readFileSync("_headers", "utf8") : "";
  const mfRaw = fs.existsSync("manifest.json") ? fs.readFileSync("manifest.json", "utf8") : "{}";
  for (const ep of ["/api/benevolence/vendor-verify", "/api/benevolence/elder-cosign", "/api/stewardship/merkle-root", "/api/building/continuity", "/api/landline/allowlist", "/api/calendar/webcal-token", "/api/calendar/personal.ics"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 27 \u00B7 MISSING_WAVE4_ROUTE] cloudflare/coexistence-v203.js missing ${ep}`);
  }
  if (!smRaw.includes("evaluateTwoKeyElderApproval") || !smRaw.includes("IRS_CHARITABLE_MILEAGE_CENTS_PER_MILE")) {
    errors.push("[GATE 27 \u00B7 STEWARDSHIP_GUARD] stewardship-merkle-kiosk.js must enforce Two-Key Elder threshold and $0.14/mi charitable mileage ceiling");
  }
  if (!hdrRaw.includes("Content-Security-Policy-Report-Only") || !fs.existsSync("js/core/trusted-types.js")) {
    errors.push("[GATE 27 \u00B7 TRUSTED_TYPES_LOCK] _headers and js/core/trusted-types.js must configure splice-policy Trusted Types");
  }
  if (!JSON.parse(mfRaw).share_target) {
    errors.push("[GATE 27 \u00B7 SHARE_TARGET_LOCK] manifest.json must declare PWA share_target");
  }
}


// GATE 28: Build A "My Household" / "Care Desk" Promulgation, 8-Language DOM Hook, ZIP-to-Climate Playbooks, Live Hesitation Lifeline & 7-Role Analytics Lock
{
  for (const jf of walk("js", [".js"])) {
    const raw = fs.readFileSync(jf, "utf8");
    if (/\bMy Pass\b/.test(raw)) errors.push(`[GATE 28 · STALE_MY_PASS_LABEL] ${jf.replace(/\\/g, "/")} exposes retired "My Pass" label (use "My House")`);
  }
  const domRaw = fs.readFileSync("js/core/dom.js", "utf8");
  const shRaw = fs.readFileSync("js/core/shells.js", "utf8");
  if (!domRaw.includes("registerDomTranslator")) errors.push("[GATE 28 \u00B7 MISSING_DOM_I18N_HOOK] js/core/dom.js must wire zero-import registerDomTranslator");
  if (!shRaw.includes("Have Someone Call Me")) errors.push("[GATE 28 \u00B7 DEAD_LIFELINE_GUARD] js/core/shells.js attachHesitationLifeline must always render live 1-tap callback fallback");
  if (!fs.existsSync("js/services/zip-climate-resolver.js") || !fs.existsSync("js/services/pantry-analytics.js") || !fs.existsSync("js/layers/w13-build-a-analytics-pantry.js")) {
    errors.push("[GATE 28 \u00B7 MISSING_BUILD_A_MODULES] zip-climate-resolver, pantry-analytics, and w13-build-a-analytics-pantry must exist");
  }
}

// GATE 29: Build A 720-Audit Subpoena Metadata Seal, TrustedScriptURL SW Register, WebView-Safe IO, High-Hazard Firewall & /api/rescue Self-Heal Lock
{
  const cxRaw = fs.readFileSync("cloudflare/coexistence-v203.js", "utf8");
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  const w10Raw = fs.readFileSync("js/layers/w10-wave2-caregiving.js", "utf8");
  if (!cxRaw.includes("'sealed_clergy'") || !cxRaw.includes("/api/rescue")) {
    errors.push("[GATE 29 \u00B7 SUBPOENA_OR_RESCUE_MISSING] cloudflare/coexistence-v203.js must enforce sealed_clergy D1 metadata and /api/rescue Clear-Site-Data");
  }
  if (w10Raw.includes("peerCb")) {
    errors.push("[GATE 29 \u00B7 PRIVILEGE_WAIVER_LEAK] w10-wave2-caregiving.js must not attach lay peer-matching inside clergy sanctuary submissions");
  }
  if (!appRaw.includes("toTrustedScriptUrl('/sw.js')")) {
    errors.push("[GATE 29 \u00B7 TRUSTED_TYPES_SW_LOCK] js/app.js must wrap /sw.js in toTrustedScriptUrl()");
  }
  if (!fs.existsSync("js/core/webview-safe-io.js")) {
    errors.push("[GATE 29 \u00B7 MISSING_WEBVIEW_IO] js/core/webview-safe-io.js must exist");
  }
}


// GATE 30: Build B Zero-PII Ask-Care-Desk, <180KB Bulletin Snap OOM Guard, Lobby Care Arc, Email Loop Firewall & RFC 8058 One-Click Unsubscribe Lock
{
  const cxRaw = fs.readFileSync("cloudflare/coexistence-v203.js", "utf8");
  const wkRaw = fs.readFileSync("cloudflare/worker.js", "utf8");
  for (const ep of ["/api/ai/ask-care-desk", "/api/ai/bulletin-snap", "/api/tempo/conditions", "/api/email/unsubscribe", "/api/email/triage-forward", "/api/qr-brigade/sync"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 30 \u00B7 MISSING_BUILD_B_ROUTE] cloudflare/coexistence-v203.js missing ${ep}`);
  }
  if (!cxRaw.includes("image_exceeds_180kb_client_compression_limit")) {
    errors.push("[GATE 30 \u00B7 WORKER_OOM_GUARD] /api/ai/bulletin-snap must enforce <180KB payload ceiling against Error 1102");
  }
  if (!fs.existsSync("cloudflare/email-triage.js") || !wkRaw.includes("async email(message, env, ctx)")) {
    errors.push("[GATE 30 \u00B7 EMAIL_TRIAGE_WORKER] cloudflare/email-triage.js and worker.js async email() handler must be wired");
  }
}

// GATE 31: Build B All-Hazards/Cold-Flu Tempo, 4-Sec Blackout QR Signature Engine, ISO-3166 Country Packs & EU/iOS Webcal Push Fallback Lock
{
  if (!fs.existsSync("js/services/country-tempo-ai.js") || !fs.existsSync("js/services/qr-bucket-brigade.js") || !fs.existsSync("js/layers/w14-build-b-ai-tempo-global.js")) {
    errors.push("[GATE 31 \u00B7 MISSING_BUILD_B_MODULES] country-tempo-ai, qr-bucket-brigade, and w14-build-b-ai-tempo-global must exist");
  }
  const w9Raw = fs.readFileSync("js/layers/w9-provision-radar-prf.js", "utf8");
  if (!w9Raw.includes("webcalFallbackActive")) {
    errors.push("[GATE 31 \u00B7 EU_IOS_PUSH_FALLBACK] w9-provision-radar-prf.js must provide live webcal:// fallback when PushManager is absent");
  }
}


// GATE 32: Build C Pew Safeguarding Anti-Fixation Velocity Cap, <100-Member Corridor Cloak, Severe Anaphylaxis Sealed-Only & Hour-6 Silent Deacon Backstop Lock
{
  const cxRaw = fs.readFileSync("cloudflare/coexistence-v203.js", "utf8");
  if (!cxRaw.includes("/api/safeguarding/claim-check") || !cxRaw.includes("checkSixHourSilentDeaconBackstop")) {
    errors.push("[GATE 32 \u00B7 MISSING_SAFEGUARDING_OR_6H_BACKSTOP] coexistence-v203.js must enforce /api/safeguarding/claim-check and checkSixHourSilentDeaconBackstop");
  }
  if (!fs.existsSync("js/services/pew-safeguarding-connection.js") || !fs.existsSync("js/layers/w15-build-c-connection-safeguarding.js")) {
    errors.push("[GATE 32 \u00B7 MISSING_BUILD_C_MODULES] pew-safeguarding-connection and w15-build-c-connection-safeguarding must exist");
  }
}

// GATE 33: Build C Day-Of Porch Relay, 14-Day Crisis Quarterback Sanctuary/Binder Firewall, Leader-Only 403 Household Care Story & Beyond-the-Walls Deacon Flock Lock
{
  const cxRaw = fs.readFileSync("cloudflare/coexistence-v203.js", "utf8");
  for (const ep of ["/api/stops/day-of-relay", "/api/quarterback/token", "/api/desk/household-timeline", "/api/desk/beyond-walls-flock"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 33 \u00B7 MISSING_BUILD_C_ROUTE] coexistence-v203.js missing ${ep}`);
  }
  if (!cxRaw.includes("leader_only_care_story_forbidden") || !cxRaw.includes("canReadPastorNotes: false")) {
    errors.push("[GATE 33 \u00B7 TIMELINE_OR_QB_FIREWALL] Care Story timeline must enforce 403 peer block and Quarterback must block pastor notes/binder");
  }
}


// GATE 34: Build D Enterprise /trust Pack, IRC 4958 & 3-Role Fiduciary Separation, Zero-PII Duplicate-Invoice Hash, Closed-Loop Referrals & 30-Day Billing Grace Lock
{
  const cxRaw = fs.readFileSync("cloudflare/coexistence-v203.js", "utf8");
  for (const ep of ["/api/trust-pack", "/api/fiduciary/disbursement-audit", "/api/referrals/closed-loop", "/api/safety/lone-visitor-timer", "/trust"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 34 \u00B7 MISSING_TRUST_OR_FIDUCIARY_ROUTE] coexistence-v203.js missing ${ep}`);
  }
  if (!fs.existsSync("trust.html") || !fs.existsSync("js/services/fiduciary-trust-crypto.js") || !fs.existsSync("js/services/resource-pods-ecosystem.js")) {
    errors.push("[GATE 34 \u00B7 MISSING_BUILD_D_TRUST_MODULES] trust.html, fiduciary-trust-crypto.js, and resource-pods-ecosystem.js must exist");
  }
}

// GATE 35: Build D Final Freeze — SQLite CareRoomDO 80ms Live Sync, Privacy-Pass Zero-Linkage Proofs, Zero-PII Sister-Church Firewall, 2-Elder Peer Reset, Consent WebMCP & PQ-TLS Guard
{
  const cxRaw = fs.readFileSync("cloudflare/coexistence-v203.js", "utf8");
  const wkRaw = fs.readFileSync("cloudflare/worker.js", "utf8");
  const wrRaw = fs.readFileSync("wrangler.toml", "utf8");
  for (const ep of ["/api/privacy-pass/token", "/api/federation/mutual-aid", "/api/auth/peer-elder-reset", "/api/live-room/sync"]) {
    if (!cxRaw.includes(ep)) errors.push(`[GATE 35 \u00B7 MISSING_BUILD_D_FINAL_ROUTE] coexistence-v203.js missing ${ep}`);
  }
  if (!wkRaw.includes("export class CareRoomDO") || !wrRaw.includes("CARE_ROOM_DO")) {
    errors.push("[GATE 35 \u00B7 MISSING_SQLITE_DURABLE_OBJECT] worker.js and wrangler.toml must bind SQLite CareRoomDO");
  }
  if (!cxRaw.includes("inspectPostQuantumTlsPosture") || !cxRaw.includes("clampD1LikePatternEdge")) {
    errors.push("[GATE 35 \u00B7 MISSING_PQTLS_OR_LIKE_CLAMP] coexistence-v203.js must enforce Post-Quantum TLS inspection and <=46B D1 LIKE clamp");
  }
}


// GATE 36: v24.5.0 Spatial GUI Cockpit across L1.5/L2/L3, Left-Rail Urgent Crisis Parity, Retired "Care Pages 2.0" & Dynamic Stop Chaining Lock
{
  const navRaw = fs.readFileSync("js/core/nav-manifest.js", "utf8");
  if (!/tabId:\s*'home'[\s\S]{0,90}anchors:\s*\[\s*\]/.test(navRaw)) errors.push("[GATE 36 \u00B7 PORCH_ZERO_SUBLINKS] nav-manifest.js Porch rail must have 0 redundant sub-links");
  for (const jf of walk("js", [".js"])) {
    const raw = fs.readFileSync(jf, "utf8");
    if (raw.includes("Care Pages 2.0")) errors.push(`[GATE 36 \u00B7 STALE_CARE_PAGES_20] ${jf.replace(/\\/g, "/")} still contains "Care Pages 2.0"`);
    if (raw.includes("One Saturday Trip")) errors.push(`[GATE 36 \u00B7 HARDCODED_SATURDAY_LOOP] ${jf.replace(/\\/g, "/")} still hardcodes "One Saturday Trip"`);
  }
  if (!fs.existsSync("js/layers/w17-gui-cockpit.js")) errors.push("[GATE 36 \u00B7 MISSING_GUI_COCKPIT] js/layers/w17-gui-cockpit.js must exist");
  const guiEntryBundle = ["js/layers/l15-helper.js", "js/layers/l2-care.js", "js/layers/l3-leader.js"].map(f => {
    const s = fs.readFileSync(f, "utf8");
    const idx = s.search(/export function renderLayer(?:15|2|3)\(/);
    return idx >= 0 ? s.slice(idx) : "";
  }).join("\n") + "\n" + fs.readFileSync("js/layers/l3-reach-engine.js", "utf8") + "\n" + fs.readFileSync("js/layers/l3-mission-field.js", "utf8");
  for (const m of navRaw.matchAll(/\{\s*id:\s*'((?:l15|l2|l3)-[a-z0-9-]+)'/g)) {
    if (!guiEntryBundle.includes(`"${m[1]}"`) && !guiEntryBundle.includes(`'${m[1]}'`)) {
      errors.push(`[GATE 36 \u00B7 UNMOUNTED_GUI_RAIL_ANCHOR] Left-rail anchor "${m[1]}" is not mounted in active GUI Cockpit renderers`);
    }
  }
}

// GATE 37: v24.5.0 Proper-Noun "Bible" / "Biblical" Capitalization, Blind/Low-Vision Accommodations & Read-Aloud Auto-Cancel Lock
{
  const checkProseFiles = [...walk("js", [".js"]), ...walk("data", [".json"]), "index.html", "trust.html"].filter(f => fs.existsSync(f));
  for (const pf of checkProseFiles) {
    const lines = fs.readFileSync(pf, "utf8").split(/\r?\n/);
    lines.forEach((ln, idx) => {
      if (/https?:\/\//i.test(ln) || /uiIcon\(\s*['"]bible['"]\s*\)/.test(ln)) return;
      if (/\b(?:bible|biblical|biblically)\b/.test(ln)) {
        errors.push(`[GATE 37 \u00B7 LOWERCASE_BIBLE_PROPER_NOUN] ${pf.replace(/\\/g, "/")}:${idx + 1} contains lowercase bible/biblical`);
      }
    });
  }
  const domRaw = fs.readFileSync("js/core/dom.js", "utf8");
  const shRaw = fs.readFileSync("js/core/shells.js", "utf8");
  if (!domRaw.includes("_stripLeadingEmojiForSr") || !shRaw.includes("stopSpeakingSafely")) {
    errors.push("[GATE 37 \u00B7 BLIND_SR_OR_SPEECH_GUARD] dom.js emoji aria-label cleaner and shells.js speech auto-cancel must be wired");
  }
}

// GATE 38: v24.5.0 Portable Snowbird Dual-Church Screening Firewall, Two-Mode Blank-Slate Reset, Pastor #1 Default & Frequency-First Crisis Order Lock
{
  if (!fs.existsSync("js/services/portable-passport-reset.js")) errors.push("[GATE 38 \u00B7 MISSING_PASSPORT_RESET] js/services/portable-passport-reset.js must exist");
  const w10Raw = fs.readFileSync("js/layers/w10-wave2-caregiving.js", "utf8");
  if (w10Raw.includes('initialTopic = "identity_dysphoria"')) errors.push("[GATE 38 \u00B7 PASTOR_DEFAULT_12_BUG] w10-wave2-caregiving.js must not default to #12 identity_dysphoria");
  const crisesArr = JSON.parse(fs.readFileSync("data/crisis_checklists.json", "utf8"));
  if (crisesArr[0]?.id !== "hospital_icu") errors.push("[GATE 38 \u00B7 CRISIS_FREQUENCY_ORDER] data/crisis_checklists.json must order hospital_icu #1 by church frequency");
}


// GATE 39: v25.0-A Segmented Visual Micro-Sheets, 4-Tab Visual Together & Floating Quick-Nav Pill Lock
{
  if (!fs.existsSync("js/layers/w18-visual-micro-sheets.js")) errors.push("[GATE 39 \u00B7 MISSING_VISUAL_MICRO_SHEETS] js/layers/w18-visual-micro-sheets.js must exist");
  const w17Raw = fs.readFileSync("js/layers/w17-gui-cockpit.js", "utf8");
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  if (!w17Raw.includes("compactifySheetMountToVisualTabs") || !appRaw.includes("mountFloatingQuickNavPill")) {
    errors.push("[GATE 39 \u00B7 UNWIRED_MICRO_SHEETS_OR_QUICK_NAV] w17-gui-cockpit.js and app.js must wire Micro-Sheet Auto-Segmenter and Floating Quick-Nav Pill");
  }
}

// GATE 40: v25.0-A Honest Same-Corridor + Same-Window Stop Chaining & Restored 7-Deck Business/Hiring/Bridges Studio Lock
{
  const vmRaw = fs.readFileSync("js/services/village-milkrun-svg.js", "utf8");
  if (vmRaw.includes("::combined")) errors.push("[GATE 40 \u00B7 FAKE_MULTIDAY_CHAIN_FALLBACK] village-milkrun-svg.js must never combine disparate days/corridors via ::combined");
  const w18Raw = fs.readFileSync("js/layers/w18-visual-micro-sheets.js", "utf8");
  if (!w18Raw.includes("business_hiring_leadership") || !w18Raw.includes("crew_qb")) {
    errors.push("[GATE 40 \u00B7 MISSING_BUSINESS_HIRING_DECK] w18-visual-micro-sheets.js must expose Business, Hiring & Crew Quarterback deck");
  }
}

// GATE 41: v25.0-A Full-Surface 8-Language Offline Dictionary (>= 600 Translated Phrases/Lang) & Cache-Invalidated Sync Lock
{
  const i18nRaw = fs.readFileSync("js/core/i18n.js", "utf8");
  if (!i18nRaw.includes("refreshActiveLanguagePhraseMap") || !i18nRaw.includes("reverseNumberPatternByLang")) {
    errors.push("[GATE 41 \u00B7 STALE_I18N_MAP] js/core/i18n.js must invalidate phrase cache and match {n} number patterns");
  }
  for (const lc of ["en", "es", "so", "hmn", "vi", "ar", "ru", "zh"]) {
    const locObj = JSON.parse(fs.readFileSync(`data/locales/${lc}.json`, "utf8"));
    if (Object.keys(locObj).length < 600) {
      errors.push(`[GATE 41 \u00B7 SHALLOW_LOCALE_PACK] data/locales/${lc}.json has fewer than 600 entries (${Object.keys(locObj).length})`);
    }
  }
}


// GATE 42: v25.1.0 100% 34-Crisis -> 3-Lane / 20+ Sub-Road Deterministic Routing & Atomic Facet Firewall Lock
{
  if (!fs.existsSync("js/services/household-match-validator.js")) {
    errors.push("[GATE 42 \u00B7 MISSING_MATCH_VALIDATOR] js/services/household-match-validator.js must exist");
  } else {
    const valRaw = fs.readFileSync("js/services/household-match-validator.js", "utf8");
    const crisesList = JSON.parse(fs.readFileSync("data/crisis_checklists.json", "utf8"));
    for (const cr of crisesList) {
      if (!valRaw.includes(cr.id)) {
        errors.push(`[GATE 42 \u00B7 UNMAPPED_CRISIS_ID] crisis_checklists.json "${cr.id}" is missing from household-match-validator.js`);
      }
    }
  }
}

// GATE 43: v25.1.0 Sub-Window Container Queries (@container subsheet), Wider-View Toggle & Tap-to-Expand Prose Lock
{
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  const w18Raw = fs.readFileSync("js/layers/w18-visual-micro-sheets.js", "utf8");
  if (!cssRaw.includes("container-name: subsheet") || !w18Raw.includes("Read full details") || !w18Raw.includes("Wider View")) {
    errors.push("[GATE 43 \u00B7 SUBWINDOW_ACCESSIBILITY_MISSING] Sub-windows must enforce @container subsheet, Wider View toggle, and Read full details expander");
  }
}

// GATE 44: v25.1.0 Adaptive Crawl->Walk->Run Splice Launchpad, Universal Personas & Anti-Pidgin Locale Lock
{
  if (!fs.existsSync("js/layers/w19-launchpad-personas.js")) {
    errors.push("[GATE 44 \u00B7 MISSING_SPLICE_LAUNCHPAD] js/layers/w19-launchpad-personas.js must exist");
  }
  const idxRaw = fs.readFileSync("index.html", "utf8");
  if (!idxRaw.includes("open-splice-launchpad") || !idxRaw.includes("headerLangBtn")) {
    errors.push("[GATE 44 \u00B7 MISSING_HEADER_LANG_OR_LAUNCHPAD] index.html must expose 🚀 Splice Launchpad and header 🌐 Language button");
  }
  for (const lc of ["es", "so", "hmn", "vi", "ar", "ru", "zh"]) {
    const rawLoc = fs.readFileSync(`data/locales/${lc}.json`, "utf8");
    if (/ · (?:Español|Soomaali|Hmoob|Tiếng Việt|العربية|Рус|中文)/.test(rawLoc)) {
      errors.push(`[GATE 44 \u00B7 PIDGIN_LOCALE_SUFFIX] data/locales/${lc}.json contains forbidden fallback language-name suffixes`);
    }
  }
}


// GATE 45: v25.2.0 5-Workspace Unwelded Layer 3, Dedicated Shepherd’s Watch (L2+L3), Full-Width Community Map & Plain-English /trust Pack Lock
{
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const l3Raw = fs.readFileSync("js/layers/l3-leader.js", "utf8");
  const l2Raw = fs.readFileSync("js/layers/l2-care.js", "utf8");
  const trustRaw = fs.readFileSync("trust.html", "utf8");
  if (!stRaw.includes("id: 'board'") || !l3Raw.includes('tabId === "board"')) {
    errors.push("[GATE 45 \u00B7 MISSING_L3_BOARD_WORKSPACE] Layer 3 must divide cleanly across 5 workspaces including Team & Board");
  }
  if (!l3Raw.includes('title: "Shepherd’s Watch"') || !l2Raw.includes('title: "Shepherd’s Watch"')) {
    errors.push("[GATE 45 \u00B7 MISSING_SHEPHERDS_WATCH_TILE] Both L2 and L3 must expose dedicated Shepherd’s Watch tiles");
  }
  if (!l3Raw.includes("gis-inline-fullwidth-mount") || !trustRaw.includes("6 Plain-English Answers for Your Church Board")) {
    errors.push("[GATE 45 \u00B7 MAP_OR_TRUST_REGRESSION] Full-width inline map and 6-question Elder Board trust.html summary must exist");
  }
}

// GATE 46: v25.2.0 Zero Mystery Auto-Tab Labels ("Tool 2" / "Section 2"), Zero Feature-List Tile Hints & Zero Raw Acronym Button Titles
{
  const w18Raw = fs.readFileSync("js/layers/w18-visual-micro-sheets.js", "utf8");
  if (/`(?:Tool|Section|View)\s+\$\{/.test(w18Raw)) {
    errors.push("[GATE 46 \u00B7 MYSTERY_FALLBACK_TAB_LABEL] w18-visual-micro-sheets.js must never emit generic Tool N / Section N / View N fallback labels");
  }
  const tileFiles = [
    "js/layers/l1-member.js",
    "js/layers/l15-helper.js",
    "js/layers/l2-care.js",
    "js/layers/l3-leader.js",
    "js/layers/w18-visual-micro-sheets.js"
  ];
  for (const tf of tileFiles) {
    const lines = fs.readFileSync(tf, "utf8").split("\n");
    lines.forEach((ln, idx) => {
      if (!/\btitle\s*:\s*['"`]/.test(ln) || !/\bhint\s*:\s*['"`]/.test(ln)) return;
      const hm = ln.match(/\bhint\s*:\s*(?:'([^']*)'|"([^"]*)")/);
      const tm = ln.match(/\btitle\s*:\s*(?:'([^']*)'|"([^"]*)")/);
      const hintVal = hm ? (hm[1] ?? hm[2] ?? "") : "";
      const titleVal = tm ? (tm[1] ?? tm[2] ?? "") : "";
      if (/[,·&]/.test(hintVal)) {
        errors.push(`[GATE 46 \u00B7 LIST_ON_BUTTON_HINT] ${tf}:${idx + 1} tile "${titleVal}" hint contains a multi-item list ("${hintVal}")`);
      }
      if (/\/trust\b|\b(?:PCO|LIHEAP|VSO|QBO|CAIQ|DPA|E2EE|Zero-PII|Zero-Knowledge|1099)\b/.test(titleVal + " " + hintVal)) {
        errors.push(`[GATE 46 \u00B7 JARGON_ON_TILE_FACE] ${tf}:${idx + 1} tile "${titleVal}" exposes raw acronym/slug on button face`);
      }
    });
  }
}


// GATE 47: v25.3.0 Mission-First Front Page, Clean Zero-Bullet Porch Doors & All-Layer Ministry Heartbeat Lock
{
  const idxRaw = fs.readFileSync("index.html", "utf8");
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const l1Raw = fs.readFileSync("js/layers/l1-member.js", "utf8");
  const enRaw = fs.existsSync("data/locales/en.json") ? fs.readFileSync("data/locales/en.json", "utf8") : "{}";
  if (/seoHeroTitle[^>]*>\s*Privacy-Shielded/i.test(idxRaw)) {
    errors.push("[GATE 47 \u00B7 PLUMBING_FIRST_HERO] index.html #seoHeroTitle must lead with church-family mission rather than Privacy-Shielded plumbing");
  }
  if (!idxRaw.includes("quiet 80%") || !stRaw.includes("Day 30, Day 60, Day 90") || !stRaw.includes("not just the same 20%")) {
    errors.push("[GATE 47 \u00B7 MISSING_MISSION_HEARTBEAT] Front page and layer purposes must highlight 80% engagement and Month-2 care continuity");
  }
  if (l1Raw.includes("Meals · Rides · Groceries · Yard") || enRaw.includes("Meals · Rides · Groceries · Yard")) {
    errors.push("[GATE 47 \u00B7 BULLET_LIST_ON_PORCH_DOORS] Porch 4 Care Doors and en.json must not render · bullet lists inside door buttons");
  }
}


// GATE 48: v25.4.0 Browser requestAnimationFrame Shell Safety & Zero Self-Calling globalThis._* Wrappers Lock
{
  const shRaw = fs.readFileSync("js/core/shells.js", "utf8");
  if (shRaw.includes("globalThis._rafShell") || !shRaw.includes("globalThis.requestAnimationFrame(cb)")) {
    errors.push("[GATE 48 \u00B7 BROKEN_SHELL_RAF] js/core/shells.js must invoke globalThis.requestAnimationFrame(cb) and never globalThis._rafShell");
  }
  for (const jf of jsFiles.filter(f => !f.startsWith("tools/") && !f.startsWith("tests/"))) {
    const txt = fs.readFileSync(jf, "utf8");
    if (/globalThis\._[A-Za-z0-9_$]+\s*\(/.test(txt)) {
      errors.push(`[GATE 48 \u00B7 UNDEFINED_GLOBALTHIS_PRIVATE_FN] ${jf} calls private helper on globalThis._*`);
    }
  }
  if (!fs.existsSync("tools/browser-smoke.mjs")) {
    errors.push("[GATE 48 \u00B7 MISSING_BROWSER_SMOKE] tools/browser-smoke.mjs real headless browser verifier must exist");
  }
}


// GATE 49: v25.5.0 3-Cycle Header Menu Re-Open, Safe ViewTransition Catch & Layer 3 More Popover Viewport Clamp Lock
{
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  if (!appRaw.includes("avatarMenuNodeRef") || !appRaw.includes("closest('.shell-panel')") || !appRaw.includes("moreDetails.dataset.align")) {
    errors.push("[GATE 49 · MENU_OR_POPOVER_CLAMP_MISSING] js/app.js must re-verify header menu render on open and clamp mobile-jump-more alignment");
  }
  if (!cssRaw.includes('#avatarMenu[hidden]') || !cssRaw.includes('.mobile-jump-more[data-align="start"]')) {
    errors.push("[GATE 49 · HIDDEN_OR_ALIGN_CSS_MISSING] assets/splice.css must enforce [hidden] on header menus and data-align=start on .mobile-jump-more");
  }
}

// GATE 50: v25.5.0 Zero Missing Precache / Font Assets & Zero 100vw Scrollbar Overflow Traps
{
  const swRaw = fs.readFileSync("sw.js", "utf8");
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  for (const m of swRaw.matchAll(/['"](\/(?:assets|js|data)\/[^'"]+)['"]/g)) {
    const rel = m[1].replace(/^\/+/, "");
    if (!fs.existsSync(rel)) errors.push(`[GATE 50 · MISSING_SW_ASSET] sw.js precaches non-existent file ${rel}`);
  }
  for (const m of cssRaw.matchAll(/url\(\s*['"]?(\/assets\/[^'")]+)['"]?\s*\)/g)) {
    const rel = m[1].replace(/^\/+/, "");
    if (!fs.existsSync(rel)) errors.push(`[GATE 50 · MISSING_CSS_ASSET] assets/splice.css references non-existent asset ${rel}`);
  }
  if (/\b100vw\b/.test(cssRaw)) {
    errors.push("[GATE 50 · 100VW_OVERFLOW_TRAP] assets/splice.css must use 100dvw/100% rather than scrollbar-overflowing 100vw");
  }
}

// GATE 51: v25.5.0 Canonical "My House" (Joshua 24:15) & "Shepherd’s Watch" Full-Repo Parity Lock
{
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const enRaw = fs.existsSync("data/locales/en.json") ? fs.readFileSync("data/locales/en.json", "utf8") : "{}";
  if (!stRaw.includes("label: 'My House'") || !enRaw.includes('"space_mypass": "My House"')) {
    errors.push("[GATE 51 · MY_HOUSE_MISSING] state.js and data/locales/en.json must canonically label space_mypass as 'My House'");
  }
  for (const f of ["privacy.html", ...walk("js", [".js"]), ...walk("data/locales", [".json"]), "cloudflare/coexistence-v203.js", "cloudflare/recipe-engine.js"].filter(x => fs.existsSync(x))) {
    const rel = f.replace(/\\/g, "/");
    const txt = fs.readFileSync(f, "utf8");
    if (rel !== "js/core/tours.js" && /\bMy Household\b/.test(txt)) {
      errors.push(`[GATE 51 · STALE_MY_HOUSEHOLD] ${rel} still contains superseded "My Household" label (use "My House")`);
    }
    if (/Shepherd[’']s Drift/.test(txt)) {
      errors.push(`[GATE 51 · STALE_SHEPHERDS_DRIFT] ${rel} still contains superseded "Shepherd’s Drift" label (use "Shepherd’s Watch")`);
    }
  }
}

// GATE 52: v25.5.0 Synchronous Version-Stamp Parity Lock Across Client, SW, Worker & Embedded Exports
{
  const verChecks = [
    ["js/core/state.js", /SPLICE_VERSION = 25\.68;/],
    ["sw.js", /CACHE_NAME = 'splice-v30\.3\.4';/],
    ["cloudflare/worker.js", /BUILD_VERSION = 'v30\.3\.4';/],
    ["js/ops/founder.js", /return '30\.3\.4';/],
    ["package.json", /"version":\s*"30\.3\.4"/]
  ];
  for (const [f, re] of verChecks) {
    if (!re.test(fs.readFileSync(f, "utf8"))) errors.push(`[GATE 52 · VERSION_DRIFT] ${f} drifted from v30.3.4 lock`);
  }
}

// GATE 53: v25.5.0 Pastoral Plain-English Acronym Firewall Across Catalogs & Board Summaries
{
  const catalogCheckFiles = ["trust.html", "data/help_catalog.json", "data/state_compliance_packs.json", "js/services/pantry-analytics.js"];
  const bannedJargon = /\b(?:CSA CAIQ-Lite|via RBAC|SLA response compliance|SHA-256 Merkle|DSAR|TCPA)\b/;
  for (const cf of catalogCheckFiles.filter(x => fs.existsSync(x))) {
    const hit = fs.readFileSync(cf, "utf8").match(bannedJargon);
    if (hit) errors.push(`[GATE 53 · CATALOG_ACRONYM_LEAK] ${cf} exposes technical acronym "${hit[0]}"`);
  }
}

// GATE 54: v25.5.0 Expanded Demo Geography & Local Phone Firewall Across Worker, Services & Client
{
  const geoFiles = [...walk("js", [".js"]), ...walk("cloudflare", [".js"])];
  const geoLeakRe = /\b(?:St\.\s*Michael|Albertville|Elk River|Monticello|Maple Grove|Wright County|55376|763-497-1234|\(763\)\s*497-1234)\b/;
  for (const gf of geoFiles) {
    const hit = fs.readFileSync(gf, "utf8").match(geoLeakRe);
    if (hit) errors.push(`[GATE 54 · LOCAL_GEO_OR_PHONE_LEAK] ${gf.replace(/\\/g, "/")} leaks local demo token "${hit[0]}"`);
  }
}

// GATE 55: v25.5.0 Option 1 Borderless 5-Column Dock, Launchpad Website Auto-Import & Role Lens Shortcut Lock
{
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  const w19Raw = fs.readFileSync("js/layers/w19-launchpad-personas.js", "utf8");
  if (!appRaw.includes("Splice Launchpad") || !cssRaw.includes("--dock-cols")) {
    errors.push("[GATE 55 · DOCK_OR_LENS_SHORTCUT_MISSING] Option 1 --dock-cols CSS grid and Role Lens Splice Launchpad shortcut must be present");
  }
  if (!w19Raw.includes("/api/onboarding/crawl")) {
    errors.push("[GATE 55 · LAUNCHPAD_WEBSITE_IMPORT_MISSING] w19-launchpad-personas.js must expose /api/onboarding/crawl website auto-import");
  }
}

// GATE 56: v25.5.0 Portrait & Landscape Sheet Containment Rules Lock
{
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  const smokeRaw = fs.readFileSync("tools/browser-smoke.mjs", "utf8");
  if (!cssRaw.includes("min-height: 120px") || !smokeRaw.includes("Landscape-812x375") || !smokeRaw.includes("Portrait-390x844")) {
    errors.push("[GATE 56 · MULTI_VIEWPORT_CONTAINMENT_MISSING] CSS and browser-smoke.mjs must enforce Portrait 390x844 & Landscape 812x375 containment");
  }
}


// GATE 57: v25.6.0 Train R1 Above-the-Fold Porch Care Doors, Lazy Header Menus & Large & Simple View Lock
{
  const l1Raw = fs.readFileSync("js/layers/l1-member.js", "utf8");
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  const rhIdx = l1Raw.indexOf("function renderHome(");
  const doorsIdx = l1Raw.indexOf("id: 'l1-core-doors'", rhIdx);
  const pulseIdx = l1Raw.indexOf("renderLivingPorchPulse(", rhIdx);
  if (rhIdx === -1 || doorsIdx === -1 || pulseIdx === -1 || doorsIdx > pulseIdx) {
    errors.push("[GATE 57 · PORCH_DOORS_BELOW_PULSE] l1-member.js renderHome() must mount #l1-core-doors above renderLivingPorchPulse()");
  }
  if (!stRaw.includes("toggleLargeSimpleView") || !cssRaw.includes('data-large-simple="true"') || !cssRaw.includes("@supports (zoom:")) {
    errors.push("[GATE 57 · LARGE_SIMPLE_VIEW_MISSING] state.js and splice.css must wire 1-Tap Large & Simple View with @supports (zoom)");
  }
  if (!appRaw.includes("!document.getElementById('avatarMenu')?.hidden")) {
    errors.push("[GATE 57 · EAGER_HEADER_HYDRATION] js/app.js must lazy-render closed header popovers");
  }
}

// GATE 58: v25.6.0 Train R1 Persistent 0.8x-1.5x Read-Aloud Speed Controls Lock
{
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const shRaw = fs.readFileSync("js/core/shells.js", "utf8");
  const l1Raw = fs.readFileSync("js/layers/l1-member.js", "utf8");
  const fmRaw = fs.readFileSync("js/layers/l3-field-manual.js", "utf8");
  if (!stRaw.includes("SPEECH_RATES") || !shRaw.includes("buildReadAloudSpeedPills") || !l1Raw.includes("buildReadAloudSpeedPills") || !fmRaw.includes("buildReadAloudSpeedPills")) {
    errors.push("[GATE 58 · SPEECH_RATE_PILLS_MISSING] 0.8x-1.5x Read-Aloud speed controls must be wired across state, shells, l1-member, and l3-field-manual");
  }
}

// GATE 59: v25.6.0 Train R1 Warm-Ink Duotone SVG Icon System (iconEl) Lock
{
  const domRaw = fs.readFileSync("js/core/dom.js", "utf8");
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  const l1Raw = fs.readFileSync("js/layers/l1-member.js", "utf8");
  if (!domRaw.includes("export function iconEl") || !domRaw.includes("DUOTONE_ICON_PATHS") || !appRaw.includes("iconEl(") || !l1Raw.includes("iconEl(d.svg")) {
    errors.push("[GATE 59 · DUOTONE_SVG_ICONS_MISSING] dom.js iconEl duotone SVG engine must render across dock/tabs and Porch 4 Care Doors");
  }
}

// GATE 60: v25.6.0 Train R1 OKLCH / light-dark() Vellum, Colorblind Shape Status Badges & base-select Lock
{
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  if (!cssRaw.includes("light-dark(") || !cssRaw.includes("oklch(") || !cssRaw.includes("appearance: base-select") || !cssRaw.includes("tabular-nums") || !cssRaw.includes("border-style: dashed")) {
    errors.push("[GATE 60 · R1_CSS_CRAFT_MISSING] assets/splice.css must include light-dark(), oklch(), base-select, tabular-nums, and colorblind shape badge rules");
  }
}

// GATE 61: v25.6.0 Train R1 Semantic <dialog> Shell, CloseWatcher Wizard Step-Back & WCAG 2.5.7 Tap Handle Lock
{
  const shRaw = fs.readFileSync("js/core/shells.js", "utf8");
  const cssRaw = fs.readFileSync("assets/splice.css", "utf8");
  if (!shRaw.includes("HTMLDialogElement") || !shRaw.includes("activeState.onBackStep") || !shRaw.includes("toggleSheetDetent") || !cssRaw.includes("dialog.shell-panel")) {
    errors.push("[GATE 61 · DIALOG_OR_BACKSTEP_MISSING] shells.js and splice.css must mount <dialog open class='shell-panel'>, CloseWatcher onBackStep rescue, and 1-tap sheet expand");
  }
}

// GATE 62: v25.6.0 Train R1 Two-Gear Chaptered Walkthrough & WCAG 2.2 AA Layer (/trust Part 3, 2.4.11, 3.3.7) Lock
{
  const toursRaw = fs.readFileSync("js/core/tours.js", "utf8");
  const domRaw = fs.readFileSync("js/core/dom.js", "utf8");
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const trustRaw = fs.readFileSync("trust.html", "utf8");
  if (!toursRaw.includes("launchQuick60SecOverview") || !toursRaw.includes("Deep-Dive Chapters")) {
    errors.push("[GATE 62 · TWO_GEAR_TOUR_MISSING] js/core/tours.js must provide Gear 1 (60-Sec Quick) and Gear 2 (Chaptered Deep-Dive)");
  }
  if (!domRaw.includes("initFocusNotObscuredGuard") || !stRaw.includes("rememberSessionEntry") || !trustRaw.includes("WCAG 2.2 AA")) {
    errors.push("[GATE 62 · WCAG22_LAYER_MISSING] Focus Not Obscured guard, Redundant Entry session helper, and trust.html WCAG 2.2 AA section must exist");
  }
}


// GATE 63: v25.6.1 End-to-End Church Website Auto-Import Propagation Lock (getTenant Overrides + applyImportedChurchProfile)
{
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const w19Raw = fs.readFileSync("js/layers/w19-launchpad-personas.js", "utf8");
  if (!stRaw.includes("export function applyImportedChurchProfile") || !stRaw.includes("cfg.churchNameOverride") || !w19Raw.includes("applyImportedChurchProfile(")) {
    errors.push("[GATE 63 · WEBSITE_IMPORT_NOT_PROPAGATED] state.js getTenant() and w19-launchpad-personas.js must propagate imported church identity, accent, vocab, and location across Splice");
  }
}


// GATE 64: v25.6.2 Zero-Stale ESM Cache Headers & Mode-Aware Member Profile Reset Lock
{
  const hdrsRaw = fs.readFileSync("_headers", "utf8");
  const swRaw = fs.readFileSync("sw.js", "utf8");
  const stRaw = fs.readFileSync("js/core/state.js", "utf8");
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  const mcRaw = fs.readFileSync("js/layers/l1-my-care.js", "utf8");
  if (!/\/js\/\*\s+Cache-Control:\s*no-cache,\s*no-store,\s*must-revalidate/.test(hdrsRaw) || !swRaw.includes("cache: 'no-store'")) {
    errors.push("[GATE 64 · STALE_ESM_CACHE_RISK] _headers /js/* and sw.js must enforce no-store revalidation to prevent mixed-version ES module aborts");
  }
  if (!stRaw.includes("export function resetCurrentMemberProfile") || !appRaw.includes("Reset Member") || !mcRaw.includes("Reset My Saved Answers")) {
    errors.push("[GATE 64 · MEMBER_RESET_MISSING] state.js, app.js (demo 1-tap), and l1-my-care.js (live 2-step safety gate) must wire resetCurrentMemberProfile");
  }
}


// GATE 65: v27.6.1 Wiring Integrity Gate (Bus Listeners, API Route Parity, Imported Config Reads & Active-Layer Demo Hygiene)
{
  const appRaw = fs.readFileSync("js/app.js", "utf8");
  for (const evt of ["church_profile_changed", "member_assets_changed", "sanctuary_lock_toggled"]) {
    if (!appRaw.includes(evt)) {
      errors.push(`[GATE 65 · ORPHAN_BUS_EVENT] js/app.js must subscribe via onBus() to "${evt}" so UI repaints live.`);
    }
  }

  const allJsContent = jsFiles
    .filter(f => String(f).replace(/\\/g, "/").startsWith("js/"))
    .map(f => fs.readFileSync(f, "utf8"))
    .join("\n");
  for (const key of ["publicOfficeEmail", "serviceTimesNote", "importedSectionUrls", "climateProfileId"]) {
    if (!new RegExp(`\\b(?:cfg|config|liveCfg|activeCfg)\\??\\.${key}\\b`).test(allJsContent)) {
      errors.push(`[GATE 65 · WRITE_ONLY_CONFIG_KEY] Imported config key "${key}" has 0 UI/config reads across js/.`);
    }
  }

  const cfFiles = fs.existsSync("cloudflare")
    ? fs.readdirSync("cloudflare").filter(f => f.endsWith(".js")).map(f => fs.readFileSync("cloudflare/" + f, "utf8")).join("\n")
    : "";
  const apiCalls = new Set();
  for (const m of allJsContent.matchAll(/['"`](\/api\/[a-zA-Z0-9\/_-]+)(?:\?[^'"`]*)?['"`]/g)) {
    apiCalls.add(m[1]);
  }
  for (const route of apiCalls) {
    if (!cfFiles.includes(route)) {
      errors.push(`[GATE 65 · BROKEN_API_ROUTE] Frontend calls "${route}" which is not matched in cloudflare/*.js.`);
    }
  }

  const hygieneFiles = [
    "js/layers/l2-care.js",
    "js/layers/l2-shift-shuffler.js",
    "js/layers/l2-visit-loops.js",
    "js/layers/l3-ecosystem.js",
    "js/layers/l3-spatial-v20.js",
    "js/layers/w15-build-c-connection-safeguarding.js"
  ];
  const bleedRe = /\b(?:Meadowbrook|standby snowblowers|0 snowblowers|area=MN)\b/i;
  for (const hf of hygieneFiles) {
    if (fs.existsSync(hf) && bleedRe.test(fs.readFileSync(hf, "utf8"))) {
      errors.push(`[GATE 65 · DEMO_OR_WINTER_BLEED] ${hf} contains hardcoded Meadowbrook/snowblower/area=MN string; route through getTenant()/zip-climate-resolver.js.`);
    }
  }
  const mfRaw = fs.existsSync("js/layers/l3-mission-field.js") ? fs.readFileSync("js/layers/l3-mission-field.js", "utf8") : "";
  if (/\b(?:standby snowblowers|0 snowblowers|area=MN)\b/i.test(mfRaw)) {
    errors.push("[GATE 65 · DEMO_OR_WINTER_BLEED] js/layers/l3-mission-field.js contains hardcoded snowblower/area=MN string; route through zip-climate-resolver.js.");
  }
}


// GATE 66: v30.1 Design-Corrections Memory (#1270) & Horizon 0-2 Invariants Lock
{
  const dcPath = 'docs/design-corrections.json';
  if (!fs.existsSync(dcPath)) {
    errors.push('[GATE 66 · DESIGN_MEMORY] Missing docs/design-corrections.json.');
  } else {
    try {
      const dc = JSON.parse(fs.readFileSync(dcPath, 'utf8'));
      if (!Array.isArray(dc.enforcedRules) || !dc.enforcedRules.some(r => r.id === '1163-amended')) {
        errors.push('[GATE 66 · DESIGN_MEMORY] docs/design-corrections.json missing 1163-amended rule.');
      }
    } catch {
      errors.push('[GATE 66 · DESIGN_MEMORY] docs/design-corrections.json is invalid JSON.');
    }
  }
  const domRaw = fs.existsSync('js/core/dom.js') ? fs.readFileSync('js/core/dom.js', 'utf8') : '';
  for (const fn of ['renderPreAttentiveBadge', 'createAnchoredRow', 'isImeComposingEvent']) {
    if (!domRaw.includes(fn)) errors.push(`[GATE 66 · PRE_ATTENTIVE_AND_IME] js/core/dom.js missing ${fn}.`);
  }
  const apiRaw = fs.existsSync('js/core/api.js') ? fs.readFileSync('js/core/api.js', 'utf8') : '';
  if (!apiRaw.includes('getServerClockSkewMs')) {
    errors.push('[GATE 66 · CLOCK_SKEW] js/core/api.js missing passive Date clock-skew calibration.');
  }
  const wkRaw = fs.existsSync('cloudflare/worker.js') ? fs.readFileSync('cloudflare/worker.js', 'utf8') : '';
  if (wkRaw.includes('llama-3.1-8b-instruct')) {
    errors.push('[GATE 66 · AI_MODEL] Deprecated llama-3.1-8b-instruct found in cloudflare/worker.js.');
  }
  for (const tok of ['too_early_retry_required', 'setWebSocketAutoResponse', 'async alarm()']) {
    if (!wkRaw.includes(tok)) errors.push(`[GATE 66 · EDGE_HARDENING] cloudflare/worker.js missing ${tok}.`);
  }
  if (!fs.existsSync('consumer-health-privacy.html')) {
    errors.push('[GATE 66 · MHMDA_POLICY] Missing consumer-health-privacy.html.');
  }
}


// GATE 67: v30.2 Horizon 3 Care Transitions, Paper/Landline Bridges & Concentric Rings Lock
{
  const h3Files = [
    ['js/core/care-transitions-v302.js', ['createClosedLoopCarePass', 'createHospitalLandingStrip', 'armDeceasedMemberDignityGuard']],
    ['js/core/paper-landline-v302.js', ['renderReviewBeforeSendingCard', 'printAvery5160Labels', 'printSixCardPewSheet', 'parseReplyEmailVerb']],
    ['js/core/concentric-rings-v302.js', ['CONCENTRIC_RING_DEFS', 'openConcentricRingsSheet', 'saveConcentricRingMap']]
  ];
  for (const [fp, tokens] of h3Files) {
    if (!fs.existsSync(fp)) {
      errors.push(`[GATE 67 · HORIZON3_MODULE] Missing ${fp}.`);
    } else {
      const src = fs.readFileSync(fp, 'utf8');
      for (const t of tokens) {
        if (!src.includes(t)) errors.push(`[GATE 67 · HORIZON3_HOOK] ${fp} missing ${t}.`);
      }
    }
  }
  const wkRaw = fs.existsSync('cloudflare/worker.js') ? fs.readFileSync('cloudflare/worker.js', 'utf8') : '';
  if (!wkRaw.includes('parseInboundReplyVerb')) {
    errors.push('[GATE 67 · REPLY_VERB_EDGE] cloudflare/worker.js missing parseInboundReplyVerb().');
  }
  const cssRaw = fs.existsSync('assets/splice.css') ? fs.readFileSync('assets/splice.css', 'utf8') : '';
  if (!cssRaw.includes('.v302-avery-5160') || !cssRaw.includes('.v302-pew-6up')) {
    errors.push('[GATE 67 · PRINT_TEMPLATES] assets/splice.css missing Avery 5160 or 6-up pew card print templates.');
  }
}


// GATE 68: v30.3 Horizon 4 Frontier Presence, Cryptographic Trust & Dynamic Wallet Passes Lock
{
  const h4Files = [
    ['js/core/frontier-presence-v303.js', ['encodeFountainFrames', 'decodeFountainFrames', 'activateEmergencyPopupPorch', 'buildEdgeOpenGraphCardUrl']],
    ['js/core/crypto-trust-v303.js', ['sealHybridPastorNote', 'createSdJwtScreeningPass', 'verifySdJwtScreeningPass', 'createAnonymousPrivacyPassProof']],
    ['js/core/wallet-pass-v303.js', ['buildAppleWalletPassManifest', 'buildGoogleWalletGenericObject', 'openWalletCarePassSheet']]
  ];
  for (const [fp, tokens] of h4Files) {
    if (!fs.existsSync(fp)) {
      errors.push(`[GATE 68 · HORIZON4_MODULE] Missing ${fp}.`);
    } else {
      const src = fs.readFileSync(fp, 'utf8');
      for (const t of tokens) {
        if (!src.includes(t)) errors.push(`[GATE 68 · HORIZON4_HOOK] ${fp} missing ${t}.`);
      }
    }
  }
  const wkRaw = fs.existsSync('cloudflare/worker.js') ? fs.readFileSync('cloudflare/worker.js', 'utf8') : '';
  for (const route of ['/api/og/card', '/.well-known/private-token-issuer-directory', '/api/auth/dbsc/register', '/api/wallet/care-pass']) {
    if (!wkRaw.includes(route)) errors.push(`[GATE 68 · HORIZON4_EDGE_ROUTE] cloudflare/worker.js missing ${route}.`);
  }
}

// Print Summary Report
console.log(`\nChecked ${jsFiles.length} JS/MJS modules & ${uiFiles.length} UI/Data files.`);
if (errors.length) {
  console.log(`\n❌ ERRORS (${errors.length}):`);
  errors.forEach(e => console.log('  ' + e));
}
if (warnings.length) {
  console.log(`\n⚠️  SCRUB ITEMS TO RESOLVE (${warnings.length}):`);
  warnings.forEach(w => console.log('  ' + w));
}
if (errors.length) process.exit(1);
if (!errors.length && !warnings.length) {
  // --- Wave 0 Extended Gates 11 through 18 ---
const wave0GateRes = runExtendedWave0Gates(process.cwd());
if (!wave0GateRes.ok) {
  for (const err of wave0GateRes.errors) console.error(err);
  process.exit(1);
}
console.log('\n✅ ALL 68 MASTER SCRUB GATES CLEAN AS A WHISTLE (0 ERRORS, 0 WARNINGS)!');
  const v26Strict = process.argv.includes('--v26') || process.env.SPLICE_ENFORCE_V26 === '1';
  const v26Phase = (process.argv.find(a => a.startsWith('--phase=')) || '--phase=0').split('=')[1];
  const v26Res = runV26Gates({ phase: v26Phase });
  const v26Fails = v26Res.filter(r => r.status === 'FAIL');
  const v26Defr = v26Res.filter(r => r.status === 'DEFERRED');
  const v26Pass = v26Res.filter(r => r.status === 'PASS');
  console.log(`\n[v26–v28 HARNESS · --phase=${v26Phase}] PASS: ${v26Pass.length} | FAIL: ${v26Fails.length} | DEFERRED: ${v26Defr.length}`);
  if (v26Strict && v26Fails.length) {
    v26Fails.forEach(r => console.error(`  [FAIL] G${r.num} ${r.name} :: ${r.detail}`));
    process.exit(1);
  }
}

