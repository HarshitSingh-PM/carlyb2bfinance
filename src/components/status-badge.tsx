'use client';

import { getStatusLabel, getStatusColor, cn } from '@/lib/utils';
import { ApplicationStatus } from '@/lib/types';

type StatusBadgeProps = {
  status: ApplicationStatus;
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        getStatusColor(status)
      )}
    >
      {getStatusLabel(status)}
    </span>
  );
}
