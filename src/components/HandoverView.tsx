import { formatAsOfBdt, formatTemp } from '../logic/triage';
import type { EvaluatedFridge, ShiftDecisions } from '../types';
import { StatusBadge } from './StatusBadge';

interface HandoverViewProps {
  shiftId: string;
  asOf: string;
  totalFridges: number;
  nonSafeFridges: EvaluatedFridge[];
  decisions: ShiftDecisions;
  onInspectFridge: (fridgeId: string) => void;
}

export function HandoverView({
  shiftId,
  asOf,
  totalFridges,
  nonSafeFridges,
  decisions,
  onInspectFridge,
}: HandoverViewProps) {
  const undecidedCount = nonSafeFridges.filter((f) => !decisions[f.fridge.id]).length;
  const decidedCount = nonSafeFridges.length - undecidedCount;

  return (
    <section className="handover-view" aria-labelledby="handover-heading">
      <div className="handover-summary">
        <div>
          <h2 id="handover-heading" className="handover-title">
            Morning Handover for Selina
          </h2>
          <p className="handover-subtitle">
            Shift {shiftId} · As of {formatAsOfBdt(asOf)}
          </p>
        </div>

        <div
          className={`handover-counter ${undecidedCount > 0 ? 'counter-pending' : 'counter-complete'}`}
          role="status"
        >
          {totalFridges === 0 ? (
            <span>No fridges in this shift</span>
          ) : nonSafeFridges.length === 0 ? (
            <span>All fridges are Safe — 0 decisions needed</span>
          ) : undecidedCount > 0 ? (
            <span>
              <strong>{undecidedCount}</strong> of {nonSafeFridges.length} still need a decision
            </span>
          ) : (
            <span>
              All <strong>{decidedCount}</strong> non-Safe fridges have a recorded decision
            </span>
          )}
        </div>
      </div>

      {totalFridges === 0 ? (
        <div className="empty-state">
          <h3>Nothing to check</h3>
          <p>This shift file contains no fridges. Load another shift file to review cold-chain units.</p>
        </div>
      ) : nonSafeFridges.length === 0 ? (
        <div className="empty-state">
          <h3>All fridges are Safe</h3>
          <p>Every fridge stayed within safe limits with active signals. No handover actions are required.</p>
        </div>
      ) : (
        <div className="handover-list">
          {nonSafeFridges.map((item) => {
            const decision = decisions[item.fridge.id];
            return (
              <article key={item.fridge.id} className="handover-card">
                <div className="handover-card-head">
                  <div className="handover-fridge-id-block">
                    <h3 className="handover-fridge-name">
                      {item.fridge.name}{' '}
                      <span className="fridge-id">{item.fridge.id}</span>
                    </h3>
                    <span className="handover-meta tabular-nums">
                      {item.fridge.doses.toLocaleString('en-US')} doses ·{' '}
                      {item.latestReading && item.latestReading.value !== null
                        ? `Latest: ${formatTemp(item.latestReading.value)} at ${item.latestReading.time}`
                        : 'No reading'}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <p className="handover-reason">
                  <strong>Reason:</strong> {item.reason}
                </p>

                {decision ? (
                  <div className="handover-decision handover-decision-saved">
                    <div className="handover-decision-row">
                      <span className="handover-action-tag">{decision.action}</span>
                      <span className="handover-saved-time tabular-nums">
                        Saved at {decision.savedAt}
                      </span>
                    </div>
                    <p className="handover-note">{decision.note}</p>
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => onInspectFridge(item.fridge.id)}
                    >
                      View readings / replace decision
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
                      Record decision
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
