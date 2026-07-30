import { BigDataCloudError } from './error.js';
import { USER_AGENT } from './version.js';

const BASE_URL = 'https://api-bdc.net/data/';

/**
 * Parses the API's error payload, surfacing its `description` field.
 * BigDataCloud REST errors are shaped: `{"status":403,"description":"..."}`
 */
function describeError(
  statusCode: number,
  endpoint: string,
  body: string,
): { message: string; apiDescription?: string } {
  let apiDescription: string | undefined;

  if (body) {
    try {
      const parsed = JSON.parse(body) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const value = (parsed as Record<string, unknown>).description;
        if (typeof value === 'string' && value.length > 0) {
          apiDescription = value;
        }
      }
    } catch {
      // Non-JSON error body — fall back to the generic message.
    }
  }

  return {
    message: apiDescription
      ? `BigDataCloud API error ${statusCode} on '${endpoint}': ${apiDescription}`
      : `BigDataCloud API error ${statusCode} on '${endpoint}'.`,
    apiDescription,
  };
}

export class HttpClient {
  private readonly baseUrl: string;

  constructor(
    private readonly apiKey: string,
    baseUrl: string = BASE_URL,
  ) {
    this.baseUrl = baseUrl;
  }

  async get<T>(
    endpoint: string,
    params: Record<string, string | number | boolean | undefined> = {},
  ): Promise<T> {
    const query = new URLSearchParams({ key: this.apiKey });
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        query.set(k, String(v));
      }
    }

    const url = `${this.baseUrl}${endpoint}?${query}`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'User-Agent': USER_AGENT,
      },
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const body = await response.text();
      const { message, apiDescription } = describeError(response.status, endpoint, body);
      throw new BigDataCloudError(message, response.status, body, apiDescription);
    }

    try {
      return (await response.json()) as T;
    } catch (cause) {
      throw new BigDataCloudError(
        `Could not parse the response from '${endpoint}'. ` +
          'The API returned a payload that was not valid JSON.',
        response.status,
        '',
        undefined,
        cause,
      );
    }
  }
}
