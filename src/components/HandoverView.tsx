import { CheckCircle2, ChevronRight, Clock } from 'lucide-react';
import { formatAsOfBdt, formatTemp } from '../logic/triage';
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
  shiftId,
  asOf,
  allFridges,
  nonSafeFridges,
  decisions,
  onInspectFridge,
}: HandoverViewProps) {
  const actNowCount = allFridges.filter((f) => f.status === 'Act now').length;
  const noSignalCount = allFridges.filter((f) => f.status === 'No signal').length;
  const watchCount = allFridges.filter((f) => f.status === 'Watch').length;
  const undecidedCount = nonSafeFridges.filter((f) => !decisions[f.fridge.id]).length;
  const decidedCount = nonSafeFridges.length - undecidedCount;

  return (
    <section className="handover-view" aria-labelledby="handover-heading">
      <div className="handover-header-card">
        <div className="handover-header-top">
          <div>
            <h2 id="handover-heading" className="handover-title">
              Morning Handover Report
            </h2>
            <p className="handover-subtitle">
              Prepared for Selina · Shift {shiftId} · As of {formatAsOfBdt(asOf)}
            </p>
          </div>

          <div
            className={`handover-status-pill ${undecidedCount > 0 ? 'handover-pill-pending' : 'handover-pill-done'}`}
            role="status"
          >
            {allFridges.length === 0 ? (
              <span>No refrigerators in this shift</span>
            ) : nonSafeFridges.length === 0 ? (
              <span>All refrigerators Safe — 0 decisions needed</span>
            ) : undecidedCount > 0 ? (
              <span>
                <strong>{undecidedCount}</strong> of {nonSafeFridges.length} still need a decision
              </span>
            ) : (
              <span>
                All <strong>{decidedCount}</strong> incidents have a recorded decision
              </span>
            )}
          </div>
        </div>

        <div className="handover-stats-strip">
          <div className="hstat">
            <span className="hstat-label">Total units</span>
            <span className="hstat-val tabular-nums">{allFridges.length}</span>
          </div>
          <div className="hstat">
            <span className="hstat-label">Act now</span>
            <span className="hstat-val tabular-nums hstat-act">{actNowCount}</span>
          </div>
          <div className="hstat">
            <span className="hstat-label">No signal</span>
            <span className="hstat-val tabular-nums hstat-nosig">{noSignalCount}</span>
          </div>
          <div className="hstat">
            <span className="hstat-label">Watch</span>
            <span className="hstat-val tabular-nums hstat-watch">{watchCount}</span>
          </div>
          <div className="hstat">
            <span className="hstat-label">Completed</span>
            <span className="hstat-val tabular-nums hstat-ok">{decidedCount}</span>
          </div>
          <div className="hstat">
            <span className="hstat-label">Pending</span>
            <span className="hstat-val tabular-nums hstat-pending">{undecidedCount}</span>
          </div>
        </div>
      </div>

      {allFridges.length === 0 ? (
        <div className="empty-state">
          <h3>No refrigerators in this shift</h3>
          <p>There is nothing to check. Load another shift file to begin monitoring.</p>
        </div>
      ) : nonSafeFridges.length === 0 ? (
        <div className="empty-state">
          <h3>All refrigerators are Safe</h3>
          <p>Every unit stayed within 2.0–8.0 °C with active signals. No handover actions required.</p>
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
                        ? `Latest: ${formatTemp(item.latestReading.value)} at ${item.latestReading.time}`
                        : 'No reading'}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <p className="handover-reason">
                  <span className="reason-prefix">Reason:</span> {item.reason}
                </p>

                {decision ? (
                  <div className="handover-decision handover-decision-saved">
                    <div className="handover-decision-row">
                      <span className="handover-action-tag">
                        <CheckCircle2 size={14} strokeWidth={2.2} aria-hidden="true" />
                        <span>{decision.action}</span>
                      </span>
                      <span className="handover-saved-time tabular-nums">
                        <Clock size={12} strokeWidth={2} aria-hidden="true" />
                        <span>Saved at {decision.savedAt}</span>
                      </span>
                    </div>
                    <p className="handover-note">{decision.note}</p>
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => onInspectFridge(item.fridge.id)}
                    >
                      <span>View readings or replace decision</span>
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
                      <span>Record decision</span>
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
