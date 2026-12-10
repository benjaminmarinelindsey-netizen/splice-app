import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const assetsDir = path.join(process.cwd(), 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

// 1. Canonical Approved Splice Emblem (Locked from v16.16-v7 / v17.1 — DO NOT ALTER)
const CANONICAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none" role="img" aria-label="Splice Emblem">
  <rect width="80" height="80" rx="20" fill="#16181D"/>
  <path d="M13 55C22 55 26 37 40 37C54 37 58 55 67 55" stroke="#EA580C" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M13 46C23 46 27 29 40 29C53 29 57 46 67 46" stroke="#B45309" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M16 62C25 62 29 45 40 45C51 45 55 62 64 62" stroke="#10B981" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M18 36C26 36 30 52 40 52C50 52 54 36 62 36" stroke="#38BDF8" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M21 62C21 37 28 19 40 19C52 19 59 37 59 62" stroke="#F8FAFC" stroke-width="4.6" stroke-linecap="round"/>
  <line x1="15" y1="66" x2="65" y2="66" stroke="rgba(248,250,252,0.32)" stroke-width="2.5" stroke-linecap="round"/>
  <polygon points="40,10 46.5,18.5 40,27 33.5,18.5" fill="#F59E0B" stroke="#16181D" stroke-width="1.8"/>
</svg>\n`;

fs.writeFileSync(path.join(assetsDir, 'splice-arch.svg'), CANONICAL_SVG, 'utf8');

// 2. Pure-Node RGBA PNG encoder (zero external dependencies)
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([tBuf, data])), 0);
  return Buffer.concat([len, tBuf, data, crc]);
}
function encodePng(size, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const rowOff = y * (size * 4 + 1);
    raw[rowOff] = 0;
    rgba.copy(raw, rowOff + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

function sampleCubic(p0, p1, p2, p3, steps = 48) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
    const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
    pts.push([x, y]);
  }
  return pts;
}

function buildPolyline(cubics) {
  const pts = [];
  for (const c of cubics) {
    const seg = sampleCubic(c[0], c[1], c[2], c[3]);
    if (pts.length) seg.shift();
    pts.push(...seg);
  }
  let minX = 999, maxX = -999, minY = 999, maxY = -999;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { pts, minX, maxX, minY, maxY };
}

const STROKES = [
  { color: [234, 88, 12, 1.0], width: 4.2, poly: buildPolyline([[[13, 55], [22, 55], [26, 37], [40, 37]], [[40, 37], [54, 37], [58, 55], [67, 55]]]) },
  { color: [180, 83, 9, 1.0], width: 4.2, poly: buildPolyline([[[13, 46], [23, 46], [27, 29], [40, 29]], [[40, 29], [53, 29], [57, 46], [67, 46]]]) },
  { color: [16, 185, 129, 1.0], width: 4.2, poly: buildPolyline([[[16, 62], [25, 62], [29, 45], [40, 45]], [[40, 45], [51, 45], [55, 62], [64, 62]]]) },
  { color: [56, 189, 248, 1.0], width: 3.6, poly: buildPolyline([[[18, 36], [26, 36], [30, 52], [40, 52]], [[40, 52], [50, 52], [54, 36], [62, 36]]]) },
  { color: [248, 250, 252, 1.0], width: 4.6, poly: buildPolyline([[[21, 62], [21, 37], [28, 19], [40, 19]], [[40, 19], [52, 19], [59, 37], [59, 62]]]) },
  { color: [248, 250, 252, 0.32], width: 2.5, poly: { pts: [[15, 66], [65, 66]], minX: 15, maxX: 65, minY: 66, maxY: 66 } }
];

function distToSegmentSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq > 0 ? ((px - ax) * dx + (py - ay) * dy) / lenSq : 0;
  if (t < 0) t = 0; else if (t > 1) t = 1;
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return (px - cx) * (px - cx) + (py - cy) * (py - cy);
}

// Signed distance to the 80x80 rx=20 rounded square centered at (40, 40)
function roundedRectSdf(sx, sy, halfSide = 40, radius = 20) {
  const qx = Math.abs(sx - 40) - (halfSide - radius);
  const qy = Math.abs(sy - 40) - (halfSide - radius);
  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  return outDist + inDist - radius;
}

function blendOverOpaqueBg(buf, idx, r, g, b, alpha) {
  if (alpha <= 0) return;
  const baseA = buf[idx + 3] / 255;
  if (baseA <= 0) return;
  const a = alpha > 1 ? 1 : alpha;
  const inv = 1 - a;
  buf[idx] = Math.round(r * a + buf[idx] * inv);
  buf[idx + 1] = Math.round(g * a + buf[idx + 1] * inv);
  buf[idx + 2] = Math.round(b * a + buf[idx + 2] * inv);
}

function renderCanonicalPng(size, { maskable = false, fullBleed = false } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  const useFullBleed = Boolean(maskable || fullBleed);
  const scale = maskable ? 0.78 : 1.0;
  const unitsPerPx = 80 / (size * scale);
  const aa = unitsPerPx * 0.75;

  const toSvg = p => 40 + (p - size * 0.5) * unitsPerPx;
  const toPx = u => Math.round(size * 0.5 + (u - 40) / unitsPerPx);

  // 1. Base plate: full-bleed #16181D for maskable/iOS, or exact rx="20" rounded tile for "any" shortcuts & splash
  for (let y = 0; y < size; y++) {
    const sy = toSvg(y + 0.5);
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      if (useFullBleed) {
        buf[idx] = 22; buf[idx + 1] = 24; buf[idx + 2] = 29; buf[idx + 3] = 255;
      } else {
        const sx = toSvg(x + 0.5);
        const sdf = roundedRectSdf(sx, sy, 40, 20);
        if (sdf < aa) {
          const cov = Math.min(1, Math.max(0, (aa - sdf) / (2 * aa)));
          buf[idx] = 22;
          buf[idx + 1] = 24;
          buf[idx + 2] = 29;
          buf[idx + 3] = Math.round(255 * cov);
        }
      }
    }
  }

  // 2. Splicing threads, white parabolic arch & foundation line in exact SVG painter order
  for (const st of STROKES) {
    const half = st.width * 0.5;
    const pad = half + aa + 0.5;
    const x0 = Math.max(0, toPx(st.poly.minX - pad));
    const x1 = Math.min(size - 1, toPx(st.poly.maxX + pad));
    const y0 = Math.max(0, toPx(st.poly.minY - pad));
    const y1 = Math.min(size - 1, toPx(st.poly.maxY + pad));
    const pts = st.poly.pts;
    const [r, g, b, baseA] = st.color;

    for (let y = y0; y <= y1; y++) {
      const sy = toSvg(y + 0.5);
      for (let x = x0; x <= x1; x++) {
        const sx = toSvg(x + 0.5);
        let minSq = 1e9;
        for (let k = 0; k < pts.length - 1; k++) {
          const dSq = distToSegmentSq(sx, sy, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
          if (dSq < minSq) minSq = dSq;
        }
        const dist = Math.sqrt(minSq);
        if (dist < half + aa) {
          const cov = Math.min(1, Math.max(0, (half + aa - dist) / (2 * aa)));
          blendOverOpaqueBg(buf, (y * size + x) * 4, r, g, b, cov * baseA);
        }
      }
    }
  }

  // 3. Amber Crown / Keystone Diamond (points="40,10 46.5,18.5 40,27 33.5,18.5")
  const dCx = 40, dCy = 18.5, rx = 6.5, ry = 8.5, hyp = Math.hypot(rx, ry);
  const dx0 = Math.max(0, toPx(dCx - rx - 2.5));
  const dx1 = Math.min(size - 1, toPx(dCx + rx + 2.5));
  const dy0 = Math.max(0, toPx(dCy - ry - 2.5));
  const dy1 = Math.min(size - 1, toPx(dCy + ry + 2.5));

  for (let y = dy0; y <= dy1; y++) {
    const sy = toSvg(y + 0.5);
    for (let x = dx0; x <= dx1; x++) {
      const sx = toSvg(x + 0.5);
      const sd = (Math.abs(sx - dCx) * ry + Math.abs(sy - dCy) * rx - rx * ry) / hyp;
      const idx = (y * size + x) * 4;
      if (sd < aa) {
        const fillCov = Math.min(1, Math.max(0, (aa - sd) / (2 * aa)));
        blendOverOpaqueBg(buf, idx, 245, 158, 11, fillCov); // #F59E0B
      }
      const edgeDist = Math.abs(sd);
      if (edgeDist < 0.9 + aa) {
        const strokeCov = Math.min(1, Math.max(0, (0.9 + aa - edgeDist) / (2 * aa)));
        blendOverOpaqueBg(buf, idx, 22, 24, 29, strokeCov); // #16181D outline
      }
    }
  }

  return encodePng(size, buf);
}

const png192 = renderCanonicalPng(192);
const png512 = renderCanonicalPng(512);
const pngMaskable512 = renderCanonicalPng(512, { maskable: true });
const pngApple180 = renderCanonicalPng(180, { fullBleed: true });

// Write both versioned v202 URLs (busts OS/browser shortcut & splash caches) and legacy paths
for (const [fname, data] of [
  ['icon-v202-icon-192.png', png192],
  ['icon-v202-icon-512.png', png512],
  ['icon-v202-icon-maskable-512.png', pngMaskable512],
  ['apple-touch-icon-v202-180.png', pngApple180],
  ['icon-192.png', png192],
  ['icon-512.png', png512],
  ['icon-maskable-512.png', pngMaskable512],
  ['apple-touch-icon-180.png', pngApple180]
]) {
  fs.writeFileSync(path.join(assetsDir, fname), data);
}

console.log('Generated canonical Splice emblem SVG + cache-busted v202 PNG icons in /assets/');