import {
  CalendarClock,
  ClipboardList,
  History,
  LayoutDashboard,
  Table2,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Match the path exactly (needed for the section roots). */
  end?: boolean;
}

export const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/check-in', label: 'Check-in', icon: UserCheck },
  { to: '/admin/attendance', label: 'Attendance', icon: ClipboardList },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/schedules', label: 'Schedules', icon: CalendarClock },
];

export const STUDENT_NAV: NavItem[] = [
  { to: '/me', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/me/attendance', label: 'History', icon: History },
  { to: '/schedules', label: 'Timetable', icon: Table2 },
];

export function navLinkClass(isActive: boolean): string {
  return [
    'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
    isActive
      ? 'bg-brand-50 font-medium text-brand-700'
      : 'text-muted hover:bg-slate-50 hover:text-ink',
  ].join(' ');
}
