import type { HttpClient } from '../httpClient.js';
import type { TimezoneResponse } from '../models/common.js';
import type { ReverseGeocodeResponse, ReverseGeocodeWithTimezoneResponse } from '../models/reverseGeocoding.js';

/** Reverse Geocoding package — 3 endpoints. */
export class ReverseGeocodingApi {
  constructor(private readonly http: HttpClient) {}

  /** Converts GPS coordinates to city, locality, subdivision, and country. */
  reverseGeocode(latitude: number, longitude: number, localityLanguage = 'en'): Promise<ReverseGeocodeResponse> {
    return this.http.get('reverse-geocode', { latitude, longitude, localityLanguage });
  }

  /** Converts GPS coordinates to locality and timezone in a single call. */
  reverseGeocodeWithTimezone(latitude: number, longitude: number, localityLanguage = 'en'): Promise<ReverseGeocodeWithTimezoneResponse> {
    return this.http.get('reverse-geocode-with-timezone', { latitude, longitude, localityLanguage });
  }

  /** Returns timezone information for GPS coordinates. */
  getTimezoneByLocation(latitude: number, longitude: number): Promise<TimezoneResponse> {
    return this.http.get('timezone-by-location', { latitude, longitude });
  }
}
