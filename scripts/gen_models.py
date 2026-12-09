#!/usr/bin/env python3
"""Generate src/models/generated.ts from endpoints.json.

Run from the repo root:
  python3 scripts/gen_models.py
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, 'endpoints.json')
OUT = os.path.join(ROOT, 'src', 'models', 'generated.ts')


def nameset(fields):
    return frozenset(f['name'] for f in fields)


def suggest(fields):
    s = nameset(fields)
    n = len(s)
    if 'isAnycast' in s and 'isKnownAsTorServer' in s:
        return 'HazardReport'
    if 'isoAdminLanguages' in s and 'countryFlagEmoji' in s:
        return 'CountryInfo'
    if s == frozenset({'isoAlpha3', 'isoAlpha2', 'isoName', 'nativeName'}):
        return 'IsoAdminLanguage'
    if 'minorUnits' in s and 'numericCode' in s:
        return 'Currency'
    if s == frozenset({'id', 'iso2Code', 'value'}):
        return 'WbClassification'
    if 'chinaAdminCode' in s and 'adminLevel' in s:
        return 'AdministrativeArea'
    if s == frozenset({'administrative', 'informative'}):
        return 'LocalityInfo'
    if s == frozenset({'state', 'county', 'countySubdivision', 'place'}):
        return 'Fips'
    if 'ianaTimeId' in s and 'effectiveTimeZoneFull' in s and n == 9:
        return 'TimezoneResponse'
    if s == frozenset({'latitude', 'longitude'}):
        return 'GeoPoint'
    if 'totalIpv6BogonPrefixes' in s and 'rankText' in s and 'asn' in s and n == 16:
        return 'AsnInfo'
    if s == frozenset({
        'asn', 'asnNumeric', 'organisation', 'name', 'registry', 'registeredCountry',
        'registeredCountryName', 'totalIpv4Addresses', 'rank', 'rankText',
    }):
        return 'AsnSummary'
    if 'localityName' in s and 'isoPrincipalSubdivision' in s and 'timeZone' in s:
        return 'Location'
    if 'timeZone' in s and 'principalSubdivisionCode' in s and 'localityLanguageRequested' in s:
        return 'ReverseGeocodeWithTimezoneResponse'
    if 'principalSubdivisionCode' in s and 'localityLanguageRequested' in s and 'timeZone' not in s:
        return 'ReverseGeocodeResponse'
    if 'deepCount' in s and 'bogonsCount' in s:
        return 'CidrNetwork'
    if 'startAddress' in s and 'endAddress' in s:
        return 'RegisteredSubnet'
    if 'subnets' in s and 'totalSubnets' in s and 'carriers' in s and 'cidr' not in s and 'deepCount' not in s:
        return 'AnnouncedNetwork'
    if 'carriers' in s and 'viaCarriers' in s and 'bgpPrefix' in s and 'ip' in s and 'cidr' not in s:
        return 'NetworkByIpResponse'
    if 'carriers' in s and 'viaCarriers' in s and 'bgpPrefix' in s and 'ip' not in s and 'subnets' not in s:
        return 'Network'
    if 'hazardReport' in s and 'confidence' in s:
        return 'IpGeolocationFullResponse'
    if 'confidenceArea' in s and 'deploymentExtentKm' in s and 'hazardReport' not in s and 'ip' in s:
        return 'IpGeolocationWithConfidenceAreaResponse'
    if 'location' in s and 'network' in s and 'ip' in s and 'confidence' not in s:
        return 'IpGeolocationResponse'
    if 'country' in s and 'ip' in s and 'localityLanguageRequested' in s and 'location' not in s:
        return 'CountryByIpResponse'
    if 'userAgentDisplay' in s and 'versionMajor' in s:
        return 'UserAgentResponse'
    if s == frozenset({'risk', 'description'}):
        return 'UserRisk'
    if 'receivingFrom' in s and 'transitTo' in s:
        return 'AsnInfoFullResponse'
    if 'receivingFrom' in s and 'transitTo' not in s and 'asn' in s:
        return 'ReceivingFromResponse'
    if 'transitTo' in s and 'receivingFrom' not in s and 'asn' in s:
        return 'TransitToResponse'
    if 'asns' in s and 'total' in s:
        return 'AsnRankListResponse'
    if 'prefixes' in s and 'total' in s:
        return 'PrefixesListResponse'
    if 'isAnnounced' in s and 'bgpPrefix' in s:
        return 'BgpPrefix'
    if 'bgpDataTimeStamp' in s and 'distribution' in s:
        return 'AddressSpaceStatsIpv4Response'
    if 'rirs' in s and 'totalBogon' in s:
        return 'AddressSpaceDistribution'
    if s == frozenset({'name', 'totalAddresses', 'totalAnnounced', 'totalBogon'}):
        return 'RirAddressStats'
    if 'parent' in s and 'networks' in s and 'cidr' in s:
        return 'NetworksByCidrResponse'
    if 'nodes' in s and 'total' in s:
        return 'TorExitNodesResponse'
    if 'countryName' in s and 'countryCode' in s and 'carriers' in s and 'ip' in s and n == 4:
        return 'TorExitNode'
    if 'isDisposable' in s and 'inputData' in s:
        return 'EmailVerificationResponse'
    if 'e164Format' in s and 'lineType' in s:
        return 'PhoneValidationResponse'
    return None


SCALAR = {
    'string': 'string',
    'string, enum': 'string',
    'boolean': 'boolean',
    'integer': 'number',
    'number': 'number',
}

# IPv6 address counts do not fit in a JavaScript number. Keep them as bigint.
EXACT_INTEGERS = {'totalAddresses', 'totalAnnounced', 'size'}


def ts_scalar(name, field_type):
    if name in EXACT_INTEGERS and field_type in ('integer', 'number'):
        return 'bigint'
    if field_type not in SCALAR:
        raise SystemExit(f'unknown scalar type {field_type}')
    return SCALAR[field_type]


def decoder_for(ts_type):
    return {
        'string': 'asString',
        'boolean': 'asBoolean',
        'number': 'asNumber',
        'bigint': 'asBigInt',
    }[ts_type]


class Generator:
    def __init__(self):
        self.cache = {}
        self.order = []
        self.used_names = set()

    def build(self, fields, hint):
        processed = []
        for f in fields:
            entry = {
                'name': f['name'],
                'type': f['type'],
            }
            child_fields = f.get('fields') or []
            if child_fields:
                child_hint = suggest(child_fields) or (hint + f['name'][:1].upper() + f['name'][1:])
                entry['child'] = self.build(child_fields, child_hint)
                entry['array'] = f['type'] == 'array' or f['type'].startswith('array')
            elif f['type'] == 'array' or str(f['type']).startswith('array'):
                entry['opaque_array'] = True
            else:
                entry['scalar'] = ts_scalar(f['name'], f['type'])
            processed.append(entry)
        fp = tuple(
            (e['name'], e['type'], e.get('child'), e.get('opaque_array', False))
            for e in processed
        )
        if fp in self.cache:
            return self.cache[fp]
        name = suggest(fields) or hint
        base = name
        i = 2
        while name in self.used_names:
            name = f'{base}{i}'
            i += 1
        self.used_names.add(name)
        self.cache[fp] = name
        self.order.append((name, processed))
        return name


def emit_interface(name, fields):
    lines = [f'export interface {name} extends JsonModel {{']
    for f in fields:
        prop = f['name']
        doc = ''
        if prop == 'isAnycast':
            doc = (
                '  /**\n'
                '   * Nullable boolean. The live API returns this field.\n'
                '   * A missing value stays null and must not be read as false.\n'
                '   */\n'
            )
        elif f.get('scalar') == 'bigint':
            doc = (
                '  /** Exact address count. `bigint` so an IPv6 value above 2^53 is not rounded. Missing stays null. */\n'
            )
        if f.get('child') and f.get('array'):
            ts = f"{f['child']}[] | null"
        elif f.get('child'):
            ts = f"{f['child']} | null"
        elif f.get('opaque_array'):
            ts = 'unknown[] | null'
        else:
            ts = f"{f['scalar']} | null"
        lines.append(f'{doc}  {prop}: {ts};')
    lines.append('}')
    return '\n'.join(lines)


def emit_decoder(name, fields):
    keys = ', '.join(f"'{f['name']}'" for f in fields)
    lines = [
        f'const {name}_KEYS = [{keys}] as const;',
        '',
        f'/** @internal */',
        f'export function decode{name}(value: unknown): {name} | null {{',
        '  const record = asRecord(value);',
        '  if (!record) return null;',
        '  const model = {',
    ]
    for f in fields:
        prop = f['name']
        if f.get('child') and f.get('array'):
            expr = f'mapList(record.{prop}, decode{f["child"]})'
        elif f.get('child'):
            expr = f'decode{f["child"]}(record.{prop})'
        elif f.get('opaque_array'):
            expr = f'asUnknownList(record.{prop})'
        else:
            expr = f'{decoder_for(f["scalar"])}(record.{prop})'
        lines.append(f'    {prop}: {expr},')
    lines.append('    raw: record,')
    lines.append(f'    extra: extraFields(record, {name}_KEYS),')
    lines.append('  };')
    lines.append(f'  return attachToJson(model, {name}_KEYS);')
    lines.append('}')
    return '\n'.join(lines)


HEADER = '''/**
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
  if (typeof value === 'string' && /^-?(?:0|[1-9]\\d*)$/.test(value)) {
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
'''

ALIASES = '''
/** @deprecated Use `WbClassification`. */
export type WBClassification = WbClassification;

/** @deprecated Use `AsnSummary`. */
export type AsnPeer = AsnSummary;

/** Same shape as a full carrier record. Kept for existing imports. */
export type AsnInfoResponse = AsnInfo;

/** Full carrier record used on network and Tor responses. */
export type Carrier = AsnInfo;
'''


def main():
    manifest = json.load(open(MANIFEST, encoding='utf-8'))
    gen = Generator()
    for endpoint in manifest['restEndpoints']:
        hint = endpoint['canonicalMethod'][:1].upper() + endpoint['canonicalMethod'][1:] + 'Response'
        gen.build(endpoint['responseFields'], hint)
    parts = [HEADER.rstrip(), '']
    for name, fields in gen.order:
        parts.append(emit_interface(name, fields))
        parts.append('')
        parts.append(emit_decoder(name, fields))
        parts.append('')
    parts.append(ALIASES.rstrip())
    parts.append('')
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(parts))
    print(f'wrote {OUT} ({len(gen.order)} models)')
    for name, _fields in gen.order:
        print(f'  {name}')


if __name__ == '__main__':
    sys.exit(main())
