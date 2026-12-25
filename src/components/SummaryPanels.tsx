import { AlertOctagon, AlertTriangle, CheckCircle2, WifiOff } from 'lucide-react';
import type { EvaluatedFridge, Status } from '../types';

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

  const panels: {
    status: Status;
    label: string;
    cls: string;
    Icon: typeof AlertOctagon;
  }[] = [
    { status: 'Act now', label: 'Require Action', cls: 'summary-act', Icon: AlertOctagon },
    { status: 'No signal', label: 'No Signal', cls: 'summary-nosig', Icon: WifiOff },
    { status: 'Watch', label: 'Under Observation', cls: 'summary-watch', Icon: AlertTriangle },
    { status: 'Safe', label: 'All Good', cls: 'summary-safe', Icon: CheckCircle2 },
  ];

  return (
    <section className="summary-grid" aria-label="Operational summary">
      {panels.map(({ status, label, cls, Icon }) => {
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
              <span className="summary-label">{label}</span>
              <span className="summary-icon" aria-hidden="true">
                <Icon size={16} strokeWidth={2} />
              </span>
            </div>
            <div className="summary-card-bottom">
              <span className="summary-count tabular-nums">{counts[status]}</span>
              <span className="summary-status-tag">{status}</span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
