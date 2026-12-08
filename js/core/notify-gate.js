/**
 * Splice™ v19.8 — Unified 50-State Notification & Pace Gate (notify-gate.js)
 * Enforces:
 * 1. Zero commercial/fundraising solicitation texts (PA Act 47 / state mini-TCPA)
 * 2. Cross-campus Safety Separation (F-052) with neutral masking
 * 3. FCC Nov 25, 2026 TCPA 3-category opt-outs, 7 revocation keywords & immediate honoring
 * 4. 50-state high-water-mark quiet hours (9:00 AM – 8:00 PM IANA local time)
 *    plus personal shift-worker/nap quiet window
 * 5. Mini-TCPA max 3 non-emergency texts per 24 hours per topic
 * 6. Alert Diet, Quiet Week / Season Off, and Pace Cap (F-053)
 */

import { state, getConfig } from './state.js';
import { isSafetySeparated } from './bus.js';

export const SAFE_QUIET_START_HOUR = 20; // 8:00 PM recipient local time (FL/OK/MD/OR floor)
export const SAFE_QUIET_END_HOUR = 9;    // 9:00 AM recipient local time (CT floor)
export const MAX_NON_EMERGENCY_PER_24H = 3;

export const TCPA_REVOCATION_KEYWORDS = [
  'stop',
  'quit',
  'end',
  'revoke',
  'opt out',
  'optout',
  'cancel',
  'unsubscribe'
];

export const TCPA_CONSENT_BUCKETS = ['events_tables', 'serving_shifts', 'weather_urgent'];

const topicLog = new Map();

export function mapCategoryToTcpaBucket(category) {
  const c = String(category || 'care').toLowerCase();
  if (c === 'emergency' || c === 'weather' || c === 'storm' || c === 'weather_urgent' || c === 'crisis') {
    return 'weather_urgent';
  }
  if (c === 'shifts' || c === 'serving' || c === 'serving_shifts' || c === 'backup_helper' || c === 'care') {
    return 'serving_shifts';
  }
  return 'events_tables';
}

export function isTcpaRevocationKeyword(text) {
  const normalized = String(text || '').trim().toLowerCase().replace(/[.!?]+$/g, '');
  if (!normalized) return false;
  if (normalized === 'stop all') return true;
  return TCPA_REVOCATION_KEYWORDS.includes(normalized);
}

export function applyImmediateRevocation(bucketOrAll = 'all', profile = state.profile) {
  if (!profile) return;
  if (!profile.smsOptOuts) {
    profile.smsOptOuts = { global: false, emergency: false, care: false, digest: false, shifts: false };
  }
  if (!profile.smsConsentCategories) {
    profile.smsConsentCategories = { events_tables: true, serving_shifts: true, weather_urgent: true };
  }

  const target = String(bucketOrAll || 'all').toLowerCase();
  if (target === 'all' || target === 'global') {
    profile.smsOptOuts.global = true;
    profile.smsConsentCategories.events_tables = false;
    profile.smsConsentCategories.serving_shifts = false;
    profile.smsConsentCategories.weather_urgent = false;
    return;
  }

  const bucket = TCPA_CONSENT_BUCKETS.includes(target) ? target : mapCategoryToTcpaBucket(target);
  profile.smsConsentCategories[bucket] = false;
  if (bucket === 'weather_urgent') profile.smsOptOuts.emergency = true;
  if (bucket === 'serving_shifts') {
    profile.smsOptOuts.shifts = true;
    profile.smsOptOuts.care = true;
  }
  if (bucket === 'events_tables') profile.smsOptOuts.digest = true;
}

export function getLocalHour(timeZone, now = new Date()) {
  const tz = timeZone || state.profile?.timezone || getConfig().timezone || 'America/Chicago';
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      hour12: false
    }).formatToParts(now);
    const h = Number(parts.find(p => p.type === 'hour')?.value);
    return Number.isFinite(h) ? (h === 24 ? 0 : h) : now.getHours();
  } catch {
    return now.getHours();
  }
}

export function isHourInWindow(hour, startHour, endHour) {
  const h = ((Number(hour) % 24) + 24) % 24;
  const s = ((Number(startHour) % 24) + 24) % 24;
  const e = ((Number(endHour) % 24) + 24) % 24;
  if (s === e) return false;
  if (s > e) return h >= s || h < e; // crosses midnight (e.g. 20 -> 9)
  return h >= s && h < e;            // daytime window (e.g. 8 -> 16 night-shift nurse)
}

export function isWithinQuietWindow({ timeZone, personalQuietWindow, now = new Date() } = {}) {
  const hour = getLocalHour(timeZone, now);
  if (isHourInWindow(hour, SAFE_QUIET_START_HOUR, SAFE_QUIET_END_HOUR)) {
    return { quiet: true, reason: 'statutory_quiet_hours', localHour: hour };
  }
  const pq = personalQuietWindow || state.profile?.personalQuietWindow;
  if (pq && pq.enabled && isHourInWindow(hour, pq.startHour, pq.endHour)) {
    return { quiet: true, reason: 'personal_quiet_window', localHour: hour };
  }
  return { quiet: false, reason: null, localHour: hour };
}

export function recordTopicPing(topicKey, nowMs = Date.now()) {
  const key = String(topicKey || 'general');
  const cutoff = nowMs - 24 * 60 * 60 * 1000;
  const recent = (topicLog.get(key) || []).filter(ts => ts >= cutoff);
  recent.push(nowMs);
  topicLog.set(key, recent);
  return recent.length;
}

export function getTopicCount24h(topicKey, nowMs = Date.now()) {
  const key = String(topicKey || 'general');
  const cutoff = nowMs - 24 * 60 * 60 * 1000;
  return (topicLog.get(key) || []).filter(ts => ts >= cutoff).length;
}

export function checkPaceEligibility({ profile = state.profile, now = new Date() } = {}) {
  if (state.quietWeek) {
    return { eligible: false, reason: 'quiet_week_active' };
  }
  if (profile?.seasonOffUntil) {
    const until = Date.parse(profile.seasonOffUntil);
    if (!Number.isNaN(until) && until > now.getTime()) {
      return { eligible: false, reason: 'season_off_active' };
    }
  }
  const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(now);
  if (profile?.sabbathDay && profile.sabbathDay.toLowerCase() === dayName.toLowerCase()) {
    return { eligible: false, reason: 'sabbath_day' };
  }
  const cap = Math.max(1, Number(profile?.monthlyCap || 2));
  const cutoff = now.getTime() - 30 * 86400000;
  const recentCount = (Array.isArray(profile?.servedTimestamps) ? profile.servedTimestamps : [])
    .filter(ts => ts >= cutoff).length;
  if (recentCount >= cap) {
    return { eligible: false, reason: 'monthly_pace_cap_reached', recentCount, cap };
  }
  return { eligible: true, reason: null, recentCount, cap };
}

export function evaluateNotificationGate({
  category = 'care',
  topicKey = 'general',
  senderId = '',
  recipientId = '',
  isEmergencyRollCall = false,
  isPastorOnCall = false,
  profile = state.profile,
  now = new Date()
} = {}) {
  // 1. Hard ban on commercial/fundraising solicitation texts (50-state Mini-TCPA / PA Act 47)
  if (category === 'solicitation' || category === 'fundraising' || category === 'marketing') {
    return { allow: false, reason: 'solicitation_prohibited', maskedReason: 'blocked' };
  }

  // 2. Cross-campus Safety Separation (F-052) with neutral masking
  if (senderId && recipientId && isSafetySeparated(senderId, recipientId)) {
    return { allow: false, reason: 'safety_separated', maskedReason: 'unavailable' };
  }

  // 3. FCC Nov 25, 2026 TCPA global STOP ALL & independent 3-category opt-outs
  const optOuts = profile?.smsOptOuts || {};
  const consent = profile?.smsConsentCategories || {};
  const bucket = mapCategoryToTcpaBucket(category);
  if (optOuts.global || optOuts[category] || consent[bucket] === false) {
    return { allow: false, reason: 'tcpa_opted_out', maskedReason: 'opted_out', bucket };
  }

  const bypassRoutineGates = Boolean(isEmergencyRollCall || isPastorOnCall);

  // 4. Alert Diet & Quiet Week / Season Off
  if (!bypassRoutineGates) {
    const diet = profile?.alertDiet || 'weekly';
    if (diet === 'browse') return { allow: false, reason: 'alert_diet_browse', maskedReason: 'paused' };
    if (diet === 'critical' && bucket !== 'weather_urgent') {
      return { allow: false, reason: 'alert_diet_critical_only', maskedReason: 'paused' };
    }
    if (state.quietWeek) return { allow: false, reason: 'quiet_week_active', maskedReason: 'paused' };
    if (profile?.seasonOffUntil) {
      const until = Date.parse(profile.seasonOffUntil);
      if (!Number.isNaN(until) && until > now.getTime()) {
        return { allow: false, reason: 'season_off_active', maskedReason: 'paused' };
      }
    }
  }

  // 5. 50-State Quiet Hours (9:00 AM – 8:00 PM local) + Personal Shift/Nap Window
  if (!bypassRoutineGates) {
    const qCheck = isWithinQuietWindow({
      timeZone: profile?.timezone,
      personalQuietWindow: profile?.personalQuietWindow,
      now
    });
    if (qCheck.quiet) {
      return { allow: false, reason: qCheck.reason, deferUntilLocalHour: SAFE_QUIET_END_HOUR, maskedReason: 'quiet_hours' };
    }
  }

  // 6. Mini-TCPA max 3 non-emergency pings per 24 hours per topic
  if (!bypassRoutineGates && getTopicCount24h(topicKey, now.getTime()) >= MAX_NON_EMERGENCY_PER_24H) {
    return { allow: false, reason: 'topic_24h_cap_reached', maskedReason: 'rate_limited' };
  }

  return { allow: true, reason: null, maskedReason: null, bucket };
}