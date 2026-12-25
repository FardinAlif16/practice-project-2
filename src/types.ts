export type Status = 'Act now' | 'No signal' | 'Watch' | 'Safe';

export type ActionType = 'Move stock' | 'Check in person' | 'Call technician';

export const ACTION_OPTIONS: readonly ActionType[] = [
  'Move stock',
  'Check in person',
  'Call technician',
] as const;

export interface Fridge {
  id: string;
  name: string;
  doses: number;
  readings: (number | null)[];
}

export interface ShiftData {
  shift_id: string;
  as_of: string;
  fridges: Fridge[];
}

export interface ReadingSlot {
  index: number;
  time: string; // HH:MM in Bangladesh time (+06:00)
  value: number | null;
}

export interface EvaluatedFridge {
  fridge: Fridge;
  status: Status;
  reason: string;
  slots: ReadingSlot[];
  latestReading: ReadingSlot | null;
}

export interface Decision {
  action: ActionType;
  note: string;
  savedAt: string; // Local device clock timestamp string
}

export type ShiftDecisions = Record<string, Decision>;
export type DecisionsByShift = Record<string, ShiftDecisions>;
