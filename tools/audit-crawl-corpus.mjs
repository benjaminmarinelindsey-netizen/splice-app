const API_BASE = (process.argv.find(a => a.startsWith('--api=')) || '--api=https://splice-care-api.benjamin-marine-lindsey.workers.dev').split('=')[1].replace(/\/+$/, '');

const CORPUS = [
  { label: 'Westbridge (MN · 55376)', url: 'https://www.westbridgechurch.com', expectState: 'MN' },
  { label: 'North Point (GA · SE)', url: 'https://northpoint.org', expectState: 'GA' },
  { label: 'Bayside (CA · West)', url: 'https://www.baysideonline.com', expectState: 'CA' },
  { label: 'Watermark (TX · Urban)', url: 'https://www.watermark.org', expectState: 'TX' },
  { label: 'Willow Creek (IL · Midwest)', url: 'https://www.willowcreek.org', expectState: 'IL' },
  { label: 'Grace Community (CA · LA)', url: 'https://www.gracechurch.org', expectState: 'CA' }
];

const NAV_NOISE_RE = /^(?:home|about|about us|plan a visit|visit|give|giving|give online|contact|contact us|watch|watch live|sermons|events|staff|menu|search|login|sign in)$/i;

async function crawlSite(targetUrl) {
  const endpoint = `${API_BASE}/api/onboarding/crawl`;
  const headers = { 'Content-Type': 'application/json', 'Origin': 'https://www.splicetogether.com' };
  let resp = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ url: targetUrl }),
    signal: AbortSignal.timeout(20000)
  });
  if (resp.status === 405) {
    resp = await fetch(`${endpoint}?url=${encodeURIComponent(targetUrl)}`, {
      headers: { 'Origin': 'https://www.splicetogether.com' },
      signal: AbortSignal.timeout(20000)
    });
  }
  const json = await resp.json().catch(() => ({}));
  return { status: resp.status, json };
}

console.log(`=== SPLICE LIVE WEBSITE-IMPORT GOLDEN CORPUS (${API_BASE}) ===`);
const issues = [];
const rows = [];

for (const c of CORPUS) {
  const t0 = Date.now();
  try {
    const { status, json } = await crawlSite(c.url);
    const ms = Date.now() - t0;
    const d = json?.data || json || {};
    const ok = status === 200 && json?.ok !== false && Boolean(d.churchName || d.name);

    const name = String(d.churchName || d.name || '').trim();
    const state = String(d.stateCode || d.state || '').trim().toUpperCase();
    const zip = String(d.zipCode || d.zip || '').trim();
    const lat = Number(d.lat);
    const lng = Number(d.lng);
    const ministries = Array.isArray(d.ministries) ? d.ministries : (Array.isArray(d.deepImport?.ministries) ? d.deepImport.ministries : []);
    const staff = Array.isArray(d.staff) ? d.staff : (Array.isArray(d.deepImport?.staff) ? d.deepImport.staff : []);
    const events = Array.isArray(d.events) ? d.events : (Array.isArray(d.deepImport?.events) ? d.deepImport.events : []);
    const times = String(d.serviceTimes || '').trim();

    const rowIssues = [];
    if (!ok) {
      rowIssues.push(`HTTP ${status} (${json?.error || json?.friendlyMessage || 'blocked/unreachable'})`);
    } else {
      if (!name || /^(?:home|welcome|church)$/i.test(name)) rowIssues.push(`weak churchName="${name}"`);
      if (state && c.expectState && state !== c.expectState) rowIssues.push(`state mismatch ${state} != ${c.expectState}`);
      if (zip && !/^\d{5}/.test(zip)) rowIssues.push(`bad zip="${zip}"`);
      if ((Number.isFinite(lat) && lat !== 0) && (lat < 18 || lat > 72 || lng < -170 || lng > -65)) {
        rowIssues.push(`out-of-US coords (${lat}, ${lng})`);
      }
      const mNames = ministries.map(m => String(typeof m === 'string' ? m : (m?.name || m?.title || '')).trim()).filter(Boolean);
      const noisy = mNames.filter(n => NAV_NOISE_RE.test(n));
      if (noisy.length) rowIssues.push(`nav-noise ministries: ${noisy.join(', ')}`);
      const seen = new Set();
      const dupes = [];
      for (const n of mNames) {
        const k = n.toLowerCase();
        if (seen.has(k)) dupes.push(n);
        seen.add(k);
      }
      if (dupes.length) rowIssues.push(`duplicate ministries: ${dupes.join(', ')}`);
    }

    if (rowIssues.length) issues.push(`  [${c.label}] ${rowIssues.join(' | ')}`);
    rows.push({
      Site: c.label,
      Status: ok ? (rowIssues.length ? 'WARN' : 'PASS') : 'BLOCK/ERR',
      ms,
      Name: name.slice(0, 26) || '-',
      Loc: `${state || '?'}/${zip || '?'}`,
      Times: times ? 'Yes' : 'No',
      Min: ministries.length,
      Staff: staff.length,
      Ev: events.length
    });
  } catch (e) {
    issues.push(`  [${c.label}] fetch exception: ${e.message}`);
    rows.push({ Site: c.label, Status: 'ERR', ms: Date.now() - t0, Name: '-', Loc: '-/-', Times: '-', Min: 0, Staff: 0, Ev: 0 });
  }
}

console.table(rows);
if (issues.length) {
  console.log(`\n--- CORPUS FINDINGS (${issues.length}) ---`);
  issues.forEach(x => console.log(x));
} else {
  console.log('\nALL 6 GOLDEN CORPUS CHURCH IMPORTS PASSED CLEANLY!');
}