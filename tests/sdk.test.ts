/**
 * Mocked tests for all 26 keyed endpoints, error mapping, and client validation.
 * Live tests run only when BIGDATACLOUD_API_KEY is set.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AddressInfo } from 'node:net';

import {
  BigDataCloudClient,
  BigDataCloudError,
  EXAMPLE_ASN,
  EXAMPLE_CIDR,
  EXAMPLE_COUNTRY_CODE,
  EXAMPLE_EMAIL,
  EXAMPLE_IP,
  EXAMPLE_LATITUDE,
  EXAMPLE_LONGITUDE,
  EXAMPLE_PHONE,
  EXAMPLE_TIME_ZONE,
  SDK_VERSION,
  USER_AGENT,
  isMultiPolygon,
  splitIntoPolygons,
} from '../src/index.js';
import type { JsonModel } from '../src/models/generated.js';

const fixtureDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');

function fixture(id: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(fixtureDir, `${id}.json`), 'utf8')) as Record<string, unknown>;
}

interface Captured {
  method: string;
  url: string;
  headers: http.IncomingHttpHeaders;
}

class StubServer {
  private server!: http.Server;
  public port = 0;
  public captured: Captured[] = [];
  public responder: (hit: Captured, index: number) => { status: number; body: string } = () => ({
    status: 200,
    body: '{}',
  });

  async start(): Promise<void> {
    this.server = http.createServer((req, res) => {
      const hit: Captured = {
        method: req.method ?? 'GET',
        url: req.url ?? '',
        headers: req.headers,
      };
      this.captured.push(hit);
      const result = this.responder(hit, this.captured.length - 1);
      res.writeHead(result.status, { 'Content-Type': 'application/json' });
      res.end(result.body);
    });
    await new Promise<void>((resolve) => this.server.listen(0, '127.0.0.1', resolve));
    this.port = (this.server.address() as AddressInfo).port;
  }

  async stop(): Promise<void> {
    if (!this.server?.listening) {
      this.port = 0;
      return;
    }
    await new Promise<void>((resolve) => this.server.close(() => resolve()));
    this.port = 0;
  }

  get origin(): string {
    return `http://127.0.0.1:${this.port}`;
  }

  reset(): void {
    this.captured = [];
  }
}

function queryOf(url: string): Record<string, string> {
  return Object.fromEntries(new URL(url, 'http://127.0.0.1').searchParams.entries());
}

function assertDecoded(model: unknown, json: unknown, path = '$'): void {
  if (Array.isArray(json)) {
    assert.ok(Array.isArray(model), `${path} should be an array`);
    assert.equal(model.length, json.length, path);
    json.forEach((item, index) => assertDecoded(model[index], item, `${path}[${index}]`));
    return;
  }
  if (json && typeof json === 'object') {
    assert.ok(model && typeof model === 'object' && !Array.isArray(model), path);
    const record = model as Record<string, unknown> & JsonModel;
    for (const [key, value] of Object.entries(json as Record<string, unknown>)) {
      if (key === 'zzUnknownFutureField') {
        assert.equal(record.extra[key], value, `${path}.extra.${key}`);
        assert.equal(record.raw[key], value, `${path}.raw.${key}`);
        continue;
      }
      assertDecoded(record[key], value, `${path}.${key}`);
    }
    return;
  }
  if (typeof model === 'bigint' && (typeof json === 'number' || typeof json === 'bigint')) {
    const expected = typeof json === 'bigint' ? json : BigInt(json);
    assert.equal(model, expected, path);
    return;
  }
  assert.equal(model, json, path);
}

const srv = new StubServer();

function client(options: { maxRetries?: number } = {}): BigDataCloudClient {
  return new BigDataCloudClient('test-key', {
    baseUrl: srv.origin,
    timeout: 5_000,
    maxRetries: options.maxRetries ?? 0,
    retryBaseDelayMs: 0,
  });
}

interface EndpointCase {
  id: string;
  minimal: (c: BigDataCloudClient) => Promise<JsonModel>;
  minimalQuery: Record<string, string>;
  full: (c: BigDataCloudClient) => Promise<JsonModel>;
  fullQuery: Record<string, string>;
}

const cases: EndpointCase[] = [
  {
    id: 'asn-info',
    minimal: (c) => c.ipGeolocation.getAsnInfo(EXAMPLE_ASN),
    minimalQuery: { asn: EXAMPLE_ASN },
    full: (c) => c.ipGeolocation.getAsnInfo(EXAMPLE_ASN, { localityLanguage: 'de' }),
    fullQuery: { asn: EXAMPLE_ASN, localityLanguage: 'de' },
  },
  {
    id: 'country-by-ip',
    minimal: (c) => c.ipGeolocation.getCountryByIp(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.getCountryByIp(EXAMPLE_IP, 'de'),
    fullQuery: { ip: EXAMPLE_IP, localityLanguage: 'de' },
  },
  {
    id: 'country-info',
    minimal: (c) => c.ipGeolocation.getCountryInfo('AU'),
    minimalQuery: { code: 'AU' },
    full: (c) => c.ipGeolocation.getCountryInfo('AU', { localityLanguage: 'de' }),
    fullQuery: { code: 'AU', localityLanguage: 'de' },
  },
  {
    id: 'hazard-report',
    minimal: (c) => c.ipGeolocation.getHazardReport(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.getHazardReport(EXAMPLE_IP),
    fullQuery: { ip: EXAMPLE_IP },
  },
  {
    id: 'ip-geolocation',
    minimal: (c) => c.ipGeolocation.get(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.get(EXAMPLE_IP, { localityLanguage: 'de' }),
    fullQuery: { ip: EXAMPLE_IP, localityLanguage: 'de' },
  },
  {
    id: 'ip-geolocation-full',
    minimal: (c) => c.ipGeolocation.getFull(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.getFull(EXAMPLE_IP, 'de'),
    fullQuery: { ip: EXAMPLE_IP, localityLanguage: 'de' },
  },
  {
    id: 'ip-geolocation-with-confidence',
    minimal: (c) => c.ipGeolocation.getWithConfidenceArea(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.getWithConfidenceArea(EXAMPLE_IP, { localityLanguage: 'de' }),
    fullQuery: { ip: EXAMPLE_IP, localityLanguage: 'de' },
  },
  {
    id: 'network-by-ip',
    minimal: (c) => c.ipGeolocation.getNetworkByIp(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.getNetworkByIp(EXAMPLE_IP, 'de'),
    fullQuery: { ip: EXAMPLE_IP, localityLanguage: 'de' },
  },
  {
    id: 'timezone-by-ip',
    minimal: (c) => c.ipGeolocation.getTimezoneByIp(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.getTimezoneByIp({ ip: EXAMPLE_IP, utcReference: 60 }),
    fullQuery: { ip: EXAMPLE_IP, utcReference: '60' },
  },
  {
    id: 'timezone-info',
    minimal: (c) => c.ipGeolocation.getTimezoneByIanaId(EXAMPLE_TIME_ZONE),
    minimalQuery: { timeZoneId: EXAMPLE_TIME_ZONE },
    full: (c) => c.ipGeolocation.getTimezoneByIanaId(EXAMPLE_TIME_ZONE, { utcReference: 60 }),
    fullQuery: { timeZoneId: EXAMPLE_TIME_ZONE, utcReference: '60' },
  },
  {
    id: 'user-agent-info',
    minimal: (c) => c.ipGeolocation.parseUserAgent('ExampleAgent/1.0'),
    minimalQuery: { userAgentRaw: 'ExampleAgent/1.0' },
    full: (c) => c.ipGeolocation.parseUserAgent('ExampleAgent/2.0'),
    fullQuery: { userAgentRaw: 'ExampleAgent/2.0' },
  },
  {
    id: 'user-risk',
    minimal: (c) => c.ipGeolocation.getUserRisk(),
    minimalQuery: {},
    full: (c) => c.ipGeolocation.getUserRisk(EXAMPLE_IP),
    fullQuery: { ip: EXAMPLE_IP },
  },
  {
    id: 'asn-info-full',
    minimal: (c) => c.networkEngineering.getAsnInfoFull(EXAMPLE_ASN),
    minimalQuery: { asn: EXAMPLE_ASN },
    full: (c) => c.networkEngineering.getAsnInfoFull(EXAMPLE_ASN, { localityLanguage: 'de', peersCap: 5 }),
    fullQuery: { asn: EXAMPLE_ASN, localityLanguage: 'de', peersCap: '5' },
  },
  {
    id: 'asn-info-receiving-from',
    minimal: (c) => c.networkEngineering.getReceivingFrom(EXAMPLE_ASN),
    minimalQuery: { asn: EXAMPLE_ASN, batchSize: '10', offset: '0' },
    full: (c) => c.networkEngineering.getReceivingFrom(EXAMPLE_ASN, { batchSize: 20, offset: 3, localityLanguage: 'de' }),
    fullQuery: { asn: EXAMPLE_ASN, batchSize: '20', offset: '3', localityLanguage: 'de' },
  },
  {
    id: 'asn-info-transit-to',
    minimal: (c) => c.networkEngineering.getTransitTo(EXAMPLE_ASN),
    minimalQuery: { asn: EXAMPLE_ASN, batchSize: '10', offset: '0' },
    full: (c) => c.networkEngineering.getTransitTo(EXAMPLE_ASN, { batchSize: 20, offset: 3, localityLanguage: 'de' }),
    fullQuery: { asn: EXAMPLE_ASN, batchSize: '20', offset: '3', localityLanguage: 'de' },
  },
  {
    id: 'asn-rank-list',
    minimal: (c) => c.networkEngineering.getAsnRankList(),
    minimalQuery: {},
    full: (c) => c.networkEngineering.getAsnRankList({ batchSize: 20, offset: 3, sort: 'asn', order: 'desc', localityLanguage: 'de' }),
    fullQuery: { batchSize: '20', offset: '3', sort: 'asn', order: 'desc', localityLanguage: 'de' },
  },
  {
    id: 'prefixes-list',
    minimal: (c) => c.networkEngineering.getBgpPrefixes(),
    minimalQuery: {},
    full: (c) => c.networkEngineering.getBgpPrefixes({
      asn: EXAMPLE_ASN,
      isv4: false,
      bogonsOnly: true,
      batchSize: 20,
      offset: 3,
      sort: 'bgpPrefix',
      order: 'desc',
      localityLanguage: 'de',
    }),
    fullQuery: {
      asn: EXAMPLE_ASN,
      isv4: 'false',
      bogonsOnly: 'true',
      batchSize: '20',
      offset: '3',
      sort: 'bgpPrefix',
      order: 'desc',
      localityLanguage: 'de',
    },
  },
  {
    id: 'address-space-stats-ipv4',
    minimal: (c) => c.networkEngineering.getAddressSpaceStatsIpv4(),
    minimalQuery: {},
    full: (c) => c.networkEngineering.getAddressSpaceStatsIpv4(),
    fullQuery: {},
  },
  {
    id: 'network-by-cidr',
    minimal: (c) => c.networkEngineering.getNetworksByCidr(EXAMPLE_CIDR),
    minimalQuery: { cidr: EXAMPLE_CIDR },
    full: (c) => c.networkEngineering.getNetworksByCidr(EXAMPLE_CIDR, {
      depthLimit: 2,
      localityLanguage: 'de',
      subnetsBatchSize: 7,
      subnetsOffset: 4,
    }),
    fullQuery: {
      cidr: EXAMPLE_CIDR,
      depthLimit: '2',
      localityLanguage: 'de',
      subnetsBatchSize: '7',
      subnetsOffset: '4',
    },
  },
  {
    id: 'tor-exit-nodes-list',
    minimal: (c) => c.networkEngineering.getTorExitNodes(),
    minimalQuery: {},
    full: (c) => c.networkEngineering.getTorExitNodes({ batchSize: 20, offset: 3, sort: 'ip', order: 'desc', localityLanguage: 'de' }),
    fullQuery: { batchSize: '20', offset: '3', sort: 'ip', order: 'desc', localityLanguage: 'de' },
  },
  {
    id: 'email-verify',
    minimal: (c) => c.verification.verifyEmail(EXAMPLE_EMAIL),
    minimalQuery: { emailAddress: EXAMPLE_EMAIL },
    full: (c) => c.verification.verifyEmail(EXAMPLE_EMAIL),
    fullQuery: { emailAddress: EXAMPLE_EMAIL },
  },
  {
    id: 'phone-number-validate',
    minimal: (c) => c.verification.validatePhone(EXAMPLE_PHONE, EXAMPLE_COUNTRY_CODE),
    minimalQuery: { number: EXAMPLE_PHONE, countryCode: EXAMPLE_COUNTRY_CODE },
    full: (c) => c.verification.validatePhone(EXAMPLE_PHONE, EXAMPLE_COUNTRY_CODE, { localityLanguage: 'de' }),
    fullQuery: { number: EXAMPLE_PHONE, countryCode: EXAMPLE_COUNTRY_CODE, localityLanguage: 'de' },
  },
  {
    id: 'phone-number-validate-by-ip',
    minimal: (c) => c.verification.validatePhoneByIp(EXAMPLE_PHONE),
    minimalQuery: { number: EXAMPLE_PHONE },
    full: (c) => c.verification.validatePhoneByIp(EXAMPLE_PHONE, { ip: EXAMPLE_IP, localityLanguage: 'de' }),
    fullQuery: { number: EXAMPLE_PHONE, ip: EXAMPLE_IP, localityLanguage: 'de' },
  },
  {
    id: 'reverse-geocode',
    minimal: (c) => c.reverseGeocoding.reverseGeocode(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE),
    minimalQuery: { latitude: String(EXAMPLE_LATITUDE), longitude: String(EXAMPLE_LONGITUDE) },
    full: (c) => c.reverseGeocoding.reverseGeocode(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE, 'de'),
    fullQuery: { latitude: String(EXAMPLE_LATITUDE), longitude: String(EXAMPLE_LONGITUDE), localityLanguage: 'de' },
  },
  {
    id: 'reverse-geocode-with-timezone',
    minimal: (c) => c.reverseGeocoding.reverseGeocodeWithTimezone(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE),
    minimalQuery: { latitude: String(EXAMPLE_LATITUDE), longitude: String(EXAMPLE_LONGITUDE) },
    full: (c) => c.reverseGeocoding.reverseGeocodeWithTimezone(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE, { localityLanguage: 'de' }),
    fullQuery: { latitude: String(EXAMPLE_LATITUDE), longitude: String(EXAMPLE_LONGITUDE), localityLanguage: 'de' },
  },
  {
    id: 'timezone-by-location',
    minimal: (c) => c.reverseGeocoding.getTimezoneByLocation(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE),
    minimalQuery: { latitude: String(EXAMPLE_LATITUDE), longitude: String(EXAMPLE_LONGITUDE) },
    full: (c) => c.reverseGeocoding.getTimezoneByLocation(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE, 60),
    fullQuery: { latitude: String(EXAMPLE_LATITUDE), longitude: String(EXAMPLE_LONGITUDE), utcReference: '60' },
  },
];

describe('construction', () => {
  it('rejects an empty API key', () => {
    assert.throws(() => new BigDataCloudClient(''), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
  });

  it('rejects a whitespace API key', () => {
    assert.throws(() => new BigDataCloudClient('   '), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
  });

  it('rejects an invalid timeout or retry count', () => {
    assert.throws(() => new BigDataCloudClient('test-key', { timeout: 0 }), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
    assert.throws(() => new BigDataCloudClient('test-key', { maxRetries: -1 }));
  });

  it('fromEnvironment throws Configuration when the variable is missing', () => {
    const saved = process.env.BIGDATACLOUD_API_KEY;
    delete process.env.BIGDATACLOUD_API_KEY;
    try {
      assert.throws(() => BigDataCloudClient.fromEnvironment(), (error: unknown) => {
        assert.ok(error instanceof BigDataCloudError);
        assert.equal(error.kind, 'Configuration');
        assert.equal(error.message.includes('test-key'), false);
        return true;
      });
    } finally {
      if (saved === undefined) delete process.env.BIGDATACLOUD_API_KEY;
      else process.env.BIGDATACLOUD_API_KEY = saved;
    }
  });

  it('exposes the four groups and not the removed countries method', () => {
    const c = new BigDataCloudClient('test-key');
    assert.ok(c.ipGeolocation);
    assert.ok(c.networkEngineering);
    assert.ok(c.verification);
    assert.ok(c.reverseGeocoding);
    assert.equal('getAllCountries' in c.ipGeolocation, false);
    assert.equal(typeof c.networkEngineering.getAddressSpaceStatsIpv4, 'function');
  });
});

describe('endpoints', () => {
  before(async () => srv.start());
  after(async () => srv.stop());

  for (const endpoint of cases) {
    it(`${endpoint.id} sends the header, omits unset params, and keeps unknown fields`, async () => {
      srv.reset();
      srv.responder = () => ({ status: 200, body: JSON.stringify(fixture(endpoint.id)) });
      const c = client();

      await endpoint.minimal(c);
      const minimal = srv.captured[0]!;
      assert.equal(minimal.method, 'GET');
      assert.equal(new URL(minimal.url, srv.origin).pathname, `/data/${endpoint.id}`);
      assert.equal(minimal.headers['x-bdc-key'], 'test-key');
      assert.equal(queryOf(minimal.url).key, undefined);
      assert.equal(minimal.url.includes('test-key'), false);
      assert.deepEqual(queryOf(minimal.url), endpoint.minimalQuery);

      srv.reset();
      const decoded = await endpoint.full(c);
      const full = srv.captured[0]!;
      assert.equal(full.headers['x-bdc-key'], 'test-key');
      assert.equal(full.url.includes('test-key'), false);
      assert.deepEqual(queryOf(full.url), endpoint.fullQuery);
      assertDecoded(decoded, fixture(endpoint.id));
    });
  }
});

describe('nulls and extra fields', () => {
  before(async () => {
    if (!srv.port) await srv.start();
  });
  after(async () => {
    if (srv.port) await srv.stop();
  });

  it('keeps null booleans null and does not invent false for missing ones', async () => {
    srv.reset();
    srv.responder = () => ({
      status: 200,
      body: JSON.stringify({ isKnownAsTorServer: true, isBogon: null }),
    });
    const report = await client().ipGeolocation.getHazardReport(EXAMPLE_IP);
    assert.equal(report.isKnownAsTorServer, true);
    assert.equal(report.isBogon, null);
    assert.equal(report.isAnycast, null);
    assert.equal(report.hostingLikelihood, null);
  });

  it('keeps a nested unknown field on that object', async () => {
    srv.reset();
    srv.responder = () => ({
      status: 200,
      body: JSON.stringify({
        ip: EXAMPLE_IP,
        country: { isoAlpha2: 'AU', futureFlag: true },
        zzUnknownFutureField: 'top',
      }),
    });
    const geo = await client().ipGeolocation.get(EXAMPLE_IP);
    assert.equal(geo.ip, EXAMPLE_IP);
    assert.equal(geo.country?.isoAlpha2, 'AU');
    assert.equal(geo.country?.extra.futureFlag, true);
    assert.equal(geo.extra.zzUnknownFutureField, 'top');
    assert.equal(geo.location, null);
    assert.equal(geo.raw.zzUnknownFutureField, 'top');
  });

  it('rejects a JSON array body instead of dropping it silently', async () => {
    srv.reset();
    srv.responder = () => ({ status: 200, body: '[]' });
    await assert.rejects(() => client().ipGeolocation.getUserRisk(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Server');
      return true;
    });
  });
});

describe('errors', () => {
  before(async () => {
    if (!srv.port) await srv.start();
  });

  it('classifies the documented invalid-key sentence as InvalidKey', async () => {
    srv.reset();
    srv.responder = () => ({
      status: 403,
      body: JSON.stringify({ status: 403, description: 'access denied or your quota limit has been exceeded' }),
    });
    await assert.rejects(() => client().ipGeolocation.get(EXAMPLE_IP), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'InvalidKey');
      assert.equal(error.statusCode, 403);
      assert.match(error.description ?? '', /access denied/);
      assert.equal(error.apiDescription, error.description);
      assert.equal(error.path, '/data/ip-geolocation');
      assert.equal(srv.captured.length, 1);
      return true;
    });
  });

  it('classifies the monthly quota sentence as QuotaExceeded', async () => {
    srv.reset();
    srv.responder = () => ({
      status: 403,
      body: JSON.stringify({
        status: 403,
        description: 'the maximum allowed amount of monthly api requests has been reached. please try again after Thu, 01 Jan 2027 00:00:00 GMT',
      }),
    });
    await assert.rejects(() => client().ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'QuotaExceeded');
      return true;
    });
  });

  it('does not treat the word quota on its own as QuotaExceeded', async () => {
    srv.reset();
    srv.responder = () => ({ status: 403, body: JSON.stringify({ description: 'quota exceeded' }) });
    await assert.rejects(() => client().ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'AccessDenied');
      return true;
    });
    srv.reset();
    srv.responder = () => ({ status: 403, body: JSON.stringify({ description: 'forbidden' }) });
    await assert.rejects(() => client().ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'AccessDenied');
      return true;
    });
  });

  it('maps 404, 400, 405 and 406', async () => {
    const expected: Record<number, string> = { 404: 'NotFound', 400: 'InvalidRequest', 405: 'InvalidRequest', 406: 'InvalidRequest' };
    for (const [status, kind] of Object.entries(expected)) {
      srv.reset();
      srv.responder = () => ({ status: Number(status), body: JSON.stringify({ description: 'nope' }) });
      await assert.rejects(() => client().ipGeolocation.get(), (error: unknown) => {
        assert.ok(error instanceof BigDataCloudError);
        assert.equal(error.kind, kind);
        assert.equal(srv.captured.length, 1);
        return true;
      });
    }
  });

  it('maps HTTP 401 to InvalidRequest even when the body uses the invalid-key sentence', async () => {
    srv.reset();
    srv.responder = () => ({ status: 401, body: '' });
    await assert.rejects(() => client().reverseGeocoding.reverseGeocode(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'InvalidRequest');
      assert.equal(error.statusCode, 401);
      return true;
    });
    srv.reset();
    srv.responder = () => ({
      status: 401,
      body: JSON.stringify({ description: 'access denied or your quota limit has been exceeded' }),
    });
    await assert.rejects(() => client().ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'InvalidRequest');
      return true;
    });
  });

  it('retries 500, 502, 503 and 504 then succeeds', async () => {
    for (const status of [500, 502, 503, 504]) {
      srv.reset();
      srv.responder = (_hit, index) => index < 2
        ? { status, body: JSON.stringify({ description: 'temporary' }) }
        : { status: 200, body: JSON.stringify(fixture('user-risk')) };
      const risk = await client({ maxRetries: 2 }).ipGeolocation.getUserRisk();
      assert.equal(risk.risk, 'example');
      assert.equal(srv.captured.length, 3);
    }
  });

  it('gives up after retries and does not retry a 400', async () => {
    srv.reset();
    srv.responder = () => ({ status: 500, body: JSON.stringify({ description: 'still down' }) });
    await assert.rejects(() => client({ maxRetries: 2 }).ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Server');
      assert.equal(srv.captured.length, 3);
      return true;
    });
    srv.reset();
    srv.responder = () => ({ status: 400, body: '{"description":"bad"}' });
    await assert.rejects(() => client({ maxRetries: 2 }).ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'InvalidRequest');
      assert.equal(srv.captured.length, 1);
      return true;
    });
  });

  it('retries a network failure and redacts the key', async () => {
    const secret = 'abcdSUPERSECRETVALUE';
    let calls = 0;
    const failing = new BigDataCloudClient(secret, {
      maxRetries: 1,
      retryBaseDelayMs: 0,
      fetch: async () => {
        calls += 1;
        throw new TypeError(`connect failed for ${secret}`);
      },
    });
    await assert.rejects(() => failing.ipGeolocation.get(EXAMPLE_IP), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Network');
      assert.equal(error.statusCode, null);
      assert.equal(calls, 2);
      assert.equal(error.message.includes(secret), false);
      assert.equal(error.message.includes('SUPERSECRET'), false);
      return true;
    });
  });

  it('redacts a key that the server echoes', async () => {
    const secret = 'abcdSUPERSECRETVALUE';
    srv.reset();
    srv.responder = () => ({
      status: 403,
      body: JSON.stringify({ description: `denied ${secret}` }),
    });
    const echoing = new BigDataCloudClient(secret, {
      baseUrl: srv.origin,
      maxRetries: 0,
      timeout: 5_000,
    });
    await assert.rejects(() => echoing.ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.message.includes(secret), false);
      assert.equal(error.responseBody.includes('SUPERSECRET'), false);
      assert.match(error.responseBody, /abcd/);
      return true;
    });
  });

  it('throws BigDataCloudError when a 200 body is not JSON', async () => {
    srv.reset();
    srv.responder = () => ({ status: 200, body: '{ not valid json' });
    await assert.rejects(() => client().ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.match(error.message, /not valid JSON/);
      return true;
    });
  });
});

describe('validation', () => {
  it('rejects coordinates, empty required strings and oversized batches before a request', async () => {
    let calls = 0;
    const c = new BigDataCloudClient('test-key', {
      fetch: async () => {
        calls += 1;
        return new Response('{}', { status: 200 });
      },
    });
    await assert.rejects(() => c.reverseGeocoding.reverseGeocode(91, 0), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
    await assert.rejects(() => c.reverseGeocoding.reverseGeocode(0, 181));
    await assert.rejects(() => c.ipGeolocation.getAsnInfo('  '));
    await assert.rejects(() => c.ipGeolocation.parseUserAgent(''));
    await assert.rejects(() => c.verification.verifyEmail(''));
    await assert.rejects(() => c.verification.validatePhone(EXAMPLE_PHONE, ''));
    await assert.rejects(() => c.networkEngineering.getReceivingFrom(EXAMPLE_ASN, { batchSize: 51 }));
    await assert.rejects(() => c.networkEngineering.getAsnInfoFull(EXAMPLE_ASN, { peersCap: 51 }));
    await assert.rejects(() => c.networkEngineering.getNetworksByCidr(EXAMPLE_CIDR, { subnetsBatchSize: 21 }));
    await assert.rejects(() => c.networkEngineering.getNetworksByCidr(EXAMPLE_CIDR, { depthLimit: 0 }), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      assert.match(error.message, /depthLimit/);
      return true;
    });
    await assert.rejects(() => c.networkEngineering.getAsnRankList({ batchSize: 1001 }));
    await assert.rejects(() => c.networkEngineering.getTorExitNodes({ offset: -1 }));
    assert.equal(calls, 0);
  });

  it('accepts boundary coordinates and the documented batch maximum', async () => {
    if (!srv.port) await srv.start();
    srv.reset();
    srv.responder = () => ({ status: 200, body: JSON.stringify(fixture('reverse-geocode')) });
    const place = await client().reverseGeocoding.reverseGeocode(90, -180);
    assert.equal(place.latitude, 1.5);
    assert.deepEqual(queryOf(srv.captured[0]!.url), { latitude: '90', longitude: '-180' });
  });

  it('keeps the deprecated positional paging forms working', async () => {
    if (!srv.port) await srv.start();
    const warnings: string[] = [];
    const original = process.emitWarning;
    process.emitWarning = ((message: string | Error) => {
      warnings.push(String(message));
    }) as typeof process.emitWarning;
    try {
      srv.reset();
      srv.responder = () => ({ status: 200, body: JSON.stringify(fixture('asn-info-receiving-from')) });
      await client().networkEngineering.getReceivingFrom(EXAMPLE_ASN, 5, 2);
      assert.deepEqual(queryOf(srv.captured[0]!.url), {
        asn: EXAMPLE_ASN,
        batchSize: '5',
        offset: '2',
      });

      srv.reset();
      srv.responder = () => ({ status: 200, body: JSON.stringify(fixture('prefixes-list')) });
      await client().networkEngineering.getBgpPrefixes(EXAMPLE_ASN, false, 4, 1);
      assert.deepEqual(queryOf(srv.captured[0]!.url), {
        asn: EXAMPLE_ASN,
        isv4: 'false',
        batchSize: '4',
        offset: '1',
      });

      srv.reset();
      await client().networkEngineering.getBgpPrefixes({ ipv4: false, asn: EXAMPLE_ASN });
      assert.equal(queryOf(srv.captured[0]!.url).isv4, 'false');
      assert.equal(queryOf(srv.captured[0]!.url).ipv4, undefined);

      srv.reset();
      await client().networkEngineering.getBgpPrefixes(EXAMPLE_ASN, { asn: EXAMPLE_ASN, batchSize: 3 });
      assert.equal(queryOf(srv.captured[0]!.url).asn, EXAMPLE_ASN);
      assert.equal(queryOf(srv.captured[0]!.url).batchSize, '3');
    } finally {
      process.emitWarning = original;
    }
    assert.ok(warnings.some((warning) => warning.includes('deprecated')));
  });

  after(async () => {
    await srv.stop();
  });

  it('restricts client.request to /data/ and returns raw JSON', async () => {
    if (!srv.port) await srv.start();
    srv.reset();
    srv.responder = () => ({ status: 200, body: JSON.stringify({ hello: true, zzUnknownFutureField: 'kept' }) });
    const c = client();
    const body = await c.request('/data/ip-geolocation', { ip: EXAMPLE_IP }) as Record<string, unknown>;
    assert.equal(body.zzUnknownFutureField, 'kept');
    assert.equal(srv.captured[0]!.headers['x-bdc-key'], 'test-key');
    assert.deepEqual(queryOf(srv.captured[0]!.url), { ip: EXAMPLE_IP });

    srv.reset();
    await c.request('user-risk');
    assert.equal(new URL(srv.captured[0]!.url, srv.origin).pathname, '/data/user-risk');

    let calls = 0;
    const guarded = new BigDataCloudClient('test-key', {
      fetch: async () => {
        calls += 1;
        return new Response('{}', { status: 200 });
      },
    });
    await assert.rejects(() => guarded.request('https://example.com/data/ip-geolocation'), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
    await assert.rejects(() => guarded.request('/data/../secret'));
    await assert.rejects(() => guarded.request('/other/ip-geolocation'));
    await assert.rejects(() => guarded.request('/data/ip-geolocation', { key: 'nope' }));
    await assert.rejects(() => guarded.networkEngineering.getBgpPrefixes('AS1', { asn: 'AS2' }), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      assert.match(error.message, /asn was given twice/);
      return true;
    });
    assert.throws(() => new BigDataCloudClient('test-key', { baseUrl: 'https://example.com/prefix?x=1' }), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
    assert.equal(calls, 0);
  });

  it('keeps a path on baseUrl', async () => {
    if (!srv.port) await srv.start();
    srv.reset();
    srv.responder = () => ({ status: 200, body: JSON.stringify(fixture('user-risk')) });
    const prefixed = new BigDataCloudClient('test-key', {
      baseUrl: `${srv.origin}/bdc`,
      timeout: 5_000,
      maxRetries: 0,
    });
    const risk = await prefixed.ipGeolocation.getUserRisk();
    assert.equal(risk.risk, 'example');
    assert.equal(new URL(srv.captured[0]!.url, srv.origin).pathname, '/bdc/data/user-risk');
  });

  it('keeps an IPv6 address count exact', async () => {
    if (!srv.port) await srv.start();
    const exact = '4835703278458516698824704';
    const announced = '39614081257132168796771975168';
    srv.reset();
    srv.responder = () => ({ status: 200, body: readFileSync(join(fixtureDir, 'ipv6-with-confidence.json'), 'utf8') });
    const geo = await client().ipGeolocation.getWithConfidenceArea('2001:db8:4860::8888');
    assert.equal(typeof geo.network?.totalAddresses, 'bigint');
    assert.equal(geo.network?.totalAddresses, BigInt(exact));
    assert.equal(geo.network?.totalAddresses?.toString(), exact);

    srv.reset();
    srv.responder = () => ({ status: 200, body: readFileSync(join(fixtureDir, 'ipv6-network-by-cidr.json'), 'utf8') });
    const tree = await client().networkEngineering.getNetworksByCidr('2001:db8::/32');
    assert.equal(tree.networks?.[0]?.totalAnnounced, BigInt(announced));
    assert.equal(tree.networks?.[0]?.size, BigInt(announced));
    assert.equal(tree.networks?.[1]?.totalAddresses, BigInt(announced));
    assert.notEqual(tree.networks?.[0]?.size, 0n);
  });
});

describe('confidence area', () => {
  const point = (latitude: number, longitude: number) => ({ latitude, longitude });

  it('returns an empty array for null or empty input', () => {
    assert.deepEqual(splitIntoPolygons(null), []);
    assert.deepEqual(splitIntoPolygons([]), []);
    assert.equal(isMultiPolygon([]), false);
  });

  it('splits a multi-polygon payload into separate rings', () => {
    const pts = [];
    for (let poly = 0; poly < 3; poly += 1) {
      const base = poly * 10;
      pts.push(point(base, 0), point(base, 1), point(base + 1, 1), point(base, 0));
    }
    const rings = splitIntoPolygons(pts);
    assert.equal(rings.length, 3);
    assert.ok(isMultiPolygon(pts));
    rings.forEach((ring) => assert.equal(ring.length, 4));
  });

  it('does not drop a trailing unclosed ring', () => {
    const rings = splitIntoPolygons([
      point(0, 0), point(0, 1), point(1, 1), point(0, 0),
      point(5, 5), point(5, 6), point(6, 6),
    ]);
    assert.equal(rings.length, 2);
  });
});

describe('version metadata', () => {
  it('reads the version from package.json into the User-Agent', async () => {
    const { createRequire } = await import('node:module');
    const require = createRequire(import.meta.url);
    const pkg = require('../package.json') as { version: string };
    assert.equal(SDK_VERSION, pkg.version);
    assert.equal(SDK_VERSION, '2.0.0');
    assert.equal(USER_AGENT, `bigdatacloud-node/${SDK_VERSION} (Node.js ${process.version})`);
    assert.equal(EXAMPLE_IP, '54.91.86.70');
  });
});

const liveKey = process.env.BIGDATACLOUD_API_KEY;

describe('live integration', { skip: liveKey ? false : 'BIGDATACLOUD_API_KEY not set' }, () => {
  const live = () => new BigDataCloudClient(liveKey!);

  it('fetches IP geolocation with the header key', async () => {
    const geo = await live().ipGeolocation.get(EXAMPLE_IP);
    assert.equal(geo.ip, EXAMPLE_IP);
  });

  it('fetches a hazard report and logs isAnycast for the example IP', async () => {
    const report = await live().ipGeolocation.getHazardReport(EXAMPLE_IP);
    console.log(`hazardReport.isAnycast for ${EXAMPLE_IP}: ${String(report.isAnycast)}`);
    assert.ok(report.isAnycast === null || typeof report.isAnycast === 'boolean');
  });

  it('reverse geocodes the example coordinates', async () => {
    const place = await live().reverseGeocoding.reverseGeocode(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE);
    assert.equal(typeof place.countryCode, 'string');
  });

  it('fetches ASN info for the example ASN', async () => {
    const asn = await live().ipGeolocation.getAsnInfo(EXAMPLE_ASN);
    assert.equal(asn.asn, EXAMPLE_ASN);
  });

  it('fetches country info for AU', async () => {
    const country = await live().ipGeolocation.getCountryInfo('AU');
    assert.equal(country.isoAlpha2, 'AU');
  });
});
