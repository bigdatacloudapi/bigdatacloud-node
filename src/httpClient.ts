import {
  BigDataCloudError,
  isRetryableStatus,
  readErrorDescription,
  redactSecret,
  classifyHttpStatus,
  configurationError,
} from './error.js';
import { parseJson } from './json.js';
import { USER_AGENT } from './version.js';

const DEFAULT_BASE_URL = 'https://api-bdc.net';
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_RETRY_BASE_MS = 200;

export type QueryValue = string | number | boolean | undefined;
export type QueryParams = Record<string, QueryValue>;

export type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>;

export interface TransportOptions {
  /**
   * API origin. Default `https://api-bdc.net`.
   * A path is kept: `https://example.com/prefix` calls `https://example.com/prefix/data/...`.
   */
  baseUrl?: string;
  /** Request timeout in milliseconds. Default 30000. */
  timeout?: number;
  /** Extra attempts after a network error or HTTP 500, 502, 503 or 504. Default 2. */
  maxRetries?: number;
  /** Base delay in milliseconds for exponential back-off. Default 200. */
  retryBaseDelayMs?: number;
  /** Replacement for global fetch. Used by tests. */
  fetch?: FetchLike;
  /** Replacement for the retry delay. Used by tests. */
  sleep?: (ms: number) => Promise<void>;
}

/**
 * GET JSON under `/data/`. The API key is sent only in the `x-bdc-key` header.
 */
export class HttpClient {
  private readonly apiKey: string;
  private readonly baseUrl: URL;
  private readonly timeout: number;
  private readonly maxRetries: number;
  private readonly retryBaseDelayMs: number;
  private readonly fetchImpl: FetchLike;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(apiKey: string, options: TransportOptions = {}) {
    if (typeof apiKey !== 'string' || apiKey.trim() === '') {
      throw configurationError('BigDataCloud API key must not be empty.');
    }
    this.apiKey = apiKey.trim();
    this.baseUrl = parseBaseUrl(options.baseUrl ?? DEFAULT_BASE_URL);
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT_MS;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? DEFAULT_RETRY_BASE_MS;
    this.fetchImpl = options.fetch ?? ((input, init) => fetch(input, init));
    this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));

    if (!Number.isFinite(this.timeout) || this.timeout <= 0) {
      throw configurationError('timeout must be a positive number of milliseconds.');
    }
    if (!Number.isInteger(this.maxRetries) || this.maxRetries < 0) {
      throw configurationError('maxRetries must be an integer greater than or equal to 0.');
    }
    if (!Number.isFinite(this.retryBaseDelayMs) || this.retryBaseDelayMs < 0) {
      throw configurationError('retryBaseDelayMs must be a number greater than or equal to 0.');
    }
  }

  async get(path: string, params: QueryParams = {}): Promise<unknown> {
    const normalised = normaliseDataPath(path);
    const url = this.buildUrl(normalised, params);
    let attempt = 0;

    while (true) {
      try {
        const response = await this.fetchImpl(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'User-Agent': USER_AGENT,
            'x-bdc-key': this.apiKey,
          },
          signal: AbortSignal.timeout(this.timeout),
        });

        if (response.ok) {
          try {
            return parseJson(await response.text());
          } catch (cause) {
            throw new BigDataCloudError({
              kind: 'Server',
              message: `Could not parse the response from '${normalised}'. The API returned a payload that was not valid JSON.`,
              statusCode: response.status,
              path: normalised,
              cause,
            });
          }
        }

        const rawBody = await response.text();
        const description = readErrorDescription(rawBody);
        const body = redactSecret(rawBody, this.apiKey);
        const safeDescription = description ? redactSecret(description, this.apiKey) : undefined;
        if (isRetryableStatus(response.status) && attempt < this.maxRetries) {
          attempt += 1;
          await this.sleep(this.backoff(attempt));
          continue;
        }
        const detail = safeDescription
          ? `BigDataCloud API error ${response.status} on '${normalised}': ${safeDescription}`
          : `BigDataCloud API error ${response.status} on '${normalised}'.`;
        throw new BigDataCloudError({
          kind: classifyHttpStatus(response.status, safeDescription),
          message: detail,
          statusCode: response.status,
          description: safeDescription,
          path: normalised,
          responseBody: body,
        });
      } catch (error) {
        if (error instanceof BigDataCloudError) throw error;
        if (attempt < this.maxRetries) {
          attempt += 1;
          await this.sleep(this.backoff(attempt));
          continue;
        }
        const raw = error instanceof Error ? error.message : String(error);
        throw new BigDataCloudError({
          kind: 'Network',
          message: redactSecret(`Network error calling '${normalised}'. ${raw}`, this.apiKey),
          path: normalised,
          cause: error,
        });
      }
    }
  }

  private buildUrl(path: string, params: QueryParams): URL {
    const base = new URL(this.baseUrl.href);
    if (!base.pathname.endsWith('/')) base.pathname += '/';
    const url = new URL(path.replace(/^\/+/, ''), base);
    for (const [name, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') continue;
      if (name === 'key') {
        throw configurationError('The API key is sent in the x-bdc-key header. Do not pass it as a parameter.');
      }
      url.searchParams.set(name, typeof value === 'boolean' ? String(value) : String(value));
    }
    return url;
  }

  private backoff(attempt: number): number {
    const base = this.retryBaseDelayMs * 2 ** (attempt - 1);
    const jitter = 0.5 + Math.random() * 0.5;
    return Math.min(10_000, Math.round(base * jitter));
  }
}

function parseBaseUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw configurationError('baseUrl must be an absolute URL.');
  }
  if (url.username || url.password) {
    throw configurationError('baseUrl must not include credentials.');
  }
  if (url.search || url.hash) {
    throw configurationError('baseUrl must not include a query string or fragment.');
  }
  return url;
}

/** Accept `/data/...`, `data/...`, or a single endpoint id such as `ip-geolocation`. */
export function normaliseDataPath(path: string): string {
  if (typeof path !== 'string' || path.trim() === '') {
    throw configurationError('path must be a non-empty path under /data/.');
  }
  const trimmed = path.trim();
  if (trimmed.includes('://') || trimmed.includes('..') || trimmed.includes('\\') || /[?#\s]/.test(trimmed)) {
    throw configurationError('path must be a relative path under /data/.');
  }
  let normalised: string;
  if (trimmed.startsWith('/data/')) {
    normalised = trimmed;
  } else if (trimmed.startsWith('data/')) {
    normalised = `/${trimmed}`;
  } else if (!trimmed.startsWith('/') && !trimmed.includes('/')) {
    normalised = `/data/${trimmed}`;
  } else {
    throw configurationError('path must stay under /data/.');
  }
  if (normalised === '/data/' || normalised.endsWith('/')) {
    throw configurationError('path must name an endpoint under /data/.');
  }
  return normalised;
}
