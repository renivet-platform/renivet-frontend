import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const privacy = readFileSync('src/features/identity/privacy-prototype.tsx', 'utf8');
const operations = readFileSync('src/features/admin/operations-home.tsx', 'utf8');
const moduleEmpty = readFileSync('src/features/admin/admin-module-empty.tsx', 'utf8');

test('active privacy pages do not show internal implementation blockers or pretend preferences were saved', () => {
  assert.doesNotMatch(privacy, /not connected|API is available|backend workflow|require approval|will become available|unavailableBadge|PendingConnection/i);
  assert.doesNotMatch(privacy, /<fieldset[^>]*disabled|Request history cannot be loaded|No request has been submitted/i);
  assert.match(privacy, /Read the privacy notice/);
  assert.match(privacy, /href="\/legal\/privacy"/);
});

test('operations home keeps implementation status out of customer-facing queue copy', () => {
  assert.doesNotMatch(operations, /Not connected|Contract pending|API is pending approval|backend contract|not yet been approved|Some operations are still gated|unavailable workflows/i);
  assert.doesNotMatch(operations, /\/operations\/(?:bank|exceptions|privacy)|Recent activity/);
});

test('admin review routes do not expose internal API or policy blockers in the interface', () => {
  assert.doesNotMatch(moduleEmpty, /service unavailable|API is not registered|not connected|release gate|API.*available|service.*connected|not loaded/i);
  assert.doesNotMatch(moduleEmpty, /<fieldset disabled|<button[^>]*disabled/i);
});
