import { parseSchedule, parseScheduleList } from '@/lib/adapters';
import { ApiError } from '@/lib/errors';
import { request, seg } from '@/lib/http';
import type { ClassSchedule, TimeWindow, WeekDay } from '@/lib/types';

/**
 * GET /api/schedules/records.
 * Backend caveat: this call also purges temporary overrides (see BACKEND_PATCHES.md).
 */
export async function listSchedules(signal?: AbortSignal): Promise<ClassSchedule[]> {
  return parseScheduleList(await request('/api/schedules/records', { signal }));
}

/** GET /api/schedules/records/:className. "Not found" is a 400 on this endpoint. */
export async function getSchedule(className: string, signal?: AbortSignal): Promise<ClassSchedule> {
  return parseSchedule(await request(`/api/schedules/records/${seg(className)}`, { signal }));
}

/** The backend answers an unknown class with 400, not 404. */
export function isScheduleNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 400 && /not found/i.test(error.message);
}

/** POST /api/schedules (admin). Upsert by className; replaces ALL regular windows. */
export async function saveSchedule(input: {
  className: string;
  regularSchedule: TimeWindow[];
}): Promise<ClassSchedule> {
  return parseSchedule(
    await request('/api/schedules', {
      method: 'POST',
      body: {
        className: input.className.trim(),
        regularSchedule: input.regularSchedule,
      },
    }),
  );
}

export interface OverrideInput {
  className: string;
  title?: string;
  /** "YYYY-MM-DD" */
  startDate: string;
  endDate: string;
  days: WeekDay[];
  startTime: string;
  lateThreshold: string;
  endTime: string;
}

/** POST /api/schedules/override (admin). Requires a baseline schedule for the class. */
export async function addOverride(input: OverrideInput): Promise<ClassSchedule> {
  const title = input.title?.trim();
  return parseSchedule(
    await request('/api/schedules/override', {
      method: 'POST',
      body: {
        className: input.className.trim(),
        ...(title ? { title } : {}),
        startDate: input.startDate,
        endDate: input.endDate,
        days: input.days,
        startTime: input.startTime,
        lateThreshold: input.lateThreshold,
        endTime: input.endTime,
      },
    }),
  );
}

/** DELETE /api/schedules/records/:className (admin). Attendance records are kept. */
export async function deleteSchedule(className: string): Promise<void> {
  await request(`/api/schedules/records/${seg(className)}`, { method: 'DELETE' });
}
