import type { Role } from '@/lib/types';

export function homeFor(role: Role): string {
  return role === 'admin' ? '/admin' : '/me';
}

/**
 * Validates the ?returnTo= value so login can never redirect off-site or into an area
 * the signed-in role cannot open.
 */
export function resolveReturnTo(raw: string | null, role: Role): string {
  const home = homeFor(role);
  if (!raw) return home;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return home;
  if (raw === '/login' || raw.startsWith('/login?') || raw.startsWith('/login/')) return home;
  if (raw.startsWith('/admin') && role !== 'admin') return home;
  if (raw.startsWith('/me') && role === 'admin') return home;
  return raw;
}
