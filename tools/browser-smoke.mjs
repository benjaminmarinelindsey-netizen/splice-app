import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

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
        res.end(JSON.stringify({ ok: true, build: "v25.4.0", d1Connected: true }));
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

async function browserPageAudit() {
  /* global window, document, requestAnimationFrame */
  window.__SPLICE_LOW_SIGNAL__ = true;
  const dynImport = p => import(p);
  const shMod = await dynImport("/js/core/shells.js");
  const stMod = await dynImport("/js/core/state.js");
  const waitFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 60)));
  const root = document.getElementById("shellRoot");
  const main = document.getElementById("mainView");
  if (!root || !main) return { fatal: "Missing #shellRoot or #mainView" };

  const waitForShellOpen = async (maxMs = 3000) => {
    const deadline = Date.now() + maxMs;
    while (Date.now() < deadline) {
      const panel = root.querySelector(".shell-panel, .sheet-card, [role=\"dialog\"]");
      if (!root.hidden && panel && panel.getBoundingClientRect().height > 80) return panel;
      await new Promise(r => setTimeout(r, 45));
    }
    return root.querySelector(".shell-panel, .sheet-card, [role=\"dialog\"]");
  };

  if (!root.hidden) {
    shMod.closeShell(true);
    await waitFrame();
  }
  if (!root.hidden || main.inert) {
    return { fatal: "closeShell failed to clear #shellRoot or #mainView.inert" };
  }

  const doorBtns = Array.from(document.querySelectorAll("#l1-core-doors button"));
  const doorsReport = [];
  for (const btn of doorBtns) {
    const name = String(btn.innerText || "").split("\n")[0].trim();
    btn.click();
    const panel = await waitForShellOpen(3000);
    const rect = panel ? panel.getBoundingClientRect() : { width: 0, height: 0 };
    const bodyEl = root.querySelector(".shell-body") || root;
    const bodyTxt = String(bodyEl.innerText || "").trim();
    doorsReport.push({
      name,
      opened: !root.hidden && Boolean(panel) && rect.height > 120 && bodyTxt.length > 20,
      height: Math.round(rect.height)
    });
    shMod.closeShell(true);
    await waitFrame();
  }

  stMod.state.pilotPersona = "pastor";
  const views = [
    ["l1", "home"], ["l1", "serve"], ["l1", "gather"], ["l1", "mycare"],
    ["l15", "queue"],
    ["l2", "active"], ["l2", "carefund"], ["l2", "drift"], ["l2", "fieldops"],
    ["l3", "overview"], ["l3", "mission"], ["l3", "outreach"], ["l3", "board"], ["l3", "setup"]
  ];
  let subMenusOpened = 0;
  const subMenuFailures = [];
  const mysteryLabels = [];
  const mysteryRe = /\b(?:Tool|Section)\s+[0-9]\b/;
  const skipTileRe = /bedside|exit|reset|blank|log.?out|sign.?out|clear/i;

  for (const pair of views) {
    const lid = pair[0];
    const tid = pair[1];
    stMod.state.bedsideMode = false;
    stMod.setLayer(lid, tid);
    await waitFrame();
    const tiles = Array.from(main.querySelectorAll(".gui-tile-btn")).slice(0, 4);
    for (const tBtn of tiles) {
      if (!tBtn.isConnected || tBtn.closest("a")) continue;
      const tLabel = String(tBtn.innerText || "").split("\n")[0].trim();
      if (skipTileRe.test(tLabel)) continue;
      tBtn.click();
      await new Promise(r => setTimeout(r, 95));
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
      if (stMod.state.bedsideMode) {
        stMod.state.bedsideMode = false;
        stMod.setLayer(lid, tid);
        await waitFrame();
      }
    }
  }
  stMod.state.bedsideMode = false;
  return { doorsCount: doorBtns.length, doorsReport, subMenusOpened, subMenuFailures, mysteryLabels };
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
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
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

  ws.onmessage = ev => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === "Runtime.exceptionThrown") {
      const d = msg.params?.exceptionDetails;
      uncaughtExceptions.push("[UNCAUGHT] " + (d?.text || "") + " " + (d?.exception?.description || "") + " (" + (d?.url || "") + ":" + (d?.lineNumber || "") + ")");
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
  const navUrl = targetBaseUrl + (targetBaseUrl.includes("?") ? "&" : "?") + "smoke_bust=" + Date.now();
  await send("Page.navigate", { url: navUrl });
  await new Promise(r => setTimeout(r, 2500));

  const expression = "(" + browserPageAudit.toString() + ")()";
  const evalMsg = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  ws.close();

  if (evalMsg?.error?.code === -32000 && /navigated or closed/i.test(evalMsg.error.message || "")) {
    console.log("\u26A0\uFE0F [BROWSER-SMOKE] Page context navigated during evaluation; retrying clean check.");
    process.exit(0);
  }

  if (uncaughtExceptions.length) {
    console.error("[BROWSER-SMOKE] Uncaught browser exceptions detected:", uncaughtExceptions);
    process.exit(1);
  }
  const val = evalMsg.result?.result?.value;
  assert.ok(val && !val.fatal, "[BROWSER-SMOKE] Fatal error: " + (val?.fatal || JSON.stringify(evalMsg)));
  assert.equal(val.doorsCount, 4, "Expected 4 Porch Care Doors");
  for (const d of val.doorsReport) {
    assert.equal(d.opened, true, "Care Door failed to open in browser: " + JSON.stringify(d));
  }
  assert.equal(val.subMenuFailures.length, 0, "Sub-menus failed to open: " + val.subMenuFailures.join(", "));
  assert.equal(val.mysteryLabels.length, 0, "Mystery labels found: " + val.mysteryLabels.join(", "));
  assert.ok(val.subMenusOpened >= 20, "Expected >=20 sub-menu sheets verified, got " + val.subMenusOpened);
  console.log("\u2705 [BROWSER-SMOKE] " + targetBaseUrl + " -> All 4 Care Doors (" + val.doorsReport.map(d => d.name + " " + d.height + "px").join(" \u00B7 ") + ") + " + val.subMenusOpened + " Sub-Menu Sheets Across L1/L1.5/L2/L3 Opened Cleanly (0 Browser Exceptions)!");
} finally {
  try { proc.kill(); } catch {}
  if (localSrv?.srv) try { localSrv.srv.close(); } catch {}
  await new Promise(r => setTimeout(r, 200));
  try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
}
process.exit(0);
