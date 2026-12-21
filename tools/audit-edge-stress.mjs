/**
 * Splice™ Pre-Lock Stage 2 Gauntlet (Pillars 6-7)
 * Live Edge Concurrency Burst, Security Header Audit, Auth-Wall Red-Team,
 * and Live Workers AI /api/church-dna/compile + Contradiction Firewall Verification.
 */
import { performance } from 'node:perf_hooks';

const SITE_URL = 'https://www.splicetogether.com';
const WORKER_URL = 'https://splice-care-api.benjamin-marine-lindsey.workers.dev';

function pct(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Math.round(sorted[idx]);
}

async function resolveApiBase() {
  for (const base of [SITE_URL, WORKER_URL]) {
    try {
      const r = await fetch(base + '/api/health', { method: 'GET' });
      const ct = r.headers.get('content-type') || '';
      if (r.ok && ct.includes('application/json')) return base;
    } catch { /* try next */ }
  }
  return WORKER_URL;
}

async function runBurst(url, concurrency = 30, waves = 2) {
  const latencies = [];
  let okCount = 0;
  let err5xx = 0;
  let errOther = 0;

  for (let w = 0; w < waves; w++) {
    await Promise.all(Array.from({ length: concurrency }, async () => {
      const t0 = performance.now();
      try {
        const r = await fetch(url, { cache: 'no-store' });
        const dt = performance.now() - t0;
        latencies.push(dt);
        if (r.ok) okCount++;
        else if (r.status >= 500) err5xx++;
        else errOther++;
      } catch {
        latencies.push(performance.now() - t0);
        err5xx++;
      }
    }));
  }

  latencies.sort((a, b) => a - b);
  return {
    total: concurrency * waves,
    okCount,
    err5xx,
    errOther,
    p50: pct(latencies, 50),
    p95: pct(latencies, 95),
    p99: pct(latencies, 99)
  };
}

async function run() {
  const apiBase = await resolveApiBase();
  console.log('=== SPLICE PRE-LOCK STAGE 2: LIVE EDGE & SECURITY SCORECARD ===');
  console.log(`Target Site: ${SITE_URL}`);
  console.log(`Target API:  ${apiBase}
`);

  // 1. Security Headers Audit
  const siteRes = await fetch(SITE_URL, { redirect: 'follow' });
  const requiredHeaders = [
    'strict-transport-security',
    'content-security-policy',
    'x-content-type-options',
    'referrer-policy',
    'permissions-policy'
  ];
  const missingHeaders = requiredHeaders.filter(h => !siteRes.headers.get(h));
  console.log(`1. Site HTTP Status:            ${siteRes.status} (${siteRes.ok ? 'PASS' : 'FAIL'})`);
  console.log(`2. Security Headers Missing:    ${missingHeaders.length}${missingHeaders.length ? ' -> ' + missingHeaders.join(', ') : ' (ALL 5 PRESENT — PASS)'}`);

  // 2. Concurrency Burst on /api/health (60 reqs) & /api/church-dna (40 reqs)
  const healthBurst = await runBurst(apiBase + '/api/health', 30, 2);
  const dnaBurst = await runBurst(apiBase + '/api/church-dna?tenant=westbridge', 20, 2);
  console.log(`3. /api/health Burst (${healthBurst.total} req):  ok=${healthBurst.okCount}/${healthBurst.total} | 5xx=${healthBurst.err5xx} | p50=${healthBurst.p50}ms p95=${healthBurst.p95}ms p99=${healthBurst.p99}ms`);
  console.log(`4. /api/church-dna Burst (${dnaBurst.total}): ok=${dnaBurst.okCount}/${dnaBurst.total} | 5xx=${dnaBurst.err5xx} | p50=${dnaBurst.p50}ms p95=${dnaBurst.p95}ms p99=${dnaBurst.p99}ms`);

  // 3. Live Edge Compiler + Workers AI JSON Mode + Contradiction Firewall
  const compileCases = [
    { label: 'San Jose CA (Live AI)', payload: { tenantId: 'audit_sj_ca', churchName: 'Echo.Church', city: 'San Jose, CA', stateCode: 'CA', countryCode: 'US', useAi: true } },
    { label: 'Nairobi KE (M-Pesa)',   payload: { tenantId: 'audit_nbo_ke', churchName: 'Karibu Fellowship', city: 'Nairobi', countryCode: 'KE', useAi: false } },
    { label: 'Stealth Mode (AE)',     payload: { tenantId: 'audit_stealth_ae', churchName: 'Al-Noor Neighbors', city: 'Dubai', countryCode: 'AE', securityPosture: 'stealth', useAi: false } }
  ];
  console.log('5. Live /api/church-dna/compile + Contradiction Firewall:');
  let compileAllOk = true;
  for (const c of compileCases) {
    const t0 = performance.now();
    const r = await fetch(apiBase + '/api/church-dna/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(c.payload)
    });
    const dt = Math.round(performance.now() - t0);
    const j = await r.json().catch(() => ({}));
    const ok = r.ok && j.ok && j.firewallOk === true && j.dna?.civic?.emergency;
    if (!ok) compileAllOk = false;
    console.log(`   - ${c.label}: ${ok ? 'PASS' : 'FAIL'} (${dt}ms) | climate=${j.dna?.climate?.id} | home=${j.dna?.polity?.homeSpaceLabel} | emerg=${j.dna?.civic?.emergency} | fwFallback=${Boolean(j.firewallFallbackUsed)}`);
  }

  // 4. Auth-Wall Red-Team (unauthenticated probes on protected leader/ops routes)
  const protectedProbes = [
    { method: 'GET',  path: '/api/ops/summary' },
    { method: 'POST', path: '/api/tenant/config', body: { tenantId: 'westbridge', config: { churchNameOverride: 'Hacked' } } }
  ];
  console.log('6. Unauthenticated Auth-Wall Probes:');
  let authWallOk = true;
  for (const p of protectedProbes) {
    const r = await fetch(apiBase + p.path, {
      method: p.method,
      headers: p.body ? { 'Content-Type': 'application/json' } : {},
      body: p.body ? JSON.stringify(p.body) : undefined
    });
    const blocked = r.status === 401 || r.status === 403 || r.status === 404 || r.status === 405;
    if (!blocked) authWallOk = false;
    console.log(`   - ${p.method} ${p.path}: HTTP ${r.status} (${blocked ? 'BLOCKED — PASS' : 'EXPOSED — FAIL'})`);
  }

  const allGreen = siteRes.ok && missingHeaders.length === 0 && healthBurst.err5xx === 0 && dnaBurst.err5xx === 0 && compileAllOk && authWallOk;
  console.log(`
OVERALL STAGE 2 VERDICT: ${allGreen ? 'ALL GREEN — READY TO LOCK' : 'ISSUES DETECTED — REVIEW ABOVE'}`);
  if (!allGreen) process.exitCode = 1;
}

run();
