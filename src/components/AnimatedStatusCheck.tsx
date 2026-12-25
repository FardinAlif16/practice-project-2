/*
 * From Uiverse.io by mrhyddenn - https://uiverse.io/mrhyddenn/slippery-bear-64
 * MIT License, Copyright (c) mrhyddenn
 */

import './AnimatedStatusCheck.css';

interface AnimatedStatusCheckProps {
  checked: boolean;
}

export function AnimatedStatusCheck({ checked }: AnimatedStatusCheckProps) {
  return (
    <span
      className={`uiverse-check ${checked ? 'uiverse-check-active' : ''}`}
      aria-hidden="true"
    >
      <svg width="20" height="20" viewBox="0 0 18 18">
        <path d="M1,9 L1,3.5 C1,2 2,1 3.5,1 L14.5,1 C16,1 17,2 17,3.5 L17,14.5 C17,16 16,17 14.5,17 L3.5,17 C2,17 1,16 1,14.5 L1,9 Z" />
        <polyline points="1 9 7 14 15 4" />
      </svg>
    </span>
  );
}
