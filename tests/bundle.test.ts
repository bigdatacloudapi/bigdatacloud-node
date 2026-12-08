/**
 * An application bundle must import without reading package.json off disk.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, it } from 'node:test';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const root = join(import.meta.dirname, '..');
const pkg = require('../package.json') as { version: string };

async function bundle(define?: Record<string, string>): Promise<{ dir: string; mod: typeof import('../src/index.ts') }> {
  const dir = mkdtempSync(join(tmpdir(), 'bdc-bundle-'));
  const outfile = join(dir, 'bundle.mjs');
  await build({
    absWorkingDir: root,
    entryPoints: [join(root, 'src/index.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    define,
  });
  const mod = await import(pathToFileURL(outfile).href) as typeof import('../src/index.ts');
  return { dir, mod };
}

describe('esbuild bundle', () => {
  it('imports when the version is injected and when package.json is absent', async () => {
    const injected = await bundle({ __SDK_VERSION__: JSON.stringify(pkg.version) });
    const bare = await bundle();
    try {
      assert.equal(typeof injected.mod.BigDataCloudClient, 'function');
      assert.equal(injected.mod.SDK_VERSION, pkg.version);
      assert.equal(injected.mod.SDK_VERSION, '2.0.0');
      assert.match(injected.mod.USER_AGENT, new RegExp(`bigdatacloud-node/${pkg.version}`));

      assert.equal(typeof bare.mod.BigDataCloudClient, 'function');
      assert.equal(bare.mod.SDK_VERSION, '0.0.0-unknown');
      assert.match(bare.mod.USER_AGENT, /bigdatacloud-node\/0\.0\.0-unknown/);
    } finally {
      rmSync(injected.dir, { recursive: true, force: true });
      rmSync(bare.dir, { recursive: true, force: true });
    }
  });
});
