import process from 'node:process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const checker = resolve('scripts/check-backend-contract.mjs');
const compare = (backend, frontend) => spawnSync(process.execPath, [checker, backend, frontend], {encoding:'utf8'});
test('accepts equivalent contracts and rejects deliberate cross-repository drift', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ren2-177-drift-'));
  try {
    const backend = join(dir, 'backend.json'); const frontend = join(dir, 'frontend.json');
    const original = {openapi:'3.0.0', paths:{'/health':{get:{operationId:'health'}}}};
    writeFileSync(backend, JSON.stringify(original));
    writeFileSync(frontend, JSON.stringify(original));
    assert.equal(compare(backend, frontend).status, 0, 'identical contracts should pass');
    original.paths['/health'].get.operationId = 'incorrect';
    writeFileSync(frontend, JSON.stringify(original));
    const result = compare(backend, frontend);
    assert.notEqual(result.status, 0, 'changed operation must fail');
    assert.match(result.stderr, /contract mismatch/i);
  } finally { rmSync(dir, {recursive:true, force:true}); }
});
test('fails closed when the authoritative backend contract is unavailable', () => {
  const result = compare(join(tmpdir(), 'ren2-177-missing-contract.json'), resolve('openapi/renivet-backend.openapi.json'));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /cannot read/i);
});
