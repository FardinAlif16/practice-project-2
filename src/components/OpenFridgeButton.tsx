/*
 * From Uiverse.io by felipesntr - https://uiverse.io/felipesntr/yellow-robin-29
 * MIT License, Copyright (c) felipesntr (Felipe Santos)
 */

import type { ButtonHTMLAttributes, Ref } from 'react';
import './OpenFridgeButton.css';

interface OpenFridgeButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  buttonRef?: Ref<HTMLButtonElement>;
}

export function OpenFridgeButton({
  buttonRef,
  className = '',
  children,
  ...props
}: OpenFridgeButtonProps) {
  return (
    <button
      ref={buttonRef}
      className={`uiverse-open-btn ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
