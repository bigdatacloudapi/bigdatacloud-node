import type { LocalityInfo, TimezoneResponse } from './common.js';

export interface ReverseGeocodeResponse {
  latitude: number;
  longitude: number;
  plusCode: string;
  city: string;
  localityName: string;
  postcode: string;
  principalSubdivision: string;
  principalSubdivisionCode: string;
  countryName: string;
  countryCode: string;
  continent: string;
  continentCode: string;
  isEuropeanUnion: boolean;
  localityInfo: LocalityInfo;
}

export interface ReverseGeocodeWithTimezoneResponse extends ReverseGeocodeResponse {
  timeZone: TimezoneResponse;
}
