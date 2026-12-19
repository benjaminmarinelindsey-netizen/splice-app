# SPLICE™ CONTEXT ANCHOR — v27.2.1 (2026-12-18)

## 1. Release & Infrastructure Baseline
- **Entity / Domain:** IHS Ventures LLC · `https://www.splicetogether.com`
- **Git / Version State:** Tag `v27.2.1` (`50a629f`) · Runtime version lock synced at `27.0.0` across `package.json`, `sw.js` (`splice-v27.0.0`), `cloudflare/worker.js`, `js/ops/founder.js`, and Gate 52.
- **Verification Status:** `124/124` green (`64/64` Master Scrub gates, 0 errors/warnings; `60/60` v26–v28 harness gates, 0 fail/deferred).
- **Canonical Ledger:** `93 LIVE, 0 QUEUED` (96 total, zero silent drops or downgrades).
- **Locale Packs:** 8 clean idiomatic packs (`en, es, so, hmn, vi, ar, ru, zh`, 694 keys each).
- **Latest Verified Cold Backup:** `C:\Users\usmcj\Documents\Splice\Splice-Backups\splice-v27.2.1-20261218-212331`

## 2. Cloudflare Stack (`wrangler.toml`)
- **Pages Project:** `splice`
- **Worker:** `splice-care-api` (`cloudflare/worker.js` · `https://splice-care-api.benjamin-marine-lindsey.workers.dev`)
- **D1 Database:** `DB` -> `splice-prod-db` (`d4159baf-a98f-49c1-b022-0ab076ffba20`)
- **KV Namespace:** `SPLICE_KV` (`651d60a4a74c44d5b177b03786133e73`)
- **R2 Bucket:** `SPLICE_SPATIAL_R2` (`splice-spatial-r2`)
- **Workers AI:** `AI` (3-model JSON extraction fallback chain: `@cf/meta/llama-3.1-8b-instruct-fast` -> `@cf/meta/llama-3.3-70b-instruct-fp8-fast` -> `@cf/meta/llama-3.2-3b-instruct`; `AI.toMarkdown()` for bulletin PDFs)
- **Workflows & DO:** `ESCALATION_WORKFLOW`, `FOLLOWUP_WORKFLOW`, `CARE_ROOM_DO`
- **Crons:** `0 */6 * * *`, `0 6 * * *`, `0 13 * * MON`

## 3. Core Architecture & Operating Laws
- **5-Space Shell:** `Porch`, `Pitch In`, `Together`, `My Pass` (`myhouse`), `Desk`
- **4 Porch Care Doors:** `Ask for Practical Help`, `Prayer & Good News`, `Private Pastor Talk`, `Urgent Crisis & Care Guides`
- **Hard Guardrails:** Zero `innerHTML`, zero inline styles, plain-English pastoral copy, lossless retention (no silent feature drops), strict PII/minor hygiene (zero personal cell numbers, home addresses, or child names ingested).
- **Pre-Deploy Mechanical Gate:** `node --check <changed>` -> `npm test` -> `node tools/master-scrub.mjs --v26`

## 4. Shipped in v27.0.0 -> v27.2.1
1. **Full v27.0.0 Version Sync (`v27.0.1`):** Aligned `package.json`, `sw.js`, `worker.js`, `founder.js`, and Gate 52.
2. **Icon Clarity & Cockpit Pass:**
   - Upgraded 4 bespoke duotone SVGs in `js/core/dom.js`: `myhouse` (Personal Pass card), `door-help` (covered meal dish), `door-prayer` (praying hands), `door-pastor` (speech bubble with cross).
   - Fixed `renderStatusPulseStrip` in `js/layers/w17-gui-cockpit.js` to show all 5 tiles (unclipping `Simple View`) and accept bespoke SVG `Node` icons.
   - Unified `Simple View` to `iconEl('glasses')` across Porch, Care Desk, and Leader Desk, and cleared 19 tile/strip icon collisions across `l1-member.js`, `l2-care.js`, and `l3-leader.js`.
3. **Phase A — Deep Church Website & Feed Intake (`v27.1.0` / `v27.1.1`):**
   - Upgraded `POST /api/onboarding/crawl` (`cloudflare/watchtower.js` `crawlPublicChurchWebsite`): RFC 9309 `robots.txt` + SSRF safe, post-redirect `finalOrigin`, up to 6 high-signal subpages + `sitemap.xml` fallback, Schema.org JSON-LD events, `.ics` auto-discovery, YouTube `UULF` long-form sermon RSS, iTunes Podcast RSS, and Workers AI structured JSON extraction.
   - Upgraded `applyImportedChurchProfile()` (`js/core/state.js`) and Launchpad (`js/layers/w19-launchpad-personas.js`) with a freshness-tagged **Review What We Pulled / Apply Selected to Splice** checklist.
4. **Phase B — Sunday Bulletin PDF & Weekly Newsletter Intake (`v27.2.0` / `v27.2.1`):**
   - Added `POST /api/onboarding/bulletin` (`extractChurchBulletinOrNewsletter` in `cloudflare/watchtower.js`, wired in `worker.js`, `coexistence-v203.js`, and `js/core/api.js`).
   - Added 3 AI hygiene filters (clock-time guard on `serviceTimes`, org-name echo filter on `staff`, upcoming-only filter on `events`) plus deterministic ministry fallback (`kids`, `youth`, `groups`, `care`, `serve`).
   - Added collapsible **Drop Sunday Bulletin PDF / paste weekly newsletter** drawer in Launchpad feeding directly into the same Review & Apply checklist.

## 5. Standard Commands
- **Verify:** `npm test && node tools/master-scrub.mjs --v26`
- **Deploy Worker:** `npm run deploy:worker`
- **Deploy Pages:** `npm run deploy:pages`
- **Cold Backup:** `& .\tools\cold-backup.ps1` (add `-IncludeD1` for remote D1 SQL dump)

## 6. Next Optional Follow-Through
- Live browser spot-check on `https://www.splicetogether.com` (hard reload to swap SW to `splice-v27.0.0`, test Launchpad website scan + bulletin drawer, check 4 Care Doors & 5-tile Desk pulse strip).
- Copy latest cold backup folder off-machine (or attach private GitHub remote).
- Optional future enhancement: Cloudflare Browser Rendering `/markdown` fallback for pure client-side SPA church sites if encountered during pilots.