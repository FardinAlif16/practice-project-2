import { useRef } from 'react';
import { formatAsOfBdt } from '../logic/triage';

export type ActiveView = 'board' | 'handover';

interface HeaderProps {
  shiftId: string;
  asOf: string;
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  totalFridges: number;
  undecidedCount: number;
  nonSafeCount: number;
  makeSavesFail: boolean;
  onToggleMakeSavesFail: (checked: boolean) => void;
  onSelectFile: (file: File) => void;
  isLoadingShift: boolean;
}

export function Header({
  shiftId,
  asOf,
  activeView,
  onChangeView,
  totalFridges,
  undecidedCount,
  nonSafeCount,
  makeSavesFail,
  onToggleMakeSavesFail,
  onSelectFile,
  isLoadingShift,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    e.target.value = '';
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-top">
          <div className="brand-block">
            <h1 className="app-title">Cold Chain Night Desk</h1>
            <p className="shift-meta">
              <span className="meta-pill">Shift: {shiftId}</span>
              <span className="meta-pill">As of: {formatAsOfBdt(asOf)}</span>
            </p>
          </div>

          <div className="header-controls">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={handleFileChange}
              tabIndex={-1}
              aria-hidden="true"
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoadingShift}
            >
              {isLoadingShift ? 'Loading shift…' : 'Load shift file'}
            </button>

            <label className="fail-switch" htmlFor="make-saves-fail-switch">
              <input
                id="make-saves-fail-switch"
                type="checkbox"
                role="switch"
                checked={makeSavesFail}
                onChange={(e) => onToggleMakeSavesFail(e.target.checked)}
              />
              <span className="switch-track" aria-hidden="true">
                <span className="switch-thumb" />
              </span>
              <span className="switch-label">
                Make saves fail{makeSavesFail ? ' (ON)' : ''}
              </span>
            </label>
          </div>
        </div>

        <nav className="view-tabs" aria-label="Desk views">
          <button
            type="button"
            className={`tab-btn ${activeView === 'board' ? 'tab-active' : ''}`}
            aria-current={activeView === 'board' ? 'page' : undefined}
            onClick={() => onChangeView('board')}
          >
            <span>Night Board</span>
            <span className="tab-count">{totalFridges}</span>
          </button>

          <button
            type="button"
            className={`tab-btn ${activeView === 'handover' ? 'tab-active' : ''}`}
            aria-current={activeView === 'handover' ? 'page' : undefined}
            onClick={() => onChangeView('handover')}
          >
            <span>Morning Handover</span>
            <span
              className={`tab-count ${undecidedCount > 0 ? 'tab-count-warn' : 'tab-count-ok'}`}
            >
              {nonSafeCount === 0
                ? '0'
                : undecidedCount > 0
                  ? `${undecidedCount} left`
                  : 'All saved'}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
