import { state, getConfig, getTenant } from './state.js';
import { loadI18nPacks } from './data.js';
import { el, nativeShareOrCopy, showToast, registerDomTranslator } from './dom.js';
import { openSheet, closeShell } from './shells.js';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', rtl: false },
  { code: 'es', label: 'Español', rtl: false },
  { code: 'so', label: 'Soomaali', rtl: false },
  { code: 'hmn', label: 'Hmoob', rtl: false },
  { code: 'vi', label: 'Tiếng Việt', rtl: false },
  { code: 'ar', label: 'العربية (RTL)', rtl: true },
  { code: 'ru', label: 'Русский', rtl: false },
  { code: 'zh', label: '中文', rtl: false }
];

export const CANONICAL_NAMES = {
  aboutChurch: 'About Our Church',
  strengthsInterests: 'My Strengths & Interests',
  sharedTables: 'Shared Tables',
  sharedTable: 'Shared Table',
  seniorCompanionship: 'Senior Companionship Visit',
  missionPartners: 'Mission Partners',
  pastorCareSummary: 'Weekly Pastor Care Summary',
  weekendTeamCoverage: 'Weekend & Team Coverage',
  backupHelper: 'Short-Notice Backup Helper',
  noOneAloneHost: 'No-One-Alone Host',
  churchConnectors: 'Church Connectors',
  clinicSchoolWelcome: 'Clinic & School Welcome Sheet',
  familyRespiteNight: 'Family Respite Night (Parents’ Night Out)',
  hospitalBillHelper: 'Hospital Bill Reduction Helper',
  freeJobTraining: 'Free Job Training & Paid Apprenticeships',
  addictionFamilySupport: 'Loving Someone Through Addiction (Family Support)',
  genderParentingTrack: 'Parenting Through Gender Dysphoria & Sexuality Questions'
};

export const DEFAULT_TERMINOLOGY = {
  org_noun: 'Church',
  org_noun_lower: 'church',
  lead_noun: 'Pastor',
  lead_noun_lower: 'pastor',
  care_team_noun: 'Care Team',
  area_noun: 'Neighborhood',
  gathering_noun: 'Shared Table'
};

const BLOCKED_MACHINE_TRANSLATION_CATEGORIES = new Set([
  'allergy',
  'allergies',
  'crisis',
  'emergency',
  '911',
  '988',
  'pastoral_note',
  'private_pastor_talk',
  'legal_disclaimer'
]);

const CONTACT_TOKEN_RE =
  /(https?:\/\/[^\s<>()]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4})/g;

let packs = null;
const localeOverlays = new Map();
const customTranslationCache = new Map();

export function getLanguageMeta(code = state.lang) {
  return SUPPORTED_LANGUAGES.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
}

export function getTerminology() {
  const cfg = getConfig();
  return {
    ...DEFAULT_TERMINOLOGY,
    area_noun: cfg.areaLabel || DEFAULT_TERMINOLOGY.area_noun,
    ...(cfg.terminologyOverrides || {})
  };
}

export function term(tokenName) {
  const map = getTerminology();
  return map[tokenName] || DEFAULT_TERMINOLOGY[tokenName] || tokenName;
}

export function isTranslationBlockedCategory(category) {
  return BLOCKED_MACHINE_TRANSLATION_CATEGORIES.has(String(category || '').toLowerCase());
}

/**
 * Freezes emails, phone numbers, and URLs before any edge translation call
 * so machine translation can never corrupt contact links or addresses.
 */
export function protectContactTokens(text) {
  const tokens = [];
  const masked = String(text || '').replace(CONTACT_TOKEN_RE, match => {
    const idx = tokens.push(match) - 1;
    return `__SPLICE_KEEP_${idx}__`;
  });
  return { masked, tokens };
}

export function restoreContactTokens(translatedText, tokens = []) {
  return String(translatedText || '').replace(/__SPLICE_KEEP_(\d+)__/g, (_, i) => {
    const idx = Number(i);
    return tokens[idx] !== undefined ? tokens[idx] : _;
  });
}

export async function loadLocaleDictionary(lang = state.lang || 'en') {
  const code = String(lang || 'en').toLowerCase();
  if (localeOverlays.has(code)) return localeOverlays.get(code);
  try {
    const res = await fetch(`/data/locales/${code}.json`, { cache: 'default' });
    if (res.ok) {
      const json = await res.json();
      if (json && typeof json === 'object') {
        localeOverlays.set(code, json);
        reversePhraseMapByLang.delete(code);
        reverseNumberPatternByLang.delete(code);
        if (code !== "en") rebuildReversePhraseMap(code);
        return json;
      }
    }
  } catch { /* fallback cleanly to i18n_packs.json */ }
  localeOverlays.set(code, null);
  return null;
}

const COMMUNITY_LOCALE_STORAGE_KEY = 'splice_community_locale_v1';

export function exportCommunityLocaleTemplate() {
  const base = localeOverlays.get('en') || {};
  return JSON.stringify(base, null, 2);
}

export function applyCommunityLocalePack({ code = 'custom', label = 'Community Language', rtl = false, strings = {} } = {}) {
  if (!strings || typeof strings !== 'object' || Array.isArray(strings)) {
    return { ok: false, error: 'Translation JSON must be a flat key-value object.' };
  }
  const cleanCode = String(code || 'custom').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 12) || 'custom';
  const cleanLabel = String(label || 'Community Language').trim().slice(0, 36) || 'Community Language';
  const cleanStrings = {};
  for (const [k, v] of Object.entries(strings)) {
    if (typeof k === 'string' && typeof v === 'string' && k.length <= 120) {
      cleanStrings[k] = v.slice(0, 600);
    }
  }
  const keyCount = Object.keys(cleanStrings).length;
  if (!keyCount) return { ok: false, error: 'No valid string keys found in JSON.' };

  localeOverlays.set(cleanCode, cleanStrings);
  const existingIdx = SUPPORTED_LANGUAGES.findIndex(l => l.code === cleanCode);
  const entry = { code: cleanCode, label: cleanLabel, rtl: Boolean(rtl) };
  if (existingIdx >= 0) SUPPORTED_LANGUAGES[existingIdx] = entry;
  else SUPPORTED_LANGUAGES.push(entry);

  try {
    localStorage.setItem(COMMUNITY_LOCALE_STORAGE_KEY, JSON.stringify({ ...entry, strings: cleanStrings }));
  } catch { /* ignore quota */ }

  state.lang = cleanCode;
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = cleanCode;
    document.documentElement.dir = entry.rtl ? 'rtl' : 'ltr';
  }
  return { ok: true, code: cleanCode, label: cleanLabel, keyCount };
}

export function clearCommunityLocalePack() {
  try { localStorage.removeItem(COMMUNITY_LOCALE_STORAGE_KEY); } catch { /* ignore */ }
  state.lang = 'en';
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
  }
}

function hydrateSavedCommunityLocale() {
  try {
    const raw = localStorage.getItem(COMMUNITY_LOCALE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.code && parsed.strings && typeof parsed.strings === 'object') {
      localeOverlays.set(parsed.code, parsed.strings);
      if (!SUPPORTED_LANGUAGES.some(l => l.code === parsed.code)) {
        SUPPORTED_LANGUAGES.push({ code: parsed.code, label: parsed.label || parsed.code, rtl: Boolean(parsed.rtl) });
      }
    }
  } catch { /* ignore corrupt local pack */ }
}

export async function initI18n() {
  packs = await loadI18nPacks();
  await loadLocaleDictionary("en");
  hydrateSavedCommunityLocale();
  await loadLocaleDictionary(state.lang || "en");
  rebuildReversePhraseMap(state.lang || "en");
  applyDocumentLanguageAttributes(state.lang || "en");
  return packs;
}

export function t(key, fallback = '', vars = {}) {
  const lang = state.lang || 'en';
  const overlay = localeOverlays.get(lang);
  const enOverlay = localeOverlays.get('en');
  const raw =
    overlay?.[key] ||
    packs?.[lang]?.[key] ||
    enOverlay?.[key] ||
    packs?.en?.[key] ||
    fallback ||
    key;

  const mergedVars = { ...getTerminology(), ...vars };
  return String(raw).replace(/\{(\w+)\}/g, (_, k) =>
    mergedVars[k] !== undefined ? String(mergedVars[k]) : `{${k}}`
  );
}

/**
 * Translates custom church-authored text once via edge KV-cached endpoint
 * while freezing emails/phones/URLs and blocking critical safety/allergy categories.
 */
export async function translateCustomChurchText(text, targetLang = state.lang, category = 'general') {
  const cleanText = String(text || '').trim();
  const lang = String(targetLang || 'en').toLowerCase();
  if (!cleanText || lang === 'en' || isTranslationBlockedCategory(category)) {
    return { text: cleanText, translated: false, blocked: isTranslationBlockedCategory(category) };
  }

  const cacheKey = `${lang}:${cleanText}`;
  if (customTranslationCache.has(cacheKey)) {
    return customTranslationCache.get(cacheKey);
  }

  const { masked, tokens } = protectContactTokens(cleanText);

  try {
    const res = await fetch('/api/translate/custom', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId: getTenant().id,
        targetLang: lang,
        category,
        text: masked
      })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.translatedText) {
        const restored = restoreContactTokens(data.translatedText, tokens);
        const result = { text: restored, translated: true, blocked: false };
        customTranslationCache.set(cacheKey, result);
        return result;
      }
    }
  } catch { /* offline fallback below */ }

  return { text: cleanText, translated: false, blocked: false };
}

/**
 * Renders custom church text with a 1-tap "Show Original" toggle whenever auto-translated.
 */
export function renderTranslatableBlock(originalText, { category = 'general', targetLang = state.lang } = {}) {
  const wrap = el('div', { class: 'translatable-block' });
  const bodyP = el('p', { text: String(originalText || '') });
  wrap.appendChild(bodyP);

  if (!targetLang || targetLang === 'en' || isTranslationBlockedCategory(category)) {
    return wrap;
  }

  let showingTranslated = true;
  translateCustomChurchText(originalText, targetLang, category).then(res => {
    if (!wrap.isConnected || !res.translated) return;
    bodyP.textContent = res.text;

    const toggleBtn = el('button', {
      type: 'button',
      class: 'trust-footer-btn',
      text: t('show_original', 'Show Original'),
      onClick: () => {
        showingTranslated = !showingTranslated;
        bodyP.textContent = showingTranslated ? res.text : String(originalText || '');
        toggleBtn.textContent = showingTranslated ? t('show_original', 'Show Original') : 'Show Translation';
      }
    });

    wrap.appendChild(
      el('div', { class: 'trust-footer' }, [
        el('span', { text: t('auto_translated_note', 'Translated automatically · Verify critical details') }),
        toggleBtn
      ])
    );
  });

  return wrap;
}

/**
 * "Send in Neighbor's Language" Share Sheet (Idea #37)
 * Translates a warm invitation or care link into the recipient's language while
 * keeping phone numbers, emails, and Splice deep links 100% intact.
 */
export function openSendInNeighborsLanguageSheet({
  title = 'Send in Neighbor’s Language',
  messageEn = '',
  shareUrl = 'https://www.splicetogether.com/?mode=pew'
} = {}) {
  const tenant = getTenant();
  const baseMsg = messageEn || `You’re warmly invited to ${tenant.name}! Open this link anytime to save a seat, request prayer, or connect: ${shareUrl}`;

  const langSel = el('select', { class: 'select', 'aria-label': 'Neighbor language' },
    SUPPORTED_LANGUAGES.map(l => el('option', { value: l.code, text: l.label, selected: l.code === 'es' }))
  );
  const previewBox = el('textarea', { class: 'textarea', readonly: true });
  previewBox.value = baseMsg;

  const refreshPreview = async () => {
    const code = langSel.value;
    if (code === 'en') {
      previewBox.value = baseMsg;
      return;
    }
    const res = await translateCustomChurchText(baseMsg, code, 'invite');
    if (res.translated) {
      previewBox.value = res.text;
    } else {
      const pack = await loadLocaleDictionary(code);
      const greeting = pack?.guest_welcome_title || 'Welcome';
      previewBox.value = `${greeting} — ${tenant.name}: ${shareUrl}`;
    }
  };

  langSel.addEventListener('change', refreshPreview);
  refreshPreview();

  openSheet({
    title: t('share_neighbor_lang_title', title),
    subtitle: t('share_neighbor_lang_sub', 'Emails, phone numbers & links stay frozen so nothing is corrupted.'),
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Choose Neighbor’s Language' }), langSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Ready-to-Send Message (Link Preserved)' }), previewBox])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Share / Copy Message →',
        onClick: async () => {
          await nativeShareOrCopy({
            title: tenant.name,
            text: previewBox.value,
            url: shareUrl
          });
          showToast('Ready to send in your neighbor’s language.');
          closeShell(true);
        }
      })
    ]
  });
}
const reversePhraseMapByLang = new Map();
const reverseNumberPatternByLang = new Map();

function normalizeDigitsToken(s) {
  return String(s || "").trim().replace(/\d+/g, "{n}");
}

function rebuildReversePhraseMap(langCode) {
  const code = String(langCode || "en").toLowerCase();
  if (code === "en") return null;
  const enOverlay = localeOverlays.get("en");
  const targetOverlay = localeOverlays.get(code);
  if (!targetOverlay && !packs?.[code]) return null;
  const enDict = { ...(packs?.en || {}), ...(enOverlay || {}) };
  const targetDict = { ...(packs?.[code] || {}), ...(targetOverlay || {}) };
  const exactMap = new Map();
  const numMap = new Map();
  for (const [k, enVal] of Object.entries(enDict)) {
    const trVal = targetDict[k];
    if (typeof enVal !== "string" || typeof trVal !== "string") continue;
    const eTrim = enVal.trim();
    const tTrim = trVal.trim();
    if (!eTrim || !tTrim) continue;
    exactMap.set(eTrim, tTrim);
    if (!exactMap.has(eTrim.toLowerCase())) exactMap.set(eTrim.toLowerCase(), tTrim);
    if (/\{n\}|\d+/.test(eTrim)) {
      const normExact = normalizeDigitsToken(eTrim);
      const normTarget = normalizeDigitsToken(tTrim);
      numMap.set(normExact, normTarget);
      if (!numMap.has(normExact.toLowerCase())) numMap.set(normExact.toLowerCase(), normTarget);
    }
  }
  reversePhraseMapByLang.set(code, exactMap);
  reverseNumberPatternByLang.set(code, numMap);
  return exactMap;
}

export function refreshActiveLanguagePhraseMap(code = state.lang || "en") {
  const clean = String(code || "en").toLowerCase();
  reversePhraseMapByLang.delete(clean);
  reverseNumberPatternByLang.delete(clean);
  return rebuildReversePhraseMap(clean);
}

export function applyDocumentLanguageAttributes(code = state.lang || "en") {
  if (typeof document === "undefined") return;
  const meta = getLanguageMeta(code);
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.rtl ? "rtl" : "ltr";
  scheduleLiveDomTranslation(meta.code);
}

const WRAP_PREFIX_RE = /^([\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}★•+↑←→☰▾▸✓]*)(.*?)([\s→←✓▾▸…:]*)$/u;

function translateSegmentSync(seg, exactMap, numMap) {
  const trimmed = String(seg || "").trim();
  if (!trimmed) return seg;
  if (exactMap.has(trimmed)) return String(seg).replace(trimmed, exactMap.get(trimmed));
  if (exactMap.has(trimmed.toLowerCase())) return String(seg).replace(trimmed, exactMap.get(trimmed.toLowerCase()));

  const wm = trimmed.match(WRAP_PREFIX_RE);
  if (wm && wm[2]) {
    const core = wm[2].trim();
    const hit = exactMap.get(core) || exactMap.get(core.toLowerCase());
    if (hit) return `${wm[1] || ""}${hit}${wm[3] || ""}`;
    if (/\d+/.test(core) && numMap) {
      const nums = core.match(/\d+/g) || [];
      const normCore = normalizeDigitsToken(core);
      const pat = numMap.get(normCore) || numMap.get(normCore.toLowerCase());
      if (pat) {
        let idx = 0;
        const filled = pat.replace(/\{n\}/g, () => nums[idx++] ?? "");
        return `${wm[1] || ""}${filled}${wm[3] || ""}`;
      }
    }
  }
  return seg;
}

export function translateUiStringSync(rawStr) {
  const lang = state.lang || "en";
  if (!lang || lang === "en" || !rawStr) return rawStr;
  let exactMap = reversePhraseMapByLang.get(lang);
  if (!exactMap) exactMap = rebuildReversePhraseMap(lang);
  if (!exactMap) return rawStr;
  const numMap = reverseNumberPatternByLang.get(lang);
  const s = String(rawStr);
  const direct = translateSegmentSync(s, exactMap, numMap);
  if (direct !== s) return direct;
  for (const sep of [" · ", " — ", " – ", " | "]) {
    if (s.includes(sep)) {
      const parts = s.split(sep);
      const mapped = parts.map(p => translateSegmentSync(p, exactMap, numMap));
      if (mapped.some((m, i) => m !== parts[i])) return mapped.join(sep);
    }
  }
  return s;
}

registerDomTranslator(translateUiStringSync);

// Built-In Browser W3C Translator API (Chrome 138+ / Edge 148+ $0 On-Device SLM) With Safe Fallback
export async function translateOnDeviceOrEdge(text, targetLang = state.lang, category = "general") {
  const clean = String(text || "").trim();
  const lang = String(targetLang || "en").toLowerCase();
  if (!clean || lang === "en" || isTranslationBlockedCategory(category) || getConfig().aiFreeDeterministicMode) {
    return { text: clean, translated: false, engine: "none" };
  }
  const { masked, tokens } = protectContactTokens(clean);
  const GlobalTranslator = typeof self !== "undefined" ? (self.Translator || self.ai?.translator) : null;
  if (GlobalTranslator && typeof GlobalTranslator.create === "function") {
    try {
      const tr = await GlobalTranslator.create({ sourceLanguage: "en", targetLanguage: lang });
      const out = await tr.translate(masked);
      if (out) return { text: restoreContactTokens(out, tokens), translated: true, engine: "on_device_w3c" };
    } catch { /* fall back to edge KV translator */ }
  }
  const edge = await translateCustomChurchText(clean, lang, category);
  return { ...edge, engine: edge.translated ? "edge_kv" : "none" };
}


// ============================================================================
// v25.6.8 FULL-SCREEN LIVE DOM TRANSLATOR (BATCH DRAIN + ATTRIBUTES + CACHED ON-DEVICE/EDGE)
// ============================================================================
const DOM_TR_CACHE_PREFIX = "splice_dom_tr_v2_";
const domTrCacheByLang = new Map();
const domTrInFlight = new Set();
let domTrObserver = null;
let domTrTimer = null;

function getLangPersistentCache(lang) {
  let map = domTrCacheByLang.get(lang);
  if (map) return map;
  map = new Map();
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(DOM_TR_CACHE_PREFIX + lang);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === "object") {
          for (const [k, v] of Object.entries(obj)) {
            if (typeof v === "string" && v.trim()) map.set(k, v);
          }
        }
      }
    }
  } catch { /* ignore storage errors */ }
  domTrCacheByLang.set(lang, map);
  return map;
}

function saveLangPersistentCache(lang) {
  try {
    if (typeof localStorage === "undefined") return;
    const map = domTrCacheByLang.get(lang);
    if (!map) return;
    const entries = [...map.entries()].slice(-1200);
    localStorage.setItem(DOM_TR_CACHE_PREFIX + lang, JSON.stringify(Object.fromEntries(entries)));
  } catch { /* ignore quota */ }
}

function isSkippableDomNode(node) {
  const parent = node?.parentElement;
  if (!parent) return true;
  if (parent.closest("script, style, code, pre, svg, textarea, [data-no-translate], .lang-option-native")) return true;
  const tag = parent.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return true;
  return false;
}

function shouldAutoTranslateText(str) {
  const s = String(str || "").trim();
  if (s.length < 2 || s.length > 800) return false;
  if (!/[A-Za-z]{2,}/.test(s)) return false;
  if (/^(https?:\/\/|\/api\/|[\d\s.,:%$+\-/#()]+$)/.test(s)) return false;
  if (/\b(911|988|allergy|allergies|epipen|anaphylaxis)\b/i.test(s)) return false;
  return true;
}

function collectTranslatableTargets(root, lang) {
  const textNodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let cur;
  while ((cur = walker.nextNode())) {
    if (!isSkippableDomNode(cur)) textNodes.push(cur);
  }

  const attrNodes = [];
  const ATTR_NAMES = ["placeholder", "title", "aria-label"];
  const elems = root.querySelectorAll("[placeholder], [title], [aria-label]");
  for (const el of elems) {
    if (el.closest("script, style, code, pre, svg, [data-no-translate]")) continue;
    for (const attr of ATTR_NAMES) {
      if (el.hasAttribute(attr)) attrNodes.push({ el, attr });
    }
  }
  return { textNodes, attrNodes, lang };
}

async function runLiveDomTranslationPass(targetLang) {
  if (typeof document === "undefined" || !document.body) return;
  const lang = String(targetLang || state.lang || "en").toLowerCase();
  const { textNodes, attrNodes } = collectTranslatableTargets(document.body, lang);

  if (lang === "en") {
    for (const n of textNodes) {
      if (typeof n.__spliceOrigEn === "string" && n.nodeValue !== n.__spliceOrigEn) {
        n.nodeValue = n.__spliceOrigEn;
      }
    }
    for (const { el, attr } of attrNodes) {
      const storeKey = "__spliceOrigAttr_" + attr;
      if (typeof el[storeKey] === "string" && el.getAttribute(attr) !== el[storeKey]) {
        el.setAttribute(attr, el[storeKey]);
      }
    }
    return;
  }

  const persistentCache = getLangPersistentCache(lang);
  const pendingByText = new Map();

  const enqueue = (trimmed, orig, applyFn) => {
    const syncHit = translateUiStringSync(orig);
    if (syncHit !== orig) {
      applyFn(syncHit);
      return;
    }
    const cached = persistentCache.get(trimmed);
    if (cached) {
      applyFn(orig.replace(trimmed, cached));
      return;
    }
    if (!getConfig().aiFreeDeterministicMode) {
      const list = pendingByText.get(trimmed) || [];
      list.push({ orig, applyFn });
      pendingByText.set(trimmed, list);
    }
  };

  for (const n of textNodes) {
    const rawVal = n.nodeValue || "";
    if (!rawVal.trim()) continue;
    if (typeof n.__spliceOrigEn !== "string") n.__spliceOrigEn = rawVal;
    const orig = n.__spliceOrigEn;
    const trimmed = orig.trim();
    if (!shouldAutoTranslateText(trimmed)) continue;
    enqueue(trimmed, orig, val => {
      if (n.isConnected && n.nodeValue !== val) n.nodeValue = val;
    });
  }

  for (const { el, attr } of attrNodes) {
    const storeKey = "__spliceOrigAttr_" + attr;
    if (typeof el[storeKey] !== "string") el[storeKey] = el.getAttribute(attr) || "";
    const orig = el[storeKey];
    const trimmed = orig.trim();
    if (!shouldAutoTranslateText(trimmed)) continue;
    enqueue(trimmed, orig, val => {
      if (el.isConnected && el.getAttribute(attr) !== val) el.setAttribute(attr, val);
    });
  }

  if (pendingByText.size === 0) return;

  // Drain all queued unique strings in batches of 40 with 6 concurrent workers
  const allEntries = [...pendingByText.entries()];
  let dirtyCache = false;
  let offset = 0;

  while (offset < allEntries.length) {
    if (String(state.lang || "en").toLowerCase() !== lang) return;
    const batch = allEntries.slice(offset, offset + 40);
    offset += 40;
    const queue = [...batch];
    const workerCount = Math.min(6, queue.length);

    const runWorker = async () => {
      while (queue.length > 0) {
        if (String(state.lang || "en").toLowerCase() !== lang) return;
        const [origTrimmed, targets] = queue.shift();
        const flightKey = lang + ":" + origTrimmed;
        if (domTrInFlight.has(flightKey)) continue;
        domTrInFlight.add(flightKey);
        try {
          const res = await translateOnDeviceOrEdge(origTrimmed, lang, "general");
          if (res?.translated && res.text && String(state.lang || "en").toLowerCase() === lang) {
            persistentCache.set(origTrimmed, res.text);
            dirtyCache = true;
            for (const t of targets) {
              t.applyFn(t.orig.replace(origTrimmed, res.text));
            }
          }
        } catch { /* graceful English fallback */ } finally {
          domTrInFlight.delete(flightKey);
        }
      }
    };

    await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  }

  if (dirtyCache) saveLangPersistentCache(lang);
}

export function scheduleLiveDomTranslation(code = state.lang || "en") {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const lang = String(code || "en").toLowerCase();

  if (!domTrObserver && typeof MutationObserver !== "undefined" && document.body) {
    domTrObserver = new MutationObserver(() => {
      if (String(state.lang || "en").toLowerCase() === "en") return;
      if (domTrTimer) window.clearTimeout(domTrTimer);
      domTrTimer = window.setTimeout(() => {
        domTrTimer = null;
        runLiveDomTranslationPass(state.lang);
      }, 100);
    });
    domTrObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] });
  }

  if (domTrTimer) window.clearTimeout(domTrTimer);
  domTrTimer = window.setTimeout(() => {
    domTrTimer = null;
    runLiveDomTranslationPass(lang);
  }, lang === "en" ? 0 : 60);
}
