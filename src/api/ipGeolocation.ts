import { expectModel } from '../decode.js';
import type { HttpClient } from '../httpClient.js';
import {
  decodeAsnInfo,
  decodeCountryByIpResponse,
  decodeCountryInfo,
  decodeHazardReport,
  decodeIpGeolocationFullResponse,
  decodeIpGeolocationResponse,
  decodeIpGeolocationWithConfidenceAreaResponse,
  decodeNetworkByIpResponse,
  decodeTimezoneResponse,
  decodeUserAgentResponse,
  decodeUserRisk,
  type AsnInfo,
  type CountryByIpResponse,
  type CountryInfo,
  type HazardReport,
  type IpGeolocationFullResponse,
  type IpGeolocationResponse,
  type IpGeolocationWithConfidenceAreaResponse,
  type NetworkByIpResponse,
  type TimezoneResponse,
  type UserAgentResponse,
  type UserRisk,
} from '../models/generated.js';
import {
  integerParam,
  languageParam,
  optionalIp,
  requiredString,
  type LanguageOption,
} from '../options.js';

export interface TimezoneByIpOptions {
  ip?: string;
  utcReference?: number;
}

/** IP Geolocation package. Twelve endpoints. */
export class IpGeolocationApi {
  readonly #http: HttpClient;

  constructor(http: HttpClient) {
    this.#http = http;
  }

  /** Geolocation for an IP address. Omit `ip` to use the caller's address. */
  async get(ip?: string, localityLanguageOrOptions?: string | LanguageOption): Promise<IpGeolocationResponse> {
    return expectModel(
      decodeIpGeolocationResponse(await this.#http.get('ip-geolocation', {
        ip: optionalIp(ip),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/ip-geolocation',
    );
  }

  /** Geolocation including the confidence-area polygon. */
  async getWithConfidenceArea(ip?: string, localityLanguageOrOptions?: string | LanguageOption): Promise<IpGeolocationWithConfidenceAreaResponse> {
    return expectModel(
      decodeIpGeolocationWithConfidenceAreaResponse(await this.#http.get('ip-geolocation-with-confidence', {
        ip: optionalIp(ip),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/ip-geolocation-with-confidence',
    );
  }

  /** Geolocation, confidence area and hazard report. */
  async getFull(ip?: string, localityLanguageOrOptions?: string | LanguageOption): Promise<IpGeolocationFullResponse> {
    return expectModel(
      decodeIpGeolocationFullResponse(await this.#http.get('ip-geolocation-full', {
        ip: optionalIp(ip),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/ip-geolocation-full',
    );
  }

  /** Country for an IP address, including the top-level response fields. */
  async getCountryByIp(ip?: string, localityLanguageOrOptions?: string | LanguageOption): Promise<CountryByIpResponse> {
    return expectModel(
      decodeCountryByIpResponse(await this.#http.get('country-by-ip', {
        ip: optionalIp(ip),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/country-by-ip',
    );
  }

  /** Country information for an ISO code (`code` on the wire). */
  async getCountryInfo(code: string, localityLanguageOrOptions?: string | LanguageOption): Promise<CountryInfo> {
    return expectModel(
      decodeCountryInfo(await this.#http.get('country-info', {
        code: requiredString('code', code),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/country-info',
    );
  }

  /** Hazard report for an IP address. Omit `ip` to use the caller's address. */
  async getHazardReport(ip?: string): Promise<HazardReport> {
    return expectModel(
      decodeHazardReport(await this.#http.get('hazard-report', { ip: optionalIp(ip) })),
      '/data/hazard-report',
    );
  }

  /** Risk assessment for sign-up and payment flows. */
  async getUserRisk(ip?: string): Promise<UserRisk> {
    return expectModel(
      decodeUserRisk(await this.#http.get('user-risk', { ip: optionalIp(ip) })),
      '/data/user-risk',
    );
  }

  /** Short ASN record. `asn` is required. */
  async getAsnInfo(asn: string, localityLanguageOrOptions?: string | LanguageOption): Promise<AsnInfo> {
    return expectModel(
      decodeAsnInfo(await this.#http.get('asn-info', {
        asn: requiredString('asn', asn),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/asn-info',
    );
  }

  /** Network registration for an IP address. Omit `ip` to use the caller's address. */
  async getNetworkByIp(ip?: string, localityLanguageOrOptions?: string | LanguageOption): Promise<NetworkByIpResponse> {
    return expectModel(
      decodeNetworkByIpResponse(await this.#http.get('network-by-ip', {
        ip: optionalIp(ip),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/network-by-ip',
    );
  }

  /** Time zone for an IANA id such as `Australia/Sydney`. */
  async getTimezoneByIanaId(timeZoneId: string, utcOrOptions?: number | { utcReference?: number }): Promise<TimezoneResponse> {
    const utc = typeof utcOrOptions === 'number' ? utcOrOptions : utcOrOptions?.utcReference;
    return expectModel(
      decodeTimezoneResponse(await this.#http.get('timezone-info', {
        timeZoneId: requiredString('timeZoneId', timeZoneId),
        utcReference: integerParam('utcReference', utc),
      })),
      '/data/timezone-info',
    );
  }

  /**
   * Time zone for an IP address.
   * Pass a string IP, or `{ ip, utcReference }`.
   */
  async getTimezoneByIp(ipOrOptions?: string | TimezoneByIpOptions, utcOrOptions?: number | { utcReference?: number }): Promise<TimezoneResponse> {
    let ip: string | undefined;
    let utc: number | undefined;
    if (typeof ipOrOptions === 'object' && ipOrOptions !== null) {
      ip = ipOrOptions.ip;
      utc = ipOrOptions.utcReference;
    } else {
      ip = ipOrOptions;
      utc = typeof utcOrOptions === 'number' ? utcOrOptions : utcOrOptions?.utcReference;
    }
    return expectModel(
      decodeTimezoneResponse(await this.#http.get('timezone-by-ip', {
        ip: optionalIp(ip),
        utcReference: integerParam('utcReference', utc),
      })),
      '/data/timezone-by-ip',
    );
  }

  /** Parse a raw User-Agent string. */
  async parseUserAgent(userAgentRaw: string): Promise<UserAgentResponse> {
    return expectModel(
      decodeUserAgentResponse(await this.#http.get('user-agent-info', {
        userAgentRaw: requiredString('userAgentRaw', userAgentRaw),
      })),
      '/data/user-agent-info',
    );
  }
}
