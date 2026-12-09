import { expectModel } from '../decode.js';
import type { HttpClient } from '../httpClient.js';
import {
  decodeReverseGeocodeResponse,
  decodeReverseGeocodeWithTimezoneResponse,
  decodeTimezoneResponse,
  type ReverseGeocodeResponse,
  type ReverseGeocodeWithTimezoneResponse,
  type TimezoneResponse,
} from '../models/generated.js';
import { assertCoordinates, integerParam, languageParam, type LanguageOption } from '../options.js';

/** Reverse geocoding package. Three endpoints. */
export class ReverseGeocodingApi {
  readonly #http: HttpClient;

  constructor(http: HttpClient) {
    this.#http = http;
  }

  /** City, locality, subdivision and country for a coordinate pair. */
  async reverseGeocode(
    latitude: number,
    longitude: number,
    localityLanguageOrOptions?: string | LanguageOption,
  ): Promise<ReverseGeocodeResponse> {
    assertCoordinates(latitude, longitude);
    return expectModel(
      decodeReverseGeocodeResponse(await this.#http.get('reverse-geocode', {
        latitude,
        longitude,
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/reverse-geocode',
    );
  }

  /** Locality and time zone for a coordinate pair. */
  async reverseGeocodeWithTimezone(
    latitude: number,
    longitude: number,
    localityLanguageOrOptions?: string | LanguageOption,
  ): Promise<ReverseGeocodeWithTimezoneResponse> {
    assertCoordinates(latitude, longitude);
    return expectModel(
      decodeReverseGeocodeWithTimezoneResponse(await this.#http.get('reverse-geocode-with-timezone', {
        latitude,
        longitude,
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/reverse-geocode-with-timezone',
    );
  }

  /** Time zone for a coordinate pair. A numeric third argument is `utcReference`. */
  async getTimezoneByLocation(
    latitude: number,
    longitude: number,
    utcOrOptions?: number | { utcReference?: number },
  ): Promise<TimezoneResponse> {
    assertCoordinates(latitude, longitude);
    const utc = typeof utcOrOptions === 'number' ? utcOrOptions : utcOrOptions?.utcReference;
    return expectModel(
      decodeTimezoneResponse(await this.#http.get('timezone-by-location', {
        latitude,
        longitude,
        utcReference: integerParam('utcReference', utc),
      })),
      '/data/timezone-by-location',
    );
  }
}
