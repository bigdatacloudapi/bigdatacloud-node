/**
 * An application bundle must import without reading package.json off disk.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, it } from 'node:test';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const root = join(import.meta.dirname, '..');
const pkg = require('../package.json') as { version: string };

async function bundle(): Promise<{ dir: string; mod: typeof import('../src/index.ts') }> {
  const dir = mkdtempSync(join(tmpdir(), 'bdc-bundle-'));
  const outfile = join(dir, 'bundle.mjs');
  await build({
    absWorkingDir: root,
    entryPoints: [join(root, 'src/index.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
  });
  const mod = await import(pathToFileURL(outfile).href) as typeof import('../src/index.ts');
  return { dir, mod };
}

describe('esbuild bundle', () => {
  it('imports from a bundle that does not sit next to package.json', async () => {
    const bundled = await bundle();
    try {
      assert.equal(typeof bundled.mod.BigDataCloudClient, 'function');
      assert.equal(bundled.mod.SDK_VERSION, pkg.version);
      assert.equal(bundled.mod.SDK_VERSION, '2.0.0');
      assert.match(bundled.mod.USER_AGENT, new RegExp(`bigdatacloud-node/${pkg.version}`));
      const source = readFileSync(join(bundled.dir, 'bundle.mjs'), 'utf8');
      assert.equal(source.includes('readFileSync'), false);
      assert.equal(source.includes('node:fs'), false);
    } finally {
      rmSync(bundled.dir, { recursive: true, force: true });
    }
  });
});
