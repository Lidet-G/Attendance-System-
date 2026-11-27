import { ADDIS_TZ } from './constants';
import { gregorianToEthiopian } from './ethiopian';

const DASH = '—';

function parse(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const attendanceDateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const longDateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: ADDIS_TZ,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const shortDateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const clockFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: ADDIS_TZ,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Attendance `date` fields are UTC midnight keys: always read them in UTC. */
export function formatAttendanceDate(value: string | null | undefined): string {
  const date = parse(value);
  return date ? attendanceDateFmt.format(date) : DASH;
}

/** Same UTC rule, without the weekday (override ranges, created dates). */
export function formatShortDate(value: string | null | undefined): string {
  const date = parse(value);
  return date ? shortDateFmt.format(date) : DASH;
}

/** "Wednesday, 11 November 2026" in Addis Ababa time. */
export function formatLongDate(value: string | Date): string {
  const date = parse(value);
  return date ? longDateFmt.format(date) : DASH;
}

/** "08:42" in Addis Ababa time, for check-in timestamps. */
export function formatClock(value: string | null | undefined): string {
  const date = parse(value);
  return date ? clockFmt.format(date) : DASH;
}

/** "08:30 – 10:00" for schedule windows. */
export function formatWindow(startTime: string, endTime: string): string {
  return `${startTime} – ${endTime}`;
}

/** "2026-11-11": the key the update/delete endpoints expect. */
export function toDateKey(value: string | Date | null | undefined): string {
  const date = parse(value);
  return date ? date.toISOString().slice(0, 10) : '';
}

function ymdInZone(date: Date, timeZone: string): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const pick = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { y: pick('year'), m: pick('month'), d: pick('day') };
}

/** "Hidar 2, 2019" for a point in time, read in Addis Ababa time. */
export function ethiopianLabel(value: string | Date | null | undefined): string {
  const date = parse(value);
  if (!date) return DASH;
  const { y, m, d } = ymdInZone(date, ADDIS_TZ);
  const eth = gregorianToEthiopian(y, m, d);
  return `${eth.monthName} ${eth.day}, ${eth.year}`;
}

/** Same, for attendance/override date keys (UTC midnight). */
export function ethiopianLabelForDateKey(value: string | null | undefined): string {
  const date = parse(value);
  if (!date) return DASH;
  const { y, m, d } = ymdInZone(date, 'UTC');
  const eth = gregorianToEthiopian(y, m, d);
  return `${eth.monthName} ${eth.day}, ${eth.year}`;
}

/** Up to two initials; works for Latin and Ge'ez names. */
export function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map((w) => Array.from(w)[0] ?? '');
  return letters.join('').toLocaleUpperCase('en');
}
