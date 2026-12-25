/**
 * Splice™ Pre-Lock Full Gauntlet (Pillars 1-5)
 * Real-browser Playwright + axe-core WCAG 2.1 AA + 4-Profile Global/Stealth Matrix
 * + Mobile Overflow + XSS Injection + Offline Resilience Audit.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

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
      if (cleanPath.startsWith('/api/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, localMock: true }));
        return;
      }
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
    name: 'San Jose CA (Wildfire/Smoke)',
    cfg: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', zipCode: '95113', countryCode: 'US', climateId: 'wildfire_smoke', practiceMode: true },
    bannedRe: /\b(snowblower|snow\s*thrower|snow\s*shovel|snow\s*blitz|snow\s*coat|snow\s*boot|snow\s*clearing|walkway\s*clearing|ice-?melt|winter\s*coat|winter\s*warmth|furnace|space\s*heater|Oakridge|Rogers|I-94|CareerForce|Senior\s*Linkage)\b/gi
  },
  {
    name: 'Nairobi KE (Global South / M-Pesa)',
    cfg: { churchNameOverride: 'Karibu Fellowship', cityOverride: 'Nairobi', stateCodeOverride: '', zipCode: '', countryCode: 'KE', settlementId: 'informal_or_global_south', climateId: 'temperate', practiceMode: true },
    bannedRe: /\b(snowblower|snow\s*thrower|ice-?melt|CareerForce|Senior\s*Linkage|I-94|Oakridge|Rogers)\b/gi
  },
  {
    name: 'Manhattan NY (Dense Urban)',
    cfg: { churchNameOverride: 'Midtown Grace', cityOverride: 'Manhattan, NY', stateCodeOverride: 'NY', zipCode: '10018', countryCode: 'US', settlementId: 'dense_urban', practiceMode: true },
    bannedRe: /\b(Oakridge|Rogers|I-94|CareerForce|Senior\s*Linkage)\b/gi
  },
  {
    name: 'Restricted-Access Stealth (AE)',
    cfg: { churchNameOverride: 'Al-Noor Neighbors', cityOverride: 'Dubai', stateCodeOverride: '', zipCode: '', countryCode: 'AE', securityPosture: 'stealth', gatheringDay: 'Friday', practiceMode: true },
    bannedRe: /\b(snowblower|snow\s*thrower|Oakridge|Rogers|I-94)\b/gi,
    checkStealthHeadings: true
  }
];

const SCREENS = [
  { label: 'Home Space', click: null },
  { label: 'Pitch In -> Open Needs', click: 'Pitch In' },
  { label: 'Pitch In -> Tools & Sharing', click: 'Tools & Neighbor Sharing' },
  { label: 'Pitch In -> Skills & Trades', click: 'Skills, Trades & Advice' },
  { label: 'Together', click: 'Together' },
  { label: 'My House', click: 'My House' }
];

async function run() {
  const { server, baseUrl } = await startStaticServer(process.cwd());
  const browser = await chromium.launch({ headless: true });

  const report = {
    pageErrors: [],
    consoleErrors: [],
    failedAssets: [],
    dnaLeaks: [],
    mobileOverflows: [],
    buttonCollisions: [],
    warmthViolations: [],
    zoomReflowPassed: false,
    subTabIsolationPassed: false,
    zeroMutationGetPassed: false,
    shareScrubPassed: false,
    passkeySetupPassed: false,
    staleOutboxGuardPassed: false,
    headerMenuOpensPassed: false,
    zeroFormAiGatePassed: false,
    sostaFairMatchPassed: false,
    wcag22GeometryPassed: false,
    deepLinkBypassPassed: false,
    interopWebhookPassed: false,
    mcpAndAppConnectionsPassed: false,
    careSprintsAndSermonPassed: false,
    civicAndStandalone2APassed: false,
    movingPassAndTalkPrepPassed: false,
    careCircle4AAndCleanVoicePassed: false,
    axeViolations: [],
    xssPassed: false,
    offlinePassed: false
  };

  try {
    // --- PILLARS 1 & 2: 4-Profile Global Matrix + Expanded Drawers + Runtime Errors ---
    for (const prof of PROFILES) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 840 } });
      await ctx.addInitScript(cfg => {
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: cfg }, welcomeDismissed: true, opsEnabled: true, pilotPersona: 'member' };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      }, prof.cfg);

      const page = await ctx.newPage();
      page.on('pageerror', err => report.pageErrors.push(`[${prof.name}] ${err.message}`));
      page.on('console', msg => {
        if (msg.type() === 'error' && !msg.text().includes('Failed to load resource')) {
          report.consoleErrors.push(`[${prof.name}] ${msg.text().slice(0, 140)}`);
        }
      });
      page.on('response', res => {
        if (res.url().startsWith(baseUrl) && res.status() >= 400) {
          report.failedAssets.push(`[${res.status()}] ${res.url().replace(baseUrl, '')}`);
        }
      });

      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(700);

      for (const sc of SCREENS) {
        if (sc.click) {
          const btn = page.getByRole('button', { name: new RegExp(sc.click, 'i') }).first();
          if (await btn.isVisible().catch(() => false)) {
            await btn.click().catch(() => {});
            await page.waitForTimeout(350);
          }
        }
        // Expand all <details> drawers on screen so hidden lurkers cannot hide
        await page.evaluate(() => {
          document.querySelectorAll('details').forEach(d => { d.open = true; });
        });
        await page.waitForTimeout(150);

        const blob = await page.evaluate(() => {
          const main = document.querySelector('#app-shell, main, #layerContent') || document.body;
          const text = (main.innerText || '').replace(/\s+/g, ' ');
          const ph = [...main.querySelectorAll('input[placeholder], textarea[placeholder]')].map(e => e.getAttribute('placeholder') || '');
          return text + ' | ' + ph.join(' | ');
        });

        const hits = [...blob.matchAll(prof.bannedRe)].map(m => ({
          word: m[0],
          ctx: blob.slice(Math.max(0, (m.index || 0) - 30), (m.index || 0) + 50).trim()
        }));
        if (hits.length) {
          const uniq = [...new Map(hits.map(h => [h.word.toLowerCase() + ':' + h.ctx.slice(0, 20), h])).values()];
          report.dnaLeaks.push({ profile: prof.name, screen: sc.label, count: uniq.length, samples: uniq.slice(0, 5) });
        }
      }

      // Run axe-core WCAG 2.1 AA on San Jose profile (Home + Pitch In)
      if (prof.name.startsWith('San Jose')) {
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
        const severe = axe.violations.filter(v => v.impact === 'critical' || v.impact === 'serious');
        for (const v of severe) {
          report.axeViolations.push({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length });
        }
      }
      await ctx.close();
    }

    // --- PILLAR 1B: Mobile Viewport (390x844) Horizontal Overflow Audit ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
      await ctx.addInitScript(() => {
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', zipCode: '95113', practiceMode: true } }, welcomeDismissed: true };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(700);
      for (const sc of ['Pitch In', 'Together', 'My House']) {
        const btn = page.getByRole('button', { name: new RegExp(sc, 'i') }).first();
        if (await btn.isVisible().catch(() => false)) {
          await btn.click().catch(() => {});
          await page.waitForTimeout(350);
        }
        const ov = await page.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth
        }));
        if (ov.scrollW > ov.innerW + 4) {
          report.mobileOverflows.push(`${sc}: scrollWidth=${ov.scrollW} > innerWidth=${ov.innerW}`);
        }
      }
      await ctx.close();
    }

    
    // --- PILLAR 1C: Mobile Pastor Care Desk (360x800 & 390x844) Pre/Post-Scroll Button-Collision & Warmth Sentinel ---
    for (const vp of [{ name: '360x800', width: 360, height: 800 }, { name: '390x844', width: 390, height: 844 }]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: true });
      await ctx.addInitScript(() => {
        const snap = {
          tenantId: 'westbridge',
          configByTenant: { westbridge: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', zipCode: '95113', practiceMode: true } },
          welcomeDismissed: true,
          opsEnabled: true,
          pilotPersona: 'pastor'
        };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(700);
      const deskBtn = page.getByRole('button', { name: /Care Desk|Desk/i }).last();
      if (await deskBtn.isVisible().catch(() => false)) {
        await deskBtn.click().catch(() => {});
        await page.waitForTimeout(450);
      }

      for (const scrollY of [0, 180]) {
        await page.evaluate(y => window.scrollTo(0, y), scrollY);
        await page.waitForTimeout(200);
        const res = await page.evaluate(() => {
          const dock = document.querySelector('#mobileDock, .mobile-dock');
          const dockTop = dock ? dock.getBoundingClientRect().top : window.innerHeight;
          const header = document.querySelector('#appHeader, .app-header');
          const headerBot = header ? header.getBoundingClientRect().bottom : 0;
          const main = document.querySelector('#mainView, main') || document.body;
          const btns = [...main.querySelectorAll('button, a')].filter(el => {
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
            const r = el.getBoundingClientRect();
            return r.width > 12 && r.height > 12 && r.bottom > headerBot + 2 && r.top < dockTop - 2;
          });
          const overlaps = [];
          for (let i = 0; i < btns.length; i++) {
            for (let j = i + 1; j < btns.length; j++) {
              const a = btns[i], b = btns[j];
              if (a.contains(b) || b.contains(a)) continue;
              const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
              const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
              const oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
              if (ox > 4 && oy > 4) {
                overlaps.push(`"${(a.innerText || a.ariaLabel || '').trim().slice(0, 22)}" x "${(b.innerText || b.ariaLabel || '').trim().slice(0, 22)}" (${Math.round(ox)}x${Math.round(oy)}px)`);
              }
            }
          }
          const hasCrawl = /\bCRAWL\b/.test(main.innerText || '');
          return { overlaps, hasCrawl };
        });
        for (const ov of res.overlaps.slice(0, 5)) {
          report.buttonCollisions.push(`[${vp.name} @scrollY=${scrollY}] ${ov}`);
        }
        if (res.hasCrawl && scrollY === 0) {
          report.warmthViolations.push(`[${vp.name}] Care Desk rendered internal jargon "CRAWL"`);
        }
      }
      await ctx.close();
    }


    // --- PILLAR 1D: 320px / 150%-Zoom Reflow & Pitch In Sub-Tab Isolation Gate (v28.9.0) ---
    {
      const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true });
      await ctx.addInitScript(() => {
        const snap = {
          tenantId: 'westbridge',
          configByTenant: { westbridge: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', zipCode: '95113', practiceMode: true } },
          welcomeDismissed: true
        };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(500);
      await page.addStyleTag({ content: 'html { font-size: 150% !important; }' });
      await page.waitForTimeout(200);
      const reflowOk = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 6);
      report.zoomReflowPassed = reflowOk;

      const pitchBtn = page.getByRole('button', { name: /Pitch In/i }).first();
      if (await pitchBtn.isVisible().catch(() => false)) {
        await pitchBtn.click().catch(() => {});
        await page.waitForTimeout(350);
      }
      const gearBtn = page.getByRole('button', { name: /Tools & Neighbor Sharing/i }).first();
      if (await gearBtn.isVisible().catch(() => false)) {
        await gearBtn.click().catch(() => {});
        await page.waitForTimeout(350);
      }
      const noBleed = await page.evaluate(() => {
        const main = document.querySelector('#mainView, main') || document.body;
        return !/15-Min Quick/.test(main.innerText || '');
      });
      report.subTabIsolationPassed = noBleed;
      await ctx.close();
    }


    // --- PILLAR 1E: v29.0.0 Zero-Mutation GET Claim Link & OS Share-Sheet Privacy Scrub Gate ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
      await ctx.addInitScript(() => {
        const snap = {
          tenantId: 'westbridge',
          configByTenant: { westbridge: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', zipCode: '95113', practiceMode: true } },
          welcomeDismissed: true
        };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      });
      const page = await ctx.newPage();
      const sampleToken = Buffer.from(JSON.stringify({ id: 'test_favor_1', title: 'Warm Dinner Drop', when: 'Thu 5-6 PM', area: 'Northside', church: 'Echo.Church' })).toString('base64url');
      await page.goto(baseUrl + '/?church=westbridge&claim_favor=' + encodeURIComponent(sampleToken), { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(500);
      const claimCheck = await page.evaluate(() => {
        const hasSheet = /2-Tap Neighbor Favor/.test(document.body.innerText || '');
        const mutated = Boolean(localStorage.getItem('splice_v290_quick_claims'));
        return hasSheet && !mutated;
      });
      report.zeroMutationGetPassed = claimCheck;

      await page.goto(baseUrl + '/?church=westbridge&share_target=1&shared_text=' + encodeURIComponent('Call 555-019-2834 for Thu meals'), { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(500);
      const scrubCheck = await page.evaluate(() => {
        const pub = document.getElementById('v290SharePublicDraft');
        return Boolean(pub && pub.value.includes('[phone hidden]') && !pub.value.includes('555-019-2834'));
      });
      report.shareScrubPassed = scrubCheck;
      await ctx.close();
    }


    // --- PILLAR 1F: v29.1.0 Passkey/Recovery Studio & 2-Hour Stale-Outbox Guard ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await ctx.addInitScript(() => {
        const snap = {
          tenantId: 'westbridge',
          configByTenant: { westbridge: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', zipCode: '95113', practiceMode: true } },
          welcomeDismissed: true,
          opsEnabled: true,
          pilotPersona: 'pastor'
        };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
        sessionStorage.setItem('splice_leader_verified', '1');
        sessionStorage.setItem('splice_leader_tenant', 'westbridge');
        sessionStorage.setItem('splice_leader_role', 'pastor');
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge&ops=1&role=l3', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(550);
      for (let i = 0; i < 4; i++) {
        const open = await page.evaluate(() => Boolean(document.getElementById('shellRoot') && !document.getElementById('shellRoot').hidden));
        if (!open) break;
        const b = page.locator('#shellRoot button').first();
        if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(280); }
        else break;
      }

      const deskDock = page.locator('#mobileDock button, .mobile-dock button').filter({ hasText: /Desk/i }).first();
      if (await deskDock.isVisible().catch(() => false)) {
        await deskDock.click().catch(() => {});
        await page.waitForTimeout(350);
      }
      const pastorToggle = page.locator('.space-desk-bar button').filter({ hasText: /Pastor & Elders/i }).first();
      if (await pastorToggle.isVisible().catch(() => false)) {
        await pastorToggle.click().catch(() => {});
        await page.waitForTimeout(350);
      }
      const setupTab = page.locator('.space-desk-bar [role="tab"]').filter({ hasText: /Launchpad & Setup|Setup/i }).first();
      if (await setupTab.isVisible().catch(() => false)) {
        await setupTab.click().catch(() => {});
        await page.waitForTimeout(450);
      }

      const pkOk = await page.evaluate(() => Boolean(document.getElementById('v291PasskeySecurityCard')));
      report.passkeySetupPassed = pkOk;

      const staleOk = await page.evaluate(() => {
        if (typeof window.spliceCheckStaleOfflineActions !== 'function') return false;
        const triggered = window.spliceCheckStaleOfflineActions([{ id: 'old_1', label: 'Meal check-in', queuedAt: Date.now() - 3 * 3600 * 1000 }]);
        return Boolean(triggered && /Confirm Older Offline Updates/.test(document.body.innerText || ''));
      });
      report.staleOutboxGuardPassed = staleOk;
      await ctx.close();
    }

    // --- PILLAR 1G: Header Menu ▾ Click & Open Verification (Mobile 390px + Desktop 1280px) ---
    {
      let allOk = true;
      for (const vp of [
        { width: 390, height: 844, isMobile: true, hasTouch: true },
        { width: 1280, height: 800, isMobile: false, hasTouch: false }
      ]) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
        const page = await ctx.newPage();
        const menuErrs = [];
        page.on('pageerror', e => menuErrs.push(e.message));
        await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
        await page.waitForTimeout(550);
        for (let i = 0; i < 4; i++) {
          const open = await page.evaluate(() => Boolean(document.getElementById('shellRoot') && !document.getElementById('shellRoot').hidden));
          if (!open) break;
          const b = page.locator('#shellRoot button').first();
          if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(280); }
          else break;
        }
        await page.locator('#avatarBtn').click({ timeout: 5000 }).catch(e => menuErrs.push(e.message));
        await page.waitForTimeout(350);
        const ok = await page.evaluate(() => {
          const btn = document.getElementById('avatarBtn');
          const m = document.getElementById('avatarMenu');
          const s = document.getElementById('shellRoot');
          const labelOk = Boolean(btn && /Menu/.test(btn.textContent || ''));
          const opened = Boolean(m && !m.hidden && m.children.length >= 10 && (m.classList.contains('me-sheet-hosted') ? (s && !s.hidden) : m.getBoundingClientRect().height > 120));
          return labelOk && opened;
        });
        if (!ok || menuErrs.length > 0) allOk = false;
        await ctx.close();
      }
      report.headerMenuOpensPassed = allOk;
    }


    // --- PILLAR 1H & 1I: v29.2.0 Zero-Form Offline Unfold, No-Overreach Wall & SoSTA Pace Gate ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(500);

      const checks = await page.evaluate(() => {
        if (typeof window.spliceUnfoldIntentOffline !== 'function' || typeof window.spliceComputeFairMatch !== 'function') {
          return { aiOk: false, sostaOk: false };
        }
        // 1H: Multi-intent unfold + PII/medical scrub + Safe Harbor No-Overreach wall
        const multi = window.spliceUnfoldIntentOffline('Knee surgery Thursday — could use meals and a ride to PT Tuesday, call 555-019-2834 at 412 Oak St');
        const hasMealAndRide = Array.isArray(multi.drafts) && multi.drafts.some(d => d.category === 'meals') && multi.drafts.some(d => d.category === 'rides');
        const pub = multi.drafts?.[0]?.publicSummary || '';
        const scrubbedOk = !pub.includes('555-019-2834') && !pub.includes('412 Oak St') && !/knee surgery/i.test(pub);
        const safeHarbor = window.spliceUnfoldIntentOffline('Need safe harbor for domestic abuse situation');
        const noOverreachOk = Boolean(safeHarbor.safeHarborBoundary && Array.isArray(safeHarbor.drafts) && safeHarbor.drafts.length === 0);

        // 1I: SoSTA Fair-Match honors steady skills & pauses during quietWeek / heavy_week
        const sampleNeeds = [
          { id: 'n1', title: 'Snowblower driveway clear', category: 'home', area: 'Northside', status: 'open' },
          { id: 'n2', title: 'Quick 15-min porch meal drop', category: 'meals', area: 'Southside', quick15: true, status: 'open' }
        ];
        const steadyFit = window.spliceComputeFairMatch(sampleNeeds, { skills: ['Snowblower'], howThisWeekFeels: 'steady' }, false);
        const quietFit = window.spliceComputeFairMatch(sampleNeeds, { skills: ['Snowblower'], howThisWeekFeels: 'steady' }, true);
        const heavyFit = window.spliceComputeFairMatch(sampleNeeds, { skills: ['Snowblower'], howThisWeekFeels: 'heavy_week' }, false);
        const sostaOk = Boolean(
          !steadyFit.paused && steadyFit.matches.length >= 1 && steadyFit.matches[0].item.id === 'n1' &&
          quietFit.paused && quietFit.matches.length === 0 &&
          heavyFit.paused && heavyFit.matches.length === 0
        );

        return { aiOk: Boolean(hasMealAndRide && scrubbedOk && noOverreachOk), sostaOk };
      });

      report.zeroFormAiGatePassed = checks.aiOk;
      report.sostaFairMatchPassed = checks.sostaOk;
      await ctx.close();
    }


    // --- PILLAR 1J & 1K: v29.2.1 WCAG 2.2 AA Geometry & Deep-Link Welcome Bypass ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await ctx.addInitScript(() => {
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { practiceMode: true } }, welcomeDismissed: true, opsEnabled: true, pilotPersona: 'pastor' };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
        sessionStorage.setItem('splice_leader_verified', '1');
        sessionStorage.setItem('splice_leader_tenant', 'westbridge');
        sessionStorage.setItem('splice_leader_role', 'pastor');
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge&ops=1&role=l3', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(450);
      for (let i = 0; i < 4; i++) {
        const open = await page.evaluate(() => Boolean(document.getElementById('shellRoot') && !document.getElementById('shellRoot').hidden));
        if (!open) break;
        const b = page.locator('#shellRoot button').first();
        if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(240); } else break;
      }
      const setupTab = page.locator('.space-desk-bar [role="tab"]').filter({ hasText: /Setup/i }).first();
      if (await setupTab.isVisible().catch(() => false)) { await setupTab.click().catch(() => {}); await page.waitForTimeout(350); }
      const geomOk = await page.evaluate(() => {
        const spTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || '0');
        const hdrH = document.getElementById('appHeader')?.getBoundingClientRect()?.height || 0;
        let tiny = 0;
        for (const el of document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="tab"]')) {
          if (!el.offsetParent) continue;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24)) tiny++;
        }
        return spTop >= hdrH && tiny === 0;
      });
      report.wcag22GeometryPassed = geomOk;
      await ctx.close();
    }
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge&welcome_rx=school_counselor', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(500);
      const rxOk = await page.evaluate(() => {
        const title = document.querySelector('#shellRoot h2, #shellRoot .shell-title')?.textContent || '';
        return !/Welcome to Meadowbrook/i.test(title);
      });
      report.deepLinkBypassPassed = rxOk;
      await ctx.close();
    }


    // --- PILLAR 1L & 1M: v29.3.0 Universal Webhook Hub, Open Manifest & Stateless MCP 3A ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await ctx.addInitScript(() => {
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { practiceMode: true } }, welcomeDismissed: true, opsEnabled: true, pilotPersona: 'pastor' };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
        sessionStorage.setItem('splice_leader_verified', '1');
        sessionStorage.setItem('splice_leader_tenant', 'westbridge');
        sessionStorage.setItem('splice_leader_role', 'pastor');
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge&ops=1&role=l3', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(450);
      for (let i = 0; i < 4; i++) {
        const open = await page.evaluate(() => Boolean(document.getElementById('shellRoot') && !document.getElementById('shellRoot').hidden));
        if (!open) break;
        const b = page.locator('#shellRoot button').first();
        if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(240); } else break;
      }

      const setupTab = page.locator('.space-desk-bar [role="tab"]').filter({ hasText: /Setup/i }).first();
      if (await setupTab.isVisible().catch(() => false)) { await setupTab.click().catch(() => {}); await page.waitForTimeout(350); }

      const appTile = page.locator('button').filter({ hasText: /App Connections/i }).first();
      const tileVisible = await appTile.isVisible().catch(() => false);
      if (tileVisible) {
        await appTile.click().catch(() => {});
        await page.waitForTimeout(350);
      }

      const v293Res = await page.evaluate(async () => {
        const sheetOpen = Boolean(document.getElementById('shellRoot') && !document.getElementById('shellRoot').hidden && /App Connections/i.test(document.getElementById('shellRoot').innerText || ''));
        if (typeof window.spliceNormalizeWebhookPayload !== 'function' || typeof window.spliceBuildOpenConnectorManifest !== 'function') {
          return { webhookOk: false, mcpOk: false };
        }
        const norm = window.spliceNormalizeWebhookPayload({ attributes: { name: 'Meal needed after knee surgery', notes: 'Call 555-019-2834', campus: 'Northside' } }, 'planning_center');
        const scrubbed = Boolean(norm.ok && !norm.blockedSafeHarbor && norm.draft && !norm.draft.publicSummary.includes('555-019-2834') && !/knee surgery/i.test(norm.draft.title));
        const sh = window.spliceNormalizeWebhookPayload({ title: 'Safe harbor domestic abuse', body: 'Urgent' }, 'denominational_custom');
        const manifest = window.spliceBuildOpenConnectorManifest('westbridge', 'rock_rms');
        const manifestOk = Boolean(manifest.schema === 'splice.connector.v1' && manifest.guardrails?.stageDraftOnly && manifest.guardrails?.blockSafeHarborAndPastorNotes);

        let rfcOk = false;
        try {
          const r = await fetch('/.well-known/oauth-protected-resource');
          const j = await r.json();
          rfcOk = Boolean(r.ok && j.mcp_protocol_version === '2026-07-28' && Array.isArray(j.scopes_supported));
        } catch {}

        return {
          webhookOk: Boolean(scrubbed && sh.blockedSafeHarbor && manifestOk),
          mcpOk: Boolean(sheetOpen && rfcOk)
        };
      });

      report.interopWebhookPassed = v293Res.webhookOk;
      report.mcpAndAppConnectionsPassed = v293Res.mcpOk;
      await ctx.close();
    }


    // --- PILLAR 1N & 1O: v29.4.0 14-Day Sprints, Sermon Bridge, Civic Receipt & Standalone 2A ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await ctx.addInitScript(() => {
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { practiceMode: true } }, welcomeDismissed: true, opsEnabled: true, pilotPersona: 'pastor' };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
        sessionStorage.setItem('splice_leader_verified', '1');
        sessionStorage.setItem('splice_leader_tenant', 'westbridge');
        sessionStorage.setItem('splice_leader_role', 'pastor');
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge&ops=1&go=pitch-in', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(450);

      const sprintRes = await page.evaluate(() => {
        const hasCard = Boolean(document.getElementById('v294CareSprintsCard'));
        const hasSoloChip = [...document.querySelectorAll('button')].some(b => /Quiet \/ Solo/i.test(b.textContent || ''));
        const sprints = typeof window.spliceGetCareSprints === 'function' ? window.spliceGetCareSprints() : [];
        const sermon = typeof window.spliceBuildSermonToStreetOffline === 'function'
          ? window.spliceBuildSermonToStreetOffline('Hospitality', 'Welcome neighbors with meals')
          : null;
        return Boolean(hasCard && hasSoloChip && sprints.length >= 2 && sprints[0].endsLabel && sermon && Array.isArray(sermon.steps) && sermon.steps.length === 3);
      });
      report.careSprintsAndSermonPassed = sprintRes;

      // Navigate to Desk -> Pastor -> Team & Board to verify Civic Impact Receipt & Standalone 2A
      const deskBtn = page.locator('#mobileDock button, .mobile-dock button').filter({ hasText: /Desk/i }).first();
      if (await deskBtn.isVisible().catch(() => false)) { await deskBtn.click().catch(() => {}); await page.waitForTimeout(300); }
      const boardTab = page.locator('.space-desk-bar [role="tab"]').filter({ hasText: /Board|Team/i }).first();
      if (await boardTab.isVisible().catch(() => false)) { await boardTab.click().catch(() => {}); await page.waitForTimeout(350); }

      const civicRes = await page.evaluate(() => {
        const btns = [...document.querySelectorAll('button')].map(b => b.textContent || '');
        const hasCivicTile = btns.some(t => /Civic Impact Receipt/i.test(t));
        const hasStandaloneTile = btns.some(t => /Standalone Directory/i.test(t));
        const receipt = typeof window.spliceComputeCivicImpactReceipt === 'function' ? window.spliceComputeCivicImpactReceipt() : null;
        const os = typeof window.spliceGetStandaloneCareOs === 'function' ? window.spliceGetStandaloneCareOs() : null;
        return Boolean(hasCivicTile && hasStandaloneTile && receipt?.zeroPiiVerified && receipt.estimatedReliefUsd > 0 && os?.strictCeiling2A && os?.excludesGivingAndChildCheckin);
      });
      report.civicAndStandalone2APassed = civicRes;
      await ctx.close();
    }


    // --- PILLAR 1P & 1Q: v29.5.0 Moving Pass, Local Talk Prep, Care Circle 4A & Clean Warmth Voice ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await ctx.addInitScript(() => {
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { practiceMode: true } }, welcomeDismissed: true, opsEnabled: true, pilotPersona: 'pastor' };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
        sessionStorage.setItem('splice_leader_verified', '1');
        sessionStorage.setItem('splice_leader_tenant', 'westbridge');
        sessionStorage.setItem('splice_leader_role', 'pastor');
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge&ops=1&go=my-household', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(450);

      const moveRes = await page.evaluate(() => {
        const hasCard = Boolean(document.getElementById('v295MyHouseContinuityCard'));
        const pass = typeof window.spliceIssueWarmMovingPass === 'function'
          ? window.spliceIssueWarmMovingPass({ familyFirstNames: 'Mark & Anna', destinationZip: '55376' })
          : null;
        return Boolean(hasCard && pass && pass.memberHeldOnly && pass.zeroDirectoryShared && /^WELCOME-/.test(pass.code));
      });

      // Open Gentle & Honest Talk Prep and verify local-only notice
      await page.evaluate(() => { if (typeof window.spliceOpenGentleTalkPrep === 'function') window.spliceOpenGentleTalkPrep(); });
      await page.waitForTimeout(300);
      const talkRes = await page.evaluate(() => {
        const txt = document.getElementById('shellRoot')?.innerText || '';
        return /100% Private to Your Screen/i.test(txt) && /Gentle & Honest Talk Prep/i.test(txt);
      });
      report.movingPassAndTalkPrepPassed = Boolean(moveRes && talkRes);

      // Navigate to Desk -> Pastor Home & Team & Board to verify Care Circle 4A, 90-Day Rhythm & zero cold/jargon copy
      await page.goto(baseUrl + '/?church=westbridge&ops=1&role=l3', { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(450);
      for (let i = 0; i < 4; i++) {
        const open = await page.evaluate(() => Boolean(document.getElementById('shellRoot') && !document.getElementById('shellRoot').hidden));
        if (!open) break;
        const b = page.locator('#shellRoot button').first();
        if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(240); } else break;
      }

      const pastorVoiceOk = await page.evaluate(() => {
        const txt = document.getElementById('mainView')?.innerText || '';
        const has90 = /First 90 Days Rhythm/i.test(txt);
        const hasUnseen = /Unseen Neighbors Pulse/i.test(txt);
        const noCold = !/\b(Shut-In|Blind-Spot|Quiet Hero|Rookie|Care-OS|ChMS)\b/i.test(txt);
        const circle = typeof window.spliceGetCareCircleState === 'function' ? window.spliceGetCareCircleState() : null;
        return Boolean(has90 && hasUnseen && noCold && circle?.trustModel === 'invite_only_4a' && circle?.nonDrivingOnly && circle?.zeroMemberListsShared);
      });
      report.careCircle4AAndCleanVoicePassed = pastorVoiceOk;
      await ctx.close();
    }

    // --- PILLAR 4: XSS Injection Red-Team ---
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 840 } });
      await ctx.addInitScript(() => {
        window.__xssTriggered = false;
        const payload = '<img src=x onerror="window.__xssTriggered=true">BadChurch';
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { churchNameOverride: payload, cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', practiceMode: true } }, welcomeDismissed: true };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(500);
      const xssFired = await page.evaluate(() => Boolean(window.__xssTriggered));
      report.xssPassed = !xssFired;
      await ctx.close();
    }

    // --- PILLAR 5: Offline Resilience Check ---
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await ctx.addInitScript(() => {
        const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { churchNameOverride: 'Echo.Church', cityOverride: 'San Jose, CA', stateCodeOverride: 'CA', practiceMode: true } }, welcomeDismissed: true };
        localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
        localStorage.setItem('splice_state_v19', JSON.stringify(snap));
      });
      const page = await ctx.newPage();
      const offlineErrs = [];
      page.on('pageerror', e => offlineErrs.push(e.message));
      await page.goto(baseUrl + '/?church=westbridge', { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(500);
      await ctx.setOffline(true);
      const btn = page.getByRole('button', { name: /Pitch In/i }).first();
      if (await btn.isVisible().catch(() => false)) await btn.click().catch(() => {});
      await page.waitForTimeout(400);
      const hasContent = await page.evaluate(() => (document.body.innerText || '').trim().length > 100);
      report.offlinePassed = hasContent && offlineErrs.length === 0;
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('=== SPLICE PRE-LOCK FULL GAUNTLET SCORECARD (PILLARS 1-5) ===');
  console.log(`1. Runtime JS Page Errors:      ${report.pageErrors.length}`);
  report.pageErrors.slice(0, 8).forEach(e => console.log('   !', e));
  console.log(`2. Console Errors:              ${report.consoleErrors.length}`);
  report.consoleErrors.slice(0, 8).forEach(e => console.log('   !', e));
  console.log(`3. Failed Local Assets (4xx/5x):${report.failedAssets.length}`);
  report.failedAssets.slice(0, 8).forEach(e => console.log('   !', e));
  console.log(`4. Global DNA / Drawer Leaks:   ${report.dnaLeaks.length} screen(s)`);
  for (const l of report.dnaLeaks) {
    console.log(`   ! [${l.profile} :: ${l.screen}] (${l.count}):`);
    l.samples.forEach(s => console.log(`     - [${s.word}] ...${s.ctx}...`));
  }
  console.log(`5. Mobile 390px Overflows:      ${report.mobileOverflows.length}`);
  report.mobileOverflows.forEach(o => console.log('   !', o));
  console.log(`6. WCAG 2.1 AA (Crit/Serious):  ${report.axeViolations.length}`);
  report.axeViolations.forEach(v => console.log(`   ! [${v.impact}] ${v.id} (${v.nodes} nodes): ${v.help}`));
  console.log(`7. XSS Injection Blocked:       ${report.xssPassed ? 'PASS' : 'FAIL'}`);
  console.log(`8. Mobile Button Collisions:    ${report.buttonCollisions.length}`);
  report.buttonCollisions.forEach(c => console.log('   !', c));
  console.log(`9. Warmth Lexicon Jargon:       ${report.warmthViolations.length}`);
  report.warmthViolations.forEach(w => console.log('   !', w));
  console.log(`10. 320px/150%-Zoom Reflow:     ${report.zoomReflowPassed ? 'PASS' : 'FAIL'}`);
  console.log(`11. Pitch In Sub-Tab Isolation: ${report.subTabIsolationPassed ? 'PASS' : 'FAIL'}`);
  console.log(`12. Zero-Mutation GET Claim:    ${report.zeroMutationGetPassed ? 'PASS' : 'FAIL'}`);
  console.log(`13. Share-Sheet Privacy Scrub:  ${report.shareScrubPassed ? 'PASS' : 'FAIL'}`);
  console.log(`14. Passkey & Recovery Studio:  ${report.passkeySetupPassed ? 'PASS' : 'FAIL'}`);
  console.log(`15. 2-Hr Stale-Outbox Guard:    ${report.staleOutboxGuardPassed ? 'PASS' : 'FAIL'}`);
  console.log(`16. Header Menu Opens Cleanly:  ${report.headerMenuOpensPassed ? 'PASS' : 'FAIL'}`);
  console.log(`17. Zero-Form AI Offline/Wall:  ${report.zeroFormAiGatePassed ? 'PASS' : 'FAIL'}`);
  console.log(`18. SoSTA Fair-Match & Pace:    ${report.sostaFairMatchPassed ? 'PASS' : 'FAIL'}`);
  console.log(`19. Offline Navigation Safe:     ${report.offlinePassed ? 'PASS' : 'FAIL'}`);
  console.log(`20. WCAG 2.2 AA Geo & ScrollPad:${report.wcag22GeometryPassed ? 'PASS' : 'FAIL'}`);
  console.log(`21. Deep-Link Welcome Bypass:   ${report.deepLinkBypassPassed ? 'PASS' : 'FAIL'}`);
  console.log(`22. Universal Webhook & Manifest:${report.interopWebhookPassed ? 'PASS' : 'FAIL'}`);
  console.log(`23. Stateless MCP 3A & App Tile:${report.mcpAndAppConnectionsPassed ? 'PASS' : 'FAIL'}`);
  console.log(`24. 14-Day Sprints & Sermon:    ${report.careSprintsAndSermonPassed ? 'PASS' : 'FAIL'}`);
  console.log(`25. Civic Receipt & Standalone: ${report.civicAndStandalone2APassed ? 'PASS' : 'FAIL'}`);
  console.log(`26. Moving Pass & Talk Prep:    ${report.movingPassAndTalkPrepPassed ? 'PASS' : 'FAIL'}`);
  console.log(`27. Care Circle 4A & Clean Copy:${report.careCircle4AAndCleanVoicePassed ? 'PASS' : 'FAIL'}`);
  // ${report.civicAndStandalone2APassed ? 'PASS' : 'FAIL'}`);
  //${report.mcpAndAppConnectionsPassed ? 'PASS' : 'FAIL'}`);
  //   ${report.deepLinkBypassPassed ? 'PASS' : 'FAIL'}`);
  //     ${report.offlinePassed ? 'PASS' : 'FAIL'}`);
}

run();
