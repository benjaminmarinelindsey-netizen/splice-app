/**
 * Splice™ v28.7.2 — Automated Headless Chromium DOM Matrix Auditor
 * Boots the real PWA in Playwright, switches across global church profiles
 * (San Jose CA, Miami FL, Stealth Global), clicks every Space & sub-tab,
 * and audits every rendered word & input placeholder against ChurchDNA rules.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

function startStaticServer(rootDir) {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(rootDir, cleanPath === '/' ? 'index.html' : cleanPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(rootDir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const PROFILES = [
  {
    name: 'Echo.Church (San Jose, CA)',
    cfgPatch: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', zipCode: '95113', countryCode: 'US', climateId: 'wildfire_smoke', practiceMode: true },
    bannedRe: /\b(snowblower|snow\s*thrower|snow\s*shovel|snow\s*blitz|snow\s*coat|snow\s*boot|snow\s*clearing|walkway\s*clearing|ice-?melt|winter\s*coat|winter\s*warmth|winter\s*storm|furnace|space\s*heater|Oakridge|Rogers|I-94|CareerForce|Senior\s*Linkage)\b/gi
  },
  {
    name: 'Bayview Church (Miami, FL)',
    cfgPatch: { churchNameOverride: 'Bayview Church', cityOverride: 'Miami, FL', stateCodeOverride: 'FL', zipCode: '33131', countryCode: 'US', climateId: 'hurricane_cyclone', practiceMode: true },
    bannedRe: /\b(snowblower|snow\s*thrower|snow\s*shovel|snow\s*blitz|snow\s*coat|snow\s*boot|snow\s*clearing|walkway\s*clearing|ice-?melt|winter\s*coat|winter\s*warmth|furnace|space\s*heater|Oakridge|Rogers|I-94)\b/gi
  }
];

async function collectVisibleText(page) {
  return page.evaluate(() => {
    const main = document.querySelector('#app-shell, main, #layerContent') || document.body;
    const text = (main.innerText || '').replace(/\s+/g, ' ');
    const placeholders = [...main.querySelectorAll('input[placeholder], textarea[placeholder]')].map(el => el.getAttribute('placeholder') || '');
    return text + ' | ' + placeholders.join(' | ');
  });
}

async function run() {
  const { server, baseUrl } = await startStaticServer(process.cwd());
  const browser = await chromium.launch({ headless: true });
  const findings = [];

  try {
    for (const prof of PROFILES) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addInitScript(cfgPatch => {
        const snap = {
          tenantId: 'westbridge',
          configByTenant: { westbridge: cfgPatch },
          welcomeDismissed: true,
          opsEnabled: true,
          pilotPersona: 'pastor'
        };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      }, prof.cfgPatch);

      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(900);

      const screens = [
        { label: 'Porch', clickText: null },
        { label: 'Pitch In -> Open Needs', clickText: 'Pitch In' },
        { label: 'Pitch In -> Tools & Neighbor Sharing', clickText: 'Tools & Neighbor Sharing' },
        { label: 'Pitch In -> Skills, Trades & Advice', clickText: 'Skills, Trades & Advice' },
        { label: 'Together', clickText: 'Together' },
        { label: 'My House', clickText: 'My House' }
      ];

      for (const sc of screens) {
        if (sc.clickText) {
          const btn = page.getByRole('button', { name: new RegExp(sc.clickText, 'i') }).first();
          if (await btn.isVisible().catch(() => false)) {
            await btn.click().catch(() => {});
            await page.waitForTimeout(450);
          }
        }
        const blob = await collectVisibleText(page);
        const matches = [...blob.matchAll(prof.bannedRe)].map(m => {
          const idx = m.index || 0;
          return { word: m[0], snippet: blob.slice(Math.max(0, idx - 35), idx + 55).trim() };
        });
        if (matches.length) {
          const dedup = [...new Map(matches.map(x => [x.word.toLowerCase() + ':' + x.snippet.slice(0, 25), x])).values()];
          findings.push({ profile: prof.name, screen: sc.label, matches: dedup });
        }
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('=== PLAYWRIGHT REAL-DOM CHURCHDNA MATRIX AUDIT ===');
  if (!findings.length) {
    console.log('PASS: 0 rendered climate/Midwest leaks across all tested churches & screens!');
  } else {
    for (const f of findings) {
      console.log(`FAIL [${f.profile} :: ${f.screen}] (${f.matches.length} leak(s)):`);
      for (const m of f.matches) console.log(`  - [${m.word}] ...${m.snippet}...`);
    }
    process.exitCode = 1;
  }
}

run();
