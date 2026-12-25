import type { EvaluatedFridge, Fridge, ReadingSlot, ShiftData, Status } from '../types';

const BDT_OFFSET_MS = 6 * 60 * 60 * 1000;
const FIFTEEN_MIN_MS = 15 * 60 * 1000;

export const STATUS_PRIORITY: Record<Status, number> = {
  'Act now': 0,
  'No signal': 1,
  'Watch': 2,
  'Safe': 3,
};

export function formatTemp(value: number): string {
  return `${value.toFixed(1)} °C`;
}

/**
 * Computes the 9 reading slot times in Bangladesh time (+06:00), oldest first,
 * 15 minutes apart, ending at `asOf`. Never uses the device clock or timezone.
 */
export function computeSlotTimesBdt(asOf: string): string[] {
  const asOfMs = Date.parse(asOf);
  const times: string[] = [];

  for (let i = 0; i < 9; i++) {
    const slotUtcMs = asOfMs - (8 - i) * FIFTEEN_MIN_MS;
    const bdt = new Date(slotUtcMs + BDT_OFFSET_MS);
    const hh = String(bdt.getUTCHours()).padStart(2, '0');
    const mm = String(bdt.getUTCMinutes()).padStart(2, '0');
    times.push(`${hh}:${mm}`);
  }

  return times;
}

/**
 * Formats `as_of` in Bangladesh time (+06:00) for display in the header.
 */
export function formatAsOfBdt(asOf: string): string {
  const asOfMs = Date.parse(asOf);
  if (Number.isNaN(asOfMs)) return asOf;
  const bdt = new Date(asOfMs + BDT_OFFSET_MS);
  const yyyy = bdt.getUTCFullYear();
  const mon = String(bdt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(bdt.getUTCDate()).padStart(2, '0');
  const hh = String(bdt.getUTCHours()).padStart(2, '0');
  const mm = String(bdt.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mon}-${dd} ${hh}:${mm} (+06:00)`;
}

/**
 * Evaluates a single fridge using the strict top-to-bottom rules from Section 3:
 * 1. Act now: any available reading <= 0.0, OR three most recent available readings all > 8.0.
 * 2. No signal: last two slots are both null.
 * 3. Watch: most recent available reading < 2.0 or > 8.0.
 * 4. Safe: none of the above (2.0 and 8.0 inclusive are in range).
 */
export function evaluateFridge(fridge: Fridge, slotTimes: string[]): EvaluatedFridge {
  const slots: ReadingSlot[] = fridge.readings.map((value, index) => ({
    index,
    time: slotTimes[index] ?? '--:--',
    value,
  }));

  const available = slots.filter((s): s is ReadingSlot & { value: number } => s.value !== null);
  const latestReading = available.length > 0 ? available[available.length - 1] : null;

  // Rule 1: Act now
  const freezeSlots = available.filter((s) => s.value <= 0.0);
  const worstFreeze =
    freezeSlots.length > 0
      ? freezeSlots.reduce((min, cur) => (cur.value < min.value ? cur : min))
      : null;

  const lastThree = available.slice(-3);
  const sustainedHigh = lastThree.length === 3 && lastThree.every((s) => s.value > 8.0);

  if (worstFreeze || sustainedHigh) {
    let reason: string;
    if (worstFreeze && sustainedHigh) {
      const vals = lastThree.map((s) => formatTemp(s.value)).join(', ');
      reason = `Dropped to ${formatTemp(worstFreeze.value)} at ${worstFreeze.time} (at or below 0.0 °C), and the three most recent available readings (${vals}) are all above 8.0 °C.`;
    } else if (worstFreeze) {
      reason = `Dropped to ${formatTemp(worstFreeze.value)} at ${worstFreeze.time}, which is at or below the 0.0 °C freeze threshold.`;
    } else {
      const vals = lastThree.map((s) => formatTemp(s.value)).join(', ');
      reason = `The three most recent available readings (${vals}) are all above 8.0 °C.`;
    }

    return {
      fridge,
      status: 'Act now',
      reason,
      slots,
      latestReading,
    };
  }

  // Rule 2: No signal
  if (fridge.readings[7] === null && fridge.readings[8] === null) {
    const reason =
      available.length === 0
        ? `No readings arrived in any of the nine slots, including the last two (${slotTimes[7]} and ${slotTimes[8]}).`
        : `The last two reading slots (${slotTimes[7]} and ${slotTimes[8]}) are both missing.`;

    return {
      fridge,
      status: 'No signal',
      reason,
      slots,
      latestReading,
    };
  }

  // Rule 3: Watch
  if (latestReading && (latestReading.value < 2.0 || latestReading.value > 8.0)) {
    const direction =
      latestReading.value < 2.0 ? 'below the 2.0 °C safe minimum' : 'above the 8.0 °C safe maximum';
    return {
      fridge,
      status: 'Watch',
      reason: `The most recent reading is ${formatTemp(latestReading.value)} at ${latestReading.time}, which is ${direction}.`,
      slots,
      latestReading,
    };
  }

  // Rule 4: Safe
  const latestText = latestReading
    ? `${formatTemp(latestReading.value)} at ${latestReading.time}`
    : 'within range';
  return {
    fridge,
    status: 'Safe',
    reason: `The most recent reading (${latestText}) is within the 2.0 to 8.0 °C safe range, with no freeze event or signal loss.`,
    slots,
    latestReading,
  };
}

/**
 * Evaluates and sorts all fridges in a shift:
 * Status (Act now -> No signal -> Watch -> Safe), then higher doses first, then ID A-Z plain text.
 */
export function evaluateShift(shift: ShiftData): EvaluatedFridge[] {
  const slotTimes = computeSlotTimesBdt(shift.as_of);
  return shift.fridges
    .map((fridge) => evaluateFridge(fridge, slotTimes))
    .sort((a, b) => {
      const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      if (statusDiff !== 0) return statusDiff;
      const doseDiff = b.fridge.doses - a.fridge.doses;
      if (doseDiff !== 0) return doseDiff;
      if (a.fridge.id < b.fridge.id) return -1;
      if (a.fridge.id > b.fridge.id) return 1;
      return 0;
    });
}

export type ValidationResult =
  | { ok: true; data: ShiftData }
  | { ok: false; error: string };

/**
 * Validates raw JSON text against Section 3 schema (R8).
 * Reports the specific problem and missing field or offending fridge.
 */
export function validateShiftJson(rawText: string): ValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Syntax error';
    return { ok: false, error: `Invalid JSON file: ${detail}.` };
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Invalid shift file: root value must be a JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;

  for (const field of ['shift_id', 'as_of', 'fridges'] as const) {
    if (!(field in obj) || obj[field] === undefined || obj[field] === null) {
      return { ok: false, error: `Invalid shift file: missing required field "${field}".` };
    }
  }

  if (typeof obj.shift_id !== 'string' || obj.shift_id.trim().length === 0) {
    return { ok: false, error: 'Invalid shift file: field "shift_id" must be non-empty text.' };
  }

  if (typeof obj.as_of !== 'string' || Number.isNaN(Date.parse(obj.as_of))) {
    return { ok: false, error: 'Invalid shift file: field "as_of" must be a valid timestamp.' };
  }

  if (!Array.isArray(obj.fridges)) {
    return { ok: false, error: 'Invalid shift file: field "fridges" must be a list.' };
  }

  const validatedFridges: Fridge[] = [];

  for (let i = 0; i < obj.fridges.length; i++) {
    const item = obj.fridges[i];
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
      return { ok: false, error: `Invalid shift file: fridge #${i + 1} is not an object.` };
    }

    const rec = item as Record<string, unknown>;
    const label =
      typeof rec.id === 'string' && rec.id.trim().length > 0
        ? `fridge "${rec.id}"`
        : typeof rec.name === 'string' && rec.name.trim().length > 0
          ? `fridge "${rec.name}"`
          : `fridge #${i + 1}`;

    for (const field of ['id', 'name', 'doses', 'readings'] as const) {
      if (!(field in rec) || rec[field] === undefined || rec[field] === null) {
        return {
          ok: false,
          error: `Invalid shift file: ${label} is missing required field "${field}".`,
        };
      }
    }

    if (!Array.isArray(rec.readings)) {
      return {
        ok: false,
        error: `Invalid shift file: ${label} field "readings" must be a list of 9 slots.`,
      };
    }

    if (rec.readings.length !== 9) {
      return {
        ok: false,
        error: `Invalid shift file: ${label} has ${rec.readings.length} reading slots (expected exactly 9).`,
      };
    }

    validatedFridges.push({
      id: String(rec.id),
      name: String(rec.name),
      doses: Number(rec.doses),
      readings: rec.readings as (number | null)[],
    });
  }

  return {
    ok: true,
    data: {
      shift_id: obj.shift_id,
      as_of: obj.as_of,
      fridges: validatedFridges,
    },
  };
}
