/**
 * Key hygiene, redirects, retries, body reads and serialisation.
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { after, describe, it } from 'node:test';
import { inspect } from 'node:util';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { BigDataCloudClient, BigDataCloudError, toJsonSafe } from '../src/index.js';
import { HttpClient, normaliseDataPath } from '../src/httpClient.js';
import { languageParam } from '../src/options.js';
import { decodeIpGeolocationWithConfidenceAreaResponse } from '../src/models/generated.js';

const fixtureDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');
const secret = 'abcdSUPERSECRETVALUE';

function listen(server: http.Server, host: string): Promise<number> {
  return new Promise((resolve) => {
    server.listen(0, host, () => resolve((server.address() as AddressInfo).port));
  });
}

describe('key hygiene', () => {
  it('does not reveal the key from inspect, JSON or a group', () => {
    const client = new BigDataCloudClient(secret);
    const dumped = [
      inspect(client),
      inspect(client.ipGeolocation),
      JSON.stringify(client),
      String(client),
    ].join('\n');
    assert.equal(dumped.includes(secret), false);
    assert.equal(dumped.includes('SUPERSECRET'), false);
    assert.equal(dumped.includes('abcd'), false);
  });

  it('trims the key and rejects a character outside the printable ASCII range without echoing it', async () => {
    const hits: string[] = [];
    const server = http.createServer((req, res) => {
      hits.push(String(req.headers['x-bdc-key']));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(readFileSync(join(fixtureDir, 'user-risk.json')));
    });
    const port = await listen(server, '127.0.0.1');
    try {
      const client = new BigDataCloudClient(`  ${secret}  `, {
        baseUrl: `http://127.0.0.1:${port}`,
        maxRetries: 0,
        timeout: 5_000,
      });
      await client.ipGeolocation.getUserRisk();
      assert.deepEqual(hits, [secret]);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }

    const bad = 'bad key';
    assert.throws(() => new BigDataCloudClient(bad), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      assert.equal(error.message.includes(bad), false);
      return true;
    });
  });

  it('redacts the key from the cause that util.inspect prints', async () => {
    const failing = new BigDataCloudClient(secret, {
      maxRetries: 0,
      fetch: async () => {
        throw new Error(`connect failed for ${secret}`);
      },
    });
    await assert.rejects(() => failing.ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Network');
      const dumped = inspect(error, { depth: 5 });
      assert.equal(dumped.includes(secret), false);
      assert.match(dumped, /\[redacted\]/);
      return true;
    });
  });
});

describe('redirects and transport', () => {
  const servers: http.Server[] = [];
  after(async () => {
    await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  });

  it('does not follow a redirect or send the key to the other host', async () => {
    const seen: { host: string; key?: string }[] = [];
    const landing = http.createServer((req, res) => {
      seen.push({ host: 'b', key: req.headers['x-bdc-key'] as string | undefined });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end('{"risk":"nope"}');
    });
    const landPort = await listen(landing, 'localhost');
    const origin = http.createServer((req, res) => {
      seen.push({ host: 'a', key: req.headers['x-bdc-key'] as string | undefined });
      res.writeHead(302, { Location: `http://localhost:${landPort}/landed` });
      res.end();
    });
    const originPort = await listen(origin, '127.0.0.1');
    servers.push(landing, origin);

    const client = new BigDataCloudClient(secret, {
      baseUrl: `http://127.0.0.1:${originPort}`,
      maxRetries: 2,
      retryBaseDelayMs: 0,
      timeout: 5_000,
    });
    await assert.rejects(() => client.ipGeolocation.getUserRisk(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Server');
      assert.equal(error.message, 'unexpected redirect');
      assert.equal(error.statusCode, 302);
      return true;
    });
    assert.deepEqual(seen.map((hit) => hit.host), ['a']);
    assert.equal(seen.some((hit) => hit.host === 'b'), false);
    assert.equal(seen[0]?.key, secret);
  });

  it('passes redirect manual to a custom fetch', async () => {
    let redirectMode = '';
    const client = new BigDataCloudClient('test-key', {
      maxRetries: 0,
      fetch: async (_input, init) => {
        redirectMode = String(init?.redirect);
        return new Response(readFileSync(join(fixtureDir, 'user-risk.json')), { status: 200 });
      },
    });
    await client.ipGeolocation.getUserRisk();
    assert.equal(redirectMode, 'manual');
  });

  it('requires https except on a loopback host', () => {
    assert.throws(() => new BigDataCloudClient('test-key', { baseUrl: 'http://example.com' }), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
    assert.doesNotThrow(() => new BigDataCloudClient('test-key', { baseUrl: 'https://api-bdc.net' }));
    assert.doesNotThrow(() => new BigDataCloudClient('test-key', { baseUrl: 'http://127.0.0.1:9' }));
    assert.doesNotThrow(() => new BigDataCloudClient('test-key', { baseUrl: 'http://localhost:9' }));
    assert.doesNotThrow(() => new BigDataCloudClient('test-key', { baseUrl: 'http://[::1]:9' }));
  });

  it('rejects a percent-encoded parent segment and a parameter named Key', async () => {
    assert.throws(() => normaliseDataPath('data/%2e%2e/%2e%2e/admin'), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
    const httpClient = new HttpClient('test-key', {
      maxRetries: 0,
      fetch: async () => new Response('{}', { status: 200 }),
    });
    await assert.rejects(() => httpClient.get('user-risk', { Key: 'nope' }), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
  });

  it('writes coordinates without an exponent', async () => {
    let query = '';
    const client = new BigDataCloudClient('test-key', {
      maxRetries: 0,
      fetch: async (input) => {
        query = String(input);
        return new Response(readFileSync(join(fixtureDir, 'reverse-geocode.json')), { status: 200 });
      },
    });
    await client.reverseGeocoding.reverseGeocode(1e-7, 0);
    const url = new URL(query);
    assert.equal(url.searchParams.get('latitude'), '0.0000001');
    assert.equal(url.searchParams.get('latitude')?.includes('e'), false);
  });
});

describe('retries and bodies', () => {
  it('retries 501 and 520 three times by default and sends 429 once', async () => {
    for (const status of [501, 520]) {
      let hits = 0;
      const client = new BigDataCloudClient('test-key', {
        retryBaseDelayMs: 0,
        fetch: async () => {
          hits += 1;
          if (hits < 3) return new Response(JSON.stringify({ description: 'down' }), { status });
          return new Response(readFileSync(join(fixtureDir, 'user-risk.json')), { status: 200 });
        },
      });
      const risk = await client.ipGeolocation.getUserRisk();
      assert.equal(risk.risk, 'example');
      assert.equal(hits, 3);
    }

    let limited = 0;
    const once = new BigDataCloudClient('test-key', {
      retryBaseDelayMs: 0,
      fetch: async () => {
        limited += 1;
        return new Response(JSON.stringify({ description: 'slow down' }), { status: 429 });
      },
    });
    await assert.rejects(() => once.ipGeolocation.getUserRisk(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'InvalidRequest');
      return true;
    });
    assert.equal(limited, 1);
  });

  it('uses three attempts when every response is 500', async () => {
    let hits = 0;
    const client = new BigDataCloudClient('test-key', {
      retryBaseDelayMs: 0,
      fetch: async () => {
        hits += 1;
        return new Response(JSON.stringify({ description: 'down' }), { status: 500 });
      },
    });
    await assert.rejects(() => client.ipGeolocation.get(), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Server');
      return true;
    });
    assert.equal(hits, 3);
  });

  it('treats a stalled body as a retried network error', async () => {
    let hits = 0;
    const server = http.createServer((_req, res) => {
      hits += 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.write('{"ip":');
    });
    const port = await listen(server, '127.0.0.1');
    try {
      const client = new BigDataCloudClient('test-key', {
        baseUrl: `http://127.0.0.1:${port}`,
        timeout: 150,
        maxRetries: 1,
        retryBaseDelayMs: 0,
      });
      const result = await Promise.race([
        client.ipGeolocation.get().then(() => 'resolved', (error: unknown) => error),
        new Promise((resolve) => setTimeout(() => resolve('hung'), 2_000)),
      ]);
      assert.notEqual(result, 'hung');
      assert.ok(result instanceof BigDataCloudError);
      assert.equal(result.kind, 'Network');
      assert.equal(hits, 2);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('rejects an empty, null or non-JSON success body', async () => {
    for (const body of ['', 'null', '{']) {
      const client = new BigDataCloudClient('test-key', {
        maxRetries: 2,
        retryBaseDelayMs: 0,
        fetch: async () => new Response(body, { status: 200 }),
      });
      await assert.rejects(() => client.ipGeolocation.getUserRisk(), (error: unknown) => {
        assert.ok(error instanceof BigDataCloudError);
        assert.equal(error.kind, 'Server');
        return true;
      });
    }
  });
});

describe('serialisation', () => {
  it('stringifies address counts and keeps a huge non-count number as a number', async () => {
    const raw = readFileSync(join(fixtureDir, 'ipv6-with-confidence.json'), 'utf8');
    const client = new BigDataCloudClient('test-key', {
      maxRetries: 0,
      fetch: async () => new Response(raw, { status: 200 }),
    });
    const geo = await client.ipGeolocation.getWithConfidenceArea('2001:db8::1');
    const serialised = JSON.stringify(geo);
    const parsed = JSON.parse(serialised) as { raw?: unknown; network: { totalAddresses: string } };
    assert.equal(parsed.raw, undefined);
    assert.equal(parsed.network.totalAddresses, '4835703278458516698824704');
    const again = decodeIpGeolocationWithConfidenceAreaResponse(JSON.parse(serialised));
    assert.equal(again?.network?.totalAddresses, 4835703278458516698824704n);
    const safe = toJsonSafe(geo.raw) as { network: { totalAddresses: string } };
    assert.equal(safe.network.totalAddresses, '4835703278458516698824704');

    const digits = '9'.repeat(20);
    const asnClient = new BigDataCloudClient('test-key', {
      maxRetries: 0,
      fetch: async () => new Response(`{"asn":"AS1","asnNumeric":${digits}}`, { status: 200 }),
    });
    const asn = await asnClient.ipGeolocation.getAsnInfo('AS1');
    assert.equal(typeof asn.asnNumeric, 'number');
    assert.notEqual(asn.asnNumeric, null);
  });
});

describe('call-site warnings', () => {
  it('warns once per deprecated method and rejects a null language', async () => {
    const warnings: string[] = [];
    const original = process.emitWarning;
    process.emitWarning = ((message: string | Error) => {
      warnings.push(String(message));
    }) as typeof process.emitWarning;
    try {
      const client = new BigDataCloudClient('test-key', {
        maxRetries: 0,
        fetch: async () => new Response(readFileSync(join(fixtureDir, 'tor-exit-nodes-list.json')), { status: 200 }),
      });
      await client.networkEngineering.getTorExitNodes(5, 1);
      await client.networkEngineering.getTorExitNodes(5, 1);
    } finally {
      process.emitWarning = original;
    }
    const paging = warnings.filter((warning) => warning.includes('getTorExitNodes'));
    assert.equal(paging.length, 1);
    assert.throws(() => languageParam(null), (error: unknown) => {
      assert.ok(error instanceof BigDataCloudError);
      assert.equal(error.kind, 'Configuration');
      return true;
    });
  });
});
