import fs from 'node:fs';
import path from 'node:path';

const skip = new Set(['node_modules', '.git', '.pages-dist', '.wrangler', 'locales']);
const roots = ['index.html', 'js', 'data', 'cloudflare'];
function collect(target, out = []) {
  if (!fs.existsSync(target)) return out;
  const st = fs.statSync(target);
  if (st.isFile()) { out.push(target); return out; }
  for (const ent of fs.readdirSync(target, { withFileTypes: true })) {
    if (skip.has(ent.name)) continue;
    const full = path.join(target, ent.name);
    if (ent.isDirectory()) collect(full, out);
    else if (/\.(js|mjs|json|html)$/.test(ent.name)) out.push(full);
  }
  return out;
}
const AXES = [
  ['1_Settlement_Housing', /\b(porch|driveway|garage|basement|lawn|yard|HOA|I-94|suburb|curb|fridge|mailbox)\b/i],
  ['2_Stealth_Religious',  /\b(church|pastor|prayer|gospel|sanctuary|pew|bulletin|sermon|scripture|christian)\b/i],
  ['3_Climate_Hazards',    /\b(snowblower|snow\s*blitz|snow\s*shovel|shoveling|ice-?melt|winter\s*coat|furnace|blizzard|hurricane|tornado|wildfire)\b/i],
  ['4_Culture_Idioms',     /\b(casserole|rotisserie|potluck|coffee|hot\s*cocoa|snowbird|barney)\b/i],
  ['5_Polity_Size',        /\b(deacon|elder\s*board|small\s*group|sunday\s*school|multi-campus|150\+\s*volunteer|care\s*lead)\b/i],
  ['6_Economic_US_Rails',  /\b(IRS|1099|501\(r\)|501\(c\)|venmo|cashapp|zelle|gofundme)\b/i],
  ['7_Connectivity_Print', /\b(smartphone|broadband|wifi|print\s+fridge|paper\s+copy|email\s+address)\b/i],
  ['8_Civic_US_Emergency', /\b(911|988|211|Minnesota|Wright\s+County|St\.?\s*Michael|Albertville|CareerForce|Senior\s+Linkage|333-2433|PA\s*Act\s*153|MNCDPA|TCPA|10DLC|Sunday)\b/i]
];
const files = roots.flatMap(r => collect(r));
const counts = Object.fromEntries(AXES.map(([id]) => [id, 0]));
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('//') || t.startsWith('*') || t.startsWith('import ')) continue;
    const text = f.endsWith('.html') ? t.replace(/<[^>]+>/g, ' ') : (t.match(/(['"`])(?:\\.|(?!\1).)*\1/g) || []).join(' ');
    if (!text) continue;
    for (const [id, re] of AXES) if (re.test(text)) counts[id]++;
  }
}
console.log('SPLICE 8-AXIS LURKER BASELINE:', JSON.stringify(counts, null, 2));
