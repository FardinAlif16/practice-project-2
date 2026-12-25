import { formatTemp } from '../logic/triage';
import type { Decision, EvaluatedFridge } from '../types';
import { StatusBadge } from './StatusBadge';

interface FridgeCardProps {
  item: EvaluatedFridge;
  decision?: Decision;
  isSelected: boolean;
  onSelect: (fridgeId: string) => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}

export function FridgeCard({
  item,
  decision,
  isSelected,
  onSelect,
  buttonRef,
}: FridgeCardProps) {
  const { fridge, status, latestReading } = item;
  const statusClass =
    status === 'Act now'
      ? 'card-act-now'
      : status === 'No signal'
        ? 'card-no-signal'
        : status === 'Watch'
          ? 'card-watch'
          : 'card-safe';

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`fridge-card ${statusClass} ${isSelected ? 'fridge-card-selected' : ''}`}
      onClick={() => onSelect(fridge.id)}
      aria-pressed={isSelected}
    >
      <div className="fridge-card-top">
        <div className="fridge-title-group">
          <span className="fridge-name">{fridge.name}</span>
          <span className="fridge-id">{fridge.id}</span>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="fridge-card-metrics">
        <div className="metric-block">
          <span className="metric-label">Doses</span>
          <span className="metric-value tabular-nums">
            {fridge.doses.toLocaleString('en-US')}
          </span>
        </div>

        <div className="metric-block metric-right">
          <span className="metric-label">Latest reading</span>
          {latestReading && latestReading.value !== null ? (
            <span className="metric-value tabular-nums">
              {formatTemp(latestReading.value)}{' '}
              <span className="metric-time">at {latestReading.time}</span>
            </span>
          ) : (
            <span className="metric-value metric-missing">No reading</span>
          )}
        </div>
      </div>

      {status !== 'Safe' && (
        <div className="fridge-card-footer">
          {decision ? (
            <span className="decision-pill decision-pill-saved">
              Saved: {decision.action} · {decision.savedAt}
            </span>
          ) : (
            <span className="decision-pill decision-pill-pending">
              No decision yet
            </span>
          )}
          <span className="open-hint" aria-hidden="true">
            Inspect →
          </span>
        </div>
      )}
    </button>
  );
}
