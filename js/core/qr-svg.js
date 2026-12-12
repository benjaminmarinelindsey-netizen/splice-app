/**
 * Splice\u2122 v23.1.0 \u2014 Pure Offline ISO/IEC 18004 QR Code Matrix & SVG Renderer
 * Supports Versions 1..6 (Byte Mode UTF-8 up to 134 bytes, EC Level M & L, 8-Mask Penalty Evaluation).
 * Zero dependencies, zero innerHTML, zero inline styles, works offline & in headless Node E2E.
 */
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11D;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

export function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

export function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

export function rsComputeRemainder(dataBytes, degree) {
  const poly = rsGeneratorPoly(degree);
  const rem = new Uint8Array(degree);
  for (let k = 0; k < dataBytes.length; k++) {
    const factor = dataBytes[k] ^ rem[0];
    for (let i = 0; i < degree - 1; i++) rem[i] = rem[i + 1];
    rem[degree - 1] = 0;
    if (factor !== 0) {
      for (let i = 0; i < degree; i++) {
        rem[i] ^= gfMul(poly[i + 1], factor);
      }
    }
  }
  return Array.from(rem);
}

export function rsVerifySyndromeZero(codewordBlock, degree) {
  for (let r = 0; r < degree; r++) {
    const root = GF_EXP[r];
    let acc = 0;
    for (const byte of codewordBlock) {
      acc = gfMul(acc, root) ^ byte;
    }
    if (acc !== 0) return false;
  }
  return true;
}

// Uniform-block specs across Versions 1..6 (Level M preferred for 15% print smudge recovery; Level L fallback up to 134 bytes)
const QR_SPECS = Object.freeze([
  { version: 1, ecBits: 0, level: "M", totalData: 16, ecPerBlock: 10, blocks: 1, dataPerBlock: 16 },
  { version: 2, ecBits: 0, level: "M", totalData: 28, ecPerBlock: 16, blocks: 1, dataPerBlock: 28 },
  { version: 3, ecBits: 0, level: "M", totalData: 44, ecPerBlock: 26, blocks: 1, dataPerBlock: 44 },
  { version: 4, ecBits: 0, level: "M", totalData: 64, ecPerBlock: 18, blocks: 2, dataPerBlock: 32 },
  { version: 5, ecBits: 0, level: "M", totalData: 86, ecPerBlock: 24, blocks: 2, dataPerBlock: 43 },
  { version: 6, ecBits: 0, level: "M", totalData: 108, ecPerBlock: 16, blocks: 4, dataPerBlock: 27 },
  { version: 6, ecBits: 1, level: "L", totalData: 136, ecPerBlock: 18, blocks: 2, dataPerBlock: 68 }
]);

function maskTest(maskId, x, y) {
  switch (maskId) {
    case 0: return (y + x) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (y + x) % 3 === 0;
    case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5: return ((y * x) % 2 + (y * x) % 3) === 0;
    case 6: return (((y * x) % 2 + (y * x) % 3) % 2) === 0;
    default: return (((y + x) % 2 + (y * x) % 3) % 2) === 0;
  }
}

function computeFormatWord(ecBits, maskId) {
  const data5 = ((ecBits & 3) << 3) | (maskId & 7);
  let rem = data5 << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= (0x537 << (i - 10));
  }
  return (((data5 << 10) | rem) ^ 0x5412) & 0x7FFF;
}

function computePenalty(modules, size) {
  let penalty = 0;
  let darkCount = 0;
  for (let y = 0; y < size; y++) {
    let runColor = modules[y][0];
    let runLen = 1;
    if (runColor) darkCount += 1;
    for (let x = 1; x < size; x++) {
      const c = modules[y][x];
      if (c) darkCount += 1;
      if (c === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = c; runLen = 1;
      }
    }
  }
  for (let x = 0; x < size; x++) {
    let runColor = modules[0][x];
    let runLen = 1;
    for (let y = 1; y < size; y++) {
      const c = modules[y][x];
      if (c === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = c; runLen = 1;
      }
    }
  }
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y][x];
      if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) penalty += 3;
    }
  }
  const total = size * size;
  const k = Math.ceil(Math.abs(darkCount * 20 - total * 10) / total) - 1;
  if (k > 0) penalty += k * 10;
  return penalty;
}

export function encodeQrMatrix(rawText = "") {
  const cleanText = String(rawText || "https://www.splicetogether.com/").slice(0, 134);
  const utf8 = Array.from(new TextEncoder().encode(cleanText)).slice(0, 134);
  const spec = QR_SPECS.find(s => utf8.length + 2 <= s.totalData) || QR_SPECS[QR_SPECS.length - 1];
  const bytes = utf8.slice(0, spec.totalData - 2);

  // 1. Pack Byte-Mode Bitstream (0100 + 8-bit length + payload + terminator + 0xEC/0x11 pad)
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  const capacityBits = spec.totalData * 8;
  const termLen = Math.min(4, capacityBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCodewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    dataCodewords.push(byte);
  }
  let padToggle = 0;
  while (dataCodewords.length < spec.totalData) {
    dataCodewords.push(padToggle % 2 === 0 ? 0xEC : 0x11);
    padToggle += 1;
  }

  // 2. Compute Reed-Solomon EC Blocks & Interleave
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < spec.blocks; b++) {
    const slice = dataCodewords.slice(b * spec.dataPerBlock, (b + 1) * spec.dataPerBlock);
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeRemainder(slice, spec.ecPerBlock));
  }
  const finalCodewords = [];
  for (let i = 0; i < spec.dataPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) finalCodewords.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) finalCodewords.push(ecBlocks[b][i]);
  }

  // 3. Build Function Pattern Grid (size = 17 + 4 * version)
  const size = 17 + 4 * spec.version;
  const baseModules = Array.from({ length: size }, () => new Array(size).fill(false));
  const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));
  const setFunc = (x, y, dark) => {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    baseModules[y][x] = Boolean(dark);
    isFunc[y][x] = true;
  };

  // Timing lines
  for (let i = 0; i < size; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }
  // Three 7x7 Finders + 1-module white separators
  const drawFinder = (ox, oy) => {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const isSep = dx === -1 || dx === 7 || dy === -1 || dy === 7;
        const dist = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        setFunc(ox + dx, oy + dy, !isSep && dist !== 2);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  // 5x5 Alignment Pattern for Versions 2..6 at (size - 7, size - 7)
  if (spec.version >= 2) {
    const cx = size - 7;
    const cy = size - 7;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        setFunc(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }

  // Always-dark module & Format-Info reserved slots
  setFunc(8, size - 8, true);
  const writeFormat = (grid, markFunc, format15) => {
    const bit = i => ((format15 >>> i) & 1) !== 0;
    const put = (x, y, val) => { grid[y][x] = val; if (markFunc) isFunc[y][x] = true; };
    for (let i = 0; i <= 5; i++) put(8, i, bit(i));
    put(8, 7, bit(6));
    put(8, 8, bit(7));
    put(7, 8, bit(8));
    for (let i = 9; i <= 14; i++) put(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) put(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) put(8, size - 15 + i, bit(i));
  };
  writeFormat(baseModules, true, 0);

  // 4. Zig-Zag Codeword Placement
  let bitCursor = 0;
  const totalStreamBits = finalCodewords.length * 8;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      const y = upward ? (size - 1 - vert) : vert;
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        if (!isFunc[y][x]) {
          let dark = false;
          if (bitCursor < totalStreamBits) {
            dark = ((finalCodewords[bitCursor >>> 3] >>> (7 - (bitCursor & 7))) & 1) !== 0;
            bitCursor += 1;
          }
          baseModules[y][x] = dark;
        }
      }
    }
    upward = !upward;
  }

  // 5. Evaluate All 8 Masks & Pick Minimum ISO Penalty
  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestGrid = null;
  for (let m = 0; m < 8; m++) {
    const trial = baseModules.map((row, y) => row.map((cell, x) => (!isFunc[y][x] && maskTest(m, x, y)) ? !cell : cell));
    writeFormat(trial, false, computeFormatWord(spec.ecBits, m));
    const p = computePenalty(trial, size);
    if (p < bestPenalty) {
      bestPenalty = p; bestMask = m; bestGrid = trial;
    }
  }

  return {
    version: spec.version,
    level: spec.level,
    mask: bestMask,
    size,
    modules: bestGrid,
    dataBlocks,
    ecBlocks,
    ecPerBlock: spec.ecPerBlock
  };
}

export function buildQrSvgPath(matrix) {
  const { size, modules } = matrix;
  const parts = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y][x]) {
        parts.push("M" + (x + 2) + "," + (y + 2) + "h1v1h-1z");
      }
    }
  }
  return parts.join("");
}

export function createQrCodeSvgNode(text, { pixelSize = 156, label = "Scan QR code with phone camera" } = {}) {
  const matrix = encodeQrMatrix(text);
  const viewSize = matrix.size + 4;
  const mkSvg = tag => (typeof document !== "undefined" && typeof document.createElementNS === "function")
    ? document.createElementNS("http://www.w3.org/2000/svg", tag)
    : document.createElement(tag);

  const svg = mkSvg("svg");
  svg.setAttribute("viewBox", "0 0 " + viewSize + " " + viewSize);
  svg.setAttribute("width", String(pixelSize));
  svg.setAttribute("height", String(pixelSize));
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  svg.setAttribute("class", "qr-svg-matrix");

  const bg = mkSvg("rect");
  bg.setAttribute("width", String(viewSize));
  bg.setAttribute("height", String(viewSize));
  bg.setAttribute("rx", "1.5");
  bg.setAttribute("fill", "#ffffff");
  svg.appendChild(bg);

  const fg = mkSvg("path");
  fg.setAttribute("d", buildQrSvgPath(matrix));
  fg.setAttribute("fill", "#111815");
  svg.appendChild(fg);
  return svg;
}

export function createQrCodeCardBlock(url, caption = "Point any phone camera here \u2014 opens immediately with zero app download") {
  const wrap = document.createElement("div");
  wrap.className = "qr-card-callout";
  wrap.appendChild(createQrCodeSvgNode(url, { pixelSize: 152, label: "QR code for " + url }));
  const meta = document.createElement("div");
  meta.className = "qr-card-meta";
  const cap = document.createElement("strong");
  cap.textContent = caption;
  const linkLine = document.createElement("span");
  linkLine.className = "muted qr-url-line";
  linkLine.textContent = String(url || "");
  meta.appendChild(cap);
  meta.appendChild(linkLine);
  wrap.appendChild(meta);
  return wrap;
}
