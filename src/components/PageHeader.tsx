import { useRef } from 'react';
import { Clock, Upload } from 'lucide-react';
import { formatAsOfBdt } from '../logic/triage';

interface PageHeaderProps {
  shiftId: string;
  asOf: string;
  makeSavesFail: boolean;
  onToggleMakeSavesFail: (checked: boolean) => void;
  onSelectFile: (file: File) => void;
  isLoadingShift: boolean;
}

export function PageHeader({
  shiftId,
  asOf,
  makeSavesFail,
  onToggleMakeSavesFail,
  onSelectFile,
  isLoadingShift,
}: PageHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    e.target.value = '';
  };

  return (
    <header className="page-header">
      <div className="page-header-left">
        <div className="shift-status-row">
          <span className="shift-pill">
            <Clock size={13} strokeWidth={2} aria-hidden="true" />
            <span>Shift {shiftId}</span>
          </span>
          <span className="shift-time-text tabular-nums">
            As of {formatAsOfBdt(asOf)}
          </span>
        </div>

        <h1 className="page-title">Cold Chain Night Desk</h1>
        <p className="page-description">
          Monitor refrigerators, identify issues, and record actions.
        </p>
      </div>

      <div className="page-header-actions">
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
          className="btn btn-primary"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoadingShift}
        >
          <Upload size={15} strokeWidth={2} aria-hidden="true" />
          <span>{isLoadingShift ? 'Loading shift…' : 'Load shift file'}</span>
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
    </header>
  );
}
