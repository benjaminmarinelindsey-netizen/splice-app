import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const ROOT = process.cwd();
const LIVE_API = process.argv.includes('--live-api');
const MAX_MODE = process.argv.includes('--max');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function startStaticServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (!LIVE_API && urlPath.startsWith('/api/')) {
        const body = urlPath.includes('/api/gis/weather')
          ? { ok: true, alertCount: 0, alerts: [] }
          : urlPath.includes('/api/gis/landmarks')
            ? { ok: true, landmarks: [] }
            : urlPath.includes('/api/watchtower/packs/')
              ? { ok: true, items: [], pack: {} }
              : { ok: true };
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify(body));
        return;
      }
      let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      let full = path.resolve(ROOT, rel);
      if (!full.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, 'index.html');
      if (!fs.existsSync(full)) { res.writeHead(404); res.end('Not Found'); return; }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

const BIOMES = [
  {
    id: 'sanjose_ca',
    label: 'San Jose, CA (95131 · Urban · Wildfire/Heat)',
    profile: {
      churchName: 'Valley Grace Church',
      websiteUrl: 'https://valleygrace.example.org',
      city: 'San Jose',
      stateCode: 'CA',
      zipCode: '95131',
      lat: 37.3924,
      lng: -121.8942,
      phone: '408-555-0192',
      publicEmail: 'office@valleygrace.example.org',
      serviceTimes: 'Sundays: 9:00a | 10:45a',
      suggestedSizeTier: 'large_420'
    },
    setting: 'urban',
    forbiddenRe: /\b(?:Meadowbrook|snowblower|snowblowers|55101|Ventura County)\b/i
  },
  {
    id: 'tampa_fl',
    label: 'Tampa, FL (33602 · Suburban · Hurricane)',
    profile: {
      churchName: 'Bayfront Community Church',
      websiteUrl: 'https://bayfront.example.org',
      city: 'Tampa',
      stateCode: 'FL',
      zipCode: '33602',
      lat: 27.9506,
      lng: -82.4572,
      phone: '813-555-0144',
      serviceTimes: 'Sundays: 8:30a | 10:30a',
      suggestedSizeTier: 'mid_200'
    },
    setting: 'suburban',
    forbiddenRe: /\b(?:Meadowbrook|snowblower|snowblowers|55101)\b/i
  },
  {
    id: 'montoursville_pa',
    label: 'Montoursville, PA (17754 · Small Town · Heartland)',
    profile: {
      churchName: 'Susquehanna Valley Fellowship',
      websiteUrl: 'https://susquehanna.example.org',
      city: 'Montoursville',
      stateCode: 'PA',
      zipCode: '17754',
      lat: 41.2495,
      lng: -76.9197,
      phone: '570-555-0188',
      serviceTimes: 'Sundays: 9:30a',
      suggestedSizeTier: 'small_120'
    },
    setting: 'small_town',
    forbiddenRe: /\b(?:Meadowbrook|55101)\b/i
  },
  {
    id: 'stmichael_mn',
    label: 'St. Michael, MN (55376 · Small Town · Northern Winter)',
    profile: {
      churchName: 'Westbridge Church',
      websiteUrl: 'https://www.westbridgechurch.com',
      city: 'St. Michael',
      stateCode: 'MN',
      zipCode: '55376',
      lat: 45.2102,
      lng: -93.6650,
      phone: '763-555-0110',
      serviceTimes: 'Thursdays: 6:30p · Sundays: 8:00a | 9:30a | 11:00a',
      suggestedSizeTier: 'large_420'
    },
    setting: 'small_town',
    forbiddenRe: /\b(?:Meadowbrook)\b/i
  }
];

const DESTRUCTIVE_RE = /reset|sign out|logout|quick exit|wipe|delete|clear all|leave|remove|install|print|download|\.ics|mailto:|tel:/i;
const findings = { critical: [], high: [], medium: [], info: [] };
const addFinding = (sev, stage, msg) => findings[sev].push(`[${stage}] ${msg}`);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function attachApiMock(context) {
  if (LIVE_API) return;
  await context.route('**/api/**', async route => {
    const u = route.request().url();
    if (u.includes('/api/gis/weather')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, alertCount: 0, alerts: [] }) });
    }
    if (u.includes('/api/gis/landmarks')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, landmarks: [] }) });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
}

function attachErrorListeners(page, stageTag) {
  page.on('pageerror', e => addFinding('critical', stageTag, `Uncaught pageerror: ${e.message}`));
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (/favicon\.ico|manifest\.webmanifest|net::ERR_INTERNET_DISCONNECTED|Failed to load resource/i.test(txt)) return;
      addFinding('high', stageTag, `console.error: ${txt.slice(0, 180)}`);
    }
  });
  page.on('response', resp => {
    const st = resp.status();
    const u = resp.url();
    if (st >= 400 && u.startsWith('http://127.0.0.1') && !/favicon\.ico/.test(u)) {
      addFinding('high', stageTag, `HTTP ${st} on local asset: ${u.replace(/^http:\/\/127\.0\.0\.1:\d+/, '')}`);
    }
  });
}

async function scanDomHealth(page, stageTag, forbiddenRe = null) {
  const res = await page.evaluate(fPattern => {
    const text = document.body?.innerText || '';
    const badTokens = [];
    for (const tok of ['[object Object]', 'NaN', 'undefined']) {
      const idx = text.indexOf(tok);
      if (idx !== -1) {
        badTokens.push(`${tok} -> "${text.slice(Math.max(0, idx - 25), idx + 45).replace(/\s+/g, ' ')}"`);
      }
    }
    const brokenImgs = Array.from(document.querySelectorAll('img'))
      .filter(img => img.complete && img.naturalWidth === 0 && img.offsetParent !== null)
      .map(img => img.getAttribute('src') || img.alt || '(unnamed img)');

    let bleed = null;
    if (fPattern) {
      const re = new RegExp(fPattern.source, fPattern.flags);
      const m = text.match(re);
      if (m) {
        const idx = m.index || 0;
        bleed = `"${m[0]}" in "...${text.slice(Math.max(0, idx - 35), idx + 55).replace(/\s+/g, ' ')}..."`;
      }
    }
    return { badTokens, brokenImgs, bleed, overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth) };
  }, forbiddenRe ? { source: forbiddenRe.source, flags: forbiddenRe.flags } : null);

  for (const t of res.badTokens) addFinding('high', stageTag, `Template/type leak in DOM: ${t}`);
  for (const img of res.brokenImgs) addFinding('medium', stageTag, `Broken visible <img>: ${img}`);
  if (res.bleed) addFinding('high', stageTag, `Regional/Demo bleed in rendered DOM: ${res.bleed}`);
  return res;
}

async function dismissOpenDialogs(page) {
  for (let i = 0; i < 3; i++) {
    const openDlg = await page.locator('dialog[open], .shell-panel[open], .modal-backdrop').count();
    if (!openDlg) break;
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(120);
  }
}

async function seedBiome(page, biome) {
  await page.evaluate(async ({ profile, setting }) => {
    const st = await import('/js/core/state.js');
    const bus = await import('/js/core/bus.js');
    const res = await import('/js/services/zip-climate-resolver.js');
    st.applyImportedChurchProfile(profile, profile.websiteUrl);
    const region = res.resolvePostalToRegionAndPlaybooks(profile.zipCode, profile.stateCode);
    st.updateTenantConfig({ climateProfileId: region.climateProfileId, churchCoordsZip: profile.zipCode });
    bus.updateChurchProfile3Axis({ setting });
  }, { profile: biome.profile, setting: biome.setting });
}

// STAGES 1–4: 4-Biome Bleed, Dead-Click Detector, Mobile 375px & WCAG 2.2 AA
async function runBiomeAudit(browser, baseUrl, biome, runDeepCrawl = false) {
  const tag = `BIOME:${biome.id}`;
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(650);
  await seedBiome(page, biome);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(650);
  await dismissOpenDialogs(page);

  await scanDomHealth(page, `${tag}:Home`, biome.forbiddenRe);

  const spaceButtons = page.locator('nav button, aside button, [role="tab"]');
  const navCount = Math.min(await spaceButtons.count(), 18);
  const visitedNav = new Set();

  for (let i = 0; i < navCount; i++) {
    const btn = spaceButtons.nth(i);
    if (!(await btn.isVisible().catch(() => false))) continue;
    const label = (await btn.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
    if (!label || visitedNav.has(label) || DESTRUCTIVE_RE.test(label)) continue;
    visitedNav.add(label);

    await btn.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(320);
    await scanDomHealth(page, `${tag}:${label.slice(0, 24)}`, biome.forbiddenRe);

    if (runDeepCrawl) {
      const contentBtns = page.locator('main button, #app button');
      const cbCount = Math.min(await contentBtns.count(), 10);
      for (let j = 0; j < cbCount; j++) {
        const cb = contentBtns.nth(j);
        if (!(await cb.isVisible().catch(() => false))) continue;
        const clbl = (await cb.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
        if (!clbl || clbl.length > 55 || visitedNav.has(clbl) || DESTRUCTIVE_RE.test(clbl)) continue;
        if (await cb.isDisabled().catch(() => true)) continue;

        const isAlreadyActive = await cb.evaluate(el =>
          el.getAttribute('aria-current') === 'page' ||
          el.getAttribute('aria-selected') === 'true' ||
          el.classList.contains('active')
        ).catch(() => false);
        if (isAlreadyActive) continue;

        const snap = () => page.evaluate(() => ({
          htmlLen: (document.body.innerHTML || '').length,
          textLen: (document.body.innerText || '').length,
          visDialogs: Array.from(document.querySelectorAll('dialog[open], [role="dialog"], .shell-backdrop, .cmd-palette, .modal-backdrop'))
            .filter(el => el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden').length,
          scrollY: Math.round(window.scrollY),
          hash: location.hash,
          focusId: (document.activeElement?.tagName || '') + '#' + (document.activeElement?.id || '')
        }));

        await dismissOpenDialogs(page);
        const beforeSig = await snap();
        let clicked = true;
        await cb.click({ timeout: 1500 }).catch(() => { clicked = false; });
        if (!clicked) continue;
        await page.waitForTimeout(320);
        const afterSig = await snap();

        const changed =
          beforeSig.htmlLen !== afterSig.htmlLen ||
          beforeSig.textLen !== afterSig.textLen ||
          beforeSig.visDialogs !== afterSig.visDialogs ||
          beforeSig.scrollY !== afterSig.scrollY ||
          beforeSig.hash !== afterSig.hash ||
          beforeSig.focusId !== afterSig.focusId;

        if (!changed) {
          addFinding('medium', `DEAD_CLICK:${label.slice(0, 18)}`, `Button "${clbl}" produced no observable DOM/dialog/route change.`);
        }
        await scanDomHealth(page, `${tag}:Click:${clbl.slice(0, 20)}`, biome.forbiddenRe);
        await dismissOpenDialogs(page);
      }
    }
  }

  if (runDeepCrawl) {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(280);
    const mob = await page.evaluate(() => ({
      overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      tinyBtns: Array.from(document.querySelectorAll('button'))
        .filter(b => b.offsetParent !== null)
        .map(b => ({ txt: (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 28), h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) }))
        .filter(b => b.h > 0 && b.h < 32 && b.txt)
        .slice(0, 8)
    }));
    if (mob.overflowPx > 4) addFinding('high', 'MOBILE_375', `Horizontal overflow of ${mob.overflowPx}px at 375x812.`);
    if (mob.tinyBtns.length) {
      addFinding('info', 'MOBILE_TAP_TARGETS', `${mob.tinyBtns.length} compact buttons under 32px tall: ${mob.tinyBtns.map(b => `"${b.txt}" (${b.w}x${b.h})`).join(', ')}`);
    }

    await page.setViewportSize({ width: 1280, height: 840 });
    await page.waitForTimeout(250);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    for (const v of axe.violations) {
      addFinding((v.impact === 'critical' || v.impact === 'serious') ? 'high' : 'medium', 'WCAG22_AXE_LIGHT', `${v.id} (${v.impact}, ${v.nodes.length} nodes) [${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}]: ${v.help}`);
    }
  }

  await context.close();
}

// STAGE 5: Storage Poisoning & Legacy Migration
async function runStoragePoisoningAudit(browser, baseUrl) {
  const cases = [
    {
      name: 'corrupted_json',
      inject: () => {
        localStorage.setItem('splice_tenant_westbridge', '{BROKEN_JSON:::');
        localStorage.setItem('splice_v193_profile_3axis', '<<<not-json');
      }
    },
    {
      name: 'legacy_v22_snapshot',
      inject: () => {
        localStorage.setItem('splice_tenant_westbridge', JSON.stringify({ config: { churchNameOverride: 'Legacy Chapel', zipCode: '95131' } }));
      }
    }
  ];
  for (const c of cases) {
    const tag = `STORAGE_POISON:${c.name}`;
    const context = await browser.newContext();
    await attachApiMock(context);
    await context.addInitScript(c.inject);
    const page = await context.newPage();
    attachErrorListeners(page, tag);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(650);
    const len = await page.evaluate(() => (document.body?.innerText || '').trim().length);
    if (len < 60) addFinding('critical', tag, `App rendered blank screen (${len} chars) after poisoned localStorage.`);
    await context.close();
  }
}

// STAGE 6: Offline Navigation & Rapid Dialog Stress
async function runOfflineAndDialogStress(browser, baseUrl) {
  const tag = 'OFFLINE_DIALOG_STRESS';
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(550);
  await context.setOffline(true);
  const navBtns = page.locator('nav button, aside button');
  const count = Math.min(await navBtns.count(), 5);
  for (let i = 0; i < count; i++) {
    const b = navBtns.nth(i);
    if (await b.isVisible().catch(() => false)) {
      await b.click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(180);
    }
  }
  await context.setOffline(false);

  const triggerBtns = page.locator('main button');
  const tCount = Math.min(await triggerBtns.count(), 6);
  for (let i = 0; i < tCount; i++) {
    const b = triggerBtns.nth(i);
    const lbl = (await b.innerText().catch(() => '')).trim();
    if (!lbl || DESTRUCTIVE_RE.test(lbl) || !(await b.isVisible().catch(() => false))) continue;
    await b.click({ timeout: 1200 }).catch(() => {});
    await page.waitForTimeout(120);
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(100);
  }
  const stuck = await page.locator('dialog[open]').count();
  if (stuck > 0) addFinding('high', tag, `${stuck} <dialog> remained stuck open after Escape stress test.`);
  await context.close();
}

// STAGE 9: Adversarial XSS, Long-String Fuzzing & _headers Security Audit
async function runSecurityAndXssAudit(browser, baseUrl) {
  const tag = 'SECURITY_XSS';
  if (fs.existsSync('_headers')) {
    const hdrs = fs.readFileSync('_headers', 'utf8');
    for (const h of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy']) {
      if (!new RegExp(h, 'i').test(hdrs)) addFinding('medium', 'SEC_HEADERS', `Missing recommended security header in _headers: ${h}`);
    }
    if (!/X-Frame-Options/i.test(hdrs) && !/frame-ancestors/i.test(hdrs)) {
      addFinding('medium', 'SEC_HEADERS', 'Missing clickjacking protection in _headers (neither X-Frame-Options nor CSP frame-ancestors).');
    }
  } else {
    addFinding('high', 'SEC_HEADERS', '_headers file not found at repo root.');
  }

  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(550);

  await page.evaluate(() => { window.__spliceXssHit = false; });
  const xssPayload = '"><img src=x onerror="window.__spliceXssHit=true"><svg/onload="window.__spliceXssHit=true">';
  const longPayload = 'W'.repeat(450);

  // Open command palette (Ctrl+K) or first visible text input and inject adversarial strings
  await page.keyboard.press('Control+k').catch(() => {});
  await page.waitForTimeout(250);
  const inputs = page.locator('input[type="text"], input[type="search"], input:not([type]), textarea');
  const inCount = Math.min(await inputs.count(), 4);
  for (let i = 0; i < inCount; i++) {
    const inp = inputs.nth(i);
    if (!(await inp.isVisible().catch(() => false))) continue;
    await inp.fill(xssPayload).catch(() => {});
    await page.waitForTimeout(150);
    await inp.fill(longPayload).catch(() => {});
    await page.waitForTimeout(120);
  }
  const xssTriggered = await page.evaluate(() => Boolean(window.__spliceXssHit));
  if (xssTriggered) addFinding('critical', tag, 'XSS payload executed via visible input field!');
  await dismissOpenDialogs(page);
  await context.close();
}

// STAGE 10: Dark/Evening Mode, Reduced Motion & RTL Arabic (ar) Matrix
async function runDarkAndRtlAudit(browser, baseUrl) {
  const tag = 'DARK_RTL_MATRIX';
  const context = await browser.newContext({
    viewport: { width: 1280, height: 840 },
    colorScheme: 'dark',
    reducedMotion: 'reduce'
  });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(600);

  const axeDark = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  for (const v of axeDark.violations) {
    addFinding((v.impact === 'critical' || v.impact === 'serious') ? 'high' : 'medium', 'WCAG22_AXE_DARK', `${v.id} (${v.impact}, ${v.nodes.length} nodes) [${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}]: ${v.help}`);
  }

  // Switch to RTL Arabic (ar) and verify mobile 375px layout doesn't break or overflow
  await page.evaluate(async () => {
    const st = await import('/js/core/state.js');
    if (typeof st.setLang === 'function') st.setLang('ar');
    else { st.state.lang = 'ar'; st.notify?.(); }
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(550);
  const rtlCheck = await page.evaluate(() => ({
    dir: document.documentElement.dir || getComputedStyle(document.documentElement).direction,
    overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
  }));
  if (rtlCheck.overflowPx > 6) {
    addFinding('high', 'RTL_ARABIC_375', `RTL Arabic mobile layout overflowed by ${rtlCheck.overflowPx}px (dir=${rtlCheck.dir}).`);
  }
  await context.close();
}

// STAGE 11: Cross-Tab BroadcastChannel Sync Audit
async function runCrossTabSyncAudit(browser, baseUrl) {
  const tag = 'CROSS_TAB_SYNC';
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const pageA = await context.newPage();
  const pageB = await context.newPage();
  attachErrorListeners(pageA, `${tag}:A`);
  attachErrorListeners(pageB, `${tag}:B`);

  await Promise.all([
    pageA.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 }),
    pageB.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 })
  ]);
  await pageA.waitForTimeout(550);

  await pageB.evaluate(async () => {
    window.__crossTabRx = false;
    const bus = await import('/js/core/bus.js');
    bus.onBus('safety_separation_updated', () => { window.__crossTabRx = true; });
  });
  await pageA.evaluate(async () => {
    const bus = await import('/js/core/bus.js');
    bus.emitBus('safety_separation_updated', { probe: true });
  });
  await pageB.waitForTimeout(450);

  const rx = await pageB.evaluate(() => Boolean(window.__crossTabRx));
  if (!rx) addFinding('medium', tag, 'Cross-tab BroadcastChannel event "safety_separation_updated" was not received by Tab B within 450ms.');
  await context.close();
}

// STAGE 12: Keyboard-Only Navigation & Ctrl+K Palette Audit
async function runKeyboardNavAudit(browser, baseUrl) {
  const tag = 'KEYBOARD_NAV';
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(550);

  const visitedTags = new Set();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const active = await page.evaluate(() => {
      const el = document.activeElement;
      return el ? `${el.tagName}:${(el.innerText || el.getAttribute('aria-label') || el.id || '').trim().slice(0, 20)}` : 'NONE';
    });
    visitedTags.add(active);
  }
  if (visitedTags.size < 3) addFinding('high', tag, `Keyboard Tab navigation only reached ${visitedTags.size} distinct element(s).`);

  await page.keyboard.press('Control+k');
  await page.waitForTimeout(250);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const stuck = await page.locator('dialog[open]').count();
  if (stuck > 0) addFinding('high', tag, 'Ctrl+K palette or dialog remained stuck open after pressing Escape.');
  await context.close();
}

// STAGE 7 (MAX): CDP Memory & Event-Listener Soak Test
async function runCdpMemorySoak(browser, baseUrl) {
  const tag = 'CDP_MEMORY_SOAK';
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  const cdp = await context.newCDPSession(page);
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(650);

  const navBtns = page.locator('nav button, aside button');
  const count = Math.min(await navBtns.count(), 5);

  // Warmup
  for (let i = 0; i < count; i++) {
    const b = navBtns.nth(i);
    if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 1000 }).catch(() => {}); await page.waitForTimeout(100); }
  }
  await cdp.send('HeapProfiler.collectGarbage');
  const baseline = await cdp.send('Memory.getDOMCounters');

  // 25 soak cycles across spaces
  for (let cycle = 0; cycle < 25; cycle++) {
    const b = navBtns.nth(cycle % Math.max(1, count));
    if (await b.isVisible().catch(() => false)) {
      await b.click({ timeout: 1000 }).catch(() => {});
      await page.waitForTimeout(70);
    }
  }
  await dismissOpenDialogs(page);
  await cdp.send('HeapProfiler.collectGarbage');
  const after = await cdp.send('Memory.getDOMCounters');

  const nodeDelta = after.nodes - baseline.nodes;
  const listenerDelta = after.jsEventListeners - baseline.jsEventListeners;
  addFinding('info', tag, `25-cycle soak deltas -> DOM nodes: ${nodeDelta >= 0 ? '+' : ''}${nodeDelta} (${baseline.nodes}->${after.nodes}), JS listeners: ${listenerDelta >= 0 ? '+' : ''}${listenerDelta} (${baseline.jsEventListeners}->${after.jsEventListeners})`);
  if (nodeDelta > 1500) addFinding('high', tag, `Potential DOM node leak: +${nodeDelta} detached/retained nodes after 25 nav cycles.`);
  if (listenerDelta > 400) addFinding('high', tag, `Potential event-listener leak: +${listenerDelta} listeners retained after 25 nav cycles.`);

  await context.close();
}

// STAGE 8 (MAX): Real CDP Slow-3G & Rapid Online/Offline Flapping
async function runCdpNetworkFlapAudit(browser, baseUrl) {
  const tag = 'CDP_SLOW3G_FLAP';
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(550);

  // Slow 3G (400 kbps, 400ms RTT)
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 400, downloadThroughput: 50 * 1024, uploadThroughput: 25 * 1024
  });
  const navBtns = page.locator('nav button, aside button');
  const count = Math.min(await navBtns.count(), 4);
  for (let i = 0; i < count; i++) {
    const b = navBtns.nth(i);
    if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(250); }
  }

  // Rapid 5x online/offline flapping
  for (let f = 0; f < 5; f++) {
    await cdp.send('Network.emulateNetworkConditions', { offline: f % 2 === 0, latency: 100, downloadThroughput: -1, uploadThroughput: -1 });
    await page.waitForTimeout(220);
  }
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const len = await page.evaluate(() => (document.body?.innerText || '').trim().length);
  if (len < 60) addFinding('critical', tag, `App crashed or went blank (${len} chars) after Slow-3G + network flapping.`);
  await context.close();
}

// STAGE 13 (MAX): Deterministic Seeded Double-Tap Chaos Fuzzer
async function runChaosFuzzer(browser, baseUrl) {
  const tag = 'CHAOS_DOUBLE_TAP';
  const rng = mulberry32(2763);
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(550);

  for (let step = 0; step < 25; step++) {
    const btns = page.locator('button:visible');
    const n = await btns.count();
    if (!n) break;
    const idx = Math.floor(rng() * Math.min(n, 30));
    const b = btns.nth(idx);
    const lbl = (await b.innerText().catch(() => '')).trim();
    if (!lbl || DESTRUCTIVE_RE.test(lbl)) continue;
    await b.click({ timeout: 900 }).catch(() => {});
    await b.click({ timeout: 900 }).catch(() => {});
    await page.waitForTimeout(90);
    if (step % 4 === 0) await page.keyboard.press('Escape').catch(() => {});
  }
  await dismissOpenDialogs(page);
  const stuck = await page.locator('dialog[open]').count();
  if (stuck > 0) addFinding('high', tag, `${stuck} <dialog> deadlocked open after 25-step seeded double-tap chaos run.`);
  await context.close();
}

// STAGE 14 (MAX): WebKit (iOS Safari) Engine Mobile Pass
async function runWebKitSafariAudit(baseUrl) {
  const tag = 'WEBKIT_IOS_SAFARI';
  let wkBrowser;
  try {
    wkBrowser = await webkit.launch({ headless: true });
  } catch (e) {
    addFinding('info', tag, `WebKit binary unavailable (${e.message.slice(0, 80)}) — run "npx playwright install webkit".`);
    return;
  }

  try {
    const context = await wkBrowser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await attachApiMock(context);
    const page = await context.newPage();
    attachErrorListeners(page, tag);

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(700);
    await seedBiome(page, BIOMES[0]);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(700);
    await dismissOpenDialogs(page);

    const res = await scanDomHealth(page, `${tag}:SanJose`, BIOMES[0].forbiddenRe);
    if (res.overflowPx > 4) addFinding('high', tag, `WebKit 390x844 horizontal overflow of ${res.overflowPx}px.`);
    await context.close();
  } finally {
    await wkBrowser.close();
  }
}

const { server, baseUrl } = await startStaticServer();
const browser = await chromium.launch({ headless: true });

try {
  console.log(`=== SPLICE PRE-LAUNCH GAUNTLET (${baseUrl} · ${MAX_MODE ? 'MAX 14-STAGE MODE' : 'FAST 10-STAGE MODE'}${LIVE_API ? ' · LIVE API' : ''}) ===`);
  for (let i = 0; i < BIOMES.length; i++) {
    console.log(`  -> [Stages 1-4] ${BIOMES[i].label}...`);
    await runBiomeAudit(browser, baseUrl, BIOMES[i], i === 0);
  }
  console.log('  -> [Stage 5] Storage Poisoning & Legacy Migration...');
  await runStoragePoisoningAudit(browser, baseUrl);
  console.log('  -> [Stage 6] Offline Navigation & Rapid Dialog Stress...');
  await runOfflineAndDialogStress(browser, baseUrl);
  console.log('  -> [Stage 9] Security Headers & Adversarial XSS Fuzzing...');
  await runSecurityAndXssAudit(browser, baseUrl);
  console.log('  -> [Stage 10] Dark Mode, Reduced Motion & RTL Arabic (ar)...');
  await runDarkAndRtlAudit(browser, baseUrl);
  console.log('  -> [Stage 11] Cross-Tab BroadcastChannel Sync...');
  await runCrossTabSyncAudit(browser, baseUrl);
  console.log('  -> [Stage 12] Keyboard-Only Navigation & Ctrl+K Palette...');
  await runKeyboardNavAudit(browser, baseUrl);

  if (MAX_MODE) {
    console.log('  -> [Stage 7] CDP Memory & Event-Listener Leak Soak (25 cycles)...');
    await runCdpMemorySoak(browser, baseUrl);
    console.log('  -> [Stage 8] CDP Slow-3G & Rapid Online/Offline Flapping...');
    await runCdpNetworkFlapAudit(browser, baseUrl);
    console.log('  -> [Stage 13] Seeded Double-Tap Chaos Fuzzer (25 steps)...');
    await runChaosFuzzer(browser, baseUrl);
    console.log('  -> [Stage 14] WebKit (iOS Safari) Mobile Engine Pass...');
    await runWebKitSafariAudit(baseUrl);
  }
} finally {
  await browser.close();
  server.close();
}

const summary = [
  '=== SPLICE PRE-LAUNCH GAUNTLET REPORT ===',
  `CRITICAL: ${findings.critical.length} | HIGH: ${findings.high.length} | MEDIUM: ${findings.medium.length} | INFO: ${findings.info.length}`,
  ''
];
for (const sev of ['critical', 'high', 'medium', 'info']) {
  if (!findings[sev].length) continue;
  summary.push(`--- ${sev.toUpperCase()} (${findings[sev].length}) ---`);
  [...new Set(findings[sev])].slice(0, 35).forEach(x => summary.push('  ' + x));
  summary.push('');
}
if (!findings.critical.length && !findings.high.length && !findings.medium.length) {
  summary.push(`ALL ${MAX_MODE ? 14 : 10} GAUNTLET STAGES PASSED CLEANLY (0 CRITICAL, 0 HIGH, 0 MEDIUM)!`);
}

console.log(summary.join('\n'));
if (findings.critical.length > 0) process.exit(1);