# BigDataCloud Node.js SDK

Official Node.js and TypeScript client for the [BigDataCloud](https://www.bigdatacloud.com) keyed APIs: IP geolocation, network engineering, phone and email verification, and reverse geocoding.

[![npm](https://img.shields.io/npm/v/bigdatacloud)](https://www.npmjs.com/package/bigdatacloud)
[![CI](https://github.com/bigdatacloudapi/bigdatacloud-node/actions/workflows/ci.yml/badge.svg)](https://github.com/bigdatacloudapi/bigdatacloud-node/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-yellow.svg)](LICENSE)

Zero runtime dependencies. The client uses the `fetch` implementation built into Node.js 22 and newer.

## Get an API key

Create an account and copy the key from the dashboard. No credit card is required.

[Get an API key](https://www.bigdatacloud.com/login)

## Install

```bash
npm install bigdatacloud
```

Supported Node.js releases: 22, 24 and 26.

## Quick-start

```ts
import { BigDataCloudClient } from 'bigdatacloud';
const client = BigDataCloudClient.fromEnvironment();
const geo = await client.ipGeolocation.get('54.91.86.70');
console.log(geo.country?.name, geo.location?.city);
```

The snippet uses top-level `await`, so run it as an ES module (`.mjs`, or `"type": "module"`).

The client reads the API key from the `BIGDATACLOUD_API_KEY` environment variable.

## Authentication

Set `BIGDATACLOUD_API_KEY` in the environment of the server that calls the API, or pass the key to `new BigDataCloudClient(apiKey)`. Every request sends it in the `x-bdc-key` header. The client never puts the key in the URL.

The keyed API is for server-side use. Do not ship the key in a browser, a mobile app, or any other client-side bundle. For browsers and apps, use the keyless client-side libraries listed on the [SDK page](https://www.bigdatacloud.com/docs/sdks), including [`bigdatacloud-reverse-geocode-client`](https://www.npmjs.com/package/bigdatacloud-reverse-geocode-client).

```ts
const client = new BigDataCloudClient(apiKey, {
  baseUrl: 'https://api-bdc.net', // optional
  timeout: 30_000,                 // milliseconds
  maxRetries: 2,                   // extra attempts after a network error or any HTTP 5xx (3 attempts in total)
});
```

Optional parameters are omitted unless you set them. The server then applies its own defaults. `getReceivingFrom` and `getTransitTo` are the exception: `batchSize` and `offset` are required, and this client sends `10` and `0` when you leave them out.

## All endpoints

Call `client.<group>.<method>`. The full parameter list for each method is in the TypeScript types.

| Group | Method | Endpoint | Docs |
|---|---|---|---|
| `client.ipGeolocation` | `getAsnInfo` | `/data/asn-info` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/asn-short-info-api) |
| `client.ipGeolocation` | `getCountryByIp` | `/data/country-by-ip` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/country-by-ip-address-api) |
| `client.ipGeolocation` | `getCountryInfo` | `/data/country-info` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/country-info-api) |
| `client.ipGeolocation` | `getHazardReport` | `/data/hazard-report` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/hazard-report-api) |
| `client.ipGeolocation` | `get` | `/data/ip-geolocation` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/ip-address-geolocation-api) |
| `client.ipGeolocation` | `getFull` | `/data/ip-geolocation-full` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/ip-address-geolocation-with-confidence-area-and-hazard-report-api) |
| `client.ipGeolocation` | `getWithConfidenceArea` | `/data/ip-geolocation-with-confidence` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/ip-address-geolocation-with-confidence-area-api) |
| `client.ipGeolocation` | `getNetworkByIp` | `/data/network-by-ip` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/network-by-ip-address-api) |
| `client.ipGeolocation` | `getTimezoneByIp` | `/data/timezone-by-ip` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/timezone-by-ip-address-api) |
| `client.ipGeolocation` | `getTimezoneByIanaId` | `/data/timezone-info` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/timezone-info-api) |
| `client.ipGeolocation` | `parseUserAgent` | `/data/user-agent-info` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/user-agent-parser-api) |
| `client.ipGeolocation` | `getUserRisk` | `/data/user-risk` | [docs](https://www.bigdatacloud.com/docs/ip-geolocation/user-risk-api) |
| `client.networkEngineering` | `getAsnInfoFull` | `/data/asn-info-full` | [docs](https://www.bigdatacloud.com/docs/network-engineering/asn-info-extended-api) |
| `client.networkEngineering` | `getReceivingFrom` | `/data/asn-info-receiving-from` | [docs](https://www.bigdatacloud.com/docs/network-engineering/asn-info-receiving-from) |
| `client.networkEngineering` | `getTransitTo` | `/data/asn-info-transit-to` | [docs](https://www.bigdatacloud.com/docs/network-engineering/asn-info-transit-to) |
| `client.networkEngineering` | `getAsnRankList` | `/data/asn-rank-list` | [docs](https://www.bigdatacloud.com/docs/network-engineering/asn-rank-list) |
| `client.networkEngineering` | `getBgpPrefixes` | `/data/prefixes-list` | [docs](https://www.bigdatacloud.com/docs/network-engineering/bgp-active-prefixes-api) |
| `client.networkEngineering` | `getAddressSpaceStatsIpv4` | `/data/address-space-stats-ipv4` | [docs](https://www.bigdatacloud.com/docs/network-engineering/ipv4-address-space-monitoring-api) |
| `client.networkEngineering` | `getNetworksByCidr` | `/data/network-by-cidr` | [docs](https://www.bigdatacloud.com/docs/network-engineering/networks-by-cidr-api) |
| `client.networkEngineering` | `getTorExitNodes` | `/data/tor-exit-nodes-list` | [docs](https://www.bigdatacloud.com/docs/network-engineering/tor-exit-nodes-geolocated-api) |
| `client.verification` | `verifyEmail` | `/data/email-verify` | [docs](https://www.bigdatacloud.com/docs/phone-email-verification/email-verify-api) |
| `client.verification` | `validatePhone` | `/data/phone-number-validate` | [docs](https://www.bigdatacloud.com/docs/phone-email-verification/phone-number-validation-api) |
| `client.verification` | `validatePhoneByIp` | `/data/phone-number-validate-by-ip` | [docs](https://www.bigdatacloud.com/docs/phone-email-verification/phone-number-validation-by-ip-address-api) |
| `client.reverseGeocoding` | `reverseGeocode` | `/data/reverse-geocode` | [docs](https://www.bigdatacloud.com/docs/reverse-geocoding/reverse-geocode-to-city-api) |
| `client.reverseGeocoding` | `reverseGeocodeWithTimezone` | `/data/reverse-geocode-with-timezone` | [docs](https://www.bigdatacloud.com/docs/reverse-geocoding/reverse-geocode-with-timezone) |
| `client.reverseGeocoding` | `getTimezoneByLocation` | `/data/timezone-by-location` | [docs](https://www.bigdatacloud.com/docs/reverse-geocoding/timezone-by-location-api) |

Omit `ip` on any IP endpoint to geolocate the caller. Latitude must be from -90 to 90, and longitude from -180 to 180. `batchSize` above the documented maximum is rejected before the request.

## Common recipes

Confidence-area polygons. One response can contain several rings. Split them before you draw:

```ts
import { splitIntoPolygons } from 'bigdatacloud';

const geo = await client.ipGeolocation.getWithConfidenceArea('54.91.86.70');
const polygons = splitIntoPolygons(geo.confidenceArea);
for (const [index, ring] of polygons.entries()) {
  console.log(`Ring ${index + 1}: ${ring.length} points`);
}
```

Paging a list. Pass `batchSize` and `offset`, then advance `offset` by the returned `batch` until you pass `total`:

```ts
const page = await client.networkEngineering.getAsnRankList({
  batchSize: 10,
  offset: 0,
  sort: 'rank',
  order: 'asc',
});
console.log(page.total, page.asns?.[0]?.organisation);
```

Hazard report. Booleans and `hostingLikelihood` are nullable. `isAnycast` is null when the API omits it:

```ts
const hazard = await client.ipGeolocation.getHazardReport('54.91.86.70');
console.log(hazard.isKnownAsVpn, hazard.isAnycast, hazard.hostingLikelihood);
```

Reverse geocoding:

```ts
const place = await client.reverseGeocoding.reverseGeocode(-34.93129, 138.59669, 'en');
console.log(place.city, place.countryName, place.principalSubdivision);
```

## Errors

Failures throw `BigDataCloudError`. `kind` is stable. `description` is the server's text when the body included one. The API key is never part of the message.

| kind | When |
|---|---|
| `Configuration` | Missing API key, or an argument rejected before the request |
| `InvalidKey` | 403 whose description is "access denied or your quota limit has been exceeded" |
| `QuotaExceeded` | 403 whose description contains both "monthly" and "reached" |
| `AccessDenied` | any other 403. The word "quota" on its own is not a quota error |
| `NotFound` | 404 |
| `InvalidRequest` | 400, 401, 405, 406 or 429. The API does not send HTTP 401 for a bad key. 429 is not retried |
| `Server` | 5xx after retries, a redirect, or a 2xx body that was empty, `null` or not JSON |
| `Network` | Connection failure or timeout, including a stall while reading the body, after retries. `statusCode` is null |

```ts
import { BigDataCloudError } from 'bigdatacloud';

try {
  await client.ipGeolocation.get('54.91.86.70');
} catch (error) {
  if (error instanceof BigDataCloudError) console.error(error.kind, error.statusCode, error.description);
}
```

The client retries only GET requests, and only on a network error or any HTTP 5xx. Back-off is exponential with jitter, at most `maxRetries` extra attempts (default 2, so 3 attempts in total). 429 and every other 4xx are not retried. A redirect is not followed; it is a `Server` error, and the key is not sent to the other host.

## Raw and extra fields

Each object has `raw` (the parsed JSON for that object) and `extra` (keys this SDK does not model). Nested objects have their own `raw` and `extra`. A field the API adds tomorrow is readable the day it ships. Missing booleans stay `null`, not `false`. Missing numbers stay `null`, not `0`. `totalAddresses`, `totalAnnounced` and `size` are `bigint`, so an IPv6 address count above 2^53 stays exact. `JSON.stringify` on a response writes those counts as decimal strings and leaves out `raw`. For `raw`, use `toJsonSafe(value)` or `JSON.stringify(value, bigintReplacer)`.

```ts
const geo = await client.ipGeolocation.get('54.91.86.70');
console.log(geo.extra.zzUnknownFutureField);
console.log(geo.country?.extra);
console.log(JSON.stringify(geo));
```

## Versioning and changelog

This package follows [semantic versioning](https://semver.org/). Breaking changes, including the removal of `getAllCountries`, ship as a major version. See [CHANGELOG.md](CHANGELOG.md).

Version 2.0.0 is the current release. The version string lives in `package.json`. The build writes it into the `User-Agent` header (`bigdatacloud-node/<version> (Node.js <runtime>)`). Importing the package does not throw when that file is not beside the bundle.

Upgrading from 1.x:

- Read the country from `getCountryByIp(...).country`. The method now returns the full payload.
- Pass paging as an options object: `getAsnRankList({ batchSize: 10 })`. Positional numbers still work and emit a deprecation warning.
- `getBgpPrefixes` takes `{ asn, isv4 }`. The old boolean argument and the `ipv4` option still work and are deprecated.
- Do not send `localityLanguage` yourself if you want the server default. The client no longer adds `en` for you.
- Address counts are `bigint`. `totalAddresses / 256` throws a TypeError. Use `bigint` arithmetic, or `Number(totalAddresses)` only when the value is inside the safe integer range.
- `AsnRankEntry` and `NetworkByCidrResponse` are no longer exported. Use `NetworksByCidrResponse`.
- Node.js 22 or newer is required.

## Support and licence

Questions: [support@bigdatacloud.com](mailto:support@bigdatacloud.com).

Documentation: [bigdatacloud.com/docs](https://www.bigdatacloud.com/docs).

Licence: MIT. See [LICENSE](LICENSE).

## Contributing

```bash
npm ci
npm run lint
npm test
npm run build
npm pack --dry-run
```

Publishing is done by the `release` GitHub Actions workflow when a `v*` tag is pushed. The publish job waits for the `release` environment. Do not publish from a laptop.
