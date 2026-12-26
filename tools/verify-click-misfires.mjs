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

const SKIP_RE = /print|download|export|quick exit|install|reset|erase|delete|call 911|988|mailto:|tel:|share with my pastor|factory|wipe/i;

const VIEWS = [
  { id: 'porch',    setup: { mode: 'space', space: 'porch' } },
  { id: 'pitchin',  setup: { mode: 'space', space: 'pitchin' } },
  { id: 'together', setup: { mode: 'space', space: 'together' } },
  { id: 'mypass',   setup: { mode: 'space', space: 'mypass' } },
  { id: 'desk-l2',  setup: { mode: 'layer', layer: 'l2', tab: 'active' } },
  { id: 'desk-l3',  setup: { mode: 'layer', layer: 'l3', tab: 'overview' } },
  { id: 'guest',    setup: { mode: 'space', space: 'guest' } }
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 840 } });

const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message));
page.on('dialog', d => d.dismiss().catch(() => {}));

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(700);

const splitBrains = [];
let totalClicked = 0;

async function enterView(setup) {
  await page.evaluate(async (cfg) => {
    const st = await import('/js/core/state.js');
    const sh = await import('/js/core/shells.js');
    sh.closeShell?.(true);
    st.state.bedsideMode = false;
    if (cfg.mode === 'layer') {
      st.setLayer(cfg.layer, cfg.tab);
    } else {
      st.setSpace(cfg.space);
    }
  }, setup);
  await page.waitForTimeout(220);
}

async function readShellState() {
  return page.evaluate(async () => {
    const st = await import('/js/core/state.js');
    return {
      space: st.state.space,
      layer: st.state.layer,
      tab: st.state.tab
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
  if ((s.layer === 'l2' || s.layer === 'l3') && s.space !== 'desk') return true;
  return false;
}

for (const v of VIEWS) {
  await enterView(v.setup);
  const btnCount = await page.locator('#layerContent button:visible').count();
  const limit = Math.min(btnCount, 28);

  for (let i = 0; i < limit; i++) {
    await enterView(v.setup);
    const loc = page.locator('#layerContent button:visible').nth(i);
    if (!(await loc.isVisible().catch(() => false))) continue;

    const label = ((await loc.innerText().catch(() => '')) || (await loc.getAttribute('aria-label').catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    if (!label || SKIP_RE.test(label)) continue;
    if (await loc.isDisabled().catch(() => false)) continue;

    const errBefore = pageErrors.length;
    await loc.click({ timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(220);
    totalClicked++;

    if (pageErrors.length > errBefore) {
      pageErrors[pageErrors.length - 1] = `[${v.id}] "${label}" -> ${pageErrors[pageErrors.length - 1]}`;
    }

    const after = await readShellState();
    if (isSplitBrain(after)) {
      splitBrains.push(`[${v.id}] "${label}" -> space=${after.space}, layer=${after.layer}, tab=${after.tab}`);
    }
  }
}

await browser.close();
server.close();

console.log(`=== PASS 2 EXPANDED CLICK-CRAWLER (7 VIEWS incl. DESK L2/L3 & GUEST) ===`);
console.log(`Buttons Clicked: ${totalClicked} | Page Errors: ${pageErrors.length} | Split-Brain States: ${splitBrains.length}`);
if (pageErrors.length) console.log('PAGE ERRORS:\n  ' + pageErrors.join('\n  '));
if (splitBrains.length) console.log('SPLIT-BRAIN STATES:\n  ' + splitBrains.join('\n  '));

if (pageErrors.length > 0 || splitBrains.length > 0) process.exit(1);