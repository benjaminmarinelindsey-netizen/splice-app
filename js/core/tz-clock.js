/**
 * Splice™ v26.0 — Safe IANA Wall-Clock Helper (js/core/tz-clock.js)
 * Backed by universally supported Intl.DateTimeFormat (no unguarded client Temporal calls).
 * Avoids raw 86400000ms DST drift bugs on Quiet Hours, Overnight Vigils, and Multi-Service Sundays.
 */

let customNowFn = null;

export function setClockProvider(fn) {
  customNowFn = typeof fn === 'function' ? fn : null;
}

export function resetClockProvider() {
  customNowFn = null;
}

export function nowMs() {
  return customNowFn ? Number(customNowFn()) : Date.now();
}

export function nowDate() {
  return new Date(nowMs());
}

export function resolveTimeZone(tz) {
  const candidate = tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: candidate });
    return candidate;
  } catch {
    return 'UTC';
  }
}

export function getWallParts(dateInput = nowDate(), tz) {
  const timeZone = resolveTimeZone(tz);
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(d);

  const map = Object.create(null);
  for (const p of parts) map[p.type] = p.value;
  return {
    timeZone,
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: map.weekday,
    hour: Number(map.hour) === 24 ? 0 : Number(map.hour),
    minute: Number(map.minute)
  };
}

export function isWithinQuietHours(quietStartHour = 21, quietEndHour = 9, tz, dateInput = nowDate()) {
  const { hour } = getWallParts(dateInput, tz);
  if (quietStartHour === quietEndHour) return false;
  if (quietStartHour < quietEndHour) {
    return hour >= quietStartHour && hour < quietEndHour;
  }
  return hour >= quietStartHour || hour < quietEndHour;
}

export function formatWallTime(dateInput = nowDate(), tz, locale = 'en-US') {
  const timeZone = resolveTimeZone(tz);
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit'
  }).format(d);
}