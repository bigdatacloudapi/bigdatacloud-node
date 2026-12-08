import { IpGeolocationApi } from './api/ipGeolocation.js';
import { NetworkEngineeringApi } from './api/networkEngineering.js';
import { ReverseGeocodingApi } from './api/reverseGeocoding.js';
import { VerificationApi } from './api/verification.js';
import { BigDataCloudError } from './error.js';
import { HttpClient, type QueryParams, type TransportOptions } from './httpClient.js';

export type ClientOptions = TransportOptions;

/**
 * Official Node.js client for the BigDataCloud keyed APIs.
 *
 * The key is read from the constructor or from `BIGDATACLOUD_API_KEY`,
 * and is sent only in the `x-bdc-key` header.
 *
 * @example
 * const client = BigDataCloudClient.fromEnvironment();
 * const geo = await client.ipGeolocation.get();
 * console.log(geo.country?.name, geo.location?.city);
 */
export class BigDataCloudClient {
  readonly ipGeolocation: IpGeolocationApi;
  readonly networkEngineering: NetworkEngineeringApi;
  readonly verification: VerificationApi;
  readonly reverseGeocoding: ReverseGeocodingApi;
  private readonly http: HttpClient;

  constructor(apiKey: string, options: ClientOptions = {}) {
    this.http = new HttpClient(apiKey, options);
    this.ipGeolocation = new IpGeolocationApi(this.http);
    this.networkEngineering = new NetworkEngineeringApi(this.http);
    this.verification = new VerificationApi(this.http);
    this.reverseGeocoding = new ReverseGeocodingApi(this.http);
  }

  /**
   * Create a client from the `BIGDATACLOUD_API_KEY` environment variable.
   * Throws a Configuration error before any request when the variable is missing.
   */
  static fromEnvironment(options: ClientOptions = {}): BigDataCloudClient {
    const key = process.env.BIGDATACLOUD_API_KEY;
    if (!key?.trim()) {
      throw new BigDataCloudError({
        kind: 'Configuration',
        message: 'BIGDATACLOUD_API_KEY is not set. Set it in the environment before creating the client.',
      });
    }
    return new BigDataCloudClient(key, options);
  }

  /**
   * Low-level GET for a path under `/data/` that this SDK does not model yet.
   * Returns the parsed JSON, including fields this package does not know.
   */
  request(path: string, params: QueryParams = {}): Promise<unknown> {
    return this.http.get(path, params);
  }
}
