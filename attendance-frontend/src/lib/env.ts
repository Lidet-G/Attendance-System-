/**
 * In dev the Vite proxy forwards /api to the backend, so requests stay same-origin.
 * In a production build VITE_API_URL is the backend origin (empty = same origin / reverse proxy).
 */
export const API_BASE: string = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
