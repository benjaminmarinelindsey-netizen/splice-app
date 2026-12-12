/**
 * Splice™ v22.1.0 — Extended Master Scrub Gates 11 through 18
 * Enforces Plain-English Firewall, Locale Parity, Machine-ID Decoupling, ?embed=1 & Print Hygiene,
 * D1 JSON/Session Safety, Route/Event Continuity, WCAG 2.2 AA Inert/Focus & CTIA 10DLC Legal Routes.
 */
import fs from 'node:fs';
import path from 'node:path';

const readUtf8 = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

function walkFiles(dir, extRe, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.pages-dist' || entry.name === '.git') continue;
      walkFiles(full, extRe, acc);
    } else if (extRe.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

export function runExtendedWave0Gates(rootDir = process.cwd()) {
  const errors = [];

  // GATE 11: Plain-English Buzzword Firewall across UI modules & JSON catalogs
  const BANNED_UI_PATTERNS = [
    { re: /ask for (?:help|a hand) comfortably/i, label: 'awkward "ask for help comfortably"' },
    { re: /spoken comfortably/i, label: '"spoken comfortably"' },
    { re: /zero-hallucination/i, label: '"Zero-Hallucination" dev leak' },
    { re: /acuity-weighted/i, label: '"Acuity-Weighted" clinical jargon' },
    { re: /skill unfolder|quick unfolder/i, label: '"Unfolder" internal jargon' },
    { re: /chosen-kin/i, label: '"Chosen-Kin" sociological jargon' },
    { re: /solo agers?/i, label: '"Solo Ager" sociological jargon' },
    { re: /fourth-trimester/i, label: '"Fourth-Trimester" clinical jargon' },
    { re: /(?:college|young-adult)\s+diaspora|diaspora\s+(?:host|launch)/i, label: '"Diaspora" academic jargon' },
    { re: /shadow-hold/i, label: '"Shadow-Hold" internal system term' },
    { re: /shepherd exception console/i, label: '"Shepherd Exception Console" ops jargon' },
    { re: /equipped to share|equip bundle|equip on my pass|discover & equip/i, label: 'RPG "Equip" gaming phrasing' },
    { re: /1-tap scene|this-or-that/i, label: 'app-design meta phrasing' },
    { re: /flare-safe\s+"?twin-seat"?|twin-seat co-owner/i, label: '"Flare-Safe Twin-Seat" jargon' },
    { re: /mobile webviews|church app webviews/i, label: '"WebViews" developer term' },
    { re: /save backup file \(\.json\)|export backup json|backup json\./i, label: 'raw ".json" file-format leak' },
    { re: /mapped from \$\{arch\.onetcode\}/i, label: 'raw O*NET code leak' },
    { re: /bypass ats black hole/i, label: 'HR "ATS Black Hole" slang' },
    { re: /freezer commons|meat commons|playbook commons/i, label: '"Commons" academic term' },
    { re: /micro-blessing/i, label: '"Micro-Blessing" insider term' },
    { re: /helper whisper|send whisper/i, label: '"Whisper" insider term' }
  ];

  const uiTargets = [
    path.join(rootDir, 'index.html'),
    ...walkFiles(path.join(rootDir, 'js'), /\.js$/),
    ...walkFiles(path.join(rootDir, 'data'), /\.json$/)
  ].filter(f => !/data[\\/]locales[\\/](?!en\.json)/.test(f));

  const UI_STRING_RE = /(?:text|title|subtitle|label|placeholder|summary|tagline|dealerPrompt|warning|confirmLabel)\s*:\s*(['"`])((?:\\.|(?!\1).)+)\1|showToast\(\s*(['"`])((?:\\.|(?!\3).)+)\3/g;

  for (const file of uiTargets) {
    const rel = path.relative(rootDir, file).replace(/\\/g, '/');
    const src = readUtf8(file);
    if (file.endsWith('.json')) {
      const jsonUiLines = src.split('\n').filter(ln => /"(?:title|subtitle|label|tagline|dealerPrompt|summary|why|text|purpose_home|role_title)"\s*:/.test(ln));
      for (const ln of jsonUiLines) {
        for (const rule of BANNED_UI_PATTERNS) {
          if (rule.re.test(ln)) errors.push(`[GATE 11] Banned jargon (${rule.label}) in ${rel}: ${ln.trim().slice(0, 110)}`);
        }
      }
    } else {
      let m;
      UI_STRING_RE.lastIndex = 0;
      while ((m = UI_STRING_RE.exec(src)) !== null) {
        const val = m[2] || m[4] || '';
        for (const rule of BANNED_UI_PATTERNS) {
          if (rule.re.test(val)) errors.push(`[GATE 11] Banned jargon (${rule.label}) in ${rel}: "${val.slice(0, 100)}"`);
        }
      }
    }
  }

  // GATE 12: i18n_packs.json <-> data/locales/en.json Sync Lock
  const i18nPacks = JSON.parse(readUtf8(path.join(rootDir, 'data/i18n_packs.json')));
  const enLocalePath = path.join(rootDir, 'data/locales/en.json');
  if (!fs.existsSync(enLocalePath)) {
    errors.push('[GATE 12] Missing data/locales/en.json');
  } else {
    const enLocale = JSON.parse(readUtf8(enLocalePath));
    const packEn = i18nPacks.en || i18nPacks.packs?.en || {};
    const expectedPurpose = packEn.purpose_home;
    const actualPurpose = enLocale.purpose_home || enLocale.strings?.purpose_home;
    if (expectedPurpose && actualPurpose && expectedPurpose !== actualPurpose) {
      errors.push(`[GATE 12] Locale drift: i18n_packs.json purpose_home !== locales/en.json (${actualPurpose})`);
    }
  }

  // GATE 13: Immutable signalId & taxonomyCode Decoupling Integrity
  const tax = JSON.parse(readUtf8(path.join(rootDir, 'data/signal_taxonomy_v22.json')));
  const sigIdSet = new Set((tax.signals || []).map(s => s.id));
  const unfolderSrc = readUtf8(path.join(rootDir, 'js/services/mosaic-unfolder.js'));
  if (!unfolderSrc.includes('signalIds:')) {
    errors.push('[GATE 13] OCCUPATION_ARCHETYPES in mosaic-unfolder.js must include immutable signalIds mappings');
  }
  const idArrayMatches = [...unfolderSrc.matchAll(/signalIds\s*:\s*\[([^\]]+)\]/g)];
  for (const m of idArrayMatches) {
    const ids = [...m[1].matchAll(/['"]([^'"]+)['"]/g)].map(x => x[1]);
    for (const id of ids) {
      if (!sigIdSet.has(id)) errors.push(`[GATE 13] Unknown signalId "${id}" in OCCUPATION_ARCHETYPES`);
    }
  }
  const oplogSrc = readUtf8(path.join(rootDir, 'js/services/porch-oplog.js'));
  const bgSrc = readUtf8(path.join(rootDir, 'js/services/body-graph.js'));
  if (!oplogSrc.includes('equippedTaxonomyCodes') || !bgSrc.includes('equippedTaxonomyCodes')) {
    errors.push('[GATE 13] porch-oplog.js and body-graph.js must link via immutable equippedTaxonomyCodes');
  }

  // GATE 14: ?embed=1 Sidecar Header Safety & @media print Interactive Chrome Suppression
  const workerFiles = walkFiles(path.join(rootDir, 'cloudflare'), /\.js$/);
  for (const wf of workerFiles) {
    const wSrc = readUtf8(wf);
    if (/Cross-Origin-Embedder-Policy['"]\s*,\s*['"]require-corp/i.test(wSrc) ||
        /Cross-Origin-Opener-Policy['"]\s*,\s*['"]same-origin/i.test(wSrc)) {
      errors.push(`[GATE 14] Iframe-breaking COOP/COEP header detected in ${path.basename(wf)}`);
    }
  }
  const cssSrc = readUtf8(path.join(rootDir, 'assets/splice.css'));
  if (!cssSrc.includes('@media print') || !cssSrc.includes('.shell-drag-handle')) {
    errors.push('[GATE 14] Missing @media print chrome suppression in assets/splice.css');
  }

  // GATE 15: D1 JSON Corruption & Session Consistency Firewall
  const cxSrc = readUtf8(path.join(rootDir, 'cloudflare/coexistence-v203.js'));
  if (/JSON\.stringify\([^)]+\)\.slice\(/.test(cxSrc)) {
    errors.push('[GATE 15] Fatal mid-JSON .slice() truncation detected on JSON.stringify() output in coexistence-v203.js');
  }
  if (!cxSrc.includes("withSession('first-primary')")) {
    errors.push("[GATE 15] Stateful D1 oplog routes must use withSession('first-primary') for sequential primary consistency");
  }

  // GATE 16: CustomEvent & Route Continuity Check
  const appSrc = readUtf8(path.join(rootDir, 'js/app.js'));
  const l1MemberSrc = readUtf8(path.join(rootDir, 'js/layers/l1-member.js'));
  if (!l1MemberSrc.includes('splice:set-l1-subview') && !appSrc.includes('splice:set-l1-subview')) {
    errors.push('[GATE 16] Missing listener for splice:set-l1-subview custom event');
  }

  // GATE 17: WCAG 2.2 AA Background Inert Lock, Focus Scroll-Padding & 5-Tab 140% Overflow Guard
  const shellsSrc = readUtf8(path.join(rootDir, 'js/core/shells.js'));
  if (!shellsSrc.includes('setBackgroundInert')) {
    errors.push('[GATE 17] shells.js must enforce WCAG 2.2 AA setBackgroundInert() lock when modals/sheets open');
  }
  if (!cssSrc.includes('scroll-padding-block')) {
    errors.push('[GATE 17] assets/splice.css must define scroll-padding-block for WCAG 2.4.11 Focus Not Obscured');
  }

  // GATE 18: CTIA A2P 10DLC Public Privacy & Terms Routes + Non-Sharing Verbatim Clause
  const wkMainSrc = readUtf8(path.join(rootDir, 'cloudflare/worker.js'));
  const combinedEdge = wkMainSrc + '\n' + cxSrc;
  if (!combinedEdge.includes('No mobile information will be shared with third parties or affiliates for marketing or promotional purposes')) {
    errors.push('[GATE 18] Missing CTIA A2P 10DLC verbatim mobile non-sharing clause in edge /privacy route');
  }
  if (!combinedEdge.includes("'/privacy'") || !combinedEdge.includes("'/terms'")) {
    errors.push('[GATE 18] Worker edge router must serve public /privacy and /terms HTML pages');
  }

  return { ok: errors.length === 0, errors };
}
