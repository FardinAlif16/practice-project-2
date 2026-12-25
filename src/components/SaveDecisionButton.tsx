/*
 * From Uiverse.io by Codecite - https://uiverse.io/Codecite/modern-pig-84
 * MIT License, Copyright (c) Codecite ( Codecite)
 */

import type { ButtonHTMLAttributes, Ref } from 'react';
import './SaveDecisionButton.css';

interface SaveDecisionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  buttonRef?: Ref<HTMLButtonElement>;
}

export function SaveDecisionButton({
  buttonRef,
  className = '',
  children,
  ...props
}: SaveDecisionButtonProps) {
  return (
    <button
      ref={buttonRef}
      className={`uiverse-save-btn ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
