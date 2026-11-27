/**
 * Response-shape adapters. The backend is inconsistent (`list` vs `data`, `sucess`,
 * `success: 'true'`, ...), so every response is read defensively and mapped to clean types.
 */
import { ATTENDANCE_STATUSES, WEEK_DAYS } from './constants';
import type {
  AttendanceRecord,
  AttendanceStatus,
  CheckInResult,
  ClassSchedule,
  CreatedStudent,
  LoginResult,
  Role,
  SessionUser,
  Student,
  TemporaryOverride,
  TimeWindow,
  WeekDay,
} from './types';

type Rec = Record<string, unknown>;

const rec = (value: unknown): Rec =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Rec) : {};
const arr = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const str = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);
const strOrNull = (value: unknown): string | null => (typeof value === 'string' ? value : null);

function toRole(value: unknown): Role {
  return value === 'admin' ? 'admin' : 'user';
}

function toStatus(value: unknown): AttendanceStatus {
  return ATTENDANCE_STATUSES.find((s) => s === value) ?? 'present';
}

function toDays(value: unknown): WeekDay[] {
  return arr(value).filter((d): d is WeekDay => WEEK_DAYS.some((w) => w === d));
}

export function adaptSessionUser(value: unknown): SessionUser {
  const o = rec(value);
  return {
    id: str(o.id ?? o._id),
    fullName: str(o.fullName),
    studentId: str(o.studentId),
    role: toRole(o.role),
  };
}

export function adaptStudent(value: unknown): Student {
  const o = rec(value);
  return {
    id: strOrNull(o._id ?? o.id),
    fullName: str(o.fullName),
    studentId: str(o.studentId),
    role: o.role === undefined ? null : toRole(o.role),
    createdAt: strOrNull(o.createdAt),
  };
}

export function adaptAttendance(value: unknown): AttendanceRecord {
  const o = rec(value);
  return {
    id: str(o._id ?? o.id),
    studentId: str(o.studentId),
    className: str(o.className),
    status: toStatus(o.status),
    date: str(o.date),
    checkInTime: str(o.checkInTime),
  };
}

function adaptWindow(value: unknown): TimeWindow {
  const o = rec(value);
  return {
    days: toDays(o.days),
    startTime: str(o.startTime),
    lateThreshold: str(o.lateThreshold),
    endTime: str(o.endTime),
  };
}

function adaptOverride(value: unknown): TemporaryOverride {
  const o = rec(value);
  return {
    ...adaptWindow(o),
    id: strOrNull(o._id ?? o.id),
    title: str(o.title, 'Temporary Session'),
    startDate: str(o.startDate),
    endDate: str(o.endDate),
  };
}

export function adaptSchedule(value: unknown): ClassSchedule {
  const o = rec(value);
  return {
    id: str(o._id ?? o.id),
    className: str(o.className),
    isActive: typeof o.isActive === 'boolean' ? o.isActive : true,
    regularSchedule: arr(o.regularSchedule).map(adaptWindow),
    temporaryOverrides: arr(o.temporaryOverrides).map(adaptOverride),
    createdAt: strOrNull(o.createdAt),
    updatedAt: strOrNull(o.updatedAt),
  };
}

/* ---------- whole-response parsers ---------- */

export function parseLogin(body: unknown): LoginResult | null {
  const o = rec(body);
  const token = str(o.token);
  const user = adaptSessionUser(o.user);
  if (!token || !user.id || !user.studentId) return null;
  return { token, user };
}

/** GET /admin/students -> { list: [...] } (not `data`) */
export function parseStudentList(body: unknown): Student[] {
  return arr(rec(body).list).map(adaptStudent);
}

/** GET /admin/students/:id -> { student } */
export function parseStudentDetail(body: unknown): Student {
  return adaptStudent(rec(body).student);
}

/** POST /admin/students -> 201 { message, student } */
export function parseCreatedStudent(body: unknown): CreatedStudent {
  const o = rec(body);
  return { message: str(o.message, 'User created successfully'), student: adaptStudent(o.student) };
}

/** GET /attendance/records and /attendance/student/:id -> { data: [...] } */
export function parseAttendanceList(body: unknown): AttendanceRecord[] {
  return arr(rec(body).data).map(adaptAttendance);
}

export function sortAttendanceNewestFirst(records: AttendanceRecord[]): AttendanceRecord[] {
  return [...records].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    return byDate !== 0 ? byDate : b.checkInTime.localeCompare(a.checkInTime);
  });
}

/** POST /attendance -> 200 { message, data: record } */
export function parseCheckIn(body: unknown): CheckInResult {
  const o = rec(body);
  return { message: str(o.message), record: adaptAttendance(o.data) };
}

/** PATCH /attendance/update/:id -> { data: record } */
export function parseAttendanceMutation(body: unknown): AttendanceRecord {
  return adaptAttendance(rec(body).data);
}

/** GET /schedules/records -> { data: [...] } */
export function parseScheduleList(body: unknown): ClassSchedule[] {
  return arr(rec(body).data).map(adaptSchedule);
}

/** GET /schedules/records/:className, POST /schedules, POST /schedules/override -> { data: schedule } */
export function parseSchedule(body: unknown): ClassSchedule {
  return adaptSchedule(rec(body).data);
}
