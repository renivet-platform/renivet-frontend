import test from 'node:test';
import assert from 'node:assert/strict';
import { createRenivetContractClient } from '../src/services/contract-client';

test('contract client sends an implemented health request and exposes the response', async () => {
  const calls: string[] = [];
  const client = createRenivetContractClient('https://example.test', async (request) => {
    calls.push(request instanceof Request ? request.url : String(request));
    return new Response(JSON.stringify({ status: 'ok', service: 'renivet-backend' }), { status: 200, headers: { 'content-type': 'application/json' } });
  });
  const result = await client.GET('/api/v1/health');
  assert.equal(result.response.status, 200);
  assert.deepEqual(result.data, { status: 'ok', service: 'renivet-backend' });
  assert.deepEqual(calls, ['https://example.test/api/v1/health']);
});

// Compile-time guard: candidate-only W3 routes are not present in the live client.
function candidateMustNotCompile(client: ReturnType<typeof createRenivetContractClient>) {
  // @ts-expect-error Candidate checkout has not been implemented.
  void client.POST('/api/v1/checkout/quotes');
}
void candidateMustNotCompile;

test('contract client exposes an HTTP failure without turning it into success', async () => {
  const client = createRenivetContractClient('https://example.test', async () =>
    new Response(JSON.stringify({ message: 'unavailable' }), { status: 503, headers: { 'content-type': 'application/json' } }));
  const result = await client.GET('/api/v1/health');
  assert.equal(result.response.status, 503);
  assert.equal(result.data, undefined);
  assert.deepEqual(result.error, { message: 'unavailable' });
});
