import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { FridgeDetail } from './components/FridgeDetail';
import { HandoverView } from './components/HandoverView';
import { PageHeader } from './components/PageHeader';
import { RefrigeratorTable } from './components/RefrigeratorTable';
import { Sidebar, type ActiveView } from './components/Sidebar';
import { SummaryPanels } from './components/SummaryPanels';
import { SHIFT_A } from './data/shiftA';
import {
  loadActiveShift,
  loadAllDecisions,
  saveActiveShift,
  saveDecisionsForShift,
} from './logic/storage';
import { evaluateShift, validateShiftJson } from './logic/triage';
import type { ActionType, Decision, DecisionsByShift, ShiftData, ShiftDecisions, Status } from './types';

const SIMULATED_DELAY_MS = 1000;
const EMPTY_DECISIONS: ShiftDecisions = {};

function formatDeviceClock(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  const [shift, setShift] = useState<ShiftData>(() => loadActiveShift() ?? SHIFT_A);
  const [decisionsByShift, setDecisionsByShift] = useState<DecisionsByShift>(() =>
    loadAllDecisions(),
  );
  const [activeView, setActiveView] = useState<ActiveView>('board');
  const [selectedFridgeId, setSelectedFridgeId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<Status | null>(null);
  const [makeSavesFail, setMakeSavesFail] = useState(false);

  const [isLoadingShift, setIsLoadingShift] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('Loading shift…');
  const [fileError, setFileError] = useState<string | null>(null);

  const detailHeadingRef = useRef<HTMLHeadingElement>(null);
  const rowButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Persist active shift whenever it changes (R7)
  useEffect(() => {
    saveActiveShift(shift);
  }, [shift]);

  // Evaluate and sort all fridges dynamically from raw readings
  const evaluatedFridges = useMemo(() => evaluateShift(shift), [shift]);
  const nonSafeFridges = useMemo(
    () => evaluatedFridges.filter((f) => f.status !== 'Safe'),
    [evaluatedFridges],
  );
  const visibleFridges = useMemo(
    () =>
      statusFilter
        ? evaluatedFridges.filter((f) => f.status === statusFilter)
        : evaluatedFridges,
    [evaluatedFridges, statusFilter],
  );

  const currentDecisions = decisionsByShift[shift.shift_id] ?? EMPTY_DECISIONS;
  const undecidedCount = useMemo(
    () => nonSafeFridges.filter((f) => !currentDecisions[f.fridge.id]).length,
    [nonSafeFridges, currentDecisions],
  );

  const selectedFridge = useMemo(
    () => evaluatedFridges.find((f) => f.fridge.id === selectedFridgeId) ?? null,
    [evaluatedFridges, selectedFridgeId],
  );

  // Escape key closes detail view and restores keyboard focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedFridgeId && activeView === 'board') {
        const prevId = selectedFridgeId;
        setSelectedFridgeId(null);
        requestAnimationFrame(() => {
          rowButtonRefs.current[prevId]?.focus();
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedFridgeId, activeView]);

  const handleToggleFridge = (fridgeId: string) => {
    if (selectedFridgeId === fridgeId && activeView === 'board') {
      setSelectedFridgeId(null);
      requestAnimationFrame(() => {
        rowButtonRefs.current[fridgeId]?.focus();
      });
      return;
    }
    setSelectedFridgeId(fridgeId);
    setActiveView('board');
    requestAnimationFrame(() => {
      detailHeadingRef.current?.focus();
    });
  };

  const handleInspectFridge = (fridgeId: string) => {
    setSelectedFridgeId(fridgeId);
    setActiveView('board');
    requestAnimationFrame(() => {
      detailHeadingRef.current?.focus();
    });
  };

  const handleCloseDetail = () => {
    const prevId = selectedFridgeId;
    setSelectedFridgeId(null);
    if (prevId) {
      requestAnimationFrame(() => {
        rowButtonRefs.current[prevId]?.focus();
      });
    }
  };

  const handleToggleFilter = (status: Status) => {
    setStatusFilter((prev) => (prev === status ? null : status));
  };

  const handleSelectFile = (file: File) => {
    setFileError(null);
    setLoadingLabel(`Loading ${file.name}…`);
    setIsLoadingShift(true);

    const reader = new FileReader();
    reader.onerror = () => {
      setTimeout(() => {
        setIsLoadingShift(false);
        setFileError(`Could not read "${file.name}". The current board was kept.`);
      }, SIMULATED_DELAY_MS);
    };

    reader.onload = () => {
      const rawText = typeof reader.result === 'string' ? reader.result : '';
      setTimeout(() => {
        const result = validateShiftJson(rawText);
        setIsLoadingShift(false);

        if (!result.ok) {
          setFileError(`${result.error} The current board was kept.`);
          return;
        }

        setShift(result.data);
        setSelectedFridgeId(null);
        setStatusFilter(null);
        setFileError(null);
      }, SIMULATED_DELAY_MS);
    };

    reader.readAsText(file);
  };

  const handleSaveDecision = (
    fridgeId: string,
    action: ActionType,
    note: string,
  ): Promise<Decision> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (makeSavesFail) {
          reject(
            new Error('Not saved. Your action and note were kept — try again.'),
          );
          return;
        }

        const savedDecision: Decision = {
          action,
          note,
          savedAt: formatDeviceClock(new Date()),
        };

        setDecisionsByShift((prev) => {
          const shiftMap = { ...(prev[shift.shift_id] ?? {}), [fridgeId]: savedDecision };
          saveDecisionsForShift(shift.shift_id, shiftMap);
          return {
            ...prev,
            [shift.shift_id]: shiftMap,
          };
        });

        resolve(savedDecision);
      }, SIMULATED_DELAY_MS);
    });
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onChangeView={setActiveView}
        totalFridges={evaluatedFridges.length}
        undecidedCount={undecidedCount}
        nonSafeCount={nonSafeFridges.length}
      />

      <div className="content-shell">
        <main className="main-content">
          <PageHeader
            shiftId={shift.shift_id}
            asOf={shift.as_of}
            makeSavesFail={makeSavesFail}
            onToggleMakeSavesFail={setMakeSavesFail}
            onSelectFile={handleSelectFile}
            isLoadingShift={isLoadingShift}
          />

          {isLoadingShift && (
            <div className="loading-banner" role="status" aria-live="polite">
              <Loader2 size={16} strokeWidth={2.2} className="spin-icon" aria-hidden="true" />
              <span>{loadingLabel}</span>
            </div>
          )}

          {fileError && (
            <div className="error-banner" role="alert">
              <div className="error-banner-msg">
                <AlertCircle size={16} strokeWidth={2} aria-hidden="true" />
                <span>{fileError}</span>
              </div>
              <button
                type="button"
                className="btn-dismiss"
                onClick={() => setFileError(null)}
                aria-label="Dismiss file error"
              >
                <X size={14} strokeWidth={2} aria-hidden="true" />
                <span>Dismiss</span>
              </button>
            </div>
          )}

          {activeView === 'board' ? (
            evaluatedFridges.length === 0 ? (
              <div className="empty-state">
                <h2>Nothing to check</h2>
                <p>No refrigerators in this shift.</p>
              </div>
            ) : (
              <>
                <SummaryPanels
                  fridges={evaluatedFridges}
                  activeFilter={statusFilter}
                  onToggleFilter={handleToggleFilter}
                />

                <div className={`workspace-grid ${selectedFridge ? 'has-selection' : ''}`}>
                  <div className="workspace-table-col">
                    <RefrigeratorTable
                      fridges={visibleFridges}
                      decisions={currentDecisions}
                      selectedFridgeId={selectedFridge?.fridge.id ?? null}
                      activeFilter={statusFilter}
                      onClearFilter={() => setStatusFilter(null)}
                      onSelectFridge={handleToggleFridge}
                      setRowButtonRef={(id, el) => {
                        rowButtonRefs.current[id] = el;
                      }}
                    />
                  </div>

                  {selectedFridge && (
                    <div className="workspace-detail-col">
                      <FridgeDetail
                        key={`${shift.shift_id}-${selectedFridge.fridge.id}`}
                        item={selectedFridge}
                        decision={currentDecisions[selectedFridge.fridge.id]}
                        makeSavesFail={makeSavesFail}
                        onSaveDecision={handleSaveDecision}
                        onClose={handleCloseDetail}
                        headingRef={detailHeadingRef}
                      />
                    </div>
                  )}
                </div>
              </>
            )
          ) : (
            <HandoverView
              allFridges={evaluatedFridges}
              nonSafeFridges={nonSafeFridges}
              decisions={currentDecisions}
              onInspectFridge={handleInspectFridge}
            />
          )}
        </main>
      </div>
    </div>
  );
}
