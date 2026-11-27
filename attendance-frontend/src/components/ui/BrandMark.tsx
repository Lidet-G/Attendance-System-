import { cn } from '@/lib/cn';

/** The Ge'ez "መ" (me) from መርሐ, set in the single brand accent. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-lg font-semibold leading-none text-white',
        className,
      )}
    >
      መ
    </span>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark />
      <span className={cn('text-[15px] font-semibold tracking-tight', light ? 'text-white' : 'text-ink')}>
        Merha Attendance
      </span>
    </span>
  );
}
