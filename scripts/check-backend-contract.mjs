import process from 'node:process';
import console from 'node:console';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const [backendPath, frontendPath] = process.argv.slice(2);
if (!backendPath || !frontendPath || process.argv.length !== 4) {
  console.error('Usage: node scripts/check-backend-contract.mjs <backend-contract> <frontend-snapshot>');
  process.exit(1);
}
function readContract(path, label) {
  try {
    const value = JSON.parse(readFileSync(path, 'utf8'));
    if (!value || typeof value.openapi !== 'string' || !value.paths || typeof value.paths !== 'object' || Array.isArray(value.paths)) throw new Error('invalid OpenAPI document');
    return value;
  } catch {
    console.error(`Cannot read valid ${label} OpenAPI contract.`);
    process.exit(1);
  }
}
const backend = readContract(backendPath, 'backend');
const frontend = readContract(frontendPath, 'frontend');
if (!isDeepStrictEqual(backend, frontend)) {
  console.error('OpenAPI contract mismatch: frontend snapshot differs from authoritative backend main.');
  process.exit(1);
}
console.log('OpenAPI contract comparison passed.');
