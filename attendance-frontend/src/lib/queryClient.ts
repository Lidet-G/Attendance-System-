import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './errors';

/** Retry only transient failures (network / 5xx). 4xx answers are final. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false;
  if (error instanceof ApiError) {
    return error.kind === 'network' || error.kind === 'unreachable' || error.status >= 500;
  }
  return false;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      retry: shouldRetry,
    },
    mutations: { retry: false },
  },
});
