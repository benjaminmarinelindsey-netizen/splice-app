/**
 * Splice™ v19.8 — Universal Church App Connectors, Hardened .ics Parser,
 * Giving-Stripped CSV Sanitizer & Micro-Station QR/NFC Link Generator (Tier 2 Service)
 * Pure ESM (zero DOM dependencies at import time so Node contract tests run directly).
 */

export const MAX_ICS_BYTES = 512 * 1024;
export const ICS_WINDOW_DAYS = 45;

export function isPublicHttpsUrl(rawUrl) {
  try {
    const normalized = String(rawUrl || '').trim().replace(/^webcal:\/\//i, 'https://');
    const u = new URL(normalized);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^(\d{1,3}\.){3}\d{1,3}$/.test(host) ||
      host.includes(':')
    ) {
      return null;
    }
    return u;
  } catch {
    return null;
  }
}

export function sanitizeCalendarText(raw, maxLen = 120) {
  return String(raw || '')
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function parseIcsDateValue(rawVal) {
  const clean = String(rawVal || '').trim();
  const m = clean.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
  if (!m) return null;
  const [, yr, mo, dy, hr, mn, sc] = m;
  if (!hr) {
    return { iso: `${yr}-${mo}-${dy}T09:00:00.000Z`, allDay: true };
  }
  const iso = `${yr}-${mo}-${dy}T${hr}:${mn}:${sc}Z`;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  return { iso: dt.toISOString(), allDay: false };
}

export function parseHardenedIcsFeed(rawIcsText, nowMs = Date.now(), windowDays = ICS_WINDOW_DAYS) {
  const unfolded = String(rawIcsText || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);
  const windowEndMs = nowMs + windowDays * 86400000;
  const windowStartFloorMs = nowMs - 12 * 3600000;
  const events = [];

  let inEvent = false;
  let cur = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === 'BEGIN:VEVENT') {
      inEvent = true;
      cur = { uid: '', summary: '', location: '', dtstart: null, dtend: null, rrule: '' };
      continue;
    }
    if (trimmed === 'END:VEVENT' && inEvent && cur) {
      inEvent = false;
      if (cur.summary && cur.dtstart) {
        const startMs = Date.parse(cur.dtstart.iso);
        const durMs = cur.dtend ? Math.max(0, Date.parse(cur.dtend.iso) - startMs) : 3600000;
        const occurrences = [];

        if (cur.rrule && /FREQ=WEEKLY/i.test(cur.rrule)) {
          let cursor = startMs;
          let guard = 0;
          while (cursor <= windowEndMs && guard < 120) {
            if (cursor >= windowStartFloorMs) occurrences.push(cursor);
            cursor += 7 * 86400000;
            guard += 1;
          }
        } else if (startMs >= windowStartFloorMs && startMs <= windowEndMs) {
          occurrences.push(startMs);
        }

        for (const occMs of occurrences) {
          events.push({
            uid: cur.uid || `${cur.summary}_${occMs}`,
            title: cur.summary,
            locationLabel: cur.location,
            startsAt: new Date(occMs).toISOString(),
            endsAt: new Date(occMs + durMs).toISOString(),
            allDay: cur.dtstart.allDay ? 1 : 0
          });
        }
      }
      cur = null;
      continue;
    }
    if (!inEvent || !cur) continue;

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx <= 0) continue;
    const propPart = trimmed.slice(0, colonIdx).toUpperCase();
    const valPart = trimmed.slice(colonIdx + 1);
    const propName = propPart.split(';')[0];

    if (propName === 'UID') cur.uid = sanitizeCalendarText(valPart, 96);
    else if (propName === 'SUMMARY') cur.summary = sanitizeCalendarText(valPart, 110);
    else if (propName === 'LOCATION') cur.location = sanitizeCalendarText(valPart, 90);
    else if (propName === 'DTSTART') cur.dtstart = parseIcsDateValue(valPart);
    else if (propName === 'DTEND') cur.dtend = parseIcsDateValue(valPart);
    else if (propName === 'RRULE') cur.rrule = sanitizeCalendarText(valPart, 120);
  }

  events.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return events.slice(0, 60);
}

export function sanitizeChurchCsvRows(rows = []) {
  const input = Array.isArray(rows) ? rows.slice(0, 500) : [];
  let droppedMinors = 0;
  let strippedSensitiveFields = 0;
  const cleanRows = [];

  for (const row of input) {
    if (!row || typeof row !== 'object') continue;
    const ageVal = row.age ?? row.Age;
    const isChild =
      row.is_child === true ||
      row.isChild === true ||
      String(row.is_child || row.isChild || '').toLowerCase() === 'true' ||
      /elementary|preschool|nursery|kindergarten|child/i.test(String(row.grade || row.role || ''));
    if (isChild || (ageVal !== undefined && ageVal !== '' && Number(ageVal) < 13)) {
      droppedMinors += 1;
      continue;
    }
    const safeObj = {};
    for (const [k, v] of Object.entries(row)) {
      if (/giving|tithe|donor|pledge|contribution|gift|amount|ssn|ein|dob|birth|medical|diagnosis|notes_private/i.test(k)) {
        strippedSensitiveFields += 1;
        continue;
      }
      safeObj[k] = typeof v === 'string' ? sanitizeCalendarText(v, 100) : v;
    }
    cleanRows.push(safeObj);
  }

  return { cleanRows, droppedMinors, strippedSensitiveFields };
}

export function parseSimpleCsvText(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = line => {
    const cells = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  };

  const headers = splitLine(lines[0]);
  const out = [];
  for (let i = 1; i < lines.length && out.length < 500; i++) {
    const cols = splitLine(lines[i]);
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = cols[idx] ?? '';
    });
    out.push(obj);
  }
  return out;
}

export function buildSafeCsvTemplate(providerId = 'generic') {
  const templates = {
    pco: 'FirstName,LastInitial,AdultConfirmed,NeighborhoodArea,GroupName,RhythmBaseline\nSarah,M.,true,Northside,Thursday Women Study,weekly\nMark,D.,true,West Corridor,Men Early Coffee,biweekly_custody\n',
    breeze: 'FirstName,LastInitial,AdultConfirmed,NeighborhoodArea,TagList,RhythmBaseline\nHannah,K.,true,Central Area,Care Helper;Nursery,weekly\nDavid,R.,true,East Corridor,Safety Watch,rotating_shift\n',
    pushpay: 'FirstName,LastInitial,AdultConfirmed,Campus,NeighborhoodArea,GroupActive\nRachel,K.,true,Main Campus,Northside,true\n',
    rock: 'FirstName,LastInitial,AdultConfirmed,NeighborhoodArea,SmallGroup,RhythmBaseline\nThomas,W.,true,South Area,Shared Table Host,weekly\n',
    generic: 'FirstName,LastInitial,AdultConfirmed,NeighborhoodArea,GroupName,RhythmBaseline\nJordan,P.,true,Northside,Welcome Crew,weekly\n'
  };
  return templates[providerId] || templates.generic;
}

export function buildMicroStationLinks(tenantSlug = 'westbridge', baseOrigin = 'https://www.splicetogether.com') {
  const slug = encodeURIComponent(String(tenantSlug || 'westbridge').replace(/[^a-z0-9_-]/gi, '') || 'westbridge');
  const origin = String(baseOrigin || 'https://www.splicetogether.com').replace(/\/$/, '');
  return [
    {
      id: 'ms_pew',
      station: 'Pew / Seatback Card',
      purpose: 'Zero-login Welcome, Save a Seat, Prayer & Coming Back After Time Away',
      url: `${origin}/?mode=pew&church=${slug}`
    },
    {
      id: 'ms_help',
      station: 'Lobby Care Desk / Pantry Sign',
      purpose: 'Opens Ask for Practical Help directly (bypasses welcome curtain)',
      url: `${origin}/?door=help&church=${slug}`
    },
    {
      id: 'ms_prayer',
      station: 'Prayer Room / Communion Rail',
      purpose: 'Opens Request Prayer directly (private or church wall)',
      url: `${origin}/?door=prayer&church=${slug}`
    },
    {
      id: 'ms_tables',
      station: 'Coffee Bar / Fellowship Hall Table',
      purpose: 'Jumps straight to Shared Tables & Small Groups',
      url: `${origin}/?go=shared-table&church=${slug}`
    },
    {
      id: 'ms_shed',
      station: 'Garage / Tool & Recovery Shed Door',
      purpose: 'Jumps straight to Tool & Gear Shed & Free Gear',
      url: `${origin}/?go=shed&church=${slug}`
    },
    {
      id: 'ms_pastor',
      station: 'Restroom / Quiet Hallway Discreet Card',
      purpose: 'Opens Private Pastor Talk (Calm Mode + Quick Exit active immediately)',
      url: `${origin}/?door=pastor&church=${slug}`
    }
  ];
}

export function getDemoChurchCalendarEvents(nowMs = Date.now()) {
  const mk = (daysAhead, hour) => {
    const d = new Date(nowMs + daysAhead * 86400000);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  return [
    { id: 'cal_demo_1', title: 'Sunday Worship & Kids Check-In', locationLabel: 'Main Sanctuary · 9:30 & 11:00 AM', startsAt: mk(2, 9), allDay: 0 },
    { id: 'cal_demo_2', title: 'Weekday Open Hall & Coffee Mornings', locationLabel: 'Fellowship Hall · Free Wi-Fi', startsAt: mk(3, 8), allDay: 0 },
    { id: 'cal_demo_3', title: 'Wednesday Evening Meal & Prayer', locationLabel: 'Church Commons', startsAt: mk(4, 18), allDay: 0 },
    { id: 'cal_demo_4', title: 'Saturday Fix-It & Car-Care Morning', locationLabel: 'North Parking Lot & Garage', startsAt: mk(6, 9), allDay: 0 }
  ];
}

export function formatCalendarEventWhen(isoStr, allDay = 0) {
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return 'Upcoming';
  const dayStr = dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  if (allDay) return `${dayStr} · All Day`;
  const timeStr = dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${dayStr} · ${timeStr}`;
}
/**
 * Splice™ v27.0 — Minimized Passive Roster Tagging & Statutory 14c/mi Cap (Gate 123)
 */
export const CHARITABLE_MILEAGE_RATE_USD = 0.14;

export function tagPassiveRosterRecord(row = {}) {
  return {
    firstName: String(row.firstName || '').trim().slice(0, 40),
    lastInitial: String(row.lastInitial || '').trim().slice(0, 2),
    neighborhoodArea: String(row.neighborhoodArea || '').trim().slice(0, 60),
    origin: 'passive_roster'
  };
}

/**
 * Splice™ v30.7.0 ? Browser-Only .vcf Contact Card & Raw Copy-Paste Shadow Roster Parsers
 * Strips phone numbers, emails, street addresses, DOBs, and private notes locally on-device.
 */
export function parseVcfContactsText(vcfText = "") {
  const blocks = String(vcfText || "").split(/BEGIN:VCARD/i).slice(1, 501);
  const rows = [];
  for (const blk of blocks) {
    const fnMatch = blk.match(/^FN(?:;[^:]*)?:(.+)$/im);
    const nMatch = blk.match(/^N(?:;[^:]*)?:([^;\r\n]*);([^;\r\n]*)/im);
    const orgMatch = blk.match(/^ORG(?:;[^:]*)?:(.+)$/im);
    let first = "";
    let lastInit = "";
    if (nMatch && (nMatch[2] || nMatch[1])) {
      first = String(nMatch[2] || "").trim().split(/\s+/)[0] || "";
      const last = String(nMatch[1] || "").trim();
      lastInit = last ? (last[0].toUpperCase() + ".") : "";
    } else if (fnMatch) {
      const parts = String(fnMatch[1] || "").trim().split(/\s+/).filter(Boolean);
      first = parts[0] || "";
      lastInit = parts.length > 1 ? (parts[parts.length - 1][0].toUpperCase() + ".") : "";
    }
    if (!first) continue;
    rows.push({
      FirstName: sanitizeCalendarText(first, 40),
      LastInitial: sanitizeCalendarText(lastInit, 4),
      AdultConfirmed: "true",
      NeighborhoodArea: "Local Area",
      GroupName: orgMatch ? sanitizeCalendarText(String(orgMatch[1]).replace(/;/g, " "), 50) : "Care Helper Roster"
    });
  }
  return rows;
}

export function parseRawShadowRosterText(rawText = "") {
  const lines = String(rawText || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 500);
  if (!lines.length) return [];
  // If it looks like a CSV with a header row, delegate to parseSimpleCsvText
  if (lines.length >= 2 && /first|name|group|area|corridor/i.test(lines[0]) && lines[0].includes(",")) {
    return parseSimpleCsvText(rawText);
  }
  const rows = [];
  for (const rawLine of lines) {
    // Strip phone numbers & emails locally before parsing names/areas
    const cleaned = rawLine
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "")
      .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/g, "")
      .replace(/^[-*\u2022\d.)\s]+/, "")
      .trim();
    if (!cleaned) continue;
    const segs = cleaned.split(/\t|\s[-\u2013\u2014|]\s|,/).map(s => s.trim()).filter(Boolean);
    const nameTokens = String(segs[0] || "").split(/\s+/).filter(Boolean);
    if (!nameTokens.length) continue;
    const first = nameTokens[0];
    const lastInit = nameTokens.length > 1 ? (nameTokens[nameTokens.length - 1][0].toUpperCase() + ".") : "";
    rows.push({
      FirstName: sanitizeCalendarText(first, 40),
      LastInitial: sanitizeCalendarText(lastInit, 4),
      AdultConfirmed: "true",
      NeighborhoodArea: sanitizeCalendarText(segs[1] || "Local Area", 50),
      GroupName: sanitizeCalendarText(segs[2] || "Care Helper Roster", 50)
    });
  }
  return rows;
}
