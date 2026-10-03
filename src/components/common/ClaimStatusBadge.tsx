import React from 'react';
import { ClaimStatus } from '../../types';

interface ClaimStatusBadgeProps {
  status: ClaimStatus;
}

export const ClaimStatusBadge: React.FC<ClaimStatusBadgeProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'paid':
        return {
          label: 'Paid',
          dotColor: 'bg-emerald-500',
          textColor: 'text-emerald-700 dark:text-emerald-300'
        };
      case 'submitted':
        return {
          label: 'Submitted',
          dotColor: 'bg-sky-500',
          textColor: 'text-sky-700 dark:text-sky-300'
        };
      case 'in_review':
        return {
          label: 'In Review',
          dotColor: 'bg-amber-500',
          textColor: 'text-amber-700 dark:text-amber-300'
        };
      case 'scrubbing':
        return {
          label: 'Scrubbing',
          dotColor: 'bg-indigo-500',
          textColor: 'text-indigo-700 dark:text-indigo-300'
        };
      case 'denied':
        return {
          label: 'Denied',
          dotColor: 'bg-rose-500',
          textColor: 'text-rose-700 dark:text-rose-300'
        };
      case 'appealed':
        return {
          label: 'Appealed',
          dotColor: 'bg-purple-500',
          textColor: 'text-purple-700 dark:text-purple-300'
        };
      case 'draft':
      default:
        return {
          label: 'Draft',
          dotColor: 'bg-slate-400',
          textColor: 'text-slate-600 dark:text-slate-400'
        };
    }
  };

  const { label, dotColor, textColor } = getStatusConfig();

  // Zero-pill discipline: unboxed text with subtle alignment dot
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${textColor}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
