import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const rawArg = String(process.argv[2] || "").trim();
const match = rawArg.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/);
if (!match && rawArg !== "clear") {
  console.error("Usage: node tools/set-loom.mjs https://www.loom.com/share/<VIDEO_ID> (or clear)");
  process.exit(1);
}
const embedUrl = rawArg === "clear" ? "" : "https://www.loom.com/embed/" + match[1];
const idxPath = path.join(process.cwd(), "index.html");
const cur = fs.readFileSync(idxPath, "utf8");
const next = cur.replace(/data-loom-embed="[^"]*"/, "data-loom-embed=\"" + embedUrl + "\"");
fs.writeFileSync(idxPath, next, "utf8");
execFileSync(process.execPath, ["tools/master-scrub.mjs"], { stdio: "inherit" });
execFileSync(process.execPath, ["tools/stage-pages.mjs"], { stdio: "inherit" });
console.log("Updated Loom walkthrough embed to:", embedUrl || "(storyboard mode)");
