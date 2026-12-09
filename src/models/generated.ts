/**
 * Response models generated from endpoints.json.
 * Regenerate with: python3 scripts/gen_models.py
 *
 * Every documented field is nullable. Missing booleans stay null, never false.
 * Missing numbers stay null, never 0. Unknown fields are kept on `extra` and `raw`.
 * `totalAddresses`, `totalAnnounced` and `size` are `bigint` so a 128-bit count stays exact.
 */

export interface JsonModel {
  /** Parsed JSON object this value was decoded from, including unknown fields. */
  raw: Record<string, unknown>;
  /** Fields the SDK does not model on this object. Nested objects have their own `extra`. */
  extra: Record<string, unknown>;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function asBoolean(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function asBigInt(value: unknown): bigint | null {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number' && Number.isSafeInteger(value)) return BigInt(value);
  if (typeof value === 'string' && /^-?(?:0|[1-9]\d*)$/.test(value)) {
    try {
      return BigInt(value);
    } catch {
      return null;
    }
  }
  return null;
}

function extraFields(value: Record<string, unknown>, known: readonly string[]): Record<string, unknown> {
  const extra: Record<string, unknown> = {};
  for (const key of Object.keys(value)) {
    if (known.includes(key)) continue;
    extra[key] = value[key];
  }
  return extra;
}

function mapList<T>(value: unknown, decode: (item: unknown) => T | null): T[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return null;
  const out: T[] = [];
  for (const item of value) {
    const decoded = decode(item);
    if (decoded !== null) out.push(decoded);
  }
  return out;
}

function asUnknownList(value: unknown): unknown[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return null;
  return value.slice();
}

function toJsonValue(value: unknown): unknown {
  if (typeof value === 'bigint') return value.toString();
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => toJsonValue(item));
  const withToJson = value as { toJSON?: () => unknown };
  if (typeof withToJson.toJSON === 'function') return withToJson.toJSON();
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (key === 'raw') continue;
    out[key] = toJsonValue(item);
  }
  return out;
}

function attachToJson<T extends JsonModel>(model: T, keys: readonly string[]): T {
  Object.defineProperty(model, 'toJSON', {
    enumerable: false,
    configurable: true,
    writable: true,
    value(this: T) {
      const out: Record<string, unknown> = {};
      for (const key of keys) out[key] = toJsonValue((this as unknown as Record<string, unknown>)[key]);
      out.extra = toJsonValue(this.extra);
      return out;
    },
  });
  return model;
}

export interface AsnInfo extends JsonModel {
  asn: string | null;
  asnNumeric: number | null;
  organisation: string | null;
  name: string | null;
  registry: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  registrationDate: string | null;
  registrationLastChange: string | null;
  totalIpv4Addresses: number | null;
  totalIpv4Prefixes: number | null;
  totalIpv4BogonPrefixes: number | null;
  totalIpv6Prefixes: number | null;
  totalIpv6BogonPrefixes: number | null;
  rank: number | null;
  rankText: string | null;
}

const AsnInfo_KEYS = ['asn', 'asnNumeric', 'organisation', 'name', 'registry', 'registeredCountry', 'registeredCountryName', 'registrationDate', 'registrationLastChange', 'totalIpv4Addresses', 'totalIpv4Prefixes', 'totalIpv4BogonPrefixes', 'totalIpv6Prefixes', 'totalIpv6BogonPrefixes', 'rank', 'rankText'] as const;

/** @internal */
export function decodeAsnInfo(value: unknown): AsnInfo | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    asn: asString(record.asn),
    asnNumeric: asNumber(record.asnNumeric),
    organisation: asString(record.organisation),
    name: asString(record.name),
    registry: asString(record.registry),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    registrationDate: asString(record.registrationDate),
    registrationLastChange: asString(record.registrationLastChange),
    totalIpv4Addresses: asNumber(record.totalIpv4Addresses),
    totalIpv4Prefixes: asNumber(record.totalIpv4Prefixes),
    totalIpv4BogonPrefixes: asNumber(record.totalIpv4BogonPrefixes),
    totalIpv6Prefixes: asNumber(record.totalIpv6Prefixes),
    totalIpv6BogonPrefixes: asNumber(record.totalIpv6BogonPrefixes),
    rank: asNumber(record.rank),
    rankText: asString(record.rankText),
    raw: record,
    extra: extraFields(record, AsnInfo_KEYS),
  };
  return attachToJson(model, AsnInfo_KEYS);
}

export interface IsoAdminLanguage extends JsonModel {
  isoAlpha3: string | null;
  isoAlpha2: string | null;
  isoName: string | null;
  nativeName: string | null;
}

const IsoAdminLanguage_KEYS = ['isoAlpha3', 'isoAlpha2', 'isoName', 'nativeName'] as const;

/** @internal */
export function decodeIsoAdminLanguage(value: unknown): IsoAdminLanguage | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    isoAlpha3: asString(record.isoAlpha3),
    isoAlpha2: asString(record.isoAlpha2),
    isoName: asString(record.isoName),
    nativeName: asString(record.nativeName),
    raw: record,
    extra: extraFields(record, IsoAdminLanguage_KEYS),
  };
  return attachToJson(model, IsoAdminLanguage_KEYS);
}

export interface Currency extends JsonModel {
  numericCode: number | null;
  code: string | null;
  name: string | null;
  minorUnits: number | null;
}

const Currency_KEYS = ['numericCode', 'code', 'name', 'minorUnits'] as const;

/** @internal */
export function decodeCurrency(value: unknown): Currency | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    numericCode: asNumber(record.numericCode),
    code: asString(record.code),
    name: asString(record.name),
    minorUnits: asNumber(record.minorUnits),
    raw: record,
    extra: extraFields(record, Currency_KEYS),
  };
  return attachToJson(model, Currency_KEYS);
}

export interface WbClassification extends JsonModel {
  id: string | null;
  iso2Code: string | null;
  value: string | null;
}

const WbClassification_KEYS = ['id', 'iso2Code', 'value'] as const;

/** @internal */
export function decodeWbClassification(value: unknown): WbClassification | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    id: asString(record.id),
    iso2Code: asString(record.iso2Code),
    value: asString(record.value),
    raw: record,
    extra: extraFields(record, WbClassification_KEYS),
  };
  return attachToJson(model, WbClassification_KEYS);
}

export interface CountryInfo extends JsonModel {
  isoAlpha2: string | null;
  isoAlpha3: string | null;
  m49Code: number | null;
  name: string | null;
  isoName: string | null;
  isoNameFull: string | null;
  isoAdminLanguages: IsoAdminLanguage[] | null;
  unRegion: string | null;
  currency: Currency | null;
  wbRegion: WbClassification | null;
  wbIncomeLevel: WbClassification | null;
  callingCode: string | null;
  countryFlagEmoji: string | null;
  wikidataId: string | null;
  geonameId: number | null;
  isIndependent: boolean | null;
}

const CountryInfo_KEYS = ['isoAlpha2', 'isoAlpha3', 'm49Code', 'name', 'isoName', 'isoNameFull', 'isoAdminLanguages', 'unRegion', 'currency', 'wbRegion', 'wbIncomeLevel', 'callingCode', 'countryFlagEmoji', 'wikidataId', 'geonameId', 'isIndependent'] as const;

/** @internal */
export function decodeCountryInfo(value: unknown): CountryInfo | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    isoAlpha2: asString(record.isoAlpha2),
    isoAlpha3: asString(record.isoAlpha3),
    m49Code: asNumber(record.m49Code),
    name: asString(record.name),
    isoName: asString(record.isoName),
    isoNameFull: asString(record.isoNameFull),
    isoAdminLanguages: mapList(record.isoAdminLanguages, decodeIsoAdminLanguage),
    unRegion: asString(record.unRegion),
    currency: decodeCurrency(record.currency),
    wbRegion: decodeWbClassification(record.wbRegion),
    wbIncomeLevel: decodeWbClassification(record.wbIncomeLevel),
    callingCode: asString(record.callingCode),
    countryFlagEmoji: asString(record.countryFlagEmoji),
    wikidataId: asString(record.wikidataId),
    geonameId: asNumber(record.geonameId),
    isIndependent: asBoolean(record.isIndependent),
    raw: record,
    extra: extraFields(record, CountryInfo_KEYS),
  };
  return attachToJson(model, CountryInfo_KEYS);
}

export interface CountryByIpResponse extends JsonModel {
  ip: string | null;
  localityLanguageRequested: string | null;
  isReachableGlobally: boolean | null;
  country: CountryInfo | null;
  lastUpdated: string | null;
}

const CountryByIpResponse_KEYS = ['ip', 'localityLanguageRequested', 'isReachableGlobally', 'country', 'lastUpdated'] as const;

/** @internal */
export function decodeCountryByIpResponse(value: unknown): CountryByIpResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    ip: asString(record.ip),
    localityLanguageRequested: asString(record.localityLanguageRequested),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    country: decodeCountryInfo(record.country),
    lastUpdated: asString(record.lastUpdated),
    raw: record,
    extra: extraFields(record, CountryByIpResponse_KEYS),
  };
  return attachToJson(model, CountryByIpResponse_KEYS);
}

export interface HazardReport extends JsonModel {
  isKnownAsTorServer: boolean | null;
  isKnownAsVpn: boolean | null;
  isKnownAsProxy: boolean | null;
  isSpamhausDrop: boolean | null;
  isSpamhausEdrop: boolean | null;
  isSpamhausAsnDrop: boolean | null;
  isBlacklistedUceprotect: boolean | null;
  isBlacklistedBlocklistDe: boolean | null;
  isKnownAsMailServer: boolean | null;
  mailServerDomain: string | null;
  isKnownAsPublicRouter: boolean | null;
  isBogon: boolean | null;
  isUnreachable: boolean | null;
  hostingLikelihood: number | null;
  isHostingAsn: boolean | null;
  isCellular: boolean | null;
  iCloudPrivateRelay: boolean | null;
  /**
   * Nullable boolean. The live API returns this field.
   * A missing value stays null and must not be read as false.
   */
  isAnycast: boolean | null;
}

const HazardReport_KEYS = ['isKnownAsTorServer', 'isKnownAsVpn', 'isKnownAsProxy', 'isSpamhausDrop', 'isSpamhausEdrop', 'isSpamhausAsnDrop', 'isBlacklistedUceprotect', 'isBlacklistedBlocklistDe', 'isKnownAsMailServer', 'mailServerDomain', 'isKnownAsPublicRouter', 'isBogon', 'isUnreachable', 'hostingLikelihood', 'isHostingAsn', 'isCellular', 'iCloudPrivateRelay', 'isAnycast'] as const;

/** @internal */
export function decodeHazardReport(value: unknown): HazardReport | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    isKnownAsTorServer: asBoolean(record.isKnownAsTorServer),
    isKnownAsVpn: asBoolean(record.isKnownAsVpn),
    isKnownAsProxy: asBoolean(record.isKnownAsProxy),
    isSpamhausDrop: asBoolean(record.isSpamhausDrop),
    isSpamhausEdrop: asBoolean(record.isSpamhausEdrop),
    isSpamhausAsnDrop: asBoolean(record.isSpamhausAsnDrop),
    isBlacklistedUceprotect: asBoolean(record.isBlacklistedUceprotect),
    isBlacklistedBlocklistDe: asBoolean(record.isBlacklistedBlocklistDe),
    isKnownAsMailServer: asBoolean(record.isKnownAsMailServer),
    mailServerDomain: asString(record.mailServerDomain),
    isKnownAsPublicRouter: asBoolean(record.isKnownAsPublicRouter),
    isBogon: asBoolean(record.isBogon),
    isUnreachable: asBoolean(record.isUnreachable),
    hostingLikelihood: asNumber(record.hostingLikelihood),
    isHostingAsn: asBoolean(record.isHostingAsn),
    isCellular: asBoolean(record.isCellular),
    iCloudPrivateRelay: asBoolean(record.iCloudPrivateRelay),
    isAnycast: asBoolean(record.isAnycast),
    raw: record,
    extra: extraFields(record, HazardReport_KEYS),
  };
  return attachToJson(model, HazardReport_KEYS);
}

export interface Fips extends JsonModel {
  state: string | null;
  county: string | null;
  countySubdivision: string | null;
  place: string | null;
}

const Fips_KEYS = ['state', 'county', 'countySubdivision', 'place'] as const;

/** @internal */
export function decodeFips(value: unknown): Fips | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    state: asString(record.state),
    county: asString(record.county),
    countySubdivision: asString(record.countySubdivision),
    place: asString(record.place),
    raw: record,
    extra: extraFields(record, Fips_KEYS),
  };
  return attachToJson(model, Fips_KEYS);
}

export interface TimezoneResponse extends JsonModel {
  ianaTimeId: string | null;
  displayName: string | null;
  effectiveTimeZoneFull: string | null;
  effectiveTimeZoneShort: string | null;
  utcOffsetSeconds: number | null;
  utcOffset: string | null;
  isDaylightSavingTime: boolean | null;
  localTime: string | null;
  utcTime: string | null;
}

const TimezoneResponse_KEYS = ['ianaTimeId', 'displayName', 'effectiveTimeZoneFull', 'effectiveTimeZoneShort', 'utcOffsetSeconds', 'utcOffset', 'isDaylightSavingTime', 'localTime', 'utcTime'] as const;

/** @internal */
export function decodeTimezoneResponse(value: unknown): TimezoneResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    ianaTimeId: asString(record.ianaTimeId),
    displayName: asString(record.displayName),
    effectiveTimeZoneFull: asString(record.effectiveTimeZoneFull),
    effectiveTimeZoneShort: asString(record.effectiveTimeZoneShort),
    utcOffsetSeconds: asNumber(record.utcOffsetSeconds),
    utcOffset: asString(record.utcOffset),
    isDaylightSavingTime: asBoolean(record.isDaylightSavingTime),
    localTime: asString(record.localTime),
    utcTime: asString(record.utcTime),
    raw: record,
    extra: extraFields(record, TimezoneResponse_KEYS),
  };
  return attachToJson(model, TimezoneResponse_KEYS);
}

export interface AdministrativeArea extends JsonModel {
  name: string | null;
  description: string | null;
  isoName: string | null;
  order: number | null;
  adminLevel: number | null;
  isoCode: string | null;
  wikidataId: string | null;
  geonameId: number | null;
  chinaAdminCode: string | null;
}

const AdministrativeArea_KEYS = ['name', 'description', 'isoName', 'order', 'adminLevel', 'isoCode', 'wikidataId', 'geonameId', 'chinaAdminCode'] as const;

/** @internal */
export function decodeAdministrativeArea(value: unknown): AdministrativeArea | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    name: asString(record.name),
    description: asString(record.description),
    isoName: asString(record.isoName),
    order: asNumber(record.order),
    adminLevel: asNumber(record.adminLevel),
    isoCode: asString(record.isoCode),
    wikidataId: asString(record.wikidataId),
    geonameId: asNumber(record.geonameId),
    chinaAdminCode: asString(record.chinaAdminCode),
    raw: record,
    extra: extraFields(record, AdministrativeArea_KEYS),
  };
  return attachToJson(model, AdministrativeArea_KEYS);
}

export interface LocalityInfo extends JsonModel {
  administrative: AdministrativeArea[] | null;
  informative: AdministrativeArea[] | null;
}

const LocalityInfo_KEYS = ['administrative', 'informative'] as const;

/** @internal */
export function decodeLocalityInfo(value: unknown): LocalityInfo | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    administrative: mapList(record.administrative, decodeAdministrativeArea),
    informative: mapList(record.informative, decodeAdministrativeArea),
    raw: record,
    extra: extraFields(record, LocalityInfo_KEYS),
  };
  return attachToJson(model, LocalityInfo_KEYS);
}

export interface Location extends JsonModel {
  principalSubdivision: string | null;
  isoPrincipalSubdivision: string | null;
  isoPrincipalSubdivisionCode: string | null;
  continent: string | null;
  continentCode: string | null;
  city: string | null;
  localityName: string | null;
  postcode: string | null;
  latitude: number | null;
  longitude: number | null;
  plusCode: string | null;
  fips: Fips | null;
  csdCode: string | null;
  timeZone: TimezoneResponse | null;
  localityInfo: LocalityInfo | null;
}

const Location_KEYS = ['principalSubdivision', 'isoPrincipalSubdivision', 'isoPrincipalSubdivisionCode', 'continent', 'continentCode', 'city', 'localityName', 'postcode', 'latitude', 'longitude', 'plusCode', 'fips', 'csdCode', 'timeZone', 'localityInfo'] as const;

/** @internal */
export function decodeLocation(value: unknown): Location | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    principalSubdivision: asString(record.principalSubdivision),
    isoPrincipalSubdivision: asString(record.isoPrincipalSubdivision),
    isoPrincipalSubdivisionCode: asString(record.isoPrincipalSubdivisionCode),
    continent: asString(record.continent),
    continentCode: asString(record.continentCode),
    city: asString(record.city),
    localityName: asString(record.localityName),
    postcode: asString(record.postcode),
    latitude: asNumber(record.latitude),
    longitude: asNumber(record.longitude),
    plusCode: asString(record.plusCode),
    fips: decodeFips(record.fips),
    csdCode: asString(record.csdCode),
    timeZone: decodeTimezoneResponse(record.timeZone),
    localityInfo: decodeLocalityInfo(record.localityInfo),
    raw: record,
    extra: extraFields(record, Location_KEYS),
  };
  return attachToJson(model, Location_KEYS);
}

export interface AsnSummary extends JsonModel {
  asn: string | null;
  asnNumeric: number | null;
  organisation: string | null;
  name: string | null;
  registry: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  totalIpv4Addresses: number | null;
  rank: number | null;
  rankText: string | null;
}

const AsnSummary_KEYS = ['asn', 'asnNumeric', 'organisation', 'name', 'registry', 'registeredCountry', 'registeredCountryName', 'totalIpv4Addresses', 'rank', 'rankText'] as const;

/** @internal */
export function decodeAsnSummary(value: unknown): AsnSummary | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    asn: asString(record.asn),
    asnNumeric: asNumber(record.asnNumeric),
    organisation: asString(record.organisation),
    name: asString(record.name),
    registry: asString(record.registry),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    totalIpv4Addresses: asNumber(record.totalIpv4Addresses),
    rank: asNumber(record.rank),
    rankText: asString(record.rankText),
    raw: record,
    extra: extraFields(record, AsnSummary_KEYS),
  };
  return attachToJson(model, AsnSummary_KEYS);
}

export interface Network extends JsonModel {
  registry: string | null;
  registryStatus: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  organisation: string | null;
  isReachableGlobally: boolean | null;
  isBogon: boolean | null;
  bgpPrefix: string | null;
  bgpPrefixNetworkAddress: string | null;
  bgpPrefixLastAddress: string | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAddresses: bigint | null;
  carriers: AsnInfo[] | null;
  viaCarriers: AsnSummary[] | null;
}

const Network_KEYS = ['registry', 'registryStatus', 'registeredCountry', 'registeredCountryName', 'organisation', 'isReachableGlobally', 'isBogon', 'bgpPrefix', 'bgpPrefixNetworkAddress', 'bgpPrefixLastAddress', 'totalAddresses', 'carriers', 'viaCarriers'] as const;

/** @internal */
export function decodeNetwork(value: unknown): Network | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    registry: asString(record.registry),
    registryStatus: asString(record.registryStatus),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    organisation: asString(record.organisation),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    isBogon: asBoolean(record.isBogon),
    bgpPrefix: asString(record.bgpPrefix),
    bgpPrefixNetworkAddress: asString(record.bgpPrefixNetworkAddress),
    bgpPrefixLastAddress: asString(record.bgpPrefixLastAddress),
    totalAddresses: asBigInt(record.totalAddresses),
    carriers: mapList(record.carriers, decodeAsnInfo),
    viaCarriers: mapList(record.viaCarriers, decodeAsnSummary),
    raw: record,
    extra: extraFields(record, Network_KEYS),
  };
  return attachToJson(model, Network_KEYS);
}

export interface IpGeolocationResponse extends JsonModel {
  ip: string | null;
  localityLanguageRequested: string | null;
  isReachableGlobally: boolean | null;
  country: CountryInfo | null;
  location: Location | null;
  lastUpdated: string | null;
  network: Network | null;
}

const IpGeolocationResponse_KEYS = ['ip', 'localityLanguageRequested', 'isReachableGlobally', 'country', 'location', 'lastUpdated', 'network'] as const;

/** @internal */
export function decodeIpGeolocationResponse(value: unknown): IpGeolocationResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    ip: asString(record.ip),
    localityLanguageRequested: asString(record.localityLanguageRequested),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    country: decodeCountryInfo(record.country),
    location: decodeLocation(record.location),
    lastUpdated: asString(record.lastUpdated),
    network: decodeNetwork(record.network),
    raw: record,
    extra: extraFields(record, IpGeolocationResponse_KEYS),
  };
  return attachToJson(model, IpGeolocationResponse_KEYS);
}

export interface GeoPoint extends JsonModel {
  latitude: number | null;
  longitude: number | null;
}

const GeoPoint_KEYS = ['latitude', 'longitude'] as const;

/** @internal */
export function decodeGeoPoint(value: unknown): GeoPoint | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    latitude: asNumber(record.latitude),
    longitude: asNumber(record.longitude),
    raw: record,
    extra: extraFields(record, GeoPoint_KEYS),
  };
  return attachToJson(model, GeoPoint_KEYS);
}

export interface IpGeolocationFullResponse extends JsonModel {
  ip: string | null;
  localityLanguageRequested: string | null;
  isReachableGlobally: boolean | null;
  country: CountryInfo | null;
  location: Location | null;
  lastUpdated: string | null;
  network: Network | null;
  confidence: string | null;
  confidenceArea: GeoPoint[] | null;
  securityThreat: string | null;
  deploymentExtentKm: number | null;
  hazardReport: HazardReport | null;
}

const IpGeolocationFullResponse_KEYS = ['ip', 'localityLanguageRequested', 'isReachableGlobally', 'country', 'location', 'lastUpdated', 'network', 'confidence', 'confidenceArea', 'securityThreat', 'deploymentExtentKm', 'hazardReport'] as const;

/** @internal */
export function decodeIpGeolocationFullResponse(value: unknown): IpGeolocationFullResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    ip: asString(record.ip),
    localityLanguageRequested: asString(record.localityLanguageRequested),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    country: decodeCountryInfo(record.country),
    location: decodeLocation(record.location),
    lastUpdated: asString(record.lastUpdated),
    network: decodeNetwork(record.network),
    confidence: asString(record.confidence),
    confidenceArea: mapList(record.confidenceArea, decodeGeoPoint),
    securityThreat: asString(record.securityThreat),
    deploymentExtentKm: asNumber(record.deploymentExtentKm),
    hazardReport: decodeHazardReport(record.hazardReport),
    raw: record,
    extra: extraFields(record, IpGeolocationFullResponse_KEYS),
  };
  return attachToJson(model, IpGeolocationFullResponse_KEYS);
}

export interface IpGeolocationWithConfidenceAreaResponse extends JsonModel {
  ip: string | null;
  localityLanguageRequested: string | null;
  isReachableGlobally: boolean | null;
  country: CountryInfo | null;
  location: Location | null;
  lastUpdated: string | null;
  network: Network | null;
  confidence: string | null;
  confidenceArea: GeoPoint[] | null;
  deploymentExtentKm: number | null;
}

const IpGeolocationWithConfidenceAreaResponse_KEYS = ['ip', 'localityLanguageRequested', 'isReachableGlobally', 'country', 'location', 'lastUpdated', 'network', 'confidence', 'confidenceArea', 'deploymentExtentKm'] as const;

/** @internal */
export function decodeIpGeolocationWithConfidenceAreaResponse(value: unknown): IpGeolocationWithConfidenceAreaResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    ip: asString(record.ip),
    localityLanguageRequested: asString(record.localityLanguageRequested),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    country: decodeCountryInfo(record.country),
    location: decodeLocation(record.location),
    lastUpdated: asString(record.lastUpdated),
    network: decodeNetwork(record.network),
    confidence: asString(record.confidence),
    confidenceArea: mapList(record.confidenceArea, decodeGeoPoint),
    deploymentExtentKm: asNumber(record.deploymentExtentKm),
    raw: record,
    extra: extraFields(record, IpGeolocationWithConfidenceAreaResponse_KEYS),
  };
  return attachToJson(model, IpGeolocationWithConfidenceAreaResponse_KEYS);
}

export interface NetworkByIpResponse extends JsonModel {
  ip: string | null;
  registry: string | null;
  registryStatus: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  organisation: string | null;
  isReachableGlobally: boolean | null;
  isBogon: boolean | null;
  bgpPrefix: string | null;
  bgpPrefixNetworkAddress: string | null;
  bgpPrefixLastAddress: string | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAddresses: bigint | null;
  carriers: AsnInfo[] | null;
  viaCarriers: AsnSummary[] | null;
}

const NetworkByIpResponse_KEYS = ['ip', 'registry', 'registryStatus', 'registeredCountry', 'registeredCountryName', 'organisation', 'isReachableGlobally', 'isBogon', 'bgpPrefix', 'bgpPrefixNetworkAddress', 'bgpPrefixLastAddress', 'totalAddresses', 'carriers', 'viaCarriers'] as const;

/** @internal */
export function decodeNetworkByIpResponse(value: unknown): NetworkByIpResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    ip: asString(record.ip),
    registry: asString(record.registry),
    registryStatus: asString(record.registryStatus),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    organisation: asString(record.organisation),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    isBogon: asBoolean(record.isBogon),
    bgpPrefix: asString(record.bgpPrefix),
    bgpPrefixNetworkAddress: asString(record.bgpPrefixNetworkAddress),
    bgpPrefixLastAddress: asString(record.bgpPrefixLastAddress),
    totalAddresses: asBigInt(record.totalAddresses),
    carriers: mapList(record.carriers, decodeAsnInfo),
    viaCarriers: mapList(record.viaCarriers, decodeAsnSummary),
    raw: record,
    extra: extraFields(record, NetworkByIpResponse_KEYS),
  };
  return attachToJson(model, NetworkByIpResponse_KEYS);
}

export interface UserAgentResponse extends JsonModel {
  device: string | null;
  os: string | null;
  userAgent: string | null;
  family: string | null;
  versionMajor: string | null;
  versionMinor: string | null;
  versionPatch: string | null;
  isSpider: boolean | null;
  isMobile: boolean | null;
  userAgentDisplay: string | null;
}

const UserAgentResponse_KEYS = ['device', 'os', 'userAgent', 'family', 'versionMajor', 'versionMinor', 'versionPatch', 'isSpider', 'isMobile', 'userAgentDisplay'] as const;

/** @internal */
export function decodeUserAgentResponse(value: unknown): UserAgentResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    device: asString(record.device),
    os: asString(record.os),
    userAgent: asString(record.userAgent),
    family: asString(record.family),
    versionMajor: asString(record.versionMajor),
    versionMinor: asString(record.versionMinor),
    versionPatch: asString(record.versionPatch),
    isSpider: asBoolean(record.isSpider),
    isMobile: asBoolean(record.isMobile),
    userAgentDisplay: asString(record.userAgentDisplay),
    raw: record,
    extra: extraFields(record, UserAgentResponse_KEYS),
  };
  return attachToJson(model, UserAgentResponse_KEYS);
}

export interface UserRisk extends JsonModel {
  risk: string | null;
  description: string | null;
}

const UserRisk_KEYS = ['risk', 'description'] as const;

/** @internal */
export function decodeUserRisk(value: unknown): UserRisk | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    risk: asString(record.risk),
    description: asString(record.description),
    raw: record,
    extra: extraFields(record, UserRisk_KEYS),
  };
  return attachToJson(model, UserRisk_KEYS);
}

export interface AsnInfoFullResponse extends JsonModel {
  asn: string | null;
  asnNumeric: number | null;
  organisation: string | null;
  name: string | null;
  registry: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  registrationDate: string | null;
  registrationLastChange: string | null;
  totalIpv4Addresses: number | null;
  totalIpv4Prefixes: number | null;
  totalIpv4BogonPrefixes: number | null;
  totalIpv6Prefixes: number | null;
  totalIpv6BogonPrefixes: number | null;
  totalReceivingFrom: number | null;
  rank: number | null;
  receivingFrom: AsnSummary[] | null;
  rankText: string | null;
  totalTransitTo: number | null;
  transitTo: AsnSummary[] | null;
  confidenceArea: GeoPoint[] | null;
}

const AsnInfoFullResponse_KEYS = ['asn', 'asnNumeric', 'organisation', 'name', 'registry', 'registeredCountry', 'registeredCountryName', 'registrationDate', 'registrationLastChange', 'totalIpv4Addresses', 'totalIpv4Prefixes', 'totalIpv4BogonPrefixes', 'totalIpv6Prefixes', 'totalIpv6BogonPrefixes', 'totalReceivingFrom', 'rank', 'receivingFrom', 'rankText', 'totalTransitTo', 'transitTo', 'confidenceArea'] as const;

/** @internal */
export function decodeAsnInfoFullResponse(value: unknown): AsnInfoFullResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    asn: asString(record.asn),
    asnNumeric: asNumber(record.asnNumeric),
    organisation: asString(record.organisation),
    name: asString(record.name),
    registry: asString(record.registry),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    registrationDate: asString(record.registrationDate),
    registrationLastChange: asString(record.registrationLastChange),
    totalIpv4Addresses: asNumber(record.totalIpv4Addresses),
    totalIpv4Prefixes: asNumber(record.totalIpv4Prefixes),
    totalIpv4BogonPrefixes: asNumber(record.totalIpv4BogonPrefixes),
    totalIpv6Prefixes: asNumber(record.totalIpv6Prefixes),
    totalIpv6BogonPrefixes: asNumber(record.totalIpv6BogonPrefixes),
    totalReceivingFrom: asNumber(record.totalReceivingFrom),
    rank: asNumber(record.rank),
    receivingFrom: mapList(record.receivingFrom, decodeAsnSummary),
    rankText: asString(record.rankText),
    totalTransitTo: asNumber(record.totalTransitTo),
    transitTo: mapList(record.transitTo, decodeAsnSummary),
    confidenceArea: mapList(record.confidenceArea, decodeGeoPoint),
    raw: record,
    extra: extraFields(record, AsnInfoFullResponse_KEYS),
  };
  return attachToJson(model, AsnInfoFullResponse_KEYS);
}

export interface ReceivingFromResponse extends JsonModel {
  asn: string | null;
  asnNumeric: number | null;
  organisation: string | null;
  name: string | null;
  registry: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  registrationDate: string | null;
  registrationLastChange: string | null;
  totalIpv4Addresses: number | null;
  totalIpv4Prefixes: number | null;
  totalIpv4BogonPrefixes: number | null;
  totalIpv6Prefixes: number | null;
  totalIpv6BogonPrefixes: number | null;
  totalReceivingFrom: number | null;
  rank: number | null;
  receivingFrom: AsnSummary[] | null;
  rankText: string | null;
}

const ReceivingFromResponse_KEYS = ['asn', 'asnNumeric', 'organisation', 'name', 'registry', 'registeredCountry', 'registeredCountryName', 'registrationDate', 'registrationLastChange', 'totalIpv4Addresses', 'totalIpv4Prefixes', 'totalIpv4BogonPrefixes', 'totalIpv6Prefixes', 'totalIpv6BogonPrefixes', 'totalReceivingFrom', 'rank', 'receivingFrom', 'rankText'] as const;

/** @internal */
export function decodeReceivingFromResponse(value: unknown): ReceivingFromResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    asn: asString(record.asn),
    asnNumeric: asNumber(record.asnNumeric),
    organisation: asString(record.organisation),
    name: asString(record.name),
    registry: asString(record.registry),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    registrationDate: asString(record.registrationDate),
    registrationLastChange: asString(record.registrationLastChange),
    totalIpv4Addresses: asNumber(record.totalIpv4Addresses),
    totalIpv4Prefixes: asNumber(record.totalIpv4Prefixes),
    totalIpv4BogonPrefixes: asNumber(record.totalIpv4BogonPrefixes),
    totalIpv6Prefixes: asNumber(record.totalIpv6Prefixes),
    totalIpv6BogonPrefixes: asNumber(record.totalIpv6BogonPrefixes),
    totalReceivingFrom: asNumber(record.totalReceivingFrom),
    rank: asNumber(record.rank),
    receivingFrom: mapList(record.receivingFrom, decodeAsnSummary),
    rankText: asString(record.rankText),
    raw: record,
    extra: extraFields(record, ReceivingFromResponse_KEYS),
  };
  return attachToJson(model, ReceivingFromResponse_KEYS);
}

export interface TransitToResponse extends JsonModel {
  asn: string | null;
  asnNumeric: number | null;
  organisation: string | null;
  name: string | null;
  registry: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  registrationDate: string | null;
  registrationLastChange: string | null;
  totalIpv4Addresses: number | null;
  totalIpv4Prefixes: number | null;
  totalIpv4BogonPrefixes: number | null;
  totalIpv6Prefixes: number | null;
  totalIpv6BogonPrefixes: number | null;
  rank: number | null;
  rankText: string | null;
  totalTransitTo: number | null;
  transitTo: AsnSummary[] | null;
}

const TransitToResponse_KEYS = ['asn', 'asnNumeric', 'organisation', 'name', 'registry', 'registeredCountry', 'registeredCountryName', 'registrationDate', 'registrationLastChange', 'totalIpv4Addresses', 'totalIpv4Prefixes', 'totalIpv4BogonPrefixes', 'totalIpv6Prefixes', 'totalIpv6BogonPrefixes', 'rank', 'rankText', 'totalTransitTo', 'transitTo'] as const;

/** @internal */
export function decodeTransitToResponse(value: unknown): TransitToResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    asn: asString(record.asn),
    asnNumeric: asNumber(record.asnNumeric),
    organisation: asString(record.organisation),
    name: asString(record.name),
    registry: asString(record.registry),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    registrationDate: asString(record.registrationDate),
    registrationLastChange: asString(record.registrationLastChange),
    totalIpv4Addresses: asNumber(record.totalIpv4Addresses),
    totalIpv4Prefixes: asNumber(record.totalIpv4Prefixes),
    totalIpv4BogonPrefixes: asNumber(record.totalIpv4BogonPrefixes),
    totalIpv6Prefixes: asNumber(record.totalIpv6Prefixes),
    totalIpv6BogonPrefixes: asNumber(record.totalIpv6BogonPrefixes),
    rank: asNumber(record.rank),
    rankText: asString(record.rankText),
    totalTransitTo: asNumber(record.totalTransitTo),
    transitTo: mapList(record.transitTo, decodeAsnSummary),
    raw: record,
    extra: extraFields(record, TransitToResponse_KEYS),
  };
  return attachToJson(model, TransitToResponse_KEYS);
}

export interface AsnRankListResponse extends JsonModel {
  total: number | null;
  offset: number | null;
  batch: number | null;
  asns: AsnSummary[] | null;
}

const AsnRankListResponse_KEYS = ['total', 'offset', 'batch', 'asns'] as const;

/** @internal */
export function decodeAsnRankListResponse(value: unknown): AsnRankListResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    total: asNumber(record.total),
    offset: asNumber(record.offset),
    batch: asNumber(record.batch),
    asns: mapList(record.asns, decodeAsnSummary),
    raw: record,
    extra: extraFields(record, AsnRankListResponse_KEYS),
  };
  return attachToJson(model, AsnRankListResponse_KEYS);
}

export interface BgpPrefix extends JsonModel {
  bgpPrefix: string | null;
  bgpPrefixNetworkAddress: string | null;
  bgpPrefixLastAddress: string | null;
  registryStatus: string | null;
  isBogon: boolean | null;
  isAnnounced: boolean | null;
  carriers: AsnSummary[] | null;
}

const BgpPrefix_KEYS = ['bgpPrefix', 'bgpPrefixNetworkAddress', 'bgpPrefixLastAddress', 'registryStatus', 'isBogon', 'isAnnounced', 'carriers'] as const;

/** @internal */
export function decodeBgpPrefix(value: unknown): BgpPrefix | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    bgpPrefix: asString(record.bgpPrefix),
    bgpPrefixNetworkAddress: asString(record.bgpPrefixNetworkAddress),
    bgpPrefixLastAddress: asString(record.bgpPrefixLastAddress),
    registryStatus: asString(record.registryStatus),
    isBogon: asBoolean(record.isBogon),
    isAnnounced: asBoolean(record.isAnnounced),
    carriers: mapList(record.carriers, decodeAsnSummary),
    raw: record,
    extra: extraFields(record, BgpPrefix_KEYS),
  };
  return attachToJson(model, BgpPrefix_KEYS);
}

export interface PrefixesListResponse extends JsonModel {
  total: number | null;
  offset: number | null;
  batch: number | null;
  prefixes: BgpPrefix[] | null;
}

const PrefixesListResponse_KEYS = ['total', 'offset', 'batch', 'prefixes'] as const;

/** @internal */
export function decodePrefixesListResponse(value: unknown): PrefixesListResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    total: asNumber(record.total),
    offset: asNumber(record.offset),
    batch: asNumber(record.batch),
    prefixes: mapList(record.prefixes, decodeBgpPrefix),
    raw: record,
    extra: extraFields(record, PrefixesListResponse_KEYS),
  };
  return attachToJson(model, PrefixesListResponse_KEYS);
}

export interface RirAddressStats extends JsonModel {
  name: string | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAddresses: bigint | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAnnounced: bigint | null;
  totalBogon: number | null;
}

const RirAddressStats_KEYS = ['name', 'totalAddresses', 'totalAnnounced', 'totalBogon'] as const;

/** @internal */
export function decodeRirAddressStats(value: unknown): RirAddressStats | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    name: asString(record.name),
    totalAddresses: asBigInt(record.totalAddresses),
    totalAnnounced: asBigInt(record.totalAnnounced),
    totalBogon: asNumber(record.totalBogon),
    raw: record,
    extra: extraFields(record, RirAddressStats_KEYS),
  };
  return attachToJson(model, RirAddressStats_KEYS);
}

export interface AddressSpaceDistribution extends JsonModel {
  name: string | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAddresses: bigint | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAnnounced: bigint | null;
  totalBogon: number | null;
  rirs: RirAddressStats[] | null;
}

const AddressSpaceDistribution_KEYS = ['name', 'totalAddresses', 'totalAnnounced', 'totalBogon', 'rirs'] as const;

/** @internal */
export function decodeAddressSpaceDistribution(value: unknown): AddressSpaceDistribution | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    name: asString(record.name),
    totalAddresses: asBigInt(record.totalAddresses),
    totalAnnounced: asBigInt(record.totalAnnounced),
    totalBogon: asNumber(record.totalBogon),
    rirs: mapList(record.rirs, decodeRirAddressStats),
    raw: record,
    extra: extraFields(record, AddressSpaceDistribution_KEYS),
  };
  return attachToJson(model, AddressSpaceDistribution_KEYS);
}

export interface AddressSpaceStatsIpv4Response extends JsonModel {
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAddresses: bigint | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAnnounced: bigint | null;
  totalBogon: number | null;
  distribution: AddressSpaceDistribution[] | null;
  updated: string | null;
  bgpDataTimeStamp: string | null;
  registryDataTimeStamp: string | null;
}

const AddressSpaceStatsIpv4Response_KEYS = ['totalAddresses', 'totalAnnounced', 'totalBogon', 'distribution', 'updated', 'bgpDataTimeStamp', 'registryDataTimeStamp'] as const;

/** @internal */
export function decodeAddressSpaceStatsIpv4Response(value: unknown): AddressSpaceStatsIpv4Response | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    totalAddresses: asBigInt(record.totalAddresses),
    totalAnnounced: asBigInt(record.totalAnnounced),
    totalBogon: asNumber(record.totalBogon),
    distribution: mapList(record.distribution, decodeAddressSpaceDistribution),
    updated: asString(record.updated),
    bgpDataTimeStamp: asString(record.bgpDataTimeStamp),
    registryDataTimeStamp: asString(record.registryDataTimeStamp),
    raw: record,
    extra: extraFields(record, AddressSpaceStatsIpv4Response_KEYS),
  };
  return attachToJson(model, AddressSpaceStatsIpv4Response_KEYS);
}

export interface CidrNetwork extends JsonModel {
  cidr: string | null;
  type: string | null;
  deepCount: number | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAnnounced: bigint | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  size: bigint | null;
  bogonsCount: number | null;
  subnets: unknown[] | null;
  registry: string | null;
  registryStatus: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  organisation: string | null;
  isReachableGlobally: boolean | null;
  isBogon: boolean | null;
  bgpPrefix: string | null;
  bgpPrefixNetworkAddress: string | null;
  bgpPrefixLastAddress: string | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAddresses: bigint | null;
  carriers: AsnInfo[] | null;
  viaCarriers: AsnSummary[] | null;
  totalSubnets: number | null;
}

const CidrNetwork_KEYS = ['cidr', 'type', 'deepCount', 'totalAnnounced', 'size', 'bogonsCount', 'subnets', 'registry', 'registryStatus', 'registeredCountry', 'registeredCountryName', 'organisation', 'isReachableGlobally', 'isBogon', 'bgpPrefix', 'bgpPrefixNetworkAddress', 'bgpPrefixLastAddress', 'totalAddresses', 'carriers', 'viaCarriers', 'totalSubnets'] as const;

/** @internal */
export function decodeCidrNetwork(value: unknown): CidrNetwork | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    cidr: asString(record.cidr),
    type: asString(record.type),
    deepCount: asNumber(record.deepCount),
    totalAnnounced: asBigInt(record.totalAnnounced),
    size: asBigInt(record.size),
    bogonsCount: asNumber(record.bogonsCount),
    subnets: asUnknownList(record.subnets),
    registry: asString(record.registry),
    registryStatus: asString(record.registryStatus),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    organisation: asString(record.organisation),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    isBogon: asBoolean(record.isBogon),
    bgpPrefix: asString(record.bgpPrefix),
    bgpPrefixNetworkAddress: asString(record.bgpPrefixNetworkAddress),
    bgpPrefixLastAddress: asString(record.bgpPrefixLastAddress),
    totalAddresses: asBigInt(record.totalAddresses),
    carriers: mapList(record.carriers, decodeAsnInfo),
    viaCarriers: mapList(record.viaCarriers, decodeAsnSummary),
    totalSubnets: asNumber(record.totalSubnets),
    raw: record,
    extra: extraFields(record, CidrNetwork_KEYS),
  };
  return attachToJson(model, CidrNetwork_KEYS);
}

export interface RegisteredSubnet extends JsonModel {
  startAddress: string | null;
  endAddress: string | null;
  organisation: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
}

const RegisteredSubnet_KEYS = ['startAddress', 'endAddress', 'organisation', 'registeredCountry', 'registeredCountryName'] as const;

/** @internal */
export function decodeRegisteredSubnet(value: unknown): RegisteredSubnet | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    startAddress: asString(record.startAddress),
    endAddress: asString(record.endAddress),
    organisation: asString(record.organisation),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    raw: record,
    extra: extraFields(record, RegisteredSubnet_KEYS),
  };
  return attachToJson(model, RegisteredSubnet_KEYS);
}

export interface AnnouncedNetwork extends JsonModel {
  registry: string | null;
  registryStatus: string | null;
  registeredCountry: string | null;
  registeredCountryName: string | null;
  organisation: string | null;
  isReachableGlobally: boolean | null;
  isBogon: boolean | null;
  bgpPrefix: string | null;
  bgpPrefixNetworkAddress: string | null;
  bgpPrefixLastAddress: string | null;
  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */
  totalAddresses: bigint | null;
  carriers: AsnInfo[] | null;
  viaCarriers: AsnSummary[] | null;
  totalSubnets: number | null;
  subnets: RegisteredSubnet[] | null;
}

const AnnouncedNetwork_KEYS = ['registry', 'registryStatus', 'registeredCountry', 'registeredCountryName', 'organisation', 'isReachableGlobally', 'isBogon', 'bgpPrefix', 'bgpPrefixNetworkAddress', 'bgpPrefixLastAddress', 'totalAddresses', 'carriers', 'viaCarriers', 'totalSubnets', 'subnets'] as const;

/** @internal */
export function decodeAnnouncedNetwork(value: unknown): AnnouncedNetwork | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    registry: asString(record.registry),
    registryStatus: asString(record.registryStatus),
    registeredCountry: asString(record.registeredCountry),
    registeredCountryName: asString(record.registeredCountryName),
    organisation: asString(record.organisation),
    isReachableGlobally: asBoolean(record.isReachableGlobally),
    isBogon: asBoolean(record.isBogon),
    bgpPrefix: asString(record.bgpPrefix),
    bgpPrefixNetworkAddress: asString(record.bgpPrefixNetworkAddress),
    bgpPrefixLastAddress: asString(record.bgpPrefixLastAddress),
    totalAddresses: asBigInt(record.totalAddresses),
    carriers: mapList(record.carriers, decodeAsnInfo),
    viaCarriers: mapList(record.viaCarriers, decodeAsnSummary),
    totalSubnets: asNumber(record.totalSubnets),
    subnets: mapList(record.subnets, decodeRegisteredSubnet),
    raw: record,
    extra: extraFields(record, AnnouncedNetwork_KEYS),
  };
  return attachToJson(model, AnnouncedNetwork_KEYS);
}

export interface NetworksByCidrResponse extends JsonModel {
  cidr: string | null;
  parent: string | null;
  networks: CidrNetwork[] | null;
  network: AnnouncedNetwork | null;
}

const NetworksByCidrResponse_KEYS = ['cidr', 'parent', 'networks', 'network'] as const;

/** @internal */
export function decodeNetworksByCidrResponse(value: unknown): NetworksByCidrResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    cidr: asString(record.cidr),
    parent: asString(record.parent),
    networks: mapList(record.networks, decodeCidrNetwork),
    network: decodeAnnouncedNetwork(record.network),
    raw: record,
    extra: extraFields(record, NetworksByCidrResponse_KEYS),
  };
  return attachToJson(model, NetworksByCidrResponse_KEYS);
}

export interface TorExitNode extends JsonModel {
  ip: string | null;
  countryName: string | null;
  countryCode: string | null;
  carriers: AsnInfo[] | null;
}

const TorExitNode_KEYS = ['ip', 'countryName', 'countryCode', 'carriers'] as const;

/** @internal */
export function decodeTorExitNode(value: unknown): TorExitNode | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    ip: asString(record.ip),
    countryName: asString(record.countryName),
    countryCode: asString(record.countryCode),
    carriers: mapList(record.carriers, decodeAsnInfo),
    raw: record,
    extra: extraFields(record, TorExitNode_KEYS),
  };
  return attachToJson(model, TorExitNode_KEYS);
}

export interface TorExitNodesResponse extends JsonModel {
  total: number | null;
  offset: number | null;
  batch: number | null;
  nodes: TorExitNode[] | null;
}

const TorExitNodesResponse_KEYS = ['total', 'offset', 'batch', 'nodes'] as const;

/** @internal */
export function decodeTorExitNodesResponse(value: unknown): TorExitNodesResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    total: asNumber(record.total),
    offset: asNumber(record.offset),
    batch: asNumber(record.batch),
    nodes: mapList(record.nodes, decodeTorExitNode),
    raw: record,
    extra: extraFields(record, TorExitNodesResponse_KEYS),
  };
  return attachToJson(model, TorExitNodesResponse_KEYS);
}

export interface EmailVerificationResponse extends JsonModel {
  inputData: string | null;
  isValid: boolean | null;
  isSyntaxValid: boolean | null;
  isMailServerDefined: boolean | null;
  isKnownSpammerDomain: boolean | null;
  isDisposable: boolean | null;
}

const EmailVerificationResponse_KEYS = ['inputData', 'isValid', 'isSyntaxValid', 'isMailServerDefined', 'isKnownSpammerDomain', 'isDisposable'] as const;

/** @internal */
export function decodeEmailVerificationResponse(value: unknown): EmailVerificationResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    inputData: asString(record.inputData),
    isValid: asBoolean(record.isValid),
    isSyntaxValid: asBoolean(record.isSyntaxValid),
    isMailServerDefined: asBoolean(record.isMailServerDefined),
    isKnownSpammerDomain: asBoolean(record.isKnownSpammerDomain),
    isDisposable: asBoolean(record.isDisposable),
    raw: record,
    extra: extraFields(record, EmailVerificationResponse_KEYS),
  };
  return attachToJson(model, EmailVerificationResponse_KEYS);
}

export interface PhoneValidationResponse extends JsonModel {
  isValid: boolean | null;
  e164Format: string | null;
  internationalFormat: string | null;
  nationalFormat: string | null;
  location: string | null;
  lineType: string | null;
  country: CountryInfo | null;
}

const PhoneValidationResponse_KEYS = ['isValid', 'e164Format', 'internationalFormat', 'nationalFormat', 'location', 'lineType', 'country'] as const;

/** @internal */
export function decodePhoneValidationResponse(value: unknown): PhoneValidationResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    isValid: asBoolean(record.isValid),
    e164Format: asString(record.e164Format),
    internationalFormat: asString(record.internationalFormat),
    nationalFormat: asString(record.nationalFormat),
    location: asString(record.location),
    lineType: asString(record.lineType),
    country: decodeCountryInfo(record.country),
    raw: record,
    extra: extraFields(record, PhoneValidationResponse_KEYS),
  };
  return attachToJson(model, PhoneValidationResponse_KEYS);
}

export interface ReverseGeocodeResponse extends JsonModel {
  latitude: number | null;
  longitude: number | null;
  localityLanguageRequested: string | null;
  continent: string | null;
  continentCode: string | null;
  countryName: string | null;
  countryCode: string | null;
  principalSubdivision: string | null;
  principalSubdivisionCode: string | null;
  city: string | null;
  locality: string | null;
  postcode: string | null;
  plusCode: string | null;
  fips: Fips | null;
  csdCode: string | null;
  localityInfo: LocalityInfo | null;
}

const ReverseGeocodeResponse_KEYS = ['latitude', 'longitude', 'localityLanguageRequested', 'continent', 'continentCode', 'countryName', 'countryCode', 'principalSubdivision', 'principalSubdivisionCode', 'city', 'locality', 'postcode', 'plusCode', 'fips', 'csdCode', 'localityInfo'] as const;

/** @internal */
export function decodeReverseGeocodeResponse(value: unknown): ReverseGeocodeResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    latitude: asNumber(record.latitude),
    longitude: asNumber(record.longitude),
    localityLanguageRequested: asString(record.localityLanguageRequested),
    continent: asString(record.continent),
    continentCode: asString(record.continentCode),
    countryName: asString(record.countryName),
    countryCode: asString(record.countryCode),
    principalSubdivision: asString(record.principalSubdivision),
    principalSubdivisionCode: asString(record.principalSubdivisionCode),
    city: asString(record.city),
    locality: asString(record.locality),
    postcode: asString(record.postcode),
    plusCode: asString(record.plusCode),
    fips: decodeFips(record.fips),
    csdCode: asString(record.csdCode),
    localityInfo: decodeLocalityInfo(record.localityInfo),
    raw: record,
    extra: extraFields(record, ReverseGeocodeResponse_KEYS),
  };
  return attachToJson(model, ReverseGeocodeResponse_KEYS);
}

export interface ReverseGeocodeWithTimezoneResponse extends JsonModel {
  latitude: number | null;
  longitude: number | null;
  localityLanguageRequested: string | null;
  continent: string | null;
  continentCode: string | null;
  countryName: string | null;
  countryCode: string | null;
  principalSubdivision: string | null;
  principalSubdivisionCode: string | null;
  city: string | null;
  locality: string | null;
  postcode: string | null;
  plusCode: string | null;
  fips: Fips | null;
  csdCode: string | null;
  localityInfo: LocalityInfo | null;
  timeZone: TimezoneResponse | null;
}

const ReverseGeocodeWithTimezoneResponse_KEYS = ['latitude', 'longitude', 'localityLanguageRequested', 'continent', 'continentCode', 'countryName', 'countryCode', 'principalSubdivision', 'principalSubdivisionCode', 'city', 'locality', 'postcode', 'plusCode', 'fips', 'csdCode', 'localityInfo', 'timeZone'] as const;

/** @internal */
export function decodeReverseGeocodeWithTimezoneResponse(value: unknown): ReverseGeocodeWithTimezoneResponse | null {
  const record = asRecord(value);
  if (!record) return null;
  const model = {
    latitude: asNumber(record.latitude),
    longitude: asNumber(record.longitude),
    localityLanguageRequested: asString(record.localityLanguageRequested),
    continent: asString(record.continent),
    continentCode: asString(record.continentCode),
    countryName: asString(record.countryName),
    countryCode: asString(record.countryCode),
    principalSubdivision: asString(record.principalSubdivision),
    principalSubdivisionCode: asString(record.principalSubdivisionCode),
    city: asString(record.city),
    locality: asString(record.locality),
    postcode: asString(record.postcode),
    plusCode: asString(record.plusCode),
    fips: decodeFips(record.fips),
    csdCode: asString(record.csdCode),
    localityInfo: decodeLocalityInfo(record.localityInfo),
    timeZone: decodeTimezoneResponse(record.timeZone),
    raw: record,
    extra: extraFields(record, ReverseGeocodeWithTimezoneResponse_KEYS),
  };
  return attachToJson(model, ReverseGeocodeWithTimezoneResponse_KEYS);
}


/** @deprecated Use `WbClassification`. */
export type WBClassification = WbClassification;

/** @deprecated Use `AsnSummary`. */
export type AsnPeer = AsnSummary;

/** Same shape as a full carrier record. Kept for existing imports. */
export type AsnInfoResponse = AsnInfo;

/** Full carrier record used on network and Tor responses. */
export type Carrier = AsnInfo;
