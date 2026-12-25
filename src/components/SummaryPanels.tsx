import type { EvaluatedFridge, Status } from '../types';
import { AnimatedStatusCheck } from './AnimatedStatusCheck';

interface SummaryPanelsProps {
  fridges: EvaluatedFridge[];
  activeFilter: Status | null;
  onToggleFilter: (status: Status) => void;
}

export function SummaryPanels({
  fridges,
  activeFilter,
  onToggleFilter,
}: SummaryPanelsProps) {
  const counts: Record<Status, number> = {
    'Act now': 0,
    'No signal': 0,
    'Watch': 0,
    'Safe': 0,
  };

  for (const item of fridges) {
    counts[item.status] += 1;
  }

  const panels: { status: Status; cls: string }[] = [
    { status: 'Act now', cls: 'summary-act' },
    { status: 'No signal', cls: 'summary-nosig' },
    { status: 'Watch', cls: 'summary-watch' },
    { status: 'Safe', cls: 'summary-safe' },
  ];

  return (
    <section className="summary-grid" aria-label="Status counts">
      {panels.map(({ status, cls }) => {
        const isActive = activeFilter === status;
        return (
          <button
            key={status}
            type="button"
            className={`summary-card ${cls} ${isActive ? 'summary-card-active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onToggleFilter(status)}
          >
            <div className="summary-card-top">
              <span className="summary-label">{status}</span>
              <span className="summary-icon" aria-hidden="true">
                <AnimatedStatusCheck status={status} checked={isActive} />
              </span>
            </div>
            <div className="summary-card-bottom">
              <span className="summary-count tabular-nums">{counts[status]}</span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
