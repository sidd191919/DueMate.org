import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { ComputedAssignmentStatus } from '../types/duemate';

interface StatusIndicatorProps {
  status: ComputedAssignmentStatus;
  dueToday?: boolean;
}

export function StatusIndicator({ status, dueToday = false }: StatusIndicatorProps) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }

  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap shrink-0">
        <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
        <span>Overdue</span>
      </span>
    );
  }

  if (dueToday) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap shrink-0">
        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        <span>Due Today</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
      <span>Pending</span>
    </span>
  );
}
