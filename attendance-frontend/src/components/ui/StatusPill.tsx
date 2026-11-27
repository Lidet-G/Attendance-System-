import { cn } from '@/lib/cn';
import type { AttendanceStatus } from '@/lib/types';

const styles: Record<AttendanceStatus, { pill: string; dot: string; label: string }> = {
  present: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Present',
  },
  late: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Late',
  },
  excused: {
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    label: 'Excused',
  },
  absent: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    label: 'Absent',
  },
};

export function statusLabel(status: AttendanceStatus): string {
  return styles[status].label;
}

export function StatusPill({ status, className }: { status: AttendanceStatus; className?: string }) {
  const s = styles[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        s.pill,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} aria-hidden="true" />
      {s.label}
    </span>
  );
}
