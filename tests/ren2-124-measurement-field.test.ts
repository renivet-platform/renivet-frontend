import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const source = readFileSync('src/features/seller/product-detail-workspace.tsx', 'utf8');
const apiTypes = readFileSync('src/generated/renivet-api.d.ts', 'utf8');

test('category measurement fields use the pinned canonical unit and remain editable', () => {
  assert.match(apiTypes, /unitCode\?: string/);
  assert.match(source, /field\.unitCode/);
  assert.match(source, /type="number"/);
  assert.match(source, /unitCode \}/);
  assert.doesNotMatch(source, /The current API schema omits the measurement unit rule/);
  assert.doesNotMatch(source, /until that contract is available/);
});
