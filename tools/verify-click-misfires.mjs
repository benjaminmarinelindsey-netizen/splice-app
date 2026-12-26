import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json'
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(ROOT, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const BASE = `http://127.0.0.1:${port}/?church=westbridge`;

const SKIP_RE = /print|download|export|quick exit|install|reset|erase|delete|call 911|988|mailto:|tel:|share with my pastor/i;
const SPACES = ['porch', 'pitchin', 'together', 'mypass'];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 840 } });

const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message));
page.on('dialog', d => d.dismiss().catch(() => {}));

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(700);

const splitBrains = [];
const deadClicks = [];
let totalClicked = 0;

async function readShellState() {
  return page.evaluate(async () => {
    const st = await import('/js/core/state.js');
    const sheetOpen = Boolean(document.querySelector('.sheet-backdrop.is-open, .modal-open, [role="dialog"]:not([hidden])'));
    const toastText = document.querySelector('#toast, .toast, [role="status"]')?.textContent?.trim() || '';
    const htmlLen = document.querySelector('#layerContent')?.innerHTML.length || 0;
    return {
      space: st.state.space,
      layer: st.state.layer,
      tab: st.state.tab,
      bedside: Boolean(st.state.bedsideMode),
      sheetOpen,
      toastText,
      htmlLen
    };
  });
}

function isSplitBrain(s) {
  if (s.layer === 'l1') {
    if (s.tab === 'home' && s.space !== 'porch') return true;
    if (s.tab === 'serve' && s.space !== 'pitchin') return true;
    if (s.tab === 'gather' && s.space !== 'together') return true;
    if (s.tab === 'mycare' && s.space !== 'mypass') return true;
  }
  return false;
}

for (const sp of SPACES) {
  await page.evaluate(async (target) => {
    const st = await import('/js/core/state.js');
    const sh = await import('/js/core/shells.js');
    sh.closeShell?.(true);
    st.state.bedsideMode = false;
    st.setSpace(target);
  }, sp);
  await page.waitForTimeout(350);

  const btnCount = await page.locator('#layerContent button:visible').count();
  const limit = Math.min(btnCount, 28);

  for (let i = 0; i < limit; i++) {
    await page.evaluate(async (target) => {
      const st = await import('/js/core/state.js');
      const sh = await import('/js/core/shells.js');
      sh.closeShell?.(true);
      st.state.bedsideMode = false;
      st.setSpace(target);
    }, sp);
    await page.waitForTimeout(180);

    const loc = page.locator('#layerContent button:visible').nth(i);
    if (!(await loc.isVisible().catch(() => false))) continue;

    const label = ((await loc.innerText().catch(() => '')) || (await loc.getAttribute('aria-label').catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    if (!label || SKIP_RE.test(label)) continue;
    if (await loc.isDisabled().catch(() => false)) continue;

    const before = await readShellState();
    const beforeAttr = await loc.evaluate(el => `${el.className}|${el.getAttribute('aria-pressed')}|${el.getAttribute('aria-expanded')}`).catch(() => '');

    await loc.click({ timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(220);
    totalClicked++;

    const after = await readShellState();
    const afterAttr = await loc.evaluate(el => `${el.className}|${el.getAttribute('aria-pressed')}|${el.getAttribute('aria-expanded')}`).catch(() => 'detached');

    if (isSplitBrain(after)) {
      splitBrains.push(`[${sp}] "${label}" -> space=${after.space}, layer=${after.layer}, tab=${after.tab}`);
    }

    const changed =
      before.space !== after.space ||
      before.layer !== after.layer ||
      before.tab !== after.tab ||
      before.bedside !== after.bedside ||
      before.sheetOpen !== after.sheetOpen ||
      before.toastText !== after.toastText ||
      Math.abs(before.htmlLen - after.htmlLen) > 10 ||
      beforeAttr !== afterAttr;

    if (!changed) {
      deadClicks.push(`[${sp}] "${label}"`);
    }
  }
}

await browser.close();
server.close();

console.log(`=== PASS 2 CLICK-CRAWLER SUMMARY ===`);
console.log(`Buttons Clicked: ${totalClicked} | Page Errors: ${pageErrors.length} | Split-Brain States: ${splitBrains.length} | Possible No-Op Clicks: ${deadClicks.length}`);
if (pageErrors.length) console.log('PAGE ERRORS:\n  ' + pageErrors.join('\n  '));
if (splitBrains.length) console.log('SPLIT-BRAIN STATES:\n  ' + splitBrains.join('\n  '));
if (deadClicks.length) console.log('POSSIBLE NO-OP CLICKS:\n  ' + deadClicks.join('\n  '));

if (pageErrors.length > 0 || splitBrains.length > 0) process.exit(1);