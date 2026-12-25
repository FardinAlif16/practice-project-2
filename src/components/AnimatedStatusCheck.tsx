/*
 * From Uiverse.io by mrhyddenn - https://uiverse.io/mrhyddenn/slippery-bear-64
 * MIT License, Copyright (c) mrhyddenn
 */

import type { Status } from '../types';
import './AnimatedStatusCheck.css';

interface AnimatedStatusCheckProps {
  status: Status;
  checked: boolean;
}

export function AnimatedStatusCheck({ status, checked }: AnimatedStatusCheckProps) {
  return (
    <span
      className={`uiverse-check ${checked ? 'uiverse-check-active' : ''}`}
      aria-hidden="true"
    >
      <svg width="20" height="20" viewBox="0 0 24 24">
        {status === 'Act now' && (
          <>
            <polygon
              className="uiverse-icon-stroke"
              pathLength={60}
              points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"
            />
            <line className="uiverse-icon-stroke" pathLength={60} x1="12" y1="8" x2="12" y2="12" />
            <line className="uiverse-icon-stroke" pathLength={60} x1="12" y1="16" x2="12.01" y2="16" />
          </>
        )}

        {status === 'No signal' && (
          <>
            <line className="uiverse-icon-stroke" pathLength={60} x1="2" y1="2" x2="22" y2="22" />
            <path className="uiverse-icon-stroke" pathLength={60} d="M8.5 16.5a5 5 0 0 1 7 0" />
            <path className="uiverse-icon-stroke" pathLength={60} d="M2 8.82a15 15 0 0 1 4.17-2.65" />
            <path className="uiverse-icon-stroke" pathLength={60} d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
            <path className="uiverse-icon-stroke" pathLength={60} d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
            <path className="uiverse-icon-stroke" pathLength={60} d="M5 12.859a10 10 0 0 1 5.17-2.69" />
            <line className="uiverse-icon-stroke" pathLength={60} x1="12" y1="20" x2="12.01" y2="20" />
          </>
        )}

        {status === 'Watch' && (
          <>
            <path
              className="uiverse-icon-stroke"
              pathLength={60}
              d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"
            />
            <line className="uiverse-icon-stroke" pathLength={60} x1="12" y1="9" x2="12" y2="13" />
            <line className="uiverse-icon-stroke" pathLength={60} x1="12" y1="17" x2="12.01" y2="17" />
          </>
        )}

        {status === 'Safe' && (
          <>
            <circle className="uiverse-icon-stroke" pathLength={60} cx="12" cy="12" r="10" />
            <path className="uiverse-icon-stroke" pathLength={60} d="m9 12 2 2 4-4" />
          </>
        )}

        <polyline
          className="uiverse-checkmark"
          pathLength={20}
          points="4 12.5 9.5 18 20 6"
          strokeWidth="2.3"
        />
      </svg>
    </span>
  );
}
