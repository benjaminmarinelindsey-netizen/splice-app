/**
 * Splice Together™ v30.1.0 — Cross-Engine WebKit (iOS Safari Engine) Smoke Suite (#1255)
 * Verifies zero runtime JS errors, zero failed local assets, zero 390px horizontal overflows,
 * and active pre-attentive row anchors under real WebKit + JavaScriptCore.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { webkit } from 'playwright';

const root = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/api/__health') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (urlPath.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, localSmokeStub: true }));
    return;
  }
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.join(root, rel);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

const pageErrors = [];
const failedAssets = [];
const overflows = [];
let preAnchorCount = 0;

const checks = [
  { route: '/?church=westbridge', viewport: { width: 390, height: 844 }, touch: true },
  { route: '/?church=westbridge&go=pitch-in', viewport: { width: 390, height: 844 }, touch: true },
  { route: '/?church=westbridge&go=together', viewport: { width: 390, height: 844 }, touch: true },
  { route: '/?church=westbridge&go=my-household', viewport: { width: 390, height: 844 }, touch: true },
  { route: '/?church=westbridge&go=pitch-in', viewport: { width: 1280, height: 840 }, touch: false }
];

let browser;
try {
  browser = await webkit.launch({ headless: true });
  for (const c of checks) {
    const r = c.route;
    const ctx = await browser.newContext({
      viewport: c.viewport,
      hasTouch: c.touch,
      serviceWorkers: 'block'
    });
    await ctx.addInitScript(() => {
      const snap = { tenantId: 'westbridge', configByTenant: { westbridge: { practiceMode: true } }, welcomeDismissed: true, opsEnabled: true };
      localStorage.setItem('splice:westbridge:state_v19', JSON.stringify(snap));
      localStorage.setItem('splice_state_v19', JSON.stringify(snap));
    });
    const page = await ctx.newPage();
    await page.route('**/*', route => {
      const u = route.request().url();
      if (u.startsWith(baseUrl) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
      return route.abort();
    });
    page.on('pageerror', err => pageErrors.push(`${r}: ${err.message}`));
    page.on('response', resp => {
      if (resp.url().startsWith(baseUrl) && resp.status() >= 400) {
        failedAssets.push(`${resp.status()} ${resp.url()}`);
      }
    });

    await page.goto(baseUrl + r, { waitUntil: 'load', timeout: 20000 });
    await page.waitForSelector('#mainView', { timeout: 10000 });
    await page.waitForTimeout(350);

    const metrics = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
      anchors: document.querySelectorAll('.pre-anchor-well').length
    }));
    if (metrics.overflow) overflows.push(`${r}@${c.viewport.width}px`);
    preAnchorCount += metrics.anchors;
    await ctx.close();
  }
} finally {
  if (browser) await browser.close();
  server.close();
}

const ok = pageErrors.length === 0 && failedAssets.length === 0 && overflows.length === 0 && preAnchorCount > 0;
console.log(`${ok ? '✅' : '❌'} [WEBKIT-SMOKE] 390x844 iOS + 1280x840 macOS Engine -> pageErrors=${pageErrors.length} | failedAssets=${failedAssets.length} | overflows=${overflows.length} | preAnchorWells=${preAnchorCount}`);
if (pageErrors.length) console.error('  Page errors:', pageErrors);
if (failedAssets.length) console.error('  Failed assets:', failedAssets);
if (overflows.length) console.error('  Overflows:', overflows);
if (!ok) process.exit(1);
