/**
 * The coverage check scans source, docs, samples and tests.
 * A path under /data or /graphql that is not a public endpoint must fail the check.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const root = join(import.meta.dirname, '..');

function runCheck(extraDocs: string[] = []): { status: number | null; stdout: string } {
  const args = [
    'scripts/sdk_coverage_check.py',
    '--manifest', 'endpoints.json',
    '--src', 'src',
    '--docs', 'README.md',
    '--docs', 'samples',
    '--docs', 'tests',
    '--docs', 'CHANGELOG.md',
  ];
  for (const doc of extraDocs) args.push('--docs', doc);
  const result = spawnSync('python3', args, { cwd: root, encoding: 'utf8' });
  return { status: result.status, stdout: `${result.stdout ?? ''}${result.stderr ?? ''}` };
}

describe('coverage check', () => {
  it('reports 26 endpoints and 0 failures for this tree', () => {
    const result = runCheck();
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, /26 endpoints checked, 0 failure\(s\), 0 warning\(s\)/);
  });

  it('fails when a scanned file names an endpoint that is not public', () => {
    const dir = mkdtempSync(join(tmpdir(), 'bdc-coverage-'));
    const marker = ['not', 'a', 'public', 'endpoint'].join('-');
    const file = join(dir, 'note.md');
    writeFileSync(file, `${'/' + 'data' + '/'}${marker}\n`);
    try {
      const result = runCheck([file]);
      assert.equal(result.status, 1);
      assert.match(result.stdout, new RegExp(marker));
      assert.match(result.stdout, /failure\(s\)/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
