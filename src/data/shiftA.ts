import type { ShiftData } from '../types';

export const SHIFT_A: ShiftData = {
  shift_id: '2026-12-25-night',
  as_of: '2026-12-25T23:00:00+06:00',
  fridges: [
    { id: 'F1', name: 'Main 1', doses: 1800, readings: [4.1, 4.2, 4.0, 4.3, 4.1, 4.2, 4.4, 4.2, 4.1] },
    { id: 'F2', name: 'Main 2', doses: 1200, readings: [6.8, 7.2, 7.9, 8.0, 8.4, 8.9, 9.3, 9.8, 10.4] },
    { id: 'F3', name: 'Ice-lined', doses: 860, readings: [3.1, 1.2, -0.4, 0.6, 2.2, 3.0, 3.4, 3.6, 3.8] },
    { id: 'F4', name: 'Walk-in', doses: 2400, readings: [5.0, 5.1, 5.3, 5.2, 5.4, 5.3, 5.5, null, null] },
    { id: 'F5', name: 'Outreach', doses: 420, readings: [7.4, 7.6, 7.7, 7.8, 7.9, 8.0, 8.0, 7.9, 8.0] },
    { id: 'F6', name: 'Day-use', doses: 150, readings: [5.2, 5.4, 5.1, 5.3, 5.5, 5.2, 5.6, 7.1, 8.3] },
    { id: 'F7', name: 'Backup', doses: 340, readings: [4.6, 4.5, null, 4.7, 4.6, 8.6, 8.8, null, 9.1] },
    { id: 'F8', name: 'Reserve', doses: 600, readings: [2.4, 2.2, 2.1, 2.0, 1.9, 2.1, 2.0, 1.8, 1.7] },
  ],
};
