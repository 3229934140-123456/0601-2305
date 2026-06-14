import type { CaseStatus } from '@/types';
import { statusMap } from '@/utils/format';

interface StatusBadgeProps {
  status: CaseStatus;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const config = statusMap[status];
  
  return (
    <span className={`status-badge ${config.color} ${className}`}>
      {config.label}
    </span>
  );
}
