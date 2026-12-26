import { chromium } from 'playwright';

const SITE = 'https://www.splicetogether.com';
const API  = 'https://splice-care-api.splicetogether.com';

const slugArgIdx = process.argv.indexOf('--slug');
const desiredSlug = (slugArgIdx !== -1 && process.argv[slugArgIdx + 1])
  ? process.argv[slugArgIdx + 1]
  : `dryrun-t3-${Math.random().toString(16).slice(2, 8)}`;

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '✅' : '❌'} ${name}${detail ? ' — ' + detail : ''}`);
};

let finalSlug = desiredSlug;

// 1. Provision throwaway church in live D1 (splice-prod-db)
const provRes = await fetch(`${API}/api/tenants/provision`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Origin': SITE },
  body: JSON.stringify({
    churchName: 'Tier Three Dry Run Church',
    city: 'St. Michael',
    stateCode: 'MN',
    adminEmail: 'ben@splicetogether.com',
    desiredSlug,
    sizeTier: 'midsize_180',
    brandAccent: 'evergreen',
    timezone: 'America/Chicago'
  })
});
const provJson = await provRes.json().catch(() => ({}));
finalSlug = provJson.slug || provJson.tenantId || provJson.tenant?.id || desiredSlug;
console.log(`FINAL_SLUG=${finalSlug}`);

const provOk = provRes.status >= 200 && provRes.status < 300 && Boolean(finalSlug);
record('[LIVE D1] POST /api/tenants/provision', provOk, `status=${provRes.status}, slug=${finalSlug}, keys=${Object.keys(provJson).join(',')}`);

// 2. Verify live public tenant read-back from D1
const pubRes = await fetch(`${API}/api/tenants/public?tenant=${encodeURIComponent(finalSlug)}`);
const pubJson = await pubRes.json().catch(() => ({}));
const pubName = pubJson.churchName || pubJson.name || pubJson.tenant?.name || '';
record('[LIVE D1] GET /api/tenants/public read-back', pubRes.status === 200 && pubName.includes('Tier Three Dry Run'), `status=${pubRes.status}, name=${pubName}`);

// 3. Verify live D1 events & seats endpoints for clean new tenant (0 bleed)
const evRes = await fetch(`${API}/api/events?tenant=${encodeURIComponent(finalSlug)}`);
const evJson = await evRes.json().catch(() => ({}));
const seatsHeaders = provJson.pastorLeaderToken ? { 'X-Member-Token': provJson.pastorLeaderToken } : {};
const seatsRes = await fetch(`${API}/api/seats/status?tenant=${encodeURIComponent(finalSlug)}`, { headers: seatsHeaders });
const seatsJson = await seatsRes.json().catch(() => ({}));
record(
  '[LIVE D1] Clean-Tenant Events & Seats Endpoints (0 demo bleed)',
  evRes.status === 200 && Array.isArray(evJson.events) && evJson.events.length === 0 && seatsRes.status === 200,
  `events=${evJson.events?.length ?? 'err'}, seatsStatus=${seatsRes.status}`
);

// 4. Test live D1 seat claim write -> cross-read if leader/member token was returned, else verify auth guard
const authToken = provJson.pastorLeaderToken || provJson.leaderToken || provJson.token || provJson.memberToken || provJson.sessionToken || '';
const testSeatId = `seat_t3_${Date.now()}`;
const claimHeaders = { 'Content-Type': 'application/json', 'Origin': SITE };
if (authToken) {
  claimHeaders['Authorization'] = `Bearer ${authToken}`;
  claimHeaders['X-Leader-Token'] = authToken;
  claimHeaders['X-Member-Token'] = authToken;
}
const claimRes = await fetch(`${API}/api/seats/claim`, {
  method: 'POST',
  headers: claimHeaders,
  body: JSON.stringify({ tenantId: finalSlug, seatId: testSeatId, surfaceType: 'favor', claimedByLabel: 'Tier3 Helper' })
});
const claimJson = await claimRes.json().catch(() => ({}));
if (claimRes.status === 200 && claimJson.ok) {
  const verifySeats = await (await fetch(`${API}/api/seats/status?tenant=${encodeURIComponent(finalSlug)}`, { headers: claimHeaders })).json().catch(() => ({}));
  const found = JSON.stringify(verifySeats).includes(testSeatId);
  record('[LIVE D1] Seat Claim Write -> Read Round-Trip', found, `seatId=${testSeatId}, persisted=${found}`);
} else {
  record('[LIVE D1] Seat Claim Auth Guard Active (blocks unauthenticated API write)', claimRes.status === 401 || claimRes.status === 403, `status=${claimRes.status}, error=${claimJson.error || 'none'}`);
}

// 5. Two-Context Live Browser Dry Run against https://www.splicetogether.com
const browser = await chromium.launch();
try {
  // --- Context A: Desktop Leader / Organizer (1280x840) ---
  const ctxA = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  const pageA = await ctxA.newPage();
  const errA = [], failA = [];
  pageA.on('pageerror', e => errA.push(e.message));
  pageA.on('response', r => { if (r.url().startsWith(SITE) && r.status() >= 400) failA.push(`${r.status()} ${r.url()}`); });

  await pageA.goto(`${SITE}/?church=${encodeURIComponent(finalSlug)}`, { waitUntil: 'networkidle' });
  await pageA.waitForTimeout(800);

  const bootA = await pageA.evaluate(async () => {
    const st = await import('/js/core/state.js');
    const pl = await import('/js/core/paper-landline-v302.js');
    const wp = await import('/js/core/wallet-pass-v303.js');
    const t = st.getTenant?.();
    return {
      tenantId: t?.id || null,
      tenantName: t?.name || null,
      initialLandlines: pl.getLandlineHouseholds?.().length ?? -1,
      initialPasses: wp.getDynamicCarePasses?.().length ?? -1,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  });
  record(
    '[LIVE SITE - Context A Desktop] Clean Tenant Boot & Zero Bleed',
    bootA.tenantId === finalSlug && bootA.initialLandlines === 0 && bootA.initialPasses === 0 && !bootA.overflow && errA.length === 0 && failA.length === 0,
    `${JSON.stringify(bootA)}, pageErrors=${errA.length}, failedAssets=${failA.length}`
  );

  // Test local persistence + Blank-Slate Reset on live domain
  const resetA = await pageA.evaluate(async (slug) => {
    const wp = await import('/js/core/wallet-pass-v303.js');
    const v29 = await import('/js/core/v29-storage.js');
    wp.saveDynamicCarePass?.({ householdLabel: 'Dry Run Family', careSummary: 'Tuesday Soup Drop' });
    const before = Object.keys(localStorage).filter(k => k.includes(slug) && /v302|v303/.test(k));
    if (typeof v29.clearTenantV29Storage === 'function') {
      v29.clearTenantV29Storage(slug);
    } else {
      for (const k of v29.V29_STORAGE_KEYS) localStorage.removeItem(v29.tenantV29Key(k, slug));
    }
    const after = Object.keys(localStorage).filter(k => k.includes(slug) && /v302|v303/.test(k));
    return { beforeCount: before.length, afterCount: after.length };
  }, finalSlug);
  record(
    '[LIVE SITE - Context A Desktop] Live Storage Scope & Blank-Slate Reset',
    resetA.beforeCount >= 1 && resetA.afterCount === 0,
    JSON.stringify(resetA)
  );
  await ctxA.close();

  // --- Context B: Separate Incognito Member Mobile (390x844) ---
  const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pageB = await ctxB.newPage();
  const errB = [], failB = [];
  pageB.on('pageerror', e => errB.push(e.message));
  pageB.on('response', r => { if (r.url().startsWith(SITE) && r.status() >= 400) failB.push(`${r.status()} ${r.url()}`); });

  await pageB.goto(`${SITE}/?church=${encodeURIComponent(finalSlug)}`, { waitUntil: 'networkidle' });
  await pageB.waitForTimeout(800);

  const bootB = await pageB.evaluate(async () => {
    const st = await import('/js/core/state.js');
    const t = st.getTenant?.();
    return {
      tenantId: t?.id || null,
      tenantName: t?.name || null,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  });
  record(
    '[LIVE SITE - Context B Mobile 390px] Separate Member Boot & Zero Overflow',
    bootB.tenantId === finalSlug && !bootB.overflow && errB.length === 0 && failB.length === 0,
    `${JSON.stringify(bootB)}, pageErrors=${errB.length}, failedAssets=${failB.length}`
  );

  // --- Care Tab Embed Mode (?embed=1) ---
  await pageB.goto(`${SITE}/?church=${encodeURIComponent(finalSlug)}&embed=1`, { waitUntil: 'networkidle' });
  await pageB.waitForTimeout(700);

  const embedB = await pageB.evaluate(async () => {
    const st = await import('/js/core/state.js');
    return {
      embedded: Boolean(st.isEmbeddedAppMode?.()),
      tenantId: st.getTenant?.()?.id || null,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  });
  record(
    '[LIVE SITE - Context B Mobile 390px] Care Tab Embed (?embed=1)',
    embedB.embedded && embedB.tenantId === finalSlug && !embedB.overflow && errB.length === 0,
    JSON.stringify(embedB)
  );
  await ctxB.close();
} finally {
  await browser.close();
}

const passed = results.filter(r => r.ok).length;
const failed = results.filter(r => !r.ok).length;
console.log(`\n=== TIER 3 LIVE DRY RUN SUMMARY: ${passed}/${results.length} PASSED | ${failed} FAILED ===`);
if (failed > 0) process.exit(1);