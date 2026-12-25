import { CheckCircle2, ChevronRight, Clock } from 'lucide-react';
import { formatTemp } from '../logic/triage';
import type { EvaluatedFridge, ShiftDecisions } from '../types';
import { StatusBadge } from './StatusBadge';

interface HandoverViewProps {
  shiftId: string;
  asOf: string;
  allFridges: EvaluatedFridge[];
  nonSafeFridges: EvaluatedFridge[];
  decisions: ShiftDecisions;
  onInspectFridge: (fridgeId: string) => void;
}

export function HandoverView({
  allFridges,
  nonSafeFridges,
  decisions,
  onInspectFridge,
}: HandoverViewProps) {
  const undecidedCount = nonSafeFridges.filter((f) => !decisions[f.fridge.id]).length;

  return (
    <section className="handover-view" aria-labelledby="handover-heading">
      <div className="handover-header-card">
        <div className="handover-header-top">
          <h2 id="handover-heading" className="handover-title">
            Handover
          </h2>

          <div
            className={`handover-status-pill ${undecidedCount > 0 ? 'handover-pill-pending' : 'handover-pill-done'}`}
            role="status"
          >
            {allFridges.length === 0 ? (
              <span>Nothing to check</span>
            ) : nonSafeFridges.length === 0 ? (
              <span>All Safe</span>
            ) : undecidedCount > 0 ? (
              <span>
                <strong>{undecidedCount}</strong> of {nonSafeFridges.length} need a decision
              </span>
            ) : (
              <span>All {nonSafeFridges.length} decided</span>
            )}
          </div>
        </div>
      </div>

      {allFridges.length === 0 ? (
        <div className="empty-state">
          <h3>Nothing to check</h3>
          <p>No refrigerators in this shift.</p>
        </div>
      ) : nonSafeFridges.length === 0 ? (
        <div className="empty-state">
          <h3>All Safe</h3>
          <p>No decisions needed.</p>
        </div>
      ) : (
        <div className="handover-list">
          {nonSafeFridges.map((item) => {
            const decision = decisions[item.fridge.id];
            return (
              <article key={item.fridge.id} className="handover-card">
                <div className="handover-card-head">
                  <div>
                    <div className="handover-name-row">
                      <h3 className="handover-fridge-name">{item.fridge.name}</h3>
                      <span className="unit-id">{item.fridge.id}</span>
                    </div>
                    <span className="handover-meta tabular-nums">
                      {item.fridge.doses.toLocaleString('en-US')} doses ·{' '}
                      {item.latestReading && item.latestReading.value !== null
                        ? `${formatTemp(item.latestReading.value)} at ${item.latestReading.time}`
                        : 'No reading'}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <p className="handover-reason">{item.reason}</p>

                {decision ? (
                  <div className="handover-decision handover-decision-saved">
                    <div className="handover-decision-row">
                      <span className="handover-action-tag">
                        <CheckCircle2 size={15} strokeWidth={2.2} aria-hidden="true" />
                        <span>{decision.action}</span>
                      </span>
                      <span className="handover-saved-time tabular-nums">
                        <Clock size={13} strokeWidth={2} aria-hidden="true" />
                        <span>{decision.savedAt}</span>
                      </span>
                    </div>
                    <p className="handover-note">{decision.note}</p>
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => onInspectFridge(item.fridge.id)}
                    >
                      <span>Edit</span>
                      <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div className="handover-decision handover-decision-missing">
                    <span className="no-decision-label">No decision yet</span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onInspectFridge(item.fridge.id)}
                    >
                      <span>Decide</span>
                      <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
