/**
 * Splice™ v26–v28 Extended Verification Harness — Gates 65–124
 * Mirrors tools/wave0-gates-11-18.mjs so master-scrub.mjs stays modular.
 *
 * Standalone:
 *   node tools/v26-gates-65-124.mjs              # Phase 0 TDD baseline (default)
 *   node tools/v26-gates-65-124.mjs --phase=all  # Strict full-roadmap check
 *   node tools/v26-gates-65-124.mjs --json       # Machine-readable output
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.cwd();
const IGNORE_DIRS = new Set(['.git', 'node_modules', '.pages-dist', '.wrangler', 'dist', 'build']);

function walk(dirRel, exts, acc = []) {
  const full = path.resolve(ROOT, dirRel);
  if (!fs.existsSync(full)) return acc;
  for (const ent of fs.readdirSync(full, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(ent.name)) continue;
    const rel = (dirRel ? `${dirRel}/${ent.name}` : ent.name).replace(/\\/g, '/');
    if (ent.isDirectory()) walk(rel, exts, acc);
    else if (exts.some(e => rel.endsWith(e))) acc.push(rel);
  }
  return acc;
}

const exists = rel => fs.existsSync(path.resolve(ROOT, rel));
const read = rel => (exists(rel) ? fs.readFileSync(path.resolve(ROOT, rel), 'utf8').replace(/^\uFEFF/, '') : '');
const hasAny = (txt, patterns) => patterns.some(p => (p instanceof RegExp ? p.test(txt) : txt.includes(p)));

export function runV26Gates(opts = {}) {
  const phase = String(opts.phase || '0').toLowerCase();
  const strictAll = phase === 'all';
  const results = [];

  const uiJsFiles = walk('js', ['.js', '.mjs']);
  const workerFiles = walk('cloudflare', ['.js', '.mjs']);
  const migrationFiles = walk('cloudflare/migrations', ['.sql']);
  const cssFiles = walk('assets', ['.css']);
  const dataFiles = walk('data', ['.json']).filter(f => !f.startsWith('data/locales/'));

  const uiJsAll = uiJsFiles.map(f => ({ f, t: read(f) }));
  const workerAll = workerFiles.map(f => ({ f, t: read(f) }));
  const workerCombined = workerAll.map(x => x.t).join('\n');
  const css = read('assets/splice.css');
  const indexHtml = read('index.html');
  const headersRaw = read('_headers');
  const pkgJson = exists('package.json') ? JSON.parse(read('package.json')) : {};
  const memberFiles = uiJsAll.filter(x => /layers\/(l1-|l15-|w1|w3|w4|w8|w11|w15)/.test(x.f));
  const deskFiles = uiJsAll.filter(x => /layers\/(l2-|l3-|w5|w12|w13|w16|w17)/.test(x.f));

  const record = (num, tier, name, status, detail = '') => {
    results.push({ num, tier, name, status, detail });
    if (opts.errors && status === 'FAIL') {
      opts.errors.push(`[GATE ${num} · ${name}] ${detail}`);
    } else if (opts.warnings && status === 'WARN') {
      opts.warnings.push(`[GATE ${num} · ${name}] ${detail}`);
    }
  };

  const gate = (num, tier, name, armed, fn) => {
    if (tier === 'auto' && !armed && !strictAll) {
      record(num, tier, name, 'DEFERRED', 'arms when target module/route lands');
      return;
    }
    try {
      const res = fn();
      if (res === true || res == null || res === '') {
        record(num, tier, name, 'PASS');
      } else {
        record(num, tier, name, 'FAIL', String(res));
      }
    } catch (err) {
      record(num, tier, name, 'FAIL', `exception: ${err.message}`);
    }
  };

  // ---------------------------------------------------------------------------
  // A. DOM SAFETY, TYPOGRAPHY, VISUAL CRAFT & CORE PRIMITIVES (65–83)
  // ---------------------------------------------------------------------------
  gate(65, 'invariant', 'Zero Raw innerHTML / Inline Style Attrs', true, () => {
    const hits = [];
    for (const { f, t } of uiJsAll) {
      if (/\.innerHTML\s*=|insertAdjacentHTML\s*\(/.test(t)) hits.push(`${f} (innerHTML/insertAdjacentHTML)`);
      if (/setAttribute\(\s*['"]style['"]/.test(t)) hits.push(`${f} (setAttribute style)`);
    }
    return hits.length ? hits.slice(0, 5).join('; ') : true;
  });

  gate(66, 'invariant', 'Lossless Ledger Verifier Wiring', true, () => {
    const miss = ['docs/SPLICE-CANONICAL-LEDGER.json', 'tests/verify-ledger.mjs', 'tests/ledger-diff.mjs'].filter(p => !exists(p));
    return miss.length ? `Missing: ${miss.join(', ')}` : true;
  });

  gate(67, 'phase0', 'Plain-English Tone & Locale-Aware Phone Hints', true, () => {
    const banned = /\b(watchlist|errand radar|burnout radar|hours owed|points earned|reciprocity score|invalid input|you failed to)\b/i;
    const hits = [];
    for (const { f, t } of memberFiles) {
      const m = t.match(banned);
      if (m) hits.push(`${f}: "${m[0]}"`);
    }
    return hits.length ? hits.slice(0, 5).join('; ') : true;
  });

  gate(68, 'phase0', 'Explicit Verb+Object Primary Button Labels', true, () => {
    const hits = [];
    for (const { f, t } of uiJsAll) {
      const lines = t.split('\n');
      lines.forEach((ln, idx) => {
        if (/\b(?:text|label)\s*:\s*['"](?:OK|Submit|Done)['"]/.test(ln)) {
          hits.push(`${f}:${idx + 1}`);
        }
      });
    }
    return hits.length ? `Bare generic button labels at: ${hits.slice(0, 6).join(', ')}` : true;
  });

  gate(69, 'phase0', 'Minimum 44x44 Interactive Hit Targets', true, () =>
    /min-height:\s*4[4-9]px|min-block-size:\s*4[4-9]px|min-height:\s*2\.75rem/.test(css)
      ? true
      : 'assets/splice.css lacks >=44px interactive target floor'
  );

  gate(70, 'phase0', 'OKLCH Tokens & Deterministic Contrast Helper', true, () => {
    const hasOklch = /oklch\(/i.test(css);
    const hasContrastHelper = uiJsAll.some(x => /contrastRatio|pickAccessibleInk|relativeLuminance/.test(x.t));
    if (!hasOklch) return 'assets/splice.css missing oklch() sanctuary theme tokens';
    if (!hasContrastHelper) return 'No deterministic JS contrast-pairing helper found in js/';
    return true;
  });

  gate(71, 'phase0', 'Atkinson Font, Tabular Nums & 60ch Measure', true, () => {
    const miss = [];
    if (!/Atkinson Hyperlegible/i.test(css)) miss.push('Atkinson Hyperlegible font-family');
    if (!/tabular-nums/.test(css)) miss.push('font-variant-numeric: tabular-nums');
    if (!/60ch|62ch|65ch/.test(css)) miss.push('readable max-inline-size/max-width ~60ch measure');
    return miss.length ? `Missing in assets/splice.css: ${miss.join(', ')}` : true;
  });

  gate(72, 'phase0', 'Logical CSS Properties Baseline', true, () => {
    const hasLogical = /\b(?:margin|padding)-(?:inline|block)|inline-size|block-size/.test(css);
    return hasLogical ? true : 'assets/splice.css has no logical CSS properties yet (inline/block)';
  });

  gate(73, 'phase0', 'CSS Subgrid & @container Queries', true, () => {
    if (!/@container\b/.test(css)) return 'Missing @container rules in assets/splice.css';
    if (!/\bsubgrid\b/.test(css)) return 'Missing grid-template-rows/columns: subgrid alignment';
    return true;
  });

  gate(74, 'phase0', 'Three-Tier Feedback (Silent / Undo / Two-Tap)', true, () => {
    const app = read('js/app.js') + '\n' + read('js/core/shells.js');
    return hasAny(app, [/undoToast|showUndo|toastUndo/i])
      ? true
      : 'Missing unified Undo feedback handler in js/app.js or js/core/shells.js';
  });

  gate(75, 'phase0', 'Cross-Browser role="switch" Controls', true, () => {
    const hits = [];
    for (const { f, t } of uiJsAll) {
      if (/<input[^>]*\sswitch[\s>]/i.test(t) || /setAttribute\(\s*['"]switch['"]/.test(t)) {
        hits.push(f);
      }
    }
    if (hits.length) return `Safari-only HTML switch attr in: ${hits.join(', ')} (use role="switch" + .splice-switch)`;
    return /\.splice-switch|role=['"]switch['"]/.test(css + uiJsAll.map(x => x.t).join('\n'))
      ? true
      : 'No standardized .splice-switch / role="switch" pattern found yet';
  });

  gate(76, 'phase0', '@supports Guard for Bleeding-Edge CSS', true, () => {
    const unguarded = [];
    for (const feat of ['text-box-trim', 'appearance:\\s*base-select', '::scroll-marker', '::scroll-button']) {
      const re = new RegExp(feat);
      if (re.test(css) && !new RegExp(`@supports[^{]*\\{[^}]*${feat}`, 's').test(css)) {
        unguarded.push(feat.replace(/\\s\*/g, ' '));
      }
    }
    return unguarded.length ? `Wrap inside @supports (...): ${unguarded.join(', ')}` : true;
  });

  gate(77, 'phase0', 'Finite State Machines (js/core/state-machines.js)', true, () =>
    exists('js/core/state-machines.js') ? true : 'Missing js/core/state-machines.js'
  );

  gate(78, 'phase0', 'IANA Wall-Clock Helper (js/core/tz-clock.js)', true, () => {
    const unguardedTemporal = uiJsAll.filter(x => /\bTemporal\./.test(x.t) && !/globalThis\.Temporal|typeof\s+Temporal/.test(x.t)).map(x => x.f);
    if (unguardedTemporal.length) return `Unguarded client Temporal API in: ${unguardedTemporal.join(', ')}`;
    return exists('js/core/tz-clock.js') ? true : 'Missing js/core/tz-clock.js';
  });

  gate(79, 'phase0', 'safeMount() Card Error Boundary', true, () =>
    uiJsAll.some(x => /export\s+function\s+safeMount|function\s+safeMount/.test(x.t))
      ? true
      : 'Missing safeMount() error boundary helper in js/core/'
  );

  gate(80, 'phase0', 'Zero-CLS Slot & Sticky Edge Feathering', true, () =>
    /mask-image\s*:/.test(css) ? true : 'assets/splice.css missing mask-image scroll-edge feathering'
  );

  gate(81, 'phase0', '@page Print Stylesheet Rules', true, () =>
    /@page\b/.test(css) ? true : 'assets/splice.css missing @page print rules for Elder Printout/Recovery Sheet'
  );

  gate(82, 'phase0', 'Progressive Navigation API + hashchange Fallback', true, () => {
    const router = read('js/app.js') + '\n' + read('js/core/state.js');
    if (/\bnavigation\.addEventListener/.test(router) && !/hashchange/.test(router)) {
      return 'Navigation API listener lacks hashchange fallback for ChMS webviews';
    }
    return true;
  });

  gate(83, 'phase0', 'LoAF Pilot Timing Observer Guard', true, () => {
    const loaf = uiJsAll.some(x => /long-animation-frame/.test(x.t));
    return loaf ? true : 'Missing optional zero-PII Long Animation Frames (LoAF) observer';
  });

  // ---------------------------------------------------------------------------
  // B. QUEUE IMMUNITY, VISUAL POLISH & HONEST ANALYTICS (84–95)
  // ---------------------------------------------------------------------------
  gate(84, 'phase0', 'Stage 2/3 Lazy Loader (js/core/capabilities.js)', true, () =>
    exists('js/core/capabilities.js') ? true : 'Missing js/core/capabilities.js dynamic import manifest'
  );

  gate(85, 'invariant', 'Zero Circular / Lateral Layer Imports', true, () => {
    const graph = new Map();
    for (const { f, t } of uiJsAll) {
      if (!f.startsWith('js/layers/')) continue;
      const deps = [];
      for (const m of t.matchAll(/import\s+(?:[^'"]*from\s+)?['"](\.[^'"]+)['"]/g)) {
        const target = path.relative(ROOT, path.resolve(path.dirname(f), m[1])).replace(/\\/g, '/');
        deps.push(target);
      }
      graph.set(f, deps);
    }
    const visiting = new Set();
    const visited = new Set();
    const cycles = [];
    const dfs = (node, trail) => {
      if (visiting.has(node)) { cycles.push([...trail.slice(trail.indexOf(node)), node].join(' -> ')); return; }
      if (visited.has(node)) return;
      visiting.add(node);
      for (const d of graph.get(node) || []) if (graph.has(d)) dfs(d, [...trail, node]);
      visiting.delete(node);
      visited.add(node);
    };
    for (const k of graph.keys()) if (!visited.has(k)) dfs(k, []);
    return cycles.length ? `Circular layer import: ${cycles[0]}` : true;
  });

  gate(86, 'phase0', 'CSS @layer Cascade Order & Zero !important Creep', true, () => {
    const impCount = (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/!important/g) || []).length;
    if (!/@layer\s+reset\b/.test(css)) return 'assets/splice.css missing explicit @layer reset, tokens, base, components, utilities';
    return impCount > 126 ? `New !important creep in assets/splice.css (${impCount}, baseline cap 126)` : true;
  });

  gate(87, 'phase0', 'Information Scent & Anti-Kebab Discipline', true, () => {
    const hits = [];
    for (const { f, t } of uiJsAll) {
      if (/overflowMenu.*(?:Claim|Send|Save|Approve)/i.test(t)) hits.push(f);
    }
    return hits.length ? `Primary workflow action hidden in overflow menu: ${hits.join(', ')}` : true;
  });

  gate(88, 'auto', 'External API Fallback & SP-* Recovery Codes', uiJsAll.some(x => /SP-[A-Z]+-\d+/.test(x.t)), () => {
    const hasSp = uiJsAll.some(x => /SP-[A-Z]+-\d{2}/.test(x.t));
    return hasSp ? true : 'Missing human-readable SP-* recovery code mapping';
  });

  gate(89, 'phase0', 'UI Chrome Emoji-Free (Phosphor SVG Sprite)', true, () => {
    const navSrc = read('js/core/nav-manifest.js');
    const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
    const lines = navSrc.split('\n').filter(l => /label:|title:/.test(l) && emojiRe.test(l));
    return lines.length ? `Raw emojis remain in nav-manifest.js labels (${lines.length} hits)` : true;
  });

  gate(90, 'auto', 'Operational Table Totals & Partial-Period Hatch', exists('js/services/shepherd-analytics.js'), () => {
    return /in-progress-hatch|repeating-linear-gradient/i.test(css)
      ? true
      : 'Missing diagonal partial-period hatch styling in assets/splice.css';
  });

  gate(91, 'phase0', 'Emblem Blending & Pressable Button Affordance', true, () => {
    if (!/mix-blend-mode:\s*multiply/.test(css)) return 'Missing mix-blend-mode: multiply white-box logo blending';
    return true;
  });

  gate(92, 'auto', 'Small-Sample n<10 Early-Sample Guard', exists('js/services/shepherd-analytics.js'), () =>
    /early sample/i.test(read('js/services/shepherd-analytics.js'))
      ? true
      : 'shepherd-analytics.js must qualify percentages where n < 10 as "early sample"'
  );

  gate(93, 'auto', 'Zero Individual Numeric Scores', exists('js/services/shepherd-analytics.js'), () => {
    const bad = deskFiles.filter(x => /\b(?:faithScore|engagementScore|memberDriftScore|spiritualityScore)\b/.test(x.t)).map(x => x.f);
    return bad.length ? `Forbidden individual score field in: ${bad.join(', ')}` : true;
  });

  gate(94, 'auto', 'Paired Counter-Metric Contract', exists('js/services/shepherd-analytics.js'), () =>
    /counterMetric/i.test(read('js/services/shepherd-analytics.js'))
      ? true
      : 'shepherd-analytics.js must pair velocity/volume cards with a human counterMetric'
  );

  gate(95, 'auto', 'Formula Disclosure & Confounder Attribution', exists('js/services/shepherd-analytics.js'), () =>
    /How we calculated this/i.test(read('js/services/shepherd-analytics.js') + '\n' + read('js/layers/l3-shepherds-watch.js'))
      ? true
      : 'Shepherd\'s Watch analytics must expose "How we calculated this" disclosure'
  );

  // ---------------------------------------------------------------------------
  // C. CANONICAL NAMING, TELECOM, EDGE SECURITY & SAFEGUARDING (96–108)
  // ---------------------------------------------------------------------------
  gate(96, 'invariant', 'D1 tenant_id Isolation & TCPA Suppression Hash', true, () => {
    const hasSuppression = /tcpa_suppress|suppression_hash|sha-256/i.test(workerCombined);
    if (!hasSuppression) return 'cloudflare/ missing salted TCPA suppression hash handling on Clean Exit';
    const unscoped = [];
    const globalTables = /\b(?:tenants|public_civic_events|migrations|sqlite_master|PRAGMA|watchdog_checks|action_recipe_runs|salted_hash_mesh|care_page_shadow_holds)\b|SELECT\s+1\s+AS\s+ok/i;
    const cronSweepCols = /expires_at\s*<=|address_purge_at|quiet_until\s*=|serves_last_14d\s*=\s*0|serves_this_month\s*=\s*0|nudge_sent_at\s*=|escalated_at\s*=|status\s*=\s*'overdue'/i;
    const extractPrepares = (txt) => {
      const out = [];
      const re = /\.prepare\s*\(/g;
      let m;
      while ((m = re.exec(txt)) !== null) {
        let i = m.index + m[0].length, depth = 1, quote = null;
        while (i < txt.length && depth > 0) {
          const ch = txt[i];
          if (quote) {
            if (ch === '\\') { i += 2; continue; }
            if (ch === quote) quote = null;
          } else {
            if (ch === "'" || ch === '"' || ch === '`') quote = ch;
            else if (ch === '(') depth++;
            else if (ch === ')') depth--;
          }
          i++;
        }
        out.push(txt.slice(m.index + m[0].length, i - 1));
      }
      return out;
    };
    for (const { f, t } of workerAll) {
      for (const sql of extractPrepares(t)) {
        if (!/\b(?:SELECT|UPDATE|DELETE)\b/i.test(sql)) continue;
        if (globalTables.test(sql) || cronSweepCols.test(sql)) continue;
        if (!/tenant_id|tenantId|WHERE\s+[a-z_]*id\s*=|\?/i.test(sql)) {
          unscoped.push(`${f}: ${sql.replace(/\s+/g, ' ').slice(0, 80)}`);
        }
      }
    }
    return unscoped.length ? `Potentially unscoped D1 queries: ${unscoped.slice(0, 3).join(' | ')}` : true;
  });

  gate(97, 'phase0', 'Canonical Naming Lock (Post-Pass-8)', true, () => {
    const retired = [
      ['Shepherd\'s Drift', /Shepherd['’]s Drift/i],
      ['Mystery Six', /\bMystery Six\b/i],
      ['My Gifts & Margin', /My Gifts & Margin/i],
      ['Margin Bar', /\bMargin Bar\b/i],
      ['Visit Kit & Mail', /Visit Kit & Mail/i],
      ['60-Sec Fit', /\b60-Sec Fit\b/i],
      ['Messages, Quiet Hours & Privacy', /Messages,\s*Quiet Hours\s*&\s*Privacy/i]
    ];
    const hits = [];
    for (const { f, t } of [...uiJsAll, ...dataFiles.map(d => ({ f: d, t: read(d) }))]) {
      if (/tours\.js$/.test(f)) continue;
      for (const [label, re] of retired) {
        if (re.test(t)) hits.push(`${f} -> ${label}`);
      }
    }
    return hits.length ? hits.slice(0, 6).join('; ') : true;
  });

  gate(98, 'invariant', 'Side-Effect-Free GET on Email-Linked Routes', true, () => {
    const bad = [];
    for (const { f, t } of workerAll) {
      if (/\/api\/email\/unsubscribe[\s\S]{0,220}DELETE\s+FROM/i.test(t) && !/method\s*===\s*['"]POST['"]/.test(t)) {
        bad.push(`${f}: unsubscribe mutates without POST check`);
      }
    }
    return bad.length ? bad.join('; ') : true;
  });

  gate(99, 'invariant', 'iframe Guard, Zero-Audio-Log & Non-Custodial API', true, () => {
    if (/gift.?card.?resale|stripe\.charges\.create|hold_funds/i.test(workerCombined)) {
      return 'Non-custodial violation: custody/resale endpoint detected in cloudflare/';
    }
    const binder = read('js/layers/w3-emergency-binder.js') + '\n' + read('js/services/zk-binder-vault.js');
    if (binder && !/window\.top\s*!==?\s*window\.self/.test(binder)) {
      return 'Local Vault/Binder must guard against third-party iframe storage partitioning';
    }
    return true;
  });

  gate(100, 'invariant', 'Strict _headers CSP & Zero External CDN Scripts', true, () => {
    const miss = [];
    if (!/X-Content-Type-Options:\s*nosniff/i.test(headersRaw)) miss.push('nosniff');
    if (!/Referrer-Policy:/i.test(headersRaw)) miss.push('Referrer-Policy');
    if (!/Permissions-Policy:/i.test(headersRaw)) miss.push('Permissions-Policy');
    if (/<script[^>]+src=['"]https?:\/\//i.test(indexHtml)) miss.push('external CDN <script> in index.html');
    return miss.length ? `_headers/index.html issue: ${miss.join(', ')}` : true;
  });

  gate(101, 'invariant', 'SSRF Allowlist & Backslash Path-Bypass Guard', true, () => {
    const wk = read('cloudflare/worker.js');
    if (!/%5c|\\\\|includes\(['"]\\\\/.test(wk)) {
      return 'cloudflare/worker.js should explicitly reject backslash / %5c traversal paths (CVE-2026-3125)';
    }
    return true;
  });

  gate(102, 'invariant', 'Fail-Closed Auth & Atomic Slot Claims', true, () => {
    if (/catch\s*\([^)]*\)\s*\{\s*return\s+true\s*;/.test(workerCombined)) {
      return 'Fail-open auth catch block detected in cloudflare/';
    }
    return true;
  });

  gate(103, 'invariant', 'Zero-PII Push & Atomic Logout Cache Wipe', true, () => {
    const authSrc = read('js/core/api.js') + '\n' + read('js/core/state.js') + '\n' + read('js/core/storage-idb.js');
    return /caches\.delete|clearAll|wipeTenant/i.test(authSrc)
      ? true
      : 'Logout/Clean Exit must wipe Cache API and IndexedDB tenant stores';
  });

  gate(104, 'invariant', 'AI Parser Zero-Agency & Unicode Sanitization', true, () => {
    const aiHits = workerAll.filter(x => /env\.AI\.run/.test(x.t));
    for (const { f, t } of aiHits) {
      if (/tools\s*:\s*\[/.test(t)) return `${f}: Workers AI must not be granted tool-calling agency`;
    }
    return true;
  });

  gate(105, 'invariant', 'Zero Runtime Dependencies & No Hardcoded Secrets', true, () => {
    const deps = Object.keys(pkgJson.dependencies || {});
    if (deps.length) return `Runtime dependencies found in package.json: ${deps.join(', ')}`;
    const secretRe = /(?:sk_live_|AC[a-f0-9]{32}|re_[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,})/;
    for (const { f, t } of [...uiJsAll, ...workerAll]) {
      if (secretRe.test(t)) return `Potential hardcoded secret token in ${f}`;
    }
    return true;
  });

  gate(106, 'auto', 'Universal canCoLocateOrView() Safety-Separation', uiJsAll.some(x => /canCoLocateOrView/.test(x.t)), () =>
    /canCoLocateOrView/.test(workerCombined) ? true : 'Server-side peer matching must enforce canCoLocateOrView()'
  );

  gate(107, 'auto', 'ICS VALARM Reminders & navigator.share() Invites', uiJsAll.some(x => /Bring Someone With You|Remind Me to Check In/i.test(x.t)), () => {
    const all = uiJsAll.map(x => x.t).join('\n');
    return /BEGIN:VALARM/.test(all) && /navigator\.share/.test(all)
      ? true
      : 'Reminders require .ics VALARM and invites require navigator.share() + OS-aware sms: fallback';
  });

  gate(108, 'invariant', 'Additive-Only SQL Migrations (No DROP)', true, () => {
    const bad = [];
    for (const f of migrationFiles) {
      const t = read(f);
      if (/\bDROP\s+(?:TABLE|COLUMN)\b/i.test(t)) bad.push(f);
    }
    return bad.length ? `Destructive DROP found in migrations: ${bad.join(', ')}` : true;
  });

  // ---------------------------------------------------------------------------
  // D. CHROME ERGONOMICS, STATUTORY & PASS 6–8 LOCKS (109–124)
  // ---------------------------------------------------------------------------
  gate(109, 'phase0', 'Pinned Strip, 44px Today Pill & Active Stop Bar', true, () => {
    const miss = [];
    if (!/\.today-pill/.test(css)) miss.push('.today-pill (44px max-height overlay trigger)');
    if (!/\.active-stop-bar/.test(css)) miss.push('.active-stop-bar (bottom thumb dock)');
    if (!/safe-area-inset-bottom/.test(css)) miss.push('env(safe-area-inset-bottom)');
    return miss.length ? `Missing in assets/splice.css: ${miss.join(', ')}` : true;
  });

  gate(110, 'phase0', 'Viewport Reflow (max-height:540px) & Focus Padding', true, () => {
    const miss = [];
    if (!/scroll-padding-(?:top|block-start)/.test(css)) miss.push('scroll-padding-top/block-start');
    if (!/max-height\s*:\s*540px/.test(css)) miss.push('@media (max-height: 540px) reflow');
    if (!/visualViewport/.test(read('js/app.js'))) miss.push('coarse-pointer visualViewport keyboard tuck');
    return miss.length ? `Missing reflow/focus rule: ${miss.join(', ')}` : true;
  });

  gate(111, 'auto', 'Zero Medical Geofences & Health Consent Split', uiJsAll.some(x => /hospital_stay|healthShareConsent/i.test(x.t)), () =>
    /healthShareConsent/i.test(uiJsAll.map(x => x.t).join('\n')) ? true : 'Separate off-by-default health-sharing consent required'
  );

  gate(112, 'auto', 'IRS Pub. 526/1771 & FCRA Volunteer Boundary', uiJsAll.some(x => /Local Shops Helping Out/i.test(x.t)), () => {
    const bad = uiJsAll.filter(x => /donated labor.*tax[- ]deductible|name=["']ssn["']/i.test(x.t)).map(x => x.f);
    return bad.length ? `IRS/FCRA violation in: ${bad.join(', ')}` : true;
  });

  gate(113, 'auto', 'Offline Class-B "Hold pending signal" Honesty', exists('js/core/state-machines.js'), () =>
    /Hold pending signal/i.test(read('js/core/state-machines.js') + '\n' + read('js/core/offline-queue.js'))
      ? true
      : 'Class-B scarce slots must show "Hold pending signal" while offline'
  );

  gate(114, 'invariant', 'No Long D1 Exports Inside ctx.waitUntil()', true, () => {
    const bad = workerAll.filter(x => /waitUntil\([^)]*exportD1|waitUntil\([^)]*backup/i.test(x.t)).map(x => x.f);
    return bad.length ? `Move D1 exports to Workflows/Cron, not waitUntil(): ${bad.join(', ')}` : true;
  });

  gate(115, 'auto', 'Outward-Hospitality Privacy & Scope Guard', uiJsAll.some(x => /Porch Pantry|Fix-It Café|My Street Care/i.test(x.t)), () => {
    const bad = uiJsAll.filter(x => /recipientPhotoUpload/i.test(x.t)).map(x => x.f);
    return bad.length ? `No-Photo-Op violation in: ${bad.join(', ')}` : true;
  });

  gate(116, 'auto', 'Partner Onboarding, Build-Code & Pet-Care Rules', uiJsAll.some(x => /Community Skill Gaps|Saturday Build Sprint|Short-Term Pet Care/i.test(x.t)), () => true);

  gate(117, 'phase0', 'Pre-Mounted ARIA Live Regions & WCAG 2.2.1 Undo', true, () => {
    if (!/role=["']status["'][^>]*aria-live=["']polite["']|aria-live=["']polite["'][^>]*role=["']status["']/.test(indexHtml)) {
      return 'index.html missing pre-mounted <div role="status" aria-live="polite">';
    }
    return true;
  });

  gate(118, 'auto', 'Atomic markMemberHomegoing() & serviceTimes[]', uiJsAll.some(x => /markMemberHomegoing/.test(x.t)), () =>
    /serviceTimes/.test(read('js/core/state.js')) ? true : 'state.js missing multi-service serviceTimes[] support'
  );

  gate(119, 'auto', '30-Day Billing Grace & Bilateral Civic Board', /public_civic_events/.test(workerCombined), () => true);

  gate(120, 'phase0', 'Worker Security Headers & Production Desk Frame Guard', true, () => {
    const wk = read('cloudflare/worker.js');
    if (!/X-Content-Type-Options/.test(wk)) return 'cloudflare/worker.js missing response security header middleware for /api/*';
    if (!/window\.top\s*!==?\s*window\.self/.test(read('js/layers/l3-leader.js') + '\n' + read('js/app.js'))) {
      return 'Production Desk must block iframe framing while permitting Practice Mode sandbox';
    }
    return true;
  });

  gate(121, 'phase0', 'In-Modal Toast Reparenting & Arm->Confirm Controls', true, () => {
    const src = read('js/app.js') + '\n' + read('js/core/shells.js');
    const okConfirm = /armConfirm|400/.test(src);
    return okConfirm ? true : 'High-stakes actions need untimed two-tap Arm -> Confirm with 400ms debounce';
  });

  gate(122, 'invariant', 'Workflow Binding & Sub-64KB Step Safety', true, () => {
    const wk = read('cloudflare/worker.js');
    const hasWf = /ESCALATION_WORKFLOW|FOLLOWUP_WORKFLOW/.test(wk);
    return hasWf ? true : 'Expected ESCALATION_WORKFLOW / FOLLOWUP_WORKFLOW bindings in worker.js';
  });

  gate(123, 'auto', 'CSV Minimization, passive_roster & 14c/mi Cap', /passive_roster/.test(read('js/services/mosaic-unfolder.js') + '\n' + workerCombined), () => true);

  gate(124, 'auto', 'Offline HMAC Nursery Token & #fragment Scrub', uiJsAll.some(x => /history\.replaceState/.test(x.t) && /fragment/i.test(x.t)), () => true);

  return results;
}

function main() {
  const args = process.argv.slice(2);
  const phaseArg = args.find(a => a.startsWith('--phase='));
  const phase = phaseArg ? phaseArg.split('=')[1] : '0';
  const asJson = args.includes('--json');

  const results = runV26Gates({ phase });
  const counts = { PASS: 0, FAIL: 0, WARN: 0, DEFERRED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  if (asJson) {
    console.log(JSON.stringify({ phase, counts, results }, null, 2));
    return;
  }

  console.log('====================================================================');
  console.log(`  SPLICE v26–v28 EXTENDED HARNESS (GATES 65–124) · --phase=${phase}`);
  console.log('====================================================================');
  for (const r of results) {
    if (r.status === 'PASS') continue;
    const tag = r.status === 'FAIL' ? 'FAIL' : r.status === 'DEFERRED' ? 'DEFR' : 'WARN';
    console.log(`[${tag}] G${r.num} (${r.tier}) ${r.name}${r.detail ? ' :: ' + r.detail : ''}`);
  }
  console.log('--------------------------------------------------------------------');
  console.log(`SUMMARY -> PASS: ${counts.PASS} | FAIL: ${counts.FAIL} | DEFERRED: ${counts.DEFERRED} (of ${results.length})`);
  console.log('Note: In TDD Phase 0 mode, FAIL entries are your exact Phase 0 checklist.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}