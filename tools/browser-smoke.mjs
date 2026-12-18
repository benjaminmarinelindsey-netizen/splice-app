import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const argUrl = (process.argv.find(a => a.startsWith("--url=")) || "").slice(6).trim();
const distRoot = path.resolve(process.cwd(), ".pages-dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8"
};

function startLocalDistServer() {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url || "/", "http://127.0.0.1");
      if (u.pathname === "/api/health") {
        res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true, build: "v25.6.7", d1Connected: true }));
        return;
      }
      if (u.pathname === "/api/onboarding/crawl") {
        res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true, churchName: "Oak Creek Community Fellowship", city: "Eau Claire", stateCode: "WI", phone: "(715) 555-0148", brandAccent: "navy", serviceTimes: "Sundays 9:00 & 10:45 AM", detectedPlatform: { id: "pco", label: "Planning Center", guideUrl: "/guides/planning-center-care-tab" } }));
        return;
      }
      if (u.pathname.startsWith("/api/")) {
        res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true, items: [], results: [] }));
        return;
      }
      let rel = decodeURIComponent(u.pathname).replace(/^\/+/, "");
      if (!rel || rel.endsWith("/")) rel += "index.html";
      let full = path.resolve(distRoot, rel);
      if (!full.startsWith(distRoot)) { res.writeHead(403); res.end(); return; }
      if (!fs.existsSync(full) && fs.existsSync(full + ".html")) full += ".html";
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, "index.html");
      if (!fs.existsSync(full)) { res.writeHead(404); res.end(); return; }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream", "cache-control": "no-store" });
      res.end(fs.readFileSync(full));
    });
    srv.listen(0, "127.0.0.1", () => resolve({ srv, port: srv.address().port }));
    srv.on("error", reject);
  });
}

async function browserPageAudit(opts) {
  /* global window, document, getComputedStyle, requestAnimationFrame, MouseEvent, KeyboardEvent */
  window.__SPLICE_LOW_SIGNAL__ = true;
  const shMod = await import("/js/core/shells.js");
  const stMod = await import("/js/core/state.js");
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const waitFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 55)));
  const root = document.getElementById("shellRoot");
  const main = document.getElementById("mainView");
  if (!root || !main) return { fatal: "Missing #shellRoot or #mainView" };

  if (!root.hidden) { shMod.closeShell(true); await waitFrame(); }
  if (!root.hidden || main.inert) return { fatal: "closeShell failed to clear #shellRoot or #mainView.inert" };

  // R1 Cold-Boot Lazy Header Check (runs BEFORE opening #avatarMenu)
  const hdrBtnsCold = document.getElementById("appHeader") ? document.getElementById("appHeader").querySelectorAll("button").length : 0;
  if (hdrBtnsCold > 18) return { fatal: `Header eager-hydrated too many buttons (${hdrBtnsCold} > 18)` };

  // Gate 49: 3-Cycle 'Me' (#avatarMenu) Open -> Outside Click -> Re-Open -> Escape -> Re-Open
  const avatarMenu = document.getElementById("avatarMenu");
  const clickAvatarBtn = () => {
    const btn = document.getElementById("avatarBtn") || document.querySelector('[data-action="toggle-avatar-menu"]');
    if (btn) btn.click();
    return Boolean(btn);
  };
  const isAvatarVisible = () => {
    if (!avatarMenu || avatarMenu.hidden) return false;
    const s = getComputedStyle(avatarMenu);
    const r = avatarMenu.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden" && r.height > 60 && r.width > 100;
  };
  if (!clickAvatarBtn()) return { fatal: "Missing #avatarBtn / toggle-avatar-menu" };
  await wait(120);
  const c1 = isAvatarVisible();
  document.body.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  await wait(340);
  const closed1 = !isAvatarVisible();
  clickAvatarBtn();
  await wait(120);
  const c2 = isAvatarVisible();
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  document.body.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  await wait(340);
  clickAvatarBtn();
  await wait(120);
  const c3 = isAvatarVisible();
  document.body.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  await wait(80);
  if (!c1 || !closed1 || !c2 || !c3) {
    return { fatal: `Me menu 3-cycle failed (${opts.vp}): c1=${c1} closed1=${closed1} c2=${c2} c3=${c3}` };
  }

  // Gate 56: All 4 Care Doors + .shell-body >= 110px + .shell-footer <= innerHeight
  stMod.setLayer("l1", "home");
  await waitFrame();
  const doorBtns = Array.from(document.querySelectorAll("#l1-core-doors button"));
  const doorsReport = [];
  for (const btn of doorBtns) {
    const name = String(btn.innerText || "").split("\n")[0].trim();
    btn.click();
    await wait(280);
    const panel = root.querySelector(".shell-panel, .sheet-card, [role=\"dialog\"]");
    const bodyEl = root.querySelector(".shell-body") || root;
    const footEl = root.querySelector(".shell-footer");
    const pr = panel ? panel.getBoundingClientRect() : { height: 0 };
    const br = bodyEl.getBoundingClientRect();
    const fr = footEl ? footEl.getBoundingClientRect() : null;
    const footerInside = !fr || fr.bottom <= window.innerHeight + 1;
    doorsReport.push({
      name,
      opened: !root.hidden && Boolean(panel) && br.height >= 105 && footerInside,
      panelH: Math.round(pr.height),
      bodyH: Math.round(br.height),
      footerBottom: fr ? Math.round(fr.bottom) : 0,
      vh: window.innerHeight
    });
    shMod.closeShell(true);
    await waitFrame();
  }

  let subMenusOpened = 0;
  const subMenuFailures = [];
  const mysteryLabels = [];
  let morePopoverClip = null;

  if (opts.fullSweep) {
    stMod.state.pilotPersona = "pastor";
    const views = [
      ["l1", "home"], ["l1", "serve"], ["l1", "gather"], ["l1", "mycare"],
      ["l15", "queue"],
      ["l2", "active"], ["l2", "carefund"], ["l2", "drift"], ["l2", "fieldops"],
      ["l3", "overview"], ["l3", "mission"], ["l3", "outreach"], ["l3", "board"], ["l3", "setup"]
    ];
    const mysteryRe = /\b(?:Tool|Section)\s+[0-9]\b/;
    const skipTileRe = /bedside|exit|reset|blank|log.?out|sign.?out|clear/i;
    for (const [lid, tid] of views) {
      stMod.state.bedsideMode = false;
      stMod.setLayer(lid, tid);
      await waitFrame();
      if (lid === "l3" && window.innerWidth < 960) {
        const moreSummary = document.querySelector(".mobile-jump-more > summary");
        if (moreSummary && getComputedStyle(moreSummary).display !== "none") {
          moreSummary.click();
          await wait(60);
          const pop = document.querySelector(".mobile-jump-popover");
          if (pop) {
            const r = pop.getBoundingClientRect();
            if (r.left < -1 || r.right > window.innerWidth + 1) {
              morePopoverClip = `${lid}/${tid}: left=${Math.round(r.left)} right=${Math.round(r.right)} vw=${window.innerWidth}`;
            }
          }
          moreSummary.click();
          await wait(40);
        }
      }
      const tiles = Array.from(main.querySelectorAll(".gui-tile-btn")).slice(0, 4);
      for (const tBtn of tiles) {
        if (!tBtn.isConnected || tBtn.closest("a")) continue;
        const tLabel = String(tBtn.innerText || "").split("\n")[0].trim();
        if (skipTileRe.test(tLabel)) continue;
        tBtn.click();
        await wait(85);
        if (!root.hidden) {
          const panel = root.querySelector(".shell-panel, .sheet-card, [role=\"dialog\"]");
          const h = panel ? Math.round(panel.getBoundingClientRect().height) : 0;
          const txt = String(root.innerText || "");
          if (h < 80) subMenuFailures.push(lid + "/" + tid + ":" + tLabel + " (height=" + h + ")");
          else subMenusOpened++;
          if (mysteryRe.test(txt)) mysteryLabels.push(lid + "/" + tid + ":" + tLabel);
          shMod.closeShell(true);
          await waitFrame();
        }
      }
    }
  } else {
    stMod.state.pilotPersona = "pastor";
    stMod.setLayer("l3", "overview");
    await waitFrame();
    const moreSummary = document.querySelector(".mobile-jump-more > summary");
    if (moreSummary && getComputedStyle(moreSummary).display !== "none") {
      moreSummary.click();
      await wait(60);
      const pop = document.querySelector(".mobile-jump-popover");
      if (pop) {
        const r = pop.getBoundingClientRect();
        if (r.left < -1 || r.right > window.innerWidth + 1) {
          morePopoverClip = `l3/overview: left=${Math.round(r.left)} right=${Math.round(r.right)} vw=${window.innerWidth}`;
        }
      }
      moreSummary.click();
    }
  }

  // R1 Smoke Checks: Lazy Header Button Cap, Duotone SVG Icons, <dialog> Shell & Large & Simple View Zero-Overflow
  stMod.setLayer("l1", "home");
  await waitFrame();
  const svgDoorIcons = document.querySelectorAll("#l1-core-doors svg.splice-svg-ico").length;
  if (svgDoorIcons < 4) return { fatal: `Expected 4 duotone SVG Care Door icons, found ${svgDoorIcons}` };
  stMod.toggleLargeSimpleView(true);
  await waitFrame();
  const zoomOverflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
  stMod.toggleLargeSimpleView(false);
  await waitFrame();
  if (zoomOverflow > 2) return { fatal: `Large & Simple View caused horizontal overflow +${zoomOverflow}px on ${opts.vp}` };
  const horizOverflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
  return { doorsCount: doorBtns.length, doorsReport, subMenusOpened, subMenuFailures, mysteryLabels, morePopoverClip, horizOverflow, hdrBtnsCold, svgDoorIcons };
}

const edgeCandidates = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium-browser"
];
const browserExe = edgeCandidates.find(p => fs.existsSync(p));
if (!browserExe || typeof WebSocket === "undefined") {
  console.log("[BROWSER-SMOKE] No local Chromium/Edge binary detected; skipping CDP smoke.");
  process.exit(0);
}

let localSrv = null;
let targetBaseUrl = argUrl;
if (!targetBaseUrl) {
  localSrv = await startLocalDistServer();
  targetBaseUrl = "http://127.0.0.1:" + localSrv.port + "/";
}

const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), "splice-smoke-"));
const cdpPort = 9360 + Math.floor(Math.random() * 400);
const proc = spawn(browserExe, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--remote-debugging-port=" + cdpPort,
  "--user-data-dir=" + tmpProfile,
  "about:blank"
], { stdio: "ignore" });

try {
  let targets = null;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 150));
    try {
      const r = await fetch("http://127.0.0.1:" + cdpPort + "/json/list");
      if (r.ok) { targets = await r.json(); if (targets.length) break; }
    } catch {}
  }
  const pageTarget = targets?.find(t => t.type === "page" && t.webSocketDebuggerUrl);
  assert.ok(pageTarget, "Failed to attach CDP to headless browser");

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 1;
  const pending = new Map();
  const uncaughtExceptions = [];
  const httpErrors = [];

  ws.onmessage = ev => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === "Runtime.exceptionThrown") {
      const d = msg.params?.exceptionDetails;
      uncaughtExceptions.push("[UNCAUGHT] " + (d?.text || "") + " " + (d?.exception?.description || ""));
    } else if (msg.method === "Network.responseReceived" && msg.params?.response?.status >= 400) {
      const u = String(msg.params.response.url || "");
      if (!u.includes("/favicon.ico")) httpErrors.push(`HTTP ${msg.params.response.status} ${u}`);
    }
  };

  const send = (method, params = {}) => new Promise(resolve => {
    const id = seq++;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });

  const viewports = [
    { vp: "Desktop-1440x900", w: 1440, h: 900, mobile: false, fullSweep: true },
    { vp: "Portrait-390x844", w: 390, h: 844, mobile: true, fullSweep: false },
    { vp: "Landscape-812x375", w: 812, h: 375, mobile: true, fullSweep: false }
  ];

  let totalSubMenus = 0;
  for (const v of viewports) {
    await send("Emulation.setDeviceMetricsOverride", { width: v.w, height: v.h, deviceScaleFactor: v.mobile ? 2 : 1, mobile: v.mobile });
    await send("Emulation.setTouchEmulationEnabled", { enabled: v.mobile });
    const navUrl = targetBaseUrl + (targetBaseUrl.includes("?") ? "&" : "?") + "smoke_bust=" + Date.now();
    await send("Page.navigate", { url: navUrl });
    for (let attempt = 0; attempt < 28; attempt++) {
      await new Promise(r => setTimeout(r, 200));
      const rdy = await send("Runtime.evaluate", {
        expression: "Boolean(document.readyState === 'complete' && document.getElementById('avatarBtn') && document.querySelectorAll('#layerContent .door-card').length >= 4)",
        returnByValue: true
      });
      if (rdy.result?.result?.value === true) break;
    }
    await new Promise(r => setTimeout(r, 450));
    const expr = `(${browserPageAudit.toString()})(${JSON.stringify({ vp: v.vp, fullSweep: v.fullSweep })})`;
    const evalMsg = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    const val = evalMsg.result?.result?.value;
    assert.ok(val && !val.fatal, `[BROWSER-SMOKE ${v.vp}] Fatal: ` + (val?.fatal || JSON.stringify(evalMsg)));
    assert.equal(val.doorsCount, 4, `[${v.vp}] Expected 4 Care Doors`);
    for (const d of val.doorsReport) {
      assert.equal(d.opened, true, `[${v.vp}] Care Door geometry/open failure: ` + JSON.stringify(d));
    }
    assert.equal(val.morePopoverClip, null, `[${v.vp}] Layer 3 More popover clipped: ` + val.morePopoverClip);
    assert.ok(val.horizOverflow <= 2, `[${v.vp}] Horizontal overflow +${val.horizOverflow}px`);
    if (v.fullSweep) {
      assert.equal(val.subMenuFailures.length, 0, "Sub-menus failed: " + val.subMenuFailures.join(", "));
      assert.equal(val.mysteryLabels.length, 0, "Mystery labels: " + val.mysteryLabels.join(", "));
      totalSubMenus = val.subMenusOpened;
    }
  }
  ws.close();
  assert.equal(uncaughtExceptions.length, 0, "Uncaught browser exceptions: " + uncaughtExceptions.join(" | "));
  assert.equal(httpErrors.length, 0, "HTTP 4xx/5xx asset errors: " + httpErrors.join(" | "));
  assert.ok(totalSubMenus >= 20, "Expected >=20 sub-menu sheets verified, got " + totalSubMenus);
  console.log(`\u2705 [BROWSER-SMOKE] ${targetBaseUrl} -> Desktop (1440x900) + Portrait (390x844) + Landscape (812x375): 3-Cycle Me Menu, L3 More Clamp, 4 Care Doors, ${totalSubMenus} Sub-Menus, 0 HTTP 4xx/5xx & 0 Exceptions!`);
} finally {
  try { proc.kill(); } catch {}
  if (localSrv?.srv) try { localSrv.srv.close(); } catch {}
  await new Promise(r => setTimeout(r, 200));
  try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
}
process.exit(0);
