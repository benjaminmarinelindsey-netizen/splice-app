import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const ROOT = process.cwd();
const LIVE_API = process.argv.includes('--live-api');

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
  const errs = [];
  page.on('pageerror', e => {
    const m = `Uncaught pageerror: ${e.message}`;
    errs.push(m);
    addFinding('critical', stageTag, m);
  });
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (/favicon\.ico|manifest\.webmanifest|net::ERR_INTERNET_DISCONNECTED/i.test(txt)) return;
      errs.push(txt);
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
  return errs;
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

async function runBiomeAudit(browser, baseUrl, biome, runDeepCrawl = false) {
  const tag = `BIOME:${biome.id}`;
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(700);

  // Seed church using real production import functions, then reload to verify persistence
  await page.evaluate(async ({ profile, setting }) => {
    const st = await import('/js/core/state.js');
    const bus = await import('/js/core/bus.js');
    const res = await import('/js/services/zip-climate-resolver.js');
    st.applyImportedChurchProfile(profile, profile.websiteUrl);
    const region = res.resolvePostalToRegionAndPlaybooks(profile.zipCode, profile.stateCode);
    st.updateTenantConfig({ climateProfileId: region.climateProfileId, churchCoordsZip: profile.zipCode });
    bus.updateChurchProfile3Axis({ setting });
  }, { profile: biome.profile, setting: biome.setting });

  await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(700);
  await dismissOpenDialogs(page);

  await scanDomHealth(page, `${tag}:Home`, biome.forbiddenRe);

  // Walk primary spaces in sidebar/nav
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
    await page.waitForTimeout(350);
    await scanDomHealth(page, `${tag}:${label.slice(0, 24)}`, biome.forbiddenRe);

    // On first biome, also run Dead-Click Detector on up to 8 content buttons per space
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

        const beforeSig = await snap();
        await cb.click({ timeout: 1500 }).catch(() => {});
        await page.waitForTimeout(350);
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

  // Mobile 375x812 overflow & tap-target check on San Jose
  if (runDeepCrawl) {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(300);
    const mob = await page.evaluate(() => {
      const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      const tinyBtns = Array.from(document.querySelectorAll('button'))
        .filter(b => b.offsetParent !== null)
        .map(b => ({ txt: (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 28), h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) }))
        .filter(b => b.h > 0 && b.h < 32 && b.txt);
      return { overflowPx, tinyBtns: tinyBtns.slice(0, 8) };
    });
    if (mob.overflowPx > 4) {
      addFinding('high', 'MOBILE_375', `Horizontal overflow of ${mob.overflowPx}px detected at 375x812.`);
    }
    if (mob.tinyBtns.length) {
      addFinding('info', 'MOBILE_TAP_TARGETS', `${mob.tinyBtns.length} visible buttons under 32px tall: ${mob.tinyBtns.map(b => `"${b.txt}" (${b.w}x${b.h})`).join(', ')}`);
    }

    // WCAG 2.2 AA Axe Scan
    await page.setViewportSize({ width: 1280, height: 840 });
    await page.waitForTimeout(250);
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    for (const v of axe.violations) {
      const sev = (v.impact === 'critical' || v.impact === 'serious') ? 'high' : 'medium';
      addFinding(sev, 'WCAG22_AXE', `${v.id} (${v.impact}, ${v.nodes.length} nodes): ${v.help}`);
    }
  }

  await context.close();
}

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
        localStorage.setItem('splice_tenant_westbridge', JSON.stringify({
          config: { churchNameOverride: 'Legacy Chapel', zipCode: '95131' }
        }));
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
    await page.waitForTimeout(700);
    const len = await page.evaluate(() => (document.body?.innerText || '').trim().length);
    if (len < 60) {
      addFinding('critical', tag, `App rendered blank/white screen (${len} chars) after poisoned localStorage.`);
    }
    await context.close();
  }
}

async function runOfflineAndDialogStress(browser, baseUrl) {
  const tag = 'OFFLINE_AND_DIALOG_STRESS';
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  await attachApiMock(context);
  const page = await context.newPage();
  attachErrorListeners(page, tag);

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(600);

  // Offline navigation check
  await context.setOffline(true);
  const navBtns = page.locator('nav button, aside button');
  const count = Math.min(await navBtns.count(), 5);
  for (let i = 0; i < count; i++) {
    const b = navBtns.nth(i);
    if (await b.isVisible().catch(() => false)) {
      await b.click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(200);
    }
  }
  await context.setOffline(false);

  // Rapid sheet open + Escape stress (ensure no dialog deadlock)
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
  const stuckDialogs = await page.locator('dialog[open]').count();
  if (stuckDialogs > 0) {
    addFinding('high', tag, `${stuckDialogs} <dialog> remained stuck open after Escape stress test.`);
  }

  await context.close();
}

const { server, baseUrl } = await startStaticServer();
const browser = await chromium.launch({ headless: true });

try {
  console.log(`=== SPLICE PRE-LAUNCH GAUNTLET (${baseUrl}${LIVE_API ? ' · LIVE API' : ' · MOCKED API'}) ===`);
  for (let i = 0; i < BIOMES.length; i++) {
    console.log(`  -> Running ${BIOMES[i].label}...`);
    await runBiomeAudit(browser, baseUrl, BIOMES[i], i === 0);
  }
  console.log('  -> Running Storage Poisoning & Legacy Migration tests...');
  await runStoragePoisoningAudit(browser, baseUrl);
  console.log('  -> Running Offline Navigation & Rapid Dialog Stress...');
  await runOfflineAndDialogStress(browser, baseUrl);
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
  summary.push('ALL 6 GAUNTLET STAGES PASSED CLEANLY (0 CRITICAL, 0 HIGH, 0 MEDIUM)!');
}

console.log(summary.join('\n'));
if (findings.critical.length > 0) process.exit(1);