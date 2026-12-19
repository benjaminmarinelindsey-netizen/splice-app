/**
 * Splice™ v26.0 — Finite State Machines & Offline Mutation Honesty (js/core/state-machines.js)
 * Class A (personal/idempotent): immediate optimistic commit.
 * Class B (shared scarce slots & benevolence): returns "Hold pending signal" when offline.
 */

export const MUTATION_CLASS = Object.freeze({
  A_OPTIMISTIC: 'CLASS_A_OPTIMISTIC',
  B_SCARCE_SLOT: 'CLASS_B_SCARCE_SLOT'
});

export const CARE_REQUEST_STATES = Object.freeze({
  open:           ['claimed', 'pending_signal', 'paused', 'resolved', 'archived'],
  pending_signal: ['open', 'claimed', 'filled_elsewhere'],
  claimed:        ['in_progress', 'open', 'completed'],
  in_progress:    ['completed', 'open'],
  paused:         ['open', 'archived'],
  completed:      ['archived'],
  resolved:       ['archived'],
  filled_elsewhere: ['open', 'archived'],
  archived:       []
});

export const STOP_STATES = Object.freeze({
  scheduled:      ['active_window', 'released', 'cancelled'],
  active_window:  ['dropped_off', 'released', 'cancelled'],
  dropped_off:    ['purged_address'],
  released:       ['scheduled'],
  cancelled:      [],
  purged_address: []
});

export function canTransition(table, fromState, toState) {
  const allowed = table[fromState];
  if (!Array.isArray(allowed)) return false;
  return allowed.includes(toState);
}

export function transitionOrThrow(table, fromState, toState, machineName = 'state') {
  if (!canTransition(table, fromState, toState)) {
    throw new Error(`SP-STATE-01: Invalid ${machineName} transition (${fromState} -> ${toState})`);
  }
  return toState;
}

/**
 * Resolves the UI status for a mutation without lying about offline scarce-slot claims.
 */
export function resolveWriteOutcome({
  mutationClass = MUTATION_CLASS.A_OPTIMISTIC,
  isOnline = (typeof navigator === 'undefined' ? true : navigator.onLine !== false)
} = {}) {
  if (mutationClass === MUTATION_CLASS.B_SCARCE_SLOT && !isOnline) {
    return {
      ok: true,
      committed: false,
      state: 'pending_signal',
      badgeLabel: 'Hold pending signal',
      message: 'Saved on your device — we will confirm this spot once signal returns.'
    };
  }
  return {
    ok: true,
    committed: true,
    state: 'confirmed',
    badgeLabel: 'Confirmed',
    message: ''
  };
}