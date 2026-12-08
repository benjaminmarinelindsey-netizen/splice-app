/**
 * Splice™ v19.8 — Chunk 2A Connector, .ics Calendar & CSV Firewall Contract Tests
 * Run via: node tests/test-connectors.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  isPublicHttpsUrl,
  sanitizeCalendarText,
  parseHardenedIcsFeed,
  sanitizeChurchCsvRows,
  parseSimpleCsvText,
  buildSafeCsvTemplate,
  buildMicroStationLinks
} from '../js/services/connectors.js';

const root = process.cwd();

// 1. SSRF URL Guard Tests
assert.ok(isPublicHttpsUrl('https://calendar.example.org/church.ics'), 'Should accept public HTTPS URL');
assert.ok(isPublicHttpsUrl('webcal://calendar.example.org/church.ics'), 'Should normalize webcal:// to https://');
assert.equal(isPublicHttpsUrl('http://calendar.example.org/church.ics'), null, 'Must reject plaintext HTTP');
assert.equal(isPublicHttpsUrl('https://localhost/calendar.ics'), null, 'Must reject localhost');
assert.equal(isPublicHttpsUrl('https://127.0.0.1/calendar.ics'), null, 'Must reject loopback IP');
assert.equal(isPublicHttpsUrl('https://169.254.169.254/latest/meta-data/'), null, 'Must reject cloud metadata IP');
assert.equal(isPublicHttpsUrl('https://printer.local/cal.ics'), null, 'Must reject .local hosts');
assert.equal(isPublicHttpsUrl('javascript:alert(1)'), null, 'Must reject javascript: scheme');

// 2. Hardened .ics Parser Tests (HTML strip, CRLF strip, 45-day window, weekly RRULE)
const nowMs = Date.parse('2026-12-08T16:00:00Z');
const sampleIcs = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'BEGIN:VEVENT',
  'UID:sunday-service-1',
  'DTSTART:20261213T153000Z',
  'DTEND:20261213T170000Z',
  'RRULE:FREQ=WEEKLY;BYDAY=SU',
  'SUMMARY:<b>Sunday Worship</b> & Kids Check-In',
  'LOCATION:Main Sanctuary<script>alert(1)</script>',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'UID:too-far-future',
  'DTSTART:20270501T150000Z',
  'DTEND:20270501T160000Z',
  'SUMMARY:Far Future Retreat',
  'END:VEVENT',
  'END:VCALENDAR'
].join('\r\n');

const parsedEvents = parseHardenedIcsFeed(sampleIcs, nowMs, 45);
assert.ok(parsedEvents.length >= 5 && parsedEvents.length <= 8, `Expected weekly occurrences within 45d window, got ${parsedEvents.length}`);
assert.ok(!parsedEvents[0].title.includes('<b>'), 'Must strip HTML tags from SUMMARY');
assert.ok(!parsedEvents[0].locationLabel.includes('<script>'), 'Must strip script tags from LOCATION');
assert.ok(!parsedEvents.some(e => e.title.includes('Far Future')), 'Must exclude events beyond 45-day window');
assert.equal(sanitizeCalendarText('Hello\r\nInjected: Header'), 'Hello Injected: Header', 'Must strip CRLF');

// 3. COPPA Under-13 & Zero-Giving CSV Firewall Tests
const rawCsv = [
  'FirstName,LastInitial,Age,IsChild,NeighborhoodArea,YtdGiving,LastTithe,SSN,GroupName',
  'Sarah,M.,39,false,Northside,4500,2026-12-01,123-45-6789,Thursday Study',
  'Timmy,M.,8,true,Northside,0,,000-00-0000,Kids Club',
  'David,R.,54,false,East Corridor,6200,2026-11-28,,Safety Watch'
].join('\n');

const rows = parseSimpleCsvText(rawCsv);
const sanitized = sanitizeChurchCsvRows(rows);
assert.equal(sanitized.cleanRows.length, 2, 'Must keep only adult rows');
assert.equal(sanitized.droppedMinors, 1, 'Must drop under-13 child row');
assert.ok(sanitized.strippedSensitiveFields >= 6, 'Must strip giving, tithe, and SSN fields');
for (const r of sanitized.cleanRows) {
  assert.equal(r.YtdGiving, undefined, 'YtdGiving must never survive');
  assert.equal(r.LastTithe, undefined, 'LastTithe must never survive');
  assert.equal(r.SSN, undefined, 'SSN must never survive');
}

// 4. Safe CSV Templates & Micro-Station Links Tests
for (const prov of ['pco', 'breeze', 'pushpay', 'rock', 'generic']) {
  const tpl = buildSafeCsvTemplate(prov);
  assert.ok(!/giving|tithe|donor|ssn|dob/i.test(tpl), `Template "${prov}" must contain zero giving/SSN/DOB headers`);
}
const stations = buildMicroStationLinks('westbridge');
assert.equal(stations.length, 6, 'Should generate all 6 Micro-Station QR/NFC links');
for (const st of stations) {
  assert.ok(st.url.startsWith('https://www.splicetogether.com/?'), `Invalid station URL: ${st.url}`);
}

// 5. Worker Contract Verification (Static Check on cloudflare/worker.js)
const workerSrc = fs.readFileSync(path.join(root, 'cloudflare/worker.js'), 'utf8');
for (const required of [
  '/api/calendar/events',
  '/api/calendar/sync',
  '/api/connectors/test',
  '/api/connectors/csv-preview',
  '/api/connectors/webhook',
  'MAX_ICS_BYTES',
  'X-Splice-Signature',
  'AbortSignal.timeout'
]) {
  assert.ok(workerSrc.includes(required), `cloudflare/worker.js missing Chunk 2A contract symbol: ${required}`);
}

console.log('ALL SPLICE CHUNK 2A CONNECTOR, .ICS & CSV FIREWALL CONTRACT TESTS PASSED.');