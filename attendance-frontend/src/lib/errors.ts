/**
 * Every failure the UI can see is turned into an ApiError.
 *
 * The backend answers errors in several shapes; all of them are handled here:
 *   { message }                                  controllers
 *   { messsage }                                 createStudent 400 (typo on the server)
 *   { success:false, message }                   attendance / schedule controllers
 *   { success:false, errors:[{field,message}] }  express-validator
 *   HTML page                                    Express default handler (no errorHandler.js)
 *   Mongo "E11000 duplicate key ..." text        returned inside a 500 message
 */

export type ApiErrorKind =
  | 'network' // fetch itself failed
  | 'unreachable' // proxy / gateway could not reach the backend
  | 'server' // 5xx with a non-JSON body
  | 'http' // normal JSON error from the API
  | 'parse'; // 2xx but unreadable body

export interface ApiErrorInit {
  message: string;
  status?: number;
  kind?: ApiErrorKind;
  fieldErrors?: Record<string, string>;
  hasJsonBody?: boolean;
}

export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  readonly fieldErrors: Record<string, string>;
  readonly hasJsonBody: boolean;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status ?? 0;
    this.kind = init.kind ?? 'http';
    this.fieldErrors = init.fieldErrors ?? {};
    this.hasJsonBody = init.hasJsonBody ?? false;
  }

  static network(): ApiError {
    return new ApiError({
      message: "Can't reach the server. Check your connection and try again.",
      kind: 'network',
    });
  }
}

const STATUS_FALLBACKS: Record<number, string> = {
  400: 'The request was not accepted. Check the details and try again.',
  401: 'Your session is invalid or has expired. Sign in again.',
  403: 'You do not have permission to do that.',
  404: 'The requested item was not found.',
};

const MESSAGE_KEYS = ['message', 'messsage', 'error', 'msg'] as const;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function extractMessage(json: unknown): string | undefined {
  const obj = asRecord(json);
  if (!obj) return undefined;
  for (const key of MESSAGE_KEYS) {
    const value = obj[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
}

function extractFieldErrors(json: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  const obj = asRecord(json);
  const list = obj?.errors;
  if (!Array.isArray(list)) return out;
  for (const item of list) {
    const entry = asRecord(item);
    if (!entry) continue;
    const field = entry.field ?? entry.path;
    const message = entry.message ?? entry.msg;
    if (typeof field === 'string' && typeof message === 'string' && !(field in out)) {
      out[field] = message;
    }
  }
  return out;
}

/** Turns raw Mongo duplicate-key text into something a registrar can act on. */
export function friendlyDuplicateKeyMessage(raw: string): string | null {
  if (!/E11000|duplicate key/i.test(raw)) return null;
  if (/studentId_1_date_1/.test(raw)) {
    return 'This student already has an attendance record for today. Only one record per student per day is allowed.';
  }
  if (/className_1/.test(raw)) {
    return 'A class with this name already exists.';
  }
  if (/studentId_1/.test(raw)) {
    return 'That student ID is already in use. Try again.';
  }
  return 'This record already exists.';
}

interface BuildInput {
  status: number;
  json: unknown;
  isJson: boolean;
  text: string;
}

export function buildApiError({ status, json, isJson, text }: BuildInput): ApiError {
  if (!isJson && status >= 500) {
    const gatewayDown = status === 502 || status === 503 || status === 504 || text.trim() === '';
    return new ApiError({
      status,
      kind: gatewayDown ? 'unreachable' : 'server',
      message: gatewayDown
        ? "Can't reach the server. Make sure the backend is running, then try again."
        : 'The server hit an unexpected error. Try again in a moment.',
    });
  }

  const fieldErrors = extractFieldErrors(json);
  let message = extractMessage(json);

  if (!message && Object.keys(fieldErrors).length > 0) {
    message = Array.from(new Set(Object.values(fieldErrors))).join('. ');
  }

  if (message) {
    const duplicate = friendlyDuplicateKeyMessage(message);
    if (duplicate) message = duplicate;
  }

  return new ApiError({
    status,
    kind: 'http',
    message: message ?? STATUS_FALLBACKS[status] ?? 'Something went wrong. Try again.',
    fieldErrors,
    hasJsonBody: isJson,
  });
}

/**
 * The attendance list endpoints answer "no data yet" with a JSON 404.
 * An HTML 404 (wrong URL) is a real error, so require a JSON body.
 */
export function isEmptyListResponse(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404 && error.hasJsonBody;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Try again.'): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
