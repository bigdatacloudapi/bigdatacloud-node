/**
 * Version baked in by the tsup build from package.json.
 * A bundle that did not run that build falls back to package.json, then to a
 * fixed string. Importing the module never throws.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

declare const __SDK_VERSION__: string | undefined;

const FALLBACK_VERSION = '0.0.0-unknown';

function injectedVersion(): string | undefined {
  if (typeof __SDK_VERSION__ === 'string' && __SDK_VERSION__.length > 0) return __SDK_VERSION__;
  return undefined;
}

function moduleDirectory(): string | undefined {
  try {
    if (typeof __filename === 'string' && __filename.length > 0) return dirname(__filename);
    if (typeof import.meta !== 'undefined' && typeof import.meta.url === 'string' && import.meta.url.length > 0) {
      return dirname(fileURLToPath(import.meta.url));
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function versionFromPackageJson(): string | undefined {
  const start = moduleDirectory();
  if (!start) return undefined;
  let dir = start;
  for (let i = 0; i < 6; i += 1) {
    try {
      const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as {
        name?: string;
        version?: string;
      };
      if (pkg.name === 'bigdatacloud' && typeof pkg.version === 'string' && pkg.version.length > 0) {
        return pkg.version;
      }
    } catch {
      // The file is absent, which is normal inside an application bundle.
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return undefined;
}

function readSdkVersion(): string {
  return injectedVersion() ?? versionFromPackageJson() ?? FALLBACK_VERSION;
}

export const SDK_VERSION = readSdkVersion();

/** User-Agent sent on every request, for example `bigdatacloud-node/2.0.0 (Node.js v22.0.0)`. */
export const USER_AGENT = `bigdatacloud-node/${SDK_VERSION} (Node.js ${
  typeof process !== 'undefined' && process.version ? process.version : 'unknown'
})`;
