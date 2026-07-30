/**
 * SDK version. Kept in sync with package.json — bump both together when releasing.
 * A literal (rather than a runtime package.json read) keeps this working
 * identically in both the CommonJS and ESM builds, and in bundlers that don't
 * ship package.json alongside dist/.
 */
export const SDK_VERSION = '1.0.1';

/**
 * User-Agent sent with every request, e.g.
 * `bigdatacloud-node/1.0.1 (Node.js v22.0.0)`.
 * Lets BigDataCloud identify official SDK traffic.
 */
export const USER_AGENT = `bigdatacloud-node/${SDK_VERSION} (Node.js ${
  typeof process !== 'undefined' && process.version ? process.version : 'unknown'
})`;
