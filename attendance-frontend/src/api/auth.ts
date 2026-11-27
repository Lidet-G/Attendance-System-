import { ApiError } from '@/lib/errors';
import { parseLogin } from '@/lib/adapters';
import { request } from '@/lib/http';
import type { LoginResult } from '@/lib/types';

/** POST /api/auth/login */
export async function login(studentId: string, password: string): Promise<LoginResult> {
  const body = await request('/api/auth/login', {
    method: 'POST',
    body: { studentId, password },
    isLogin: true,
  });
  const result = parseLogin(body);
  if (!result) {
    throw new ApiError({ kind: 'parse', message: 'The server sent an incomplete sign-in response.' });
  }
  return result;
}
