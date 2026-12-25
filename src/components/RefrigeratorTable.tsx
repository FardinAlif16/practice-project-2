import { Check, ChevronRight, X } from 'lucide-react';
import { formatTemp } from '../logic/triage';
import type { EvaluatedFridge, ShiftDecisions, Status } from '../types';
import { StatusBadge } from './StatusBadge';

interface RefrigeratorTableProps {
  fridges: EvaluatedFridge[];
  decisions: ShiftDecisions;
  selectedFridgeId: string | null;
  activeFilter: Status | null;
  onClearFilter: () => void;
  onSelectFridge: (fridgeId: string) => void;
  setRowButtonRef: (fridgeId: string, el: HTMLButtonElement | null) => void;
}

export function RefrigeratorTable({
  fridges,
  decisions,
  selectedFridgeId,
  activeFilter,
  onClearFilter,
  onSelectFridge,
  setRowButtonRef,
}: RefrigeratorTableProps) {
  return (
    <section className="table-panel" aria-label="Refrigerator triage list">
      <div className="table-panel-header">
        <div>
          <h2 className="panel-title">Refrigerators</h2>
          <p className="panel-subtitle">
            Ordered by urgency, then doses stored, then ID
          </p>
        </div>

        {activeFilter && (
          <button
            type="button"
            className="filter-clear-btn"
            onClick={onClearFilter}
          >
            <span>Filtered: {activeFilter}</span>
            <X size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>

      {fridges.length === 0 ? (
        <div className="table-empty-filter">
          <p>No refrigerators match the &ldquo;{activeFilter}&rdquo; filter.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearFilter}>
            Show all refrigerators
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table (>= 768px) */}
          <div className="desktop-table-wrap">
            <table className="fridge-table">
              <thead>
                <tr>
                  <th scope="col">Unit</th>
                  <th scope="col">Status</th>
                  <th scope="col">Temperature</th>
                  <th scope="col">Doses</th>
                  <th scope="col">Last Update</th>
                  <th scope="col" className="col-action">Action</th>
                </tr>
              </thead>
              <tbody>
                {fridges.map((item) => {
                  const { fridge, status, latestReading } = item;
                  const decision = decisions[fridge.id];
                  const isSelected = selectedFridgeId === fridge.id;

                  return (
                    <tr
                      key={fridge.id}
                      className={`fridge-row ${isSelected ? 'fridge-row-selected' : ''}`}
                    >
                      <td>
                        <div className="unit-cell">
                          <span className="unit-name">{fridge.name}</span>
                          <span className="unit-id">{fridge.id}</span>
                        </div>
                      </td>
                      <td>
                        <div className="status-cell">
                          <StatusBadge status={status} />
                          {status !== 'Safe' && (
                            <span
                              className={`row-decision-tag ${decision ? 'row-decision-saved' : 'row-decision-pending'}`}
                            >
                              {decision ? (
                                <>
                                  <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                                  <span>{decision.action}</span>
                                </>
                              ) : (
                                'Needs decision'
                              )}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="tabular-nums">
                        {latestReading && latestReading.value !== null ? (
                          <span className="temp-value">{formatTemp(latestReading.value)}</span>
                        ) : (
                          <span className="temp-missing">No reading</span>
                        )}
                      </td>
                      <td className="tabular-nums doses-cell">
                        {fridge.doses.toLocaleString('en-US')}
                      </td>
                      <td className="tabular-nums time-cell">
                        {latestReading && latestReading.value !== null ? (
                          latestReading.time
                        ) : (
                          <span className="muted-dash">—</span>
                        )}
                      </td>
                      <td className="col-action">
                        <button
                          ref={(el) => setRowButtonRef(fridge.id, el)}
                          type="button"
                          className={`btn-table-action ${isSelected ? 'btn-table-action-active' : ''}`}
                          aria-pressed={isSelected}
                          onClick={() => onSelectFridge(fridge.id)}
                        >
                          <span>View details</span>
                          <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Structured Cards (< 768px) */}
          <div className="mobile-cards-list">
            {fridges.map((item) => {
              const { fridge, status, latestReading } = item;
              const decision = decisions[fridge.id];
              const isSelected = selectedFridgeId === fridge.id;

              return (
                <button
                  key={fridge.id}
                  ref={(el) => {
                    if (el && window.innerWidth < 768) {
                      setRowButtonRef(fridge.id, el);
                    }
                  }}
                  type="button"
                  className={`mobile-fridge-card ${isSelected ? 'mobile-fridge-card-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectFridge(fridge.id)}
                >
                  <div className="mobile-card-top">
                    <div className="unit-cell">
                      <span className="unit-name">{fridge.name}</span>
                      <span className="unit-id">{fridge.id}</span>
                    </div>
                    <StatusBadge status={status} />
                  </div>

                  <div className="mobile-card-metrics">
                    <div className="mobile-metric">
                      <span className="mobile-metric-label">Temperature</span>
                      {latestReading && latestReading.value !== null ? (
                        <span className="mobile-metric-val tabular-nums">
                          {formatTemp(latestReading.value)}
                          <span className="mobile-metric-time"> · {latestReading.time}</span>
                        </span>
                      ) : (
                        <span className="temp-missing">No reading</span>
                      )}
                    </div>

                    <div className="mobile-metric mobile-metric-right">
                      <span className="mobile-metric-label">Doses</span>
                      <span className="mobile-metric-val tabular-nums">
                        {fridge.doses.toLocaleString('en-US')}
                      </span>
                    </div>
                  </div>

                  <div className="mobile-card-foot">
                    {status !== 'Safe' ? (
                      <span
                        className={`row-decision-tag ${decision ? 'row-decision-saved' : 'row-decision-pending'}`}
                      >
                        {decision ? `Saved: ${decision.action}` : 'No decision yet'}
                      </span>
                    ) : (
                      <span className="mobile-safe-hint">Within safe limits</span>
                    )}
                    <span className="mobile-open-link" aria-hidden="true">
                      View details <ChevronRight size={14} strokeWidth={2} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
