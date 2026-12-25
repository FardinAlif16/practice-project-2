import { useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Thermometer, X } from 'lucide-react';
import { formatTemp } from '../logic/triage';
import {
  ACTION_OPTIONS,
  type ActionType,
  type Decision,
  type EvaluatedFridge,
} from '../types';
import { StatusBadge } from './StatusBadge';
import { SaveDecisionButton } from './SaveDecisionButton';

interface FridgeDetailProps {
  item: EvaluatedFridge;
  decision?: Decision;
  makeSavesFail: boolean;
  onSaveDecision: (fridgeId: string, action: ActionType, note: string) => Promise<Decision>;
  onClose: () => void;
  headingRef?: React.RefObject<HTMLHeadingElement | null>;
}

function getSlotStatusTag(value: number | null): { label: string; cls: string } {
  if (value === null) return { label: 'Missing', cls: 'slot-missing' };
  if (value <= 0.0) return { label: '≤ 0.0 °C', cls: 'slot-freeze' };
  if (value < 2.0) return { label: '< 2.0 °C', cls: 'slot-out' };
  if (value > 8.0) return { label: '> 8.0 °C', cls: 'slot-out' };
  return { label: 'In range', cls: 'slot-in' };
}

export function FridgeDetail({
  item,
  decision,
  makeSavesFail,
  onSaveDecision,
  onClose,
  headingRef,
}: FridgeDetailProps) {
  const { fridge, status, reason, slots, latestReading } = item;

  const [selectedAction, setSelectedAction] = useState<ActionType | ''>(decision?.action ?? '');
  const [note, setNote] = useState<string>(decision?.note ?? '');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const saveBtnRef = useRef<HTMLButtonElement>(null);

  // Chart bounds so 0.0, 2.0, 8.0, and all values fit cleanly
  const numericValues = slots
    .map((s) => s.value)
    .filter((v): v is number => v !== null);
  const minVal = Math.min(-1, ...numericValues);
  const maxVal = Math.max(10, ...numericValues);
  const yMin = Math.floor(minVal - 0.5);
  const yMax = Math.ceil(maxVal + 0.5);
  const ySpan = Math.max(1, yMax - yMin);

  const chartW = 460;
  const chartH = 164;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const plotW = chartW - padLeft - padRight;
  const plotH = chartH - padTop - padBottom;

  const xFor = (i: number) => padLeft + (i / 8) * plotW;
  const yFor = (val: number) => padTop + ((yMax - val) / ySpan) * plotH;

  const safeTopY = yFor(8.0);
  const safeBottomY = yFor(2.0);
  const freezeY = yFor(0.0);

  // Connected line segments only across consecutive non-null slots (never fabricate across null)
  const lineSegments: string[] = [];
  let currentSegment: string[] = [];
  slots.forEach((slot, i) => {
    if (slot.value !== null) {
      currentSegment.push(`${xFor(i).toFixed(1)},${yFor(slot.value).toFixed(1)}`);
    } else if (currentSegment.length > 0) {
      if (currentSegment.length > 1) lineSegments.push(currentSegment.join(' '));
      currentSegment = [];
    }
  });
  if (currentSegment.length > 1) lineSegments.push(currentSegment.join(' '));

  const trimmedLen = note.trim().length;
  const rawLen = note.length;
  const isOverLimit = rawLen > 200;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setSaveError(null);
    setSaveSuccess(null);

    if (!selectedAction) {
      setValidationError('Pick one action (Move stock, Check in person, or Call technician).');
      return;
    }
    if (trimmedLen === 0) {
      setValidationError('Write a note of 1 to 200 characters. Spaces alone do not count.');
      return;
    }
    if (isOverLimit) {
      setValidationError(`Note is ${rawLen} characters. Keep it to 200 characters or fewer.`);
      return;
    }

    setIsSaving(true);
    try {
      const saved = await onSaveDecision(fridge.id, selectedAction, note.trim());
      setNote(saved.note);
      setSaveSuccess(`Decision saved at ${saved.savedAt}.`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Save failed — decision was not saved. Your action and note were kept so you can try again.';
      setSaveError(msg);
      requestAnimationFrame(() => {
        saveBtnRef.current?.focus();
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="detail-panel" aria-labelledby="detail-fridge-heading">
      <div className="detail-topbar">
        <button type="button" className="btn-back" onClick={onClose}>
          <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
          <span>Back to dashboard</span>
        </button>

        <button
          type="button"
          className="btn-close-desktop"
          onClick={onClose}
          aria-label="Close refrigerator details"
        >
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="detail-header">
        <div className="detail-title-group">
          <div className="detail-title-row">
            <h2
              id="detail-fridge-heading"
              ref={headingRef}
              tabIndex={-1}
              className="detail-title"
            >
              {fridge.name}
            </h2>
            <span className="detail-id">{fridge.id}</span>
          </div>
          <p className="detail-doses tabular-nums">
            {fridge.doses.toLocaleString('en-US')} vaccine doses
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="detail-temp-strip">
        <div className="temp-highlight">
          <Thermometer size={18} strokeWidth={2} className="temp-icon" aria-hidden="true" />
          <div>
            <span className="temp-strip-label">Latest reading</span>
            {latestReading && latestReading.value !== null ? (
              <span className="temp-strip-value tabular-nums">
                {formatTemp(latestReading.value)}{' '}
                <span className="temp-strip-time">at {latestReading.time} (+06:00)</span>
              </span>
            ) : (
              <span className="temp-strip-value temp-missing">No reading</span>
            )}
          </div>
        </div>

        <div className="safe-range-box">
          <span className="temp-strip-label">Safe range</span>
          <span className="safe-range-val tabular-nums">2.0 °C – 8.0 °C</span>
        </div>
      </div>

      {/* R3: One plain-sentence status explanation */}
      <div className="reason-box">
        <span className="section-eyebrow">Status explanation</span>
        <p className="reason-sentence">{reason}</p>
      </div>

      {/* R3: All 9 slots + chart with 2.0 to 8.0 °C range beside readings */}
      <div className="readings-section">
        <div className="readings-header">
          <h3 className="section-heading">9-Slot Temperature History (+06:00)</h3>
          <span className="safe-range-pill">Safe: 2.0 to 8.0 °C</span>
        </div>

        <div className="chart-wrap">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="temp-chart"
            role="img"
            aria-label={`Temperature history chart for ${fridge.name} showing the 2.0 to 8.0 °C safe band`}
          >
            <rect
              x={padLeft}
              y={safeTopY}
              width={plotW}
              height={Math.max(0, safeBottomY - safeTopY)}
              className="chart-safe-band"
            />
            <line x1={padLeft} y1={safeTopY} x2={chartW - padRight} y2={safeTopY} className="chart-safe-line" />
            <line x1={padLeft} y1={safeBottomY} x2={chartW - padRight} y2={safeBottomY} className="chart-safe-line" />
            <text x={padLeft - 6} y={safeTopY + 3} textAnchor="end" className="chart-axis-label chart-axis-safe">
              8.0
            </text>
            <text x={padLeft - 6} y={safeBottomY + 3} textAnchor="end" className="chart-axis-label chart-axis-safe">
              2.0
            </text>

            <line x1={padLeft} y1={freezeY} x2={chartW - padRight} y2={freezeY} className="chart-freeze-line" />
            <text x={padLeft - 6} y={freezeY + 3} textAnchor="end" className="chart-axis-label chart-axis-freeze">
              0.0
            </text>

            <text x={chartW - padRight - 4} y={safeTopY + 12} textAnchor="end" className="chart-band-label">
              Safe 2.0–8.0 °C
            </text>

            {lineSegments.map((pts, idx) => (
              <polyline key={idx} points={pts} className="chart-line" fill="none" />
            ))}

            {slots.map((slot, i) => {
              const cx = xFor(i);
              if (slot.value === null) {
                return (
                  <g key={slot.index}>
                    <line
                      x1={cx}
                      y1={padTop}
                      x2={cx}
                      y2={chartH - padBottom}
                      className="chart-missing-col"
                    />
                    <text x={cx} y={chartH - padBottom - 4} textAnchor="middle" className="chart-missing-x">
                      ×
                    </text>
                    <text x={cx} y={chartH - 7} textAnchor="middle" className="chart-time-label">
                      {slot.time}
                    </text>
                  </g>
                );
              }
              const cy = yFor(slot.value);
              const pointCls =
                slot.value <= 0.0
                  ? 'chart-dot-freeze'
                  : slot.value < 2.0 || slot.value > 8.0
                    ? 'chart-dot-out'
                    : 'chart-dot-in';
              return (
                <g key={slot.index}>
                  <circle cx={cx} cy={cy} r="4.2" className={pointCls} />
                  <text x={cx} y={chartH - 7} textAnchor="middle" className="chart-time-label">
                    {slot.time}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="slots-grid" role="list" aria-label="Nine temperature reading slots">
          {slots.map((slot) => {
            const tag = getSlotStatusTag(slot.value);
            return (
              <div key={slot.index} role="listitem" className={`slot-cell ${tag.cls}`}>
                <span className="slot-time tabular-nums">{slot.time}</span>
                {slot.value !== null ? (
                  <span className="slot-value tabular-nums">{formatTemp(slot.value)}</span>
                ) : (
                  <span className="slot-value slot-value-missing" aria-label="Missing reading">
                    — Missing
                  </span>
                )}
                <span className="slot-tag">{tag.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* R4 & R5: Decision Recording */}
      <div className="decision-section">
        <h3 className="section-heading">Night Desk Decision</h3>

        {status === 'Safe' ? (
          <p className="safe-note">
            <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
            <span>This refrigerator is Safe. No action or handover decision is required.</span>
          </p>
        ) : (
          <>
            {decision && (
              <div className="saved-summary">
                <div className="saved-summary-top">
                  <span className="saved-badge">
                    <CheckCircle2 size={14} strokeWidth={2.2} aria-hidden="true" />
                    <span>Saved decision</span>
                  </span>
                  <span className="saved-time tabular-nums">Saved at {decision.savedAt}</span>
                </div>
                <p className="saved-action">{decision.action}</p>
                <p className="saved-note-text">{decision.note}</p>
              </div>
            )}

            <form className="decision-form" onSubmit={handleSubmit} noValidate>
              <fieldset className="action-fieldset" disabled={isSaving}>
                <legend className="field-label">
                  {decision ? 'Replace action' : 'Action taken'}
                </legend>
                <div className="action-options">
                  {ACTION_OPTIONS.map((option) => {
                    const checked = selectedAction === option;
                    return (
                      <label
                        key={option}
                        className={`action-radio-card ${checked ? 'action-radio-checked' : ''}`}
                      >
                        <input
                          type="radio"
                          name="fridge-action"
                          value={option}
                          checked={checked}
                          onChange={() => {
                            setSelectedAction(option);
                            setValidationError(null);
                          }}
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="note-field">
                <div className="note-label-row">
                  <label htmlFor="decision-note" className="field-label">
                    Handover note for Selina (1–200 characters)
                  </label>
                  <span
                    className={`char-counter tabular-nums ${isOverLimit ? 'char-counter-over' : ''}`}
                    aria-live="polite"
                  >
                    {rawLen} / 200
                  </span>
                </div>
                <textarea
                  id="decision-note"
                  rows={3}
                  className={`note-textarea ${isOverLimit ? 'note-textarea-error' : ''}`}
                  value={note}
                  disabled={isSaving}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setValidationError(null);
                  }}
                  placeholder="Example: Moved 1,200 doses to Main 1 and logged door seal check."
                />
              </div>

              {validationError && (
                <div className="feedback-box feedback-error" role="alert">
                  <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
                  <span>{validationError}</span>
                </div>
              )}

              {saveError && (
                <div className="feedback-box feedback-error" role="alert">
                  <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
                  <span>{saveError}</span>
                </div>
              )}

              {saveSuccess && (
                <div className="feedback-box feedback-success" role="status">
                  <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
                  <span>{saveSuccess}</span>
                </div>
              )}

              <div className="form-actions">
                <SaveDecisionButton
                  buttonRef={saveBtnRef}
                  type="submit"
                  disabled={isSaving}
                  aria-busy={isSaving}
                >
                  {isSaving
                    ? 'Saving…'
                    : saveError
                      ? 'Try again'
                      : decision
                        ? 'Replace decision'
                        : 'Save decision'}
                </SaveDecisionButton>
                {makeSavesFail && (
                  <span className="fail-warning-hint">
                    Test switch ON: next save will fail
                  </span>
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
