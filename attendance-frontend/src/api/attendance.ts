import {
  parseAttendanceList,
  parseAttendanceMutation,
  parseCheckIn,
  sortAttendanceNewestFirst,
} from '@/lib/adapters';
import { isEmptyListResponse } from '@/lib/errors';
import { request, seg } from '@/lib/http';
import type { AttendanceRecord, AttendanceStatus, CheckInResult } from '@/lib/types';

/**
 * POST /api/attendance (admin).
 * The validator demands `status`, but the server computes present/late itself and ignores it.
 * We send "present" and always display the status the server returns.
 */
export async function checkIn(input: {
  studentId: string;
  className: string;
}): Promise<CheckInResult> {
  return parseCheckIn(
    await request('/api/attendance', {
      method: 'POST',
      body: {
        studentId: input.studentId,
        className: input.className.trim(),
        status: 'present',
      },
    }),
  );
}

/** GET /api/attendance/records. A JSON 404 means "no records yet" and becomes []. */
export async function listAttendance(signal?: AbortSignal): Promise<AttendanceRecord[]> {
  try {
    return parseAttendanceList(await request('/api/attendance/records', { signal }));
  } catch (error) {
    if (isEmptyListResponse(error)) return [];
    throw error;
  }
}

/** GET /api/attendance/student/:studentId. A JSON 404 means "no records yet" and becomes []. */
export async function listStudentAttendance(
  studentId: string,
  signal?: AbortSignal,
): Promise<AttendanceRecord[]> {
  try {
    const body = await request(`/api/attendance/student/${seg(studentId)}`, { signal });
    return sortAttendanceNewestFirst(parseAttendanceList(body));
  } catch (error) {
    if (isEmptyListResponse(error)) return [];
    throw error;
  }
}

/** PATCH /api/attendance/update/:studentId (admin). `date` is a "YYYY-MM-DD" key. */
export async function updateAttendance(input: {
  studentId: string;
  date: string;
  status: AttendanceStatus;
}): Promise<AttendanceRecord> {
  return parseAttendanceMutation(
    await request(`/api/attendance/update/${seg(input.studentId)}`, {
      method: 'PATCH',
      body: { date: input.date, status: input.status },
    }),
  );
}

/** DELETE /api/attendance/delete/:studentId?date=YYYY-MM-DD */
export async function deleteAttendance(input: { studentId: string; date: string }): Promise<void> {
  await request(`/api/attendance/delete/${seg(input.studentId)}`, {
    method: 'DELETE',
    query: { date: input.date },
  });
}
