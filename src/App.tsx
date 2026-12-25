import { useEffect, useMemo, useRef, useState } from 'react';
import { FridgeCard } from './components/FridgeCard';
import { FridgeDetail } from './components/FridgeDetail';
import { HandoverView } from './components/HandoverView';
import { Header, type ActiveView } from './components/Header';
import { SHIFT_A } from './data/shiftA';
import {
  loadActiveShift,
  loadAllDecisions,
  saveActiveShift,
  saveDecisionsForShift,
} from './logic/storage';
import { evaluateShift, validateShiftJson } from './logic/triage';
import type { ActionType, Decision, DecisionsByShift, ShiftData } from './types';

const SIMULATED_DELAY_MS = 1000;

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
  const [makeSavesFail, setMakeSavesFail] = useState(false);

  const [isLoadingShift, setIsLoadingShift] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('Loading shift…');
  const [fileError, setFileError] = useState<string | null>(null);

  const detailHeadingRef = useRef<HTMLHeadingElement>(null);
  const cardButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Persist active shift whenever it changes (R7)
  useEffect(() => {
    saveActiveShift(shift);
  }, [shift]);

  // Evaluate and sort fridges from raw readings (never hand-typed)
  const evaluatedFridges = useMemo(() => evaluateShift(shift), [shift]);
  const nonSafeFridges = useMemo(
    () => evaluatedFridges.filter((f) => f.status !== 'Safe'),
    [evaluatedFridges],
  );

  const currentDecisions = decisionsByShift[shift.shift_id] ?? {};
  const undecidedCount = useMemo(
    () => nonSafeFridges.filter((f) => !currentDecisions[f.fridge.id]).length,
    [nonSafeFridges, currentDecisions],
  );

  const selectedFridge = useMemo(
    () => evaluatedFridges.find((f) => f.fridge.id === selectedFridgeId) ?? null,
    [evaluatedFridges, selectedFridgeId],
  );

  // Escape key closes detail view and restores keyboard focus to the fridge card
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedFridgeId && activeView === 'board') {
        const prevId = selectedFridgeId;
        setSelectedFridgeId(null);
        requestAnimationFrame(() => {
          cardButtonRefs.current[prevId]?.focus();
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedFridgeId, activeView]);

  const handleSelectFridge = (fridgeId: string) => {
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
        cardButtonRefs.current[prevId]?.focus();
      });
    }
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
      // R1: ~1 second delay so loading state can be seen
      setTimeout(() => {
        const result = validateShiftJson(rawText);
        setIsLoadingShift(false);

        if (!result.ok) {
          setFileError(`${result.error} The current board was kept.`);
          return;
        }

        setShift(result.data);
        setSelectedFridgeId(null);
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
            new Error(
              'Save failed — decision was not saved. Your action and note were kept so you can try again.',
            ),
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
      <Header
        shiftId={shift.shift_id}
        asOf={shift.as_of}
        activeView={activeView}
        onChangeView={setActiveView}
        totalFridges={evaluatedFridges.length}
        undecidedCount={undecidedCount}
        nonSafeCount={nonSafeFridges.length}
        makeSavesFail={makeSavesFail}
        onToggleMakeSavesFail={setMakeSavesFail}
        onSelectFile={handleSelectFile}
        isLoadingShift={isLoadingShift}
      />

      <main className="app-main">
        {isLoadingShift && (
          <div className="loading-banner" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>{loadingLabel}</span>
          </div>
        )}

        {fileError && (
          <div className="error-banner" role="alert">
            <span>{fileError}</span>
            <button
              type="button"
              className="btn-dismiss"
              onClick={() => setFileError(null)}
              aria-label="Dismiss file error"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeView === 'board' ? (
          evaluatedFridges.length === 0 ? (
            <div className="empty-state">
              <h2>Nothing to check</h2>
              <p>
                This shift file has no fridges listed. Use &ldquo;Load shift file&rdquo; to open another shift.
              </p>
            </div>
          ) : (
            <div className={`board-layout ${selectedFridge ? 'has-selection' : ''}`}>
              <section
                className="board-column"
                aria-label="Triage board"
              >
                <div className="board-summary-bar">
                  <span className="summary-text">
                    Sorted by urgency, then doses ({evaluatedFridges.length} fridges)
                  </span>
                  <span className="summary-text">
                    {nonSafeFridges.length === 0
                      ? 'All Safe'
                      : `${undecidedCount} of ${nonSafeFridges.length} need a decision`}
                  </span>
                </div>

                <div className="fridge-list">
                  {evaluatedFridges.map((item) => (
                    <FridgeCard
                      key={item.fridge.id}
                      item={item}
                      decision={currentDecisions[item.fridge.id]}
                      isSelected={selectedFridge?.fridge.id === item.fridge.id}
                      onSelect={handleSelectFridge}
                      buttonRef={(el) => {
                        cardButtonRefs.current[item.fridge.id] = el;
                      }}
                    />
                  ))}
                </div>
              </section>

              <div className="detail-column">
                {selectedFridge ? (
                  <FridgeDetail
                    item={selectedFridge}
                    decision={currentDecisions[selectedFridge.fridge.id]}
                    makeSavesFail={makeSavesFail}
                    onSaveDecision={handleSaveDecision}
                    onClose={handleCloseDetail}
                    headingRef={detailHeadingRef}
                  />
                ) : (
                  <div className="detail-placeholder">
                    <h2>Select a fridge</h2>
                    <p>
                      Open any fridge on the left to see why it has its status, inspect all nine
                      temperature slots against the 2.0 to 8.0 °C safe range, and record a decision
                      for Selina&apos;s morning handover.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )
        ) : (
          <HandoverView
            shiftId={shift.shift_id}
            asOf={shift.as_of}
            totalFridges={evaluatedFridges.length}
            nonSafeFridges={nonSafeFridges}
            decisions={currentDecisions}
            onInspectFridge={handleSelectFridge}
          />
        )}
      </main>
    </div>
  );
}
