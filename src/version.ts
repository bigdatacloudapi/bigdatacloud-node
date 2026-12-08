import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Reads the package version at runtime so the User-Agent cannot drift
 * from the single copy in package.json.
 */
function moduleDirectory(): string {
  // CommonJS bundles and tsx define __filename. The ESM bundle uses import.meta.url.
  if (typeof __filename === 'string' && __filename.length > 0) return dirname(__filename);
  return dirname(fileURLToPath(import.meta.url));
}

function readSdkVersion(): string {
  let dir = moduleDirectory();
  for (let i = 0; i < 6; i += 1) {
    try {
      const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as {
        name?: string;
        version?: string;
      };
      if (pkg.name === 'bigdatacloud' && typeof pkg.version === 'string') return pkg.version;
    } catch {
      // Walk up from src/ or dist/ to the package root.
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error('Could not read the version from package.json.');
}

export const SDK_VERSION = readSdkVersion();

/** User-Agent sent on every request, for example `bigdatacloud-node/2.0.0 (Node.js v22.0.0)`. */
export const USER_AGENT = `bigdatacloud-node/${SDK_VERSION} (Node.js ${
  typeof process !== 'undefined' && process.version ? process.version : 'unknown'
})`;
