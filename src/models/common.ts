export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface Currency {
  numericCode: number;
  code: string;
  name: string;
  isoName: string;
}

export interface WBClassification {
  id: string;
  value: string;
}

export interface CountryInfo {
  isoAlpha2: string;
  isoAlpha3: string;
  m49Code: number;
  name: string;
  isoName: string;
  isoNameFull: string;
  unRegion: string;
  callingCode: string;
  countryFlagEmoji: string;
  currency: Currency;
  wbRegion: WBClassification;
  wbIncomeLevel: WBClassification;
}

export interface Location {
  continent: string;
  continentCode: string;
  isEuropeanUnion: boolean;
  city: string;
  localityName: string;
  postcode: string;
  plusCode: string;
  principalSubdivision: string;
  principalSubdivisionCode: string;
  countryName: string;
  countryCode: string;
}

export interface AdministrativeArea {
  name: string;
  description: string;
  isoName: string;
  isoCode: string;
  adminLevel: number;
  order: number;
}

export interface LocalityInfo {
  administrative: AdministrativeArea[];
  informative: AdministrativeArea[];
}

export interface Carrier {
  asn: string;
  asnNumeric: number;
  organisation: string;
}

export interface Network {
  registry: string;
  registryStatus: string;
  registeredCountry: string;
  registeredCountryName: string;
  organisation: string;
  bgpPrefix: string;
  asn: string;
  isBogon: boolean;
  carriers: Carrier[];
}

export interface TimezoneResponse {
  ianaTimeId: string;
  displayName: string;
  utcOffset: string;
  utcOffsetSeconds: number;
  isDaylightSavingTime: boolean;
  localTime: string;
}

export interface UserRisk {
  risk: string;
  description: string;
}

export interface HazardReport {
  isKnownAsTorServer: boolean;
  isKnownAsVpn: boolean;
  isKnownAsProxy: boolean;
  isKnownAsDatacenter: boolean;
  isKnownAsBot: boolean;
  isSpamhausDrop: boolean;
  isSpamhausEdrop: boolean;
  isSpamhausAsnDrop: boolean;
  isBlacklistedUceprotect: boolean;
  isBlacklistedBlocklistDe: boolean;
  isBlacklistedAaTools: boolean;
  hostingLikelihood: number;
  isHostingAsn: boolean;
  isCellular: boolean;
  securityThreat: string;
  userRisk: UserRisk;
}
