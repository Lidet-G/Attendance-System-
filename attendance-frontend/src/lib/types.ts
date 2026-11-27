export type Role = 'user' | 'admin';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export type WeekDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface SessionUser {
  id: string;
  fullName: string;
  studentId: string;
  role: Role;
}

export interface Session {
  token: string;
  user: SessionUser;
}

export interface Student {
  /** Not returned by the list endpoint (it selects `-_id`). */
  id: string | null;
  fullName: string;
  studentId: string;
  role: Role | null;
  createdAt: string | null;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  className: string;
  status: AttendanceStatus;
  /** UTC midnight ISO string. Always format with timeZone "UTC". */
  date: string;
  /** Full timestamp. Format in Africa/Addis_Ababa. */
  checkInTime: string;
}

export interface TimeWindow {
  days: WeekDay[];
  /** 24-hour "HH:MM" */
  startTime: string;
  lateThreshold: string;
  endTime: string;
}

export interface TemporaryOverride extends TimeWindow {
  id: string | null;
  title: string;
  /** UTC midnight ISO strings */
  startDate: string;
  endDate: string;
}

export interface ClassSchedule {
  id: string;
  className: string;
  isActive: boolean;
  regularSchedule: TimeWindow[];
  temporaryOverrides: TemporaryOverride[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface LoginResult {
  token: string;
  user: SessionUser;
}

export interface CheckInResult {
  message: string;
  record: AttendanceRecord;
}

export interface CreatedStudent {
  message: string;
  student: Student;
}
