/**
 * Test suite for the BigDataCloud Node.js SDK.
 *
 * Mirrors the canonical suite in bigdatacloud-dotnet:
 *   - construction / validation
 *   - REST parsing
 *   - REST error handling (status, body, apiDescription)
 *   - confidence-area multi-polygon splitting
 *   - transport headers (User-Agent)
 *   - API key never leaked into errors
 *
 * Run:  npm test
 * Live tests run only when BIGDATACLOUD_API_KEY is set.
 */
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import http from 'node:http';
import type { AddressInfo } from 'node:net';

import {
  BigDataCloudClient,
  BigDataCloudError,
  splitIntoPolygons,
  isMultiPolygon,
  USER_AGENT,
  SDK_VERSION,
} from '../src/index.js';
import { HttpClient } from '../src/httpClient.js';
import type { GeoPoint } from '../src/models/common.js';

// ── Local stub server ─────────────────────────────────────────────────────────

interface Stub {
  status: number;
  body: string;
}

class StubServer {
  private server!: http.Server;
  public port = 0;
  public stub: Stub = { status: 200, body: '{}' };
  public lastHeaders: http.IncomingHttpHeaders = {};
  public lastUrl = '';

  async start(): Promise<void> {
    this.server = http.createServer((req, res) => {
      this.lastHeaders = req.headers;
      this.lastUrl = req.url ?? '';
      res.writeHead(this.stub.status, { 'Content-Type': 'application/json' });
      res.end(this.stub.body);
    });
    await new Promise<void>((resolve) => this.server.listen(0, '127.0.0.1', resolve));
    this.port = (this.server.address() as AddressInfo).port;
  }

  async stop(): Promise<void> {
    await new Promise<void>((resolve) => this.server.close(() => resolve()));
  }

  get baseUrl(): string {
    return `http://127.0.0.1:${this.port}/`;
  }
}

const point = (latitude: number, longitude: number): GeoPoint =>
  ({ latitude, longitude }) as GeoPoint;

// ── Construction ──────────────────────────────────────────────────────────────

describe('construction', () => {
  it('rejects an empty API key', () => {
    assert.throws(() => new BigDataCloudClient(''));
  });

  it('rejects a whitespace API key', () => {
    assert.throws(() => new BigDataCloudClient('   '));
  });

  it('exposes all four API groups', () => {
    const c = new BigDataCloudClient('test-key');
    assert.ok(c.ipGeolocation);
    assert.ok(c.reverseGeocoding);
    assert.ok(c.verification);
    assert.ok(c.networkEngineering);
  });
});

// ── Transport + error handling against a stub server ──────────────────────────

describe('transport and error handling', () => {
  const srv = new StubServer();

  before(async () => srv.start());
  after(async () => srv.stop());

  const clientFor = (stub: Stub) => {
    srv.stub = stub;
    return new HttpClient('test-key', srv.baseUrl);
  };

  it('sends a User-Agent identifying the SDK', async () => {
    const c = clientFor({ status: 200, body: '{"ip":"1.1.1.1"}' });
    await rawGet(c, srv);
    const ua = srv.lastHeaders['user-agent'];
    assert.ok(ua, 'User-Agent header must be present');
    assert.match(ua!, /^bigdatacloud-node\/\d+\.\d+\.\d+/);
  });

  it('sends the API key as a query parameter', async () => {
    const c = clientFor({ status: 200, body: '{"ip":"1.1.1.1"}' });
    await rawGet(c, srv);
    assert.match(srv.lastUrl, /key=test-key/);
  });

  it('exposes apiDescription and body on an error response', async () => {
    const c = clientFor({
      status: 403,
      body: '{"status":403,"description":"access denied or your quota limit has been exceeded"}',
    });
    await assert.rejects(
      () => rawGet(c, srv),
      (err: BigDataCloudError) => {
        assert.equal(err.statusCode, 403);
        assert.ok(err.responseBody.length > 0, 'responseBody must not be empty');
        assert.equal(
          err.apiDescription,
          'access denied or your quota limit has been exceeded',
        );
        assert.match(err.message, /quota limit/);
        return true;
      },
    );
  });

  it('handles a non-JSON error body cleanly', async () => {
    const c = clientFor({ status: 500, body: '<html>500</html>' });
    await assert.rejects(
      () => rawGet(c, srv),
      (err: BigDataCloudError) => {
        assert.equal(err.statusCode, 500);
        assert.equal(err.apiDescription, undefined);
        return true;
      },
    );
  });

  it('throws BigDataCloudError (not SyntaxError) on a malformed success payload', async () => {
    const c = clientFor({ status: 200, body: '{ not valid json' });
    await assert.rejects(
      () => rawGet(c, srv),
      (err: Error) => {
        assert.ok(
          err instanceof BigDataCloudError,
          `expected BigDataCloudError, got ${err.constructor.name}`,
        );
        assert.match(err.message, /not valid JSON/);
        return true;
      },
    );
  });

  it('never includes the API key in an error', async () => {
    const secret = 'super-secret-key-value';
    srv.stub = { status: 403, body: '{"status":403,"description":"denied"}' };
    const http = new HttpClient(secret, srv.baseUrl);

    await assert.rejects(
      () => rawGet(http, srv),
      (err: BigDataCloudError) => {
        assert.ok(!err.message.includes(secret));
        assert.ok(!err.responseBody.includes(secret));
        return true;
      },
    );
  });
});

/** Calls HttpClient.get through the stub server. */
async function rawGet(client: HttpClient, _srv: StubServer): Promise<unknown> {
  return client.get('ip-geolocation', { ip: '1.1.1.1' });
}

// ── Confidence area ───────────────────────────────────────────────────────────

describe('confidence area', () => {
  it('returns an empty array for null/empty input', () => {
    assert.deepEqual(splitIntoPolygons(undefined as unknown as GeoPoint[]), []);
    assert.deepEqual(splitIntoPolygons([]), []);
    assert.equal(isMultiPolygon([]), false);
  });

  it('splits a multi-polygon payload into separate rings', () => {
    const pts: GeoPoint[] = [];
    for (let poly = 0; poly < 3; poly++) {
      const base = poly * 10;
      pts.push(point(base, 0), point(base, 1), point(base + 1, 1), point(base, 0));
    }

    const rings = splitIntoPolygons(pts);
    assert.equal(rings.length, 3);
    assert.ok(isMultiPolygon(pts));
    rings.forEach((r) => assert.equal(r.length, 4));
  });

  it('does not silently drop a trailing unclosed ring', () => {
    const pts = [
      point(0, 0), point(0, 1), point(1, 1), point(0, 0), // closed
      point(5, 5), point(5, 6), point(6, 6),              // unclosed
    ];
    const rings = splitIntoPolygons(pts);
    assert.equal(rings.length, 2, 'trailing unclosed ring must not be dropped');
  });
});

// ── Version metadata ──────────────────────────────────────────────────────────

describe('version metadata', () => {
  it('exports a semver SDK_VERSION', () => {
    assert.match(SDK_VERSION, /^\d+\.\d+\.\d+$/);
  });

  it('builds a User-Agent naming the SDK and runtime', () => {
    assert.ok(USER_AGENT.startsWith('bigdatacloud-node/'));
    assert.match(USER_AGENT, /Node\.js/);
  });

  it('keeps SDK_VERSION in sync with package.json', async () => {
    const { createRequire } = await import('node:module');
    const require = createRequire(import.meta.url);
    const pkg = require('../package.json') as { version: string };
    assert.equal(
      SDK_VERSION,
      pkg.version,
      'src/version.ts SDK_VERSION must match package.json version',
    );
  });
});

// ── Live integration (skipped without a key) ──────────────────────────────────

const liveKey = process.env.BIGDATACLOUD_API_KEY;

describe('live integration', { skip: !liveKey ? 'BIGDATACLOUD_API_KEY not set' : false }, () => {
  it('fetches IP geolocation and splits the confidence area', async () => {
    const c = new BigDataCloudClient(liveKey!);
    const geo = await c.ipGeolocation.getFull('1.1.1.1');
    assert.equal(geo.ip, '1.1.1.1');

    const rings = splitIntoPolygons(geo.confidenceArea ?? []);
    assert.ok(rings.length >= 1);
    for (const ring of rings) {
      assert.ok(Math.abs(ring[0]!.latitude - ring[ring.length - 1]!.latitude) < 1e-5);
      assert.ok(Math.abs(ring[0]!.longitude - ring[ring.length - 1]!.longitude) < 1e-5);
    }
  });

  it('surfaces apiDescription for an invalid key', async () => {
    const bad = new BigDataCloudClient('INVALID');
    await assert.rejects(
      () => bad.ipGeolocation.get('1.1.1.1'),
      (err: BigDataCloudError) => {
        assert.equal(err.statusCode, 403);
        assert.ok(err.apiDescription && err.apiDescription.length > 0);
        return true;
      },
    );
  });
});
