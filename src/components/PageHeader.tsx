import { useRef } from 'react';
import { Upload } from 'lucide-react';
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
        <h1 className="page-title">Cold Chain Night Desk</h1>
        <p className="shift-time-text tabular-nums" title={`Shift: ${shiftId}`}>
          {formatAsOfBdt(asOf)}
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
          <Upload size={16} strokeWidth={2} aria-hidden="true" />
          <span>{isLoadingShift ? 'Loading…' : 'Load shift file'}</span>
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
          <span className="switch-label">Make saves fail</span>
        </label>
      </div>
    </header>
  );
}
