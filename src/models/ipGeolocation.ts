import type { CountryInfo, Location, Network, GeoPoint, HazardReport, TimezoneResponse } from './common.js';

export interface IpGeolocationResponse {
  ip: string;
  country: CountryInfo;
  location: Location;
  network: Network;
  lastUpdated: string;
}

export interface IpGeolocationWithConfidenceAreaResponse extends IpGeolocationResponse {
  confidence: string;
  confidenceArea: GeoPoint[];
}

export interface IpGeolocationFullResponse extends IpGeolocationWithConfidenceAreaResponse {
  securityThreat: string;
  hazardReport: HazardReport;
}

export interface CountryByIpResponse {
  ip: string;
  country: CountryInfo;
}

export interface UserAgentResponse {
  userAgentRaw: string;
  userAgentDisplay: string;
  userAgent: string;
  device: string;
  os: string;
  isMobile: boolean;
  isSpider: boolean;
}

export type { TimezoneResponse };
