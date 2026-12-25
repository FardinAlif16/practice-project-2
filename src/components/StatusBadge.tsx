import { AlertOctagon, AlertTriangle, CheckCircle2, WifiOff } from 'lucide-react';
import type { Status } from '../types';

interface StatusBadgeProps {
  status: Status;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config =
    status === 'Act now'
      ? { cls: 'status-badge status-act-now', Icon: AlertOctagon }
      : status === 'No signal'
        ? { cls: 'status-badge status-no-signal', Icon: WifiOff }
        : status === 'Watch'
          ? { cls: 'status-badge status-watch', Icon: AlertTriangle }
          : { cls: 'status-badge status-safe', Icon: CheckCircle2 };

  const { cls, Icon } = config;

  return (
    <span className={cls}>
      <Icon size={14} strokeWidth={2} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
