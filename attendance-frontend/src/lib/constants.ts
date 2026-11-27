import type { AttendanceStatus, WeekDay } from './types';

/** Mirrors the backend validator: መርሐ/0001/19 */
export const STUDENT_ID_PATTERN = /^መርሐ\/\d{4}\/\d{2}$/;

export const ADDIS_TZ = 'Africa/Addis_Ababa';

export const ATTENDANCE_STATUSES: readonly AttendanceStatus[] = [
  'present',
  'late',
  'excused',
  'absent',
];

export const WEEK_DAYS: readonly WeekDay[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

/** Warn this long before the JWT (1 day lifetime, no refresh endpoint) runs out. */
export const SESSION_WARNING_MS = 5 * 60 * 1000;
