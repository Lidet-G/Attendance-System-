import { parseCreatedStudent, parseStudentDetail, parseStudentList } from '@/lib/adapters';
import { request, seg } from '@/lib/http';
import type { CreatedStudent, Student } from '@/lib/types';

/** GET /api/admin/students (admin). An empty list is a normal 200. */
export async function listStudents(signal?: AbortSignal): Promise<Student[]> {
  return parseStudentList(await request('/api/admin/students', { signal }));
}

/** GET /api/admin/students/:studentId (admin). 404 "Studnet NOT FOUND" surfaces as ApiError. */
export async function getStudent(studentId: string, signal?: AbortSignal): Promise<Student> {
  return parseStudentDetail(await request(`/api/admin/students/${seg(studentId)}`, { signal }));
}

/** POST /api/admin/students (admin). The server generates the student ID. */
export async function createStudent(input: {
  fullName: string;
  password: string;
}): Promise<CreatedStudent> {
  return parseCreatedStudent(
    await request('/api/admin/students', {
      method: 'POST',
      body: { fullName: input.fullName.trim(), password: input.password },
    }),
  );
}
