import { HttpClient } from './httpClient.js';
import { IpGeolocationApi } from './api/ipGeolocation.js';
import { ReverseGeocodingApi } from './api/reverseGeocoding.js';
import { VerificationApi } from './api/verification.js';
import { NetworkEngineeringApi } from './api/networkEngineering.js';

/**
 * Official Node.js/TypeScript client for BigDataCloud APIs.
 *
 * @example
 * ```ts
 * // Reads BIGDATACLOUD_API_KEY from environment
 * const client = BigDataCloudClient.fromEnvironment();
 *
 * const geo = await client.ipGeolocation.get('1.1.1.1');
 * console.log(`${geo.location.city}, ${geo.country.name}`);
 * ```
 */
export class BigDataCloudClient {
  readonly ipGeolocation: IpGeolocationApi;
  readonly reverseGeocoding: ReverseGeocodingApi;
  readonly verification: VerificationApi;
  readonly networkEngineering: NetworkEngineeringApi;

  constructor(apiKey: string) {
    if (!apiKey?.trim()) throw new Error('BigDataCloud API key must not be empty.');
    const http = new HttpClient(apiKey);
    this.ipGeolocation = new IpGeolocationApi(http);
    this.reverseGeocoding = new ReverseGeocodingApi(http);
    this.verification = new VerificationApi(http);
    this.networkEngineering = new NetworkEngineeringApi(http);
  }

  /**
   * Creates a client reading the API key from the `BIGDATACLOUD_API_KEY` environment variable.
   * @throws {Error} if the environment variable is not set.
   */
  static fromEnvironment(): BigDataCloudClient {
    const key = process.env.BIGDATACLOUD_API_KEY;
    if (!key?.trim()) throw new Error(
      'BIGDATACLOUD_API_KEY environment variable is not set. ' +
      'Set it with: export BIGDATACLOUD_API_KEY=your-key-here'
    );
    return new BigDataCloudClient(key);
  }
}
