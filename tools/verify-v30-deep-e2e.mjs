import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, webkit } from 'playwright';

const ROOT = process.cwd();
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

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(ROOT, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '✅' : '❌'} ${name}${detail ? ' — ' + detail : ''}`);
};

async function runBrowserSuite(engineName, browserType, viewport, baseUrl) {
  const browser = await browserType.launch();
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  const pageErrors = [];
  const consoleErrors = [];
  const failedAssets = [];

  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('response', (r) => {
    if (r.url().startsWith(baseUrl) && r.status() >= 400) {
      failedAssets.push(`${r.status()} ${r.url()}`);
    }
  });

  const tag = `[${engineName} ${viewport.width}x${viewport.height}]`;

  try {
    await page.goto(`${baseUrl}/?church=westbridge`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    // 1. Wave 3A — Care Transitions (CARE-PASS, Hospital Landing Strip, Dignity Guard)
    const w3a = await page.evaluate(async () => {
      const mod = await import('/js/core/care-transitions-v302.js');
      const pass = mod.createClosedLoopCarePass?.({ householdLabel: 'Miller Family · East', needSummary: 'Post-op supper drop', helperLabel: 'Grace M.' });
      const strip = mod.createHospitalLandingStrip?.({ householdLabel: 'Miller Family · East', dischargeDate: '2026-12-26' });
      const guard = mod.armDeceasedMemberDignityGuard?.({ householdLabel: 'Henderson Family', note: 'Hold automated birthday texts' });
      let sheetOpened = false;
      if (typeof mod.openCareTransitionsHubSheet === 'function') {
        mod.openCareTransitionsHubSheet();
        sheetOpened = Boolean(document.querySelector('[role="dialog"], .sheet-panel, .modal-sheet, .shell-sheet'));
        document.querySelector('button[aria-label*="Close"], .sheet-close, button')?.click?.();
      }
      return {
        hasPass: Boolean(pass && (pass.code || pass.id)),
        hasStrip: Boolean(strip),
        hasGuard: Boolean(guard),
        sheetOpened
      };
    });
    record(`${tag} Wave 3A Care Transitions`, w3a.hasPass && w3a.hasStrip && w3a.hasGuard && w3a.sheetOpened, JSON.stringify(w3a));

    // 2. Wave 3B — Print Stages (Avery 5160/5371 + 6-Card Pew), GOV.UK Review-Before-Saving, Landline & Reply Verbs
    const w3bPrint = await page.evaluate(async () => {
      const mod = await import('/js/core/paper-landline-v302.js');
      const counts = {};
      const origPrint = window.print;
      window.print = () => {
        counts.labels5160 = Math.max(counts.labels5160 || 0, document.querySelectorAll('#v302PrintStage .v302-label-cell').length);
        counts.cards5371 = Math.max(counts.cards5371 || 0, document.querySelectorAll('#v302PrintStage .v302-card-5371').length);
        counts.pew6 = Math.max(counts.pew6 || 0, document.querySelectorAll('#v302PrintStage .v302-pew-card').length);
        window.dispatchEvent(new Event('afterprint'));
      };
      mod.printAvery5160Labels();
      mod.printAvery5371PocketCards();
      mod.printSixCardPewSheet();
      window.print = origPrint;
      const stageCleaned = !document.getElementById('v302PrintStage') && !document.body.classList.contains('v302-printing');
      const verbStop = mod.parseReplyEmailVerb('STOP ALL') === 'STOP';
      const verbDone = mod.parseReplyEmailVerb('done dropped off') === 'DONE';
      const verbBackup = mod.parseReplyEmailVerb('need backup') === 'NEED BACKUP';
      return { ...counts, stageCleaned, verbStop, verbDone, verbBackup };
    });
    record(
      `${tag} Wave 3B Print Stages & Verbs`,
      w3bPrint.labels5160 === 30 && w3bPrint.cards5371 === 10 && w3bPrint.pew6 === 6 && w3bPrint.stageCleaned && w3bPrint.verbStop && w3bPrint.verbDone && w3bPrint.verbBackup,
      JSON.stringify(w3bPrint)
    );

    // Interactive GOV.UK Review-Before-Saving flow in real DOM
    await page.evaluate(async () => {
      const mod = await import('/js/core/paper-landline-v302.js');
      mod.openPaperAndLandlineKitSheet();
    });
    await page.fill('input[placeholder*="Dorothy H."]', 'Eleanor K. · North Block');
    await page.click('button:has-text("Review Before Saving")');
    const reviewVisible = await page.locator('.v302-review-card').isVisible();
    const changeBtnVisible = await page.locator('button:has-text("Change Household")').isVisible();
    await page.click('button:has-text("Confirm & Save Landline Household")');
    const savedLandline = await page.evaluate(() => (window.spliceGetLandlineHouseholds?.() || []).some(h => h.householdLabel.includes('Eleanor K.')));
    await page.click('button:has-text("Close Print & Landline Kit")');
    record(`${tag} Wave 3B Review-Before-Saving & Landline Save`, reviewVisible && changeBtnVisible && savedLandline, `review=${reviewVisible}, changeBtn=${changeBtnVisible}, saved=${savedLandline}`);

    // 3. Wave 3C — Buurtzorg 4-Circle Concentric Rings
    await page.waitForTimeout(250);
    await page.evaluate(async () => {
      const mod = await import('/js/core/concentric-rings-v302.js');
      mod.openConcentricRingsSheet();
    });
    const ringFields = [
      ['input[placeholder*="Morales Family"]', 'Morales Family · West'],
      ['input[placeholder*="Sister Elena"]', 'Sister Elena'],
      ['input[placeholder*="Tom next door"]', 'Tom next door'],
      ['input[placeholder*="Grace M."]', 'Grace M.'],
      ['input[placeholder*="County energy grant"]', 'County Utility Aid']
    ];
    for (const [sel, val] of ringFields) {
      const loc = page.locator(sel).last();
      await loc.waitFor({ state: 'visible', timeout: 5000 });
      await loc.fill(val);
      if ((await loc.inputValue()) !== val) {
        await loc.fill(val);
      }
    }
    await page.locator('button:has-text("Save Household Care Rings")').last().click();
    const ringCheck = await page.evaluate(async () => {
      const mod = await import('/js/core/concentric-rings-v302.js');
      const m = mod.getConcentricRingMaps().find(x => x.householdLabel.includes('Morales Family'));
      return { count: m ? mod.countActiveRings(m) : 0, rings: m?.rings || null };
    });
    await page.locator('button:has-text("Close Concentric Rings")').last().click();
    await page.waitForTimeout(250);
    record(`${tag} Wave 3C Concentric Care Rings`, ringCheck.count === 4, `activeRings=${ringCheck.count}/4${ringCheck.count === 4 ? '' : ' ' + JSON.stringify(ringCheck.rings)}`);

    // 4. Wave 4A — 60-Sec Emergency Pop-Up Porch, OG Card URL, & Fountain-Code Parity Recovery
    await page.evaluate(async () => {
      const mod = await import('/js/core/frontier-presence-v303.js');
      mod.openFrontierPresenceHubSheet();
    });
    await page.click('button:has-text("Activate 60-Sec Pop-Up Porch")');
    const w4a = await page.evaluate(async () => {
      const mod = await import('/js/core/frontier-presence-v303.js');
      const porch = mod.getEmergencyPopupPorch();
      const ogUrl = mod.buildEdgeOpenGraphCardUrl({ title: 'Winter Storm Porch' });
      const sample = { church: 'westbridge', need: 'Generators & Warm Soup', households: 14 };
      const frames = mod.encodeFountainFrames(sample, 28);
      // Drop frame 0 to prove XOR peeling parity recovery works
      const recovered = mod.decodeFountainFrames(frames.slice(1));
      return {
        porchActive: Boolean(porch?.active && porch?.expiresAt),
        ogValid: ogUrl.includes('/api/og/card') && ogUrl.includes('Winter+Storm+Porch'),
        frameCount: frames.length,
        fountainRecovered: recovered?.need === sample.need && recovered?.households === 14
      };
    });
    await page.click('button:has-text("Close Active Pop-Up Porch")');
    await page.click('button:has-text("Close Emergency & Offline Hub")');
    record(`${tag} Wave 4A Emergency Porch & Fountain-Code QR`, w4a.porchActive && w4a.ogValid && w4a.fountainRecovered, JSON.stringify(w4a));

    // 5. Wave 4B — Hybrid PQ Sealed Pastor Notes, W3C SD-JWT Screening Pass, RFC 9578 Privacy Pass
    const w4b = await page.evaluate(async () => {
      const mod = await import('/js/core/crypto-trust-v303.js');
      const secretMsg = 'Pastoral visit Thursday 3pm — private family note';
      const env = await mod.sealHybridPastorNote(secretMsg, 'strong-pass-2026');
      const decrypted = await mod.openHybridPastorNote(env, 'strong-pass-2026');
      let wrongPassRejected = false;
      try { await mod.openHybridPastorNote(env, 'wrong-passphrase'); } catch { wrongPassRejected = true; }

      const vc = await mod.createSdJwtScreeningPass({ helperLabel: 'Hannah R.' });
      const verified = await mod.verifySdJwtScreeningPass(vc.sdJwt);
      const tampered = await mod.verifySdJwtScreeningPass(vc.sdJwt.replace('~', '~tampered'));
      const pp = await mod.createAnonymousPrivacyPassProof();

      return {
        pqRoundTrip: decrypted === secretMsg,
        wrongPassRejected,
        sdJwtValid: verified.valid === true && verified.claims?.helper_label === 'Hannah R.',
        tamperBlocked: tampered.valid === false,
        privacyPassReady: pp.scheme === 'RFC-9578-PrivateToken'
      };
    });
    record(`${tag} Wave 4B PQ Notes, SD-JWT VC & Privacy Pass`, w4b.pqRoundTrip && w4b.wrongPassRejected && w4b.sdJwtValid && w4b.tamperBlocked && w4b.privacyPassReady, JSON.stringify(w4b));

    // 6. Wave 4C — Dynamic Wallet Care Passes (Apple pass.json + Google GenericObject)
    await page.evaluate(async () => {
      const mod = await import('/js/core/wallet-pass-v303.js');
      mod.openWalletCarePassSheet();
    });
    await page.fill('input[placeholder*="Lindsey Family"]', 'Lindsey Family');
    await page.click('button:has-text("Generate Wallet Care Pass")');
    const w4c = await page.evaluate(async () => {
      const mod = await import('/js/core/wallet-pass-v303.js');
      const passes = mod.getDynamicCarePasses();
      const latest = passes[0];
      return {
        count: passes.length,
        appleOk: latest?.appleManifest?.formatVersion === 1 && latest?.appleManifest?.barcodes?.[0]?.format === 'PKBarcodeFormatQR',
        googleOk: latest?.googleObject?.state === 'ACTIVE' && latest?.googleObject?.barcode?.type === 'QR_CODE'
      };
    });
    await page.click('button:has-text("Close Wallet Care Passes")');
    record(`${tag} Wave 4C Wallet Care Passes`, w4c.count >= 1 && w4c.appleOk && w4c.googleOk, JSON.stringify(w4c));

    // 7. Reload Persistence + Cross-Tenant Isolation + Storage Key Hygiene Audit
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const persistOk = await page.evaluate(async () => {
      const ll = (await import('/js/core/paper-landline-v302.js')).getLandlineHouseholds();
      const rm = (await import('/js/core/concentric-rings-v302.js')).getConcentricRingMaps();
      const wp = (await import('/js/core/wallet-pass-v303.js')).getDynamicCarePasses();
      const keys = Object.keys(localStorage).filter(k => /v302|v303/.test(k));
      const unscoped = keys.filter(k => !k.includes('westbridge'));
      return {
        landlinePersisted: ll.some(h => h.householdLabel.includes('Eleanor K.')),
        ringsPersisted: rm.some(m => m.householdLabel.includes('Morales Family')),
        walletPersisted: wp.length >= 1,
        v30KeysCount: keys.length,
        unscopedKeys: unscoped
      };
    });
    record(
      `${tag} Reload Persistence & Tenant Key Scoping`,
      persistOk.landlinePersisted && persistOk.ringsPersisted && persistOk.walletPersisted && persistOk.unscopedKeys.length === 0,
      JSON.stringify(persistOk)
    );

    // Switch to a real second tenant and prove ZERO westbridge bleed + Blank-Slate Reset parity
    const altTenantId = await page.evaluate(async () => {
      const stMod = await import('/js/core/state.js');
      const cur = stMod.getTenant?.()?.id || 'westbridge';
      const list = stMod.state?.tenants || [];
      const other = list.find(t => t?.id && t.id !== cur);
      return other ? other.id : 'grace';
    });
    await page.goto(`${baseUrl}/?church=${encodeURIComponent(altTenantId)}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const isoOk = await page.evaluate(async () => {
      const stMod = await import('/js/core/state.js');
      const v29 = await import('/js/core/v29-storage.js');
      const activeId = stMod.getTenant?.()?.id;
      const ll = (await import('/js/core/paper-landline-v302.js')).getLandlineHouseholds();
      const rm = (await import('/js/core/concentric-rings-v302.js')).getConcentricRingMaps();
      const wp = (await import('/js/core/wallet-pass-v303.js')).getDynamicCarePasses();
      // Verify Blank-Slate Reset helper wipes 100% of v302/v303 keys for westbridge
      if (typeof v29.clearTenantV29Storage === 'function') {
        v29.clearTenantV29Storage('westbridge');
      } else {
        for (const k of v29.V29_STORAGE_KEYS) {
          localStorage.removeItem(v29.tenantV29Key(k, 'westbridge'));
        }
      }
      const leftover = Object.keys(localStorage).filter(k => k.includes('westbridge') && /v302|v303/.test(k));
      return {
        activeId,
        altLandlines: ll.length,
        altRings: rm.length,
        altPasses: wp.length,
        leftoverAfterReset: leftover
      };
    });
    record(
      `${tag} Cross-Tenant Isolation (${altTenantId}) & Blank-Slate Reset`,
      isoOk.activeId === altTenantId && isoOk.altLandlines === 0 && isoOk.altRings === 0 && isoOk.altPasses === 0 && isoOk.leftoverAfterReset.length === 0,
      JSON.stringify(isoOk)
    );

    record(
      `${tag} Zero Runtime/Console/Asset Errors`,
      pageErrors.length === 0 && consoleErrors.length === 0 && failedAssets.length === 0,
      `pageErrors=${pageErrors.length}, consoleErrors=${consoleErrors.length}, failedAssets=${failedAssets.length}` +
      (pageErrors.length ? ` | ${pageErrors.join('; ')}` : '') +
      (consoleErrors.length ? ` | ${consoleErrors.join('; ')}` : '')
    );
  } finally {
    await browser.close();
  }
}

async function runLiveWorkerContracts() {
  const api = 'https://splice-care-api.splicetogether.com';

  // 1. /api/__health
  const rHealth = await fetch(`${api}/api/__health`, { headers: { 'Cache-Control': 'no-cache' } });
  const buildVer = rHealth.headers.get('x-splice-build');
  record('[LIVE WORKER] GET /api/__health', rHealth.status === 204 && buildVer === 'v30.3.4', `status=${rHealth.status}, X-Splice-Build=${buildVer}`);

  // 2. /api/og/card
  const rOg = await fetch(`${api}/api/og/card?church=Grace%20Church&title=Supper%20%26%20Care`);
  const ogText = await rOg.text();
  const ogCt = rOg.headers.get('content-type') || '';
  record('[LIVE WORKER] GET /api/og/card (SVG + XML Escape)', rOg.status === 200 && ogCt.includes('image/svg+xml') && ogText.includes('<svg') && ogText.includes('Supper &amp; Care'), `status=${rOg.status}, ct=${ogCt}`);

  // 3. /.well-known/private-token-issuer-directory
  const rPp = await fetch(`${api}/.well-known/private-token-issuer-directory`);
  const ppJson = await rPp.json().catch(() => null);
  record('[LIVE WORKER] GET RFC 9578 Privacy Pass Directory', rPp.status === 200 && Array.isArray(ppJson?.['token-keys']) && ppJson['token-keys'].length > 0, `status=${rPp.status}, keys=${ppJson?.['token-keys']?.length || 0}`);

  // 4. /api/wallet/care-pass
  const rWal = await fetch(`${api}/api/wallet/care-pass?church=westbridge&label=Test%20Family`);
  const walJson = await rWal.json().catch(() => null);
  record('[LIVE WORKER] GET /api/wallet/care-pass', rWal.status === 200 && walJson?.ok === true && Boolean(walJson?.applePassManifest) && Boolean(walJson?.googleWalletObject), `status=${rWal.status}, signing=${walJson?.signingStatus}`);

  // 5. POST /api/auth/dbsc/register
  const rDbsc = await fetch(`${api}/api/auth/dbsc/register`, { method: 'POST', headers: { Origin: 'https://www.splicetogether.com' } });
  const dbscHdr = rDbsc.headers.get('sec-session-registration') || '';
  const dbscJson = await rDbsc.json().catch(() => null);
  record('[LIVE WORKER] POST /api/auth/dbsc/register', rDbsc.status === 200 && dbscJson?.ok === true && dbscHdr.includes('challenge='), `status=${rDbsc.status}, hasSecSessionReg=${Boolean(dbscHdr)}`);
}

const { server, baseUrl } = await startStaticServer();
try {
  await runBrowserSuite('Chromium', chromium, { width: 1280, height: 840 }, baseUrl);
  await runBrowserSuite('WebKit', webkit, { width: 390, height: 844 }, baseUrl);
  await runLiveWorkerContracts();
} finally {
  server.close();
}

const passed = results.filter(r => r.ok).length;
const failed = results.filter(r => !r.ok).length;
console.log(`\n=== TIER 1 DEEP E2E SUMMARY: ${passed}/${results.length} PASSED | ${failed} FAILED ===`);
if (failed > 0) process.exit(1);