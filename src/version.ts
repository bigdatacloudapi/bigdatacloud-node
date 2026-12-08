/**
 * The build writes this value from package.json into version.generated.ts.
 * The module does not read the filesystem.
 */
import { INJECTED_SDK_VERSION } from './version.generated.js';

export const SDK_VERSION = INJECTED_SDK_VERSION;

/** User-Agent sent on every request, for example `bigdatacloud-node/2.0.0 (Node.js v22.0.0)`. */
export const USER_AGENT = `bigdatacloud-node/${SDK_VERSION} (Node.js ${
  typeof process !== 'undefined' && process.version ? process.version : 'unknown'
})`;
