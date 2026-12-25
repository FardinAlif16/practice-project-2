import { Check, ChevronRight, X } from 'lucide-react';
import { formatTemp } from '../logic/triage';
import type { EvaluatedFridge, ShiftDecisions, Status } from '../types';
import { OpenFridgeButton } from './OpenFridgeButton';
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
    <section className="table-panel" aria-label="Refrigerators">
      {activeFilter && (
        <div className="table-panel-header">
          <span className="panel-title">{activeFilter}</span>
          <button type="button" className="filter-clear-btn" onClick={onClearFilter}>
            <span>Clear</span>
            <X size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}

      {fridges.length === 0 ? (
        <div className="table-empty-filter">
          <p>No {activeFilter} units.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearFilter}>
            Show all
          </button>
        </div>
      ) : (
        <>
          <div className="desktop-table-wrap">
            <table className="fridge-table">
              <thead>
                <tr>
                  <th scope="col">Unit</th>
                  <th scope="col">Status</th>
                  <th scope="col">Temp</th>
                  <th scope="col">Doses</th>
                  <th scope="col">Time</th>
                  <th scope="col" className="col-action"></th>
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
                          {status !== 'Safe' && decision && (
                            <span className="row-decision-tag row-decision-saved">
                              <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                              <span>{decision.action}</span>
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
                        <OpenFridgeButton
                          buttonRef={(el) => setRowButtonRef(fridge.id, el)}
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={isSelected ? `Close ${fridge.name}` : `Open ${fridge.name}`}
                          onClick={() => onSelectFridge(fridge.id)}
                        >
                          <span>{isSelected ? 'Close' : 'Open'}</span>
                          {isSelected ? (
                            <X size={15} strokeWidth={2.5} aria-hidden="true" />
                          ) : (
                            <ChevronRight size={15} strokeWidth={2.5} aria-hidden="true" />
                          )}
                        </OpenFridgeButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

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
                    {latestReading && latestReading.value !== null ? (
                      <span className="mobile-metric-val tabular-nums">
                        {formatTemp(latestReading.value)}
                        <span className="mobile-metric-time"> · {latestReading.time}</span>
                      </span>
                    ) : (
                      <span className="temp-missing">No reading</span>
                    )}

                    <span className="mobile-metric-val tabular-nums">
                      {fridge.doses.toLocaleString('en-US')} doses
                    </span>
                  </div>

                  {status !== 'Safe' && decision && (
                    <div className="mobile-card-foot">
                      <span className="row-decision-tag row-decision-saved">
                        <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                        <span>{decision.action}</span>
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
