import { describe, expect, it } from 'vitest';
import { SHIFT_A } from '../data/shiftA';
import { computeSlotTimesBdt, evaluateShift, validateShiftJson } from './triage';

describe('computeSlotTimesBdt', () => {
  it('computes 21:00 to 23:00 for Shift A in +06:00', () => {
    expect(computeSlotTimesBdt('2026-12-25T23:00:00+06:00')).toEqual([
      '21:00',
      '21:15',
      '21:30',
      '21:45',
      '22:00',
      '22:15',
      '22:30',
      '22:45',
      '23:00',
    ]);
  });

  it('handles midnight rollover accurately in +06:00', () => {
    const times = computeSlotTimesBdt('2026-12-26T00:30:00+06:00');
    expect(times[0]).toBe('22:30');
    expect(times[6]).toBe('00:00');
    expect(times[8]).toBe('00:30');
  });
});

describe('evaluateShift on Shift A', () => {
  it('assigns exact statuses and ordering for Shift A', () => {
    const results = evaluateShift(SHIFT_A);
    expect(results.map((r) => [r.fridge.id, r.status, r.latestReading?.value, r.latestReading?.time])).toEqual([
      ['F2', 'Act now', 10.4, '23:00'],
      ['F3', 'Act now', 3.8, '23:00'],
      ['F7', 'Act now', 9.1, '23:00'],
      ['F4', 'No signal', 5.5, '22:30'],
      ['F8', 'Watch', 1.7, '23:00'],
      ['F6', 'Watch', 8.3, '23:00'],
      ['F1', 'Safe', 4.1, '23:00'],
      ['F5', 'Safe', 8.0, '23:00'],
    ]);
  });
});

describe('edge cases for unseen files', () => {
  it('prioritizes Act now over No signal, handles all-null, boundary 2.0/8.0, <3 available, and ID tie-breaker', () => {
    const shift = {
      shift_id: 'edge-shift',
      as_of: '2026-12-26T01:00:00+06:00',
      fridges: [
        { id: 'B2', name: 'Tie B', doses: 500, readings: [2.0, 2.0, 8.0, 8.0, 5.0, 5.0, 5.0, 2.0, 8.0] },
        { id: 'A1', name: 'Tie A', doses: 500, readings: [5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 5.0, 2.0] },
        { id: 'Z9', name: 'All Null', doses: 900, readings: [null, null, null, null, null, null, null, null, null] },
        { id: 'C3', name: 'Freeze + No Sig', doses: 100, readings: [0.0, null, null, null, null, null, null, null, null] },
        { id: 'D4', name: 'Only 2 High', doses: 100, readings: [null, null, null, null, null, null, null, 8.5, 9.0] },
        { id: 'E5', name: 'Spec Example', doses: 200, readings: [5.0, 5.0, 5.0, 5.0, 7.9, 8.1, null, 8.3, 8.4] },
      ],
    };

    const res = evaluateShift(shift);
    expect(res.map((r) => [r.fridge.id, r.status, r.latestReading?.value ?? null])).toEqual([
      ['E5', 'Act now', 8.4],
      ['C3', 'Act now', 0.0],
      ['Z9', 'No signal', null],
      ['D4', 'Watch', 9.0],
      ['A1', 'Safe', 2.0],
      ['B2', 'Safe', 8.0],
    ]);
  });
});

describe('validateShiftJson', () => {
  it('rejects invalid JSON', () => {
    const res = validateShiftJson('{bad');
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toContain('Invalid JSON');
  });

  it('reports missing top-level field', () => {
    const res = validateShiftJson(JSON.stringify({ shift_id: 's1', fridges: [] }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toContain('as_of');
  });

  it('reports fridge without 9 slots and names the fridge', () => {
    const res = validateShiftJson(
      JSON.stringify({
        shift_id: 's1',
        as_of: '2026-12-25T23:00:00+06:00',
        fridges: [{ id: 'F9', name: 'Broken', doses: 10, readings: [4.0, 4.1] }],
      }),
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain('F9');
      expect(res.error).toContain('9');
    }
  });

  it('accepts empty fridges list', () => {
    const res = validateShiftJson(
      JSON.stringify({
        shift_id: 'empty-shift',
        as_of: '2026-12-25T23:00:00+06:00',
        fridges: [],
      }),
    );
    expect(res.ok).toBe(true);
  });
});
