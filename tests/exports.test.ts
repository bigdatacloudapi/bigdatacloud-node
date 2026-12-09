/**
 * Every value named in the published declarations exists at runtime.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const root = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function valueExportNames(dts: string): string[] {
  const names = new Set<string>();
  for (const match of dts.matchAll(/^export declare (?:class|function|const|enum) (\w+)/gm)) {
    names.add(match[1]!);
  }
  for (const match of dts.matchAll(/^export \{([^}]+)\}/gm)) {
    for (const part of match[1]!.split(',')) {
      const trimmed = part.trim();
      if (!trimmed || trimmed.startsWith('type ')) continue;
      const alias = trimmed.split(/\s+as\s+/);
      names.add((alias[1] ?? alias[0]!).trim());
    }
  }
  return [...names];
}

describe('published exports', () => {
  it('matches the CommonJS and ES module builds to the declarations', async () => {
    const dts = readFileSync(join(root, '../dist/index.d.ts'), 'utf8');
    const names = valueExportNames(dts);
    assert.ok(names.includes('BigDataCloudClient'));
    assert.equal(names.includes('decodeAsnInfo'), false);
    const cjs = require('../dist/index.js') as Record<string, unknown>;
    const esm = await import(pathToFileURL(join(root, '../dist/index.mjs')).href) as Record<string, unknown>;
    for (const name of names) {
      assert.notEqual(cjs[name], undefined, `CommonJS missing ${name}`);
      assert.notEqual(esm[name], undefined, `ES module missing ${name}`);
    }
  });
});
