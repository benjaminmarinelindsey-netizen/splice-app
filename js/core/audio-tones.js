/**
 * Splice™ v28.5.0 — Zero-Asset Procedural Acoustic Micro-Tones (Tier 1 Core)
 * Synthesizes soft marimba/chime feedback via Web Audio API with zero downloaded audio files.
 * Honors user mute preference and prefers-reduced-motion.
 */

const MUTE_KEY = 'splice_v285_audio_muted';
let _ctx = null;

export function isAudioTonesMuted() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return true;
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return true;
  }
}

export function setAudioTonesMuted(muted) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {}
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!_ctx) _ctx = new Ctor();
  if (_ctx.state === 'suspended') _ctx.resume().catch(() => {});
  return _ctx;
}

function playNote(freq, startOffset, duration, peakGain = 0.045) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMicroTone(kind = 'tap') {
  if (isAudioTonesMuted()) return false;
  try {
    if (kind === 'complete') {
      playNote(523.25, 0, 0.14, 0.04);      // C5
      playNote(659.25, 0.08, 0.22, 0.045);  // E5
    } else if (kind === 'nudge') {
      playNote(392.0, 0, 0.16, 0.035);      // G4 soft wooden tap
    } else {
      playNote(440.0, 0, 0.09, 0.03);       // A4 gentle marimba tap
    }
    return true;
  } catch {
    return false;
  }
}
