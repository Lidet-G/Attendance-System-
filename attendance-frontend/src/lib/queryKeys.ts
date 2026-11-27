export const qk = {
  students: ['students'] as const,
  student: (studentId: string) => ['students', studentId] as const,
  attendance: ['attendance'] as const,
  attendanceOf: (studentId: string) => ['attendance', 'student', studentId] as const,
  schedules: ['schedules'] as const,
  schedule: (className: string) => ['schedules', className] as const,
};
