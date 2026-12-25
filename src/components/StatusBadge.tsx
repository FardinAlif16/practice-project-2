import type { Status } from '../types';

interface StatusBadgeProps {
  status: Status;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const cls =
    status === 'Act now'
      ? 'status-badge status-act-now'
      : status === 'No signal'
        ? 'status-badge status-no-signal'
        : status === 'Watch'
          ? 'status-badge status-watch'
          : 'status-badge status-safe';

  return (
    <span className={cls}>
      <span className="status-icon" aria-hidden="true">
        {status === 'Act now' && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <polygon
              points="5,1.5 11,1.5 14.5,5 14.5,11 11,14.5 5,14.5 1.5,11 1.5,5"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <line x1="8" y1="4.8" x2="8" y2="8.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="8" cy="11.4" r="1" fill="currentColor" />
          </svg>
        )}
        {status === 'No signal' && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" />
            <line x1="3.6" y1="12.4" x2="12.4" y2="3.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )}
        {status === 'Watch' && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 2L14.4 13.2H1.6L8 2Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="8" y1="6.2" x2="8" y2="9.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="8" cy="11.5" r="0.9" fill="currentColor" />
          </svg>
        )}
        {status === 'Safe' && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M5.2 8.2L7.2 10.2L11 6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span>{status}</span>
    </span>
  );
}
