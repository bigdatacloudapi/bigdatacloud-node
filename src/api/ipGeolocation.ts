import type { HttpClient } from '../httpClient.js';
import type { CountryInfo, HazardReport, UserRisk, TimezoneResponse } from '../models/common.js';
import type {
  IpGeolocationResponse, IpGeolocationWithConfidenceAreaResponse,
  IpGeolocationFullResponse, CountryByIpResponse, UserAgentResponse,
} from '../models/ipGeolocation.js';
import type { AsnInfoResponse, NetworkByIpResponse } from '../models/network.js';

/** IP Geolocation package — 13 endpoints. */
export class IpGeolocationApi {
  constructor(private readonly http: HttpClient) {}

  /** Returns geolocation data for an IP address. Omit ip to use the caller's IP. */
  get(ip?: string, localityLanguage = 'en'): Promise<IpGeolocationResponse> {
    return this.http.get('ip-geolocation', { ip, localityLanguage });
  }

  /** Returns geolocation including confidence area polygon(s). */
  getWithConfidenceArea(ip?: string, localityLanguage = 'en'): Promise<IpGeolocationWithConfidenceAreaResponse> {
    return this.http.get('ip-geolocation-with-confidence', { ip, localityLanguage });
  }

  /** Returns full geolocation including confidence area and hazard report. */
  getFull(ip?: string, localityLanguage = 'en'): Promise<IpGeolocationFullResponse> {
    return this.http.get('ip-geolocation-full', { ip, localityLanguage });
  }

  /** Returns country information for an IP address. */
  async getCountryByIp(ip?: string, localityLanguage = 'en'): Promise<CountryInfo> {
    const r = await this.http.get<CountryByIpResponse>('country-by-ip', { ip, localityLanguage });
    return r.country;
  }

  /** Returns detailed information about a country by ISO code. */
  getCountryInfo(countryCode: string, localityLanguage = 'en'): Promise<CountryInfo> {
    return this.http.get('country-info', { code: countryCode, localityLanguage });
  }

  /** Returns a list of all countries with full details. */
  getAllCountries(localityLanguage = 'en'): Promise<CountryInfo[]> {
    return this.http.get('countries', { localityLanguage });
  }

  /** Returns a detailed hazard and threat report for an IP address. */
  getHazardReport(ip?: string): Promise<HazardReport> {
    return this.http.get('hazard-report', { ip });
  }

  /** Returns a risk assessment suitable for e-commerce and sign-up flows. */
  getUserRisk(ip?: string): Promise<UserRisk> {
    return this.http.get('user-risk', { ip });
  }

  /** Returns short ASN information (no peers/transit lists). */
  getAsnInfo(asn: string, localityLanguage = 'en'): Promise<AsnInfoResponse> {
    return this.http.get('asn-info', { asn, localityLanguage });
  }

  /** Returns detailed network information for an IP address. */
  getNetworkByIp(ip: string, localityLanguage = 'en'): Promise<NetworkByIpResponse> {
    return this.http.get('network-by-ip', { ip, localityLanguage });
  }

  /** Returns timezone information for an IANA timezone ID (e.g. 'Australia/Sydney'). */
  getTimezoneByIanaId(ianaTimeZoneId: string): Promise<TimezoneResponse> {
    return this.http.get('timezone-info', { timeZoneId: ianaTimeZoneId });
  }

  /** Returns timezone information for an IP address. */
  getTimezoneByIp(ip?: string): Promise<TimezoneResponse> {
    return this.http.get('timezone-by-ip', { ip });
  }

  /** Parses a User-Agent string into device, OS and browser info. */
  parseUserAgent(userAgentString: string): Promise<UserAgentResponse> {
    if (!userAgentString.trim()) throw new Error('userAgentString must not be empty.');
    return this.http.get('user-agent-info', { userAgentRaw: userAgentString });
  }
}
