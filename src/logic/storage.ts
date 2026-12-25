import type { DecisionsByShift, ShiftData, ShiftDecisions } from '../types';

const ACTIVE_SHIFT_KEY = 'ccnd_active_shift_v1';
const DECISIONS_KEY = 'ccnd_decisions_by_shift_v1';

export function loadActiveShift(): ShiftData | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_SHIFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ShiftData;
    if (!parsed || typeof parsed.shift_id !== 'string' || !Array.isArray(parsed.fridges)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveShift(shift: ShiftData): void {
  try {
    window.localStorage.setItem(ACTIVE_SHIFT_KEY, JSON.stringify(shift));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAllDecisions(): DecisionsByShift {
  try {
    const raw = window.localStorage.getItem(DECISIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as DecisionsByShift;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveDecisionsForShift(shiftId: string, decisions: ShiftDecisions): void {
  try {
    const all = loadAllDecisions();
    all[shiftId] = decisions;
    window.localStorage.setItem(DECISIONS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
}
