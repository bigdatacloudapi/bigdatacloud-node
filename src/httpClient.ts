import { BigDataCloudError } from './error.js';

const BASE_URL = 'https://api-bdc.net/data/';

export class HttpClient {
  constructor(private readonly apiKey: string) {}

  async get<T>(endpoint: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
    const query = new URLSearchParams({ key: this.apiKey });
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        query.set(k, String(v));
      }
    }

    const url = `${BASE_URL}${endpoint}?${query}`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new BigDataCloudError(
        `BigDataCloud API error ${response.status} on '${endpoint}'.`,
        response.status,
        body,
      );
    }

    return response.json() as Promise<T>;
  }
}
