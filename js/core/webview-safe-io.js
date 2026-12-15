/**
 * Splice™ v24.1.0 — Hostile-WebView & Embedded Church-App Safe IO Primitives
 * Solves WKWebView / Android WebView failures on data: downloads, async clipboard, window.print(), and file capture.
 * Tier-1 Core Module (imports strictly from ./dom.js — Gate 6 DAG & Gate 2 zero-inline-style compliant).
 */
import { el, showToast } from './dom.js';

export function isEmbeddedOrInAppWebView() {
  if (typeof window === 'undefined') return false;
  let inFrame = false;
  try { inFrame = window.self !== window.top; } catch { inFrame = true; }
  const ua = String(navigator?.userAgent || '');
  const inAppUa = /\b(?:FBAN|FBAV|Instagram|Line\/|MicroMessenger|wv\)|WebView)\b/i.test(ua);
  return inFrame || inAppUa;
}

export async function copyTextReliable(rawText, { toastMsg = 'Copied to clipboard ✓', fallbackHost = null } = {}) {
  const text = String(rawText ?? '');
  if (!text) return { ok: false, method: 'empty' };

  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      if (toastMsg) showToast(toastMsg);
      return { ok: true, method: 'clipboard_api' };
    } catch { /* fall through to sync textarea + visible tap-hold pill */ }
  }

  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.className = 'sr-only-copy-buffer';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const copied = document.execCommand('copy');
      ta.remove();
      if (copied) {
        if (toastMsg) showToast(toastMsg);
        return { ok: true, method: 'exec_command' };
      }
    } catch { /* fall through to visible tap-hold fallback */ }

    const target = fallbackHost || document.getElementById('toastStack') || document.body;
    if (target) {
      const box = el('input', {
        class: 'input block-gap-sm',
        readonly: true,
        value: text,
        'aria-label': 'Tap and hold to copy'
      });
      target.appendChild(box);
      try { box.focus(); box.select(); } catch {}
      showToast('Tap & hold the highlighted box to copy.');
      setTimeout(() => { if (box.isConnected) box.remove(); }, 14000);
    }
  }
  return { ok: false, method: 'manual_select' };
}

export async function shareOrDownloadSvgAsPng(svgString, {
  filename = 'splice-card.png',
  title = 'Splice Hospitality Card',
  width = 1280,
  height = 720,
  previewHost = null
} = {}) {
  if (typeof document === 'undefined' || !svgString) return { ok: false };
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const pngBlob = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(null); return; }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(b => resolve(b), 'image/png');
      };
      img.onerror = () => resolve(null);
      img.src = svgUrl;
    });

    if (pngBlob) {
      const safePngName = filename.replace(/\.svg$/i, '') + (filename.endsWith('.png') ? '' : '.png');
      if (typeof File === 'function' && typeof navigator?.share === 'function') {
        const file = new File([pngBlob], safePngName, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title });
            return { ok: true, method: 'native_file_share' };
          } catch (e) {
            if (e && e.name === 'AbortError') return { ok: false, method: 'cancelled' };
          }
        }
      }

      if (!isEmbeddedOrInAppWebView()) {
        const dlUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement('a');
        a.href = dlUrl;
        a.download = safePngName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(dlUrl), 4000);
        showToast('Saved high-resolution PNG image ✓');
        return { ok: true, method: 'png_download' };
      }

      if (previewHost) {
        const inlineUrl = URL.createObjectURL(pngBlob);
        previewHost.appendChild(el('div', { class: 'notice-bar block-gap-sm' }, [
          el('p', { text: 'Press & hold the card image below to Save to Photos or Share:' }),
          el('img', { class: 'postcard-svg-preview block-gap-sm', src: inlineUrl, alt: title })
        ]));
        return { ok: true, method: 'inline_longpress' };
      }
    }
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
  return { ok: false };
}

export function printSafeOrOpenTopWindow() {
  if (typeof window === 'undefined') return;
  let embedded = false;
  try { embedded = window.self !== window.top; } catch { embedded = true; }
  if (embedded) {
    const u = new URL(window.location.href);
    u.searchParams.delete('embed');
    u.searchParams.set('autoprint', '1');
    window.open(u.toString(), '_blank', 'noopener');
    showToast('Opened printable view in your system browser ✓');
    return;
  }
  window.print();
}

export function createSafePhotoInput({ accept = 'image/jpeg,image/png,image/webp', ariaLabel = 'Choose photo' } = {}) {
  const attrs = { type: 'file', accept, 'aria-label': ariaLabel };
  // Never attach capture= inside embedded iOS WKWebView hosts (prevents host crash if NSCameraUsageDescription is omitted)
  return el('input', attrs);
}