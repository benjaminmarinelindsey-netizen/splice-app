/**
 * Splice™ v19.8 — Global Notification Budget & Anti-Fatigue Governor (Tier 2 Service)
 * Strictly imports from ../core/* only (acyclic 3-tier rule).
 */

import { state, getConfig, getTenant } from '../core/state.js';
import { evaluateNotificationGate, recordTopicPing } from '../core/notify-gate.js';

export const DEFAULT_MAX_ROUTINE_NUDGES_PER_WEEK = 2;
export const BACKUP_CALLOUT_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 1 callout per team per service window

const routineNudgeLog = new Map();
const backupCalloutLog = new Map();
let stormSuppressionActive = false;

export function setStormSuppression(active) {
  stormSuppressionActive = Boolean(active);
}

export function isStormSuppressionActive() {
  return Boolean(stormSuppressionActive || getConfig().resilienceHubOpen);
}

export function getWeeklyNudgeCount(memberId = state.memberHash, nowMs = Date.now()) {
  const key = String(memberId || 'member_local');
  const cutoff = nowMs - 7 * 24 * 60 * 60 * 1000;
  const recent = (routineNudgeLog.get(key) || []).filter(ts => ts >= cutoff);
  routineNudgeLog.set(key, recent);
  return recent.length;
}

export function recordRoutineNudge(memberId = state.memberHash, topicKey = 'general', nowMs = Date.now()) {
  const key = String(memberId || 'member_local');
  const cutoff = nowMs - 7 * 24 * 60 * 60 * 1000;
  const recent = (routineNudgeLog.get(key) || []).filter(ts => ts >= cutoff);
  recent.push(nowMs);
  routineNudgeLog.set(key, recent);
  recordTopicPing(topicKey, nowMs);
  return recent.length;
}

export function canSendBackupCallout(teamKey, nowMs = Date.now()) {
  const key = String(teamKey || 'general_team').toLowerCase();
  const lastMs = backupCalloutLog.get(key) || 0;
  const remainingMs = lastMs + BACKUP_CALLOUT_COOLDOWN_MS - nowMs;
  if (remainingMs > 0) {
    return {
      allow: false,
      reason: 'service_window_cooldown',
      retryInMins: Math.ceil(remainingMs / 60000)
    };
  }
  return { allow: true, reason: null, retryInMins: 0 };
}

export function recordBackupCallout(teamKey, nowMs = Date.now()) {
  const key = String(teamKey || 'general_team').toLowerCase();
  backupCalloutLog.set(key, nowMs);
}

export function evaluateOutboundNudge({
  category = 'care',
  topicKey = 'general',
  senderId = '',
  recipientId = state.memberHash,
  isEmergencyRollCall = false,
  isPastorOnCall = false,
  isRoutine = true,
  profile = state.profile,
  now = new Date()
} = {}) {
  const gate = evaluateNotificationGate({
    category,
    topicKey,
    senderId,
    recipientId,
    isEmergencyRollCall,
    isPastorOnCall,
    profile,
    now
  });
  if (!gate.allow) return gate;

  const urgent = Boolean(isEmergencyRollCall || isPastorOnCall || !isRoutine);

  // Suppress routine nudges during active storm/resilience-hub emergencies
  if (!urgent && isStormSuppressionActive()) {
    return {
      allow: false,
      reason: 'storm_mode_suppression',
      maskedReason: 'deferred'
    };
  }

  // Enforce per-member weekly routine nudge budget (default max 2/week)
  if (!urgent) {
    const weeklyCap = Math.max(
      1,
      Number(profile?.maxRoutineNudgesPerWeek ?? DEFAULT_MAX_ROUTINE_NUDGES_PER_WEEK)
    );
    const sentThisWeek = getWeeklyNudgeCount(recipientId, now.getTime());
    if (sentThisWeek >= weeklyCap) {
      return {
        allow: false,
        reason: 'weekly_nudge_cap_reached',
        maskedReason: 'paced',
        sentThisWeek,
        weeklyCap
      };
    }
  }

  return { allow: true, reason: null, maskedReason: null, bucket: gate.bucket };
}

export function formatTcpaDisclosure(churchName = getTenant().name) {
  return `${churchName}: Reply STOP to opt out.`;
}