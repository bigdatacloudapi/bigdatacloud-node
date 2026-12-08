/**
 * Stable error kinds for every failed call.
 * The API key is never included in `message`, `description` or `responseBody`.
 */
export type ErrorKind =
  | 'Configuration'
  | 'InvalidKey'
  | 'QuotaExceeded'
  | 'AccessDenied'
  | 'NotFound'
  | 'InvalidRequest'
  | 'Server'
  | 'Network';

export interface BigDataCloudErrorInit {
  kind: ErrorKind;
  message: string;
  statusCode?: number | null;
  description?: string;
  path?: string;
  responseBody?: string;
  cause?: unknown;
}

/**
 * One error type for configuration, HTTP and network failures.
 *
 * The positional constructor is kept so existing `new BigDataCloudError(message, status, body, description)`
 * call sites keep working. Prefer the object form.
 */
export class BigDataCloudError extends Error {
  readonly kind: ErrorKind;
  /** HTTP status. Null when the call never received a response, which is a network error. */
  readonly statusCode: number | null;
  /** Server `description` field, when the body included one. */
  readonly description?: string;
  /**
   * @deprecated Use `description`.
   * Same value, kept so existing readers of `apiDescription` keep working.
   */
  readonly apiDescription?: string;
  /** Endpoint path, for example `/data/ip-geolocation`. Absent for configuration errors. */
  readonly path?: string;
  readonly responseBody: string;

  constructor(messageOrInit: string | BigDataCloudErrorInit, statusCode?: number, responseBody?: string, apiDescription?: string, cause?: unknown) {
    const init: BigDataCloudErrorInit = typeof messageOrInit === 'string'
      ? {
          kind: classifyHttpStatus(statusCode ?? 0, apiDescription),
          message: messageOrInit,
          statusCode,
          responseBody,
          description: apiDescription,
          cause,
        }
      : messageOrInit;
    super(init.message);
    this.name = 'BigDataCloudError';
    this.kind = init.kind;
    this.statusCode = init.statusCode === undefined ? null : init.statusCode;
    this.description = init.description;
    this.apiDescription = init.description;
    this.path = init.path;
    this.responseBody = init.responseBody ?? '';
    if (init.cause !== undefined) {
      (this as { cause?: unknown }).cause = init.cause;
    }
  }
}

/**
 * Classify an HTTP status.
 *
 * 403 uses the description text only. Both "monthly" and "reached" means the
 * monthly quota is used up. The generic sentence "access denied or your quota
 * limit has been exceeded" is an invalid, missing, blacklisted or not-entitled
 * key. Any other 403 is access denied. The word "quota" on its own is not enough.
 * HTTP 401 is InvalidRequest: the API does not send 401.
 */
export function classifyHttpStatus(status: number, description?: string): ErrorKind {
  if (status === 404) return 'NotFound';
  if (status === 400 || status === 401 || status === 405 || status === 406) return 'InvalidRequest';
  if (status === 403) return classifyDenied(description);
  if (status >= 500) return 'Server';
  if (status >= 400) return 'InvalidRequest';
  if (status === 0) return 'Configuration';
  return 'Server';
}

function classifyDenied(description?: string): ErrorKind {
  const text = (description ?? '').toLowerCase();
  if (text.includes('monthly') && text.includes('reached')) return 'QuotaExceeded';
  if (text.includes('access denied or your quota limit has been exceeded')) return 'InvalidKey';
  return 'AccessDenied';
}

export function readErrorDescription(body: string): string | undefined {
  if (!body) return undefined;
  try {
    const parsed = JSON.parse(body) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined;
    const value = (parsed as Record<string, unknown>).description;
    return typeof value === 'string' && value.length > 0 ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Replace every occurrence of a secret with `[redacted]`. Nothing of the secret is kept. */
export function redactSecret(text: string, secret: string): string {
  if (!secret || !text.includes(secret)) return text;
  return text.split(secret).join('[redacted]');
}

/** A copy of `cause` whose message and stack cannot contain the API key. */
export function redactCause(cause: unknown, secret: string): Error {
  const message = cause instanceof Error ? cause.message : String(cause);
  const wrapped = new Error(redactSecret(message, secret));
  wrapped.name = cause instanceof Error ? cause.name : 'Error';
  if (cause instanceof Error && typeof cause.stack === 'string') {
    wrapped.stack = redactSecret(cause.stack, secret);
  }
  return wrapped;
}

export function configurationError(message: string): BigDataCloudError {
  return new BigDataCloudError({ kind: 'Configuration', message });
}

export function isRetryableStatus(status: number): boolean {
  return status >= 500 && status <= 599;
}
