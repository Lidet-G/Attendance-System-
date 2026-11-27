import { useAuth } from '@/auth/AuthContext';
import { AdminLayout } from './AdminLayout';
import { StudentLayout } from './StudentLayout';

/** For screens both roles can open (the read-only timetable): wrap them in the shell that matches the role. */
export function RoleLayout() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminLayout /> : <StudentLayout />;
}
