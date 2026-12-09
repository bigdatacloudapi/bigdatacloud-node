# Changelog

All notable changes to the `bigdatacloud` Node.js SDK are documented here.

This project follows [Semantic Versioning](https://semver.org/) and [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [2.0.0] - 2026-12-08

The unpublished 1.0.1 work (User-Agent telemetry and the API error description) ships in this version. 2.0.0 is the release that matches the public keyed API.

### Added

- `networkEngineering.getAddressSpaceStatsIpv4` for IPv4 address-space statistics.
- Optional parameters the public API documents: `utcReference`, `peersCap`, `sort`, `order`, `bogonsOnly`, `depthLimit`, `subnetsBatchSize`, `subnetsOffset`, and `localityLanguage` on every endpoint that accepts it.
- `raw` and `extra` on every response object, including nested objects, so unknown fields are not dropped.
- `toJsonSafe()` and `bigintReplacer` for serialising `raw` when it holds a `bigint`.
- Nullable `hazardReport.isAnycast`. The live API returns it. A missing value stays `null`.
- Typed `BigDataCloudError.kind`: `Configuration`, `InvalidKey`, `QuotaExceeded`, `AccessDenied`, `NotFound`, `InvalidRequest`, `Server`, `Network`.
- Client options `baseUrl`, `timeout` (milliseconds, default 30000), `maxRetries` (default 2), and a custom `fetch`.
- GitHub Actions CI, Dependabot, and a release workflow. The release job is gated by the `release` environment.
- `EXAMPLE_IP` and the other example constants, so the sample IP can be changed in one place.

### Changed

- The API key is sent in the `x-bdc-key` header. `BIGDATACLOUD_API_KEY` is still the environment variable read by `fromEnvironment()`.
- The User-Agent version is written from `package.json` when the package is built. The published module does not read the filesystem to find it.
- Every documented response field is modelled. Booleans and ordinary numbers are `T | null`.
- `totalAddresses`, `totalAnnounced` and `size` are `bigint`, so a 128-bit IPv6 address count is not rounded and is never replaced with 0.
- `getCountryByIp` returns the full country-by-IP payload. The country object is `result.country`.
- Optional parameters are omitted unless the caller sets them. `localityLanguage` is no longer forced to `en`.
- `getReceivingFrom` and `getTransitTo` send `batchSize=10` and `offset=0` when those arguments are omitted. The previous client sent 25.
- `getBgpPrefixes`, `getTorExitNodes` and `getAsnRankList` omit the page size unless you set it, so the server default applies. The previous client sent 25 or 15.
- `ip` is optional on every endpoint that accepts it, including `getNetworkByIp` and `validatePhoneByIp`.
- Supported Node.js versions are 22, 24 and 26.
- Example calls use `54.91.86.70`. Phone examples use `+61491570006` with country code `au`.

### Deprecated

- Positional paging arguments on `getReceivingFrom`, `getTransitTo`, `getBgpPrefixes`, `getAsnRankList` and `getTorExitNodes`. Pass an options object. The methods themselves are not renamed.
- The `ipv4` option on `getBgpPrefixes`. Use `isv4`.
- `BigDataCloudError.apiDescription`. Use `description`.

### Breaking

- Removed `client.request()`. The package covers exactly the 26 public endpoints.
- The exported types `AsnRankEntry` and `NetworkByCidrResponse` were removed. The CIDR response type is `NetworksByCidrResponse`.
- `getReceivingFrom` and `getTransitTo` return their own response types. They previously returned `AsnInfoFullResponse`.
- Default page sizes changed. `getReceivingFrom` and `getTransitTo` send 10 instead of 25. `getBgpPrefixes`, `getTorExitNodes` and `getAsnRankList` omit the page size so the server default applies, instead of sending 25 or 15.
- Supported Node.js versions are 22 and newer. `engines` was `>=18`.
- `totalAddresses`, `totalAnnounced` and `size` are `bigint`. Dividing one by a number, such as `totalAddresses / 256`, throws a TypeError.

### Removed

- `getAllCountries`. That list was not part of the public API. There is no alias.
- Typed fields that are not in the public docs, including `isKnownAsDatacenter`, `isKnownAsBot` and `isBlacklistedAaTools`. If a response includes them, they stay on `extra` and `raw`.

### Fixed

- 403 responses are classified from the server description. Both "monthly" and "reached" is `QuotaExceeded`. The sentence "access denied or your quota limit has been exceeded" is `InvalidKey`. Any other 403, including one that only says "quota", is `AccessDenied`.
- HTTP 401 is `InvalidRequest`. A network error leaves `statusCode` null.
- `depthLimit` must be 1 or greater. `getBgpPrefixes` rejects two different `asn` values. A `baseUrl` path is kept on the request URL.
- Retries run for network failures and any HTTP 5xx, with exponential back-off and jitter. The default is 3 attempts in total. 429 and any other 4xx are not retried.
- An unexpected redirect is a `Server` error and is not followed. The API key is not sent to another host.
- A timeout or a dropped connection while reading a response body is a `Network` error and is retried.

### Security

- The API key is no longer placed in the URL, so it is less likely to appear in access logs. Error text replaces the key with `[redacted]`. The key is not readable from `util.inspect` or `JSON.stringify` of the client.

## [1.0.0] - 2026-04-11

### Added

- Initial release of the TypeScript SDK with IP geolocation, reverse geocoding, verification and network engineering.
- `splitIntoPolygons()` for multi-polygon confidence areas.
- `BigDataCloudClient.fromEnvironment()` reading `BIGDATACLOUD_API_KEY`.
- Dual ESM and CommonJS builds. Node.js native `fetch`. No runtime dependencies.
