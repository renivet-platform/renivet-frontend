import createClient from 'openapi-fetch';
import type { paths } from '../generated/renivet-api';

/** Typed transport only. Callers must supply their trusted origin, session and CSRF policy. */
export function createRenivetContractClient(baseUrl: string, fetcher?: typeof globalThis.fetch) {
  return createClient<paths>({ baseUrl, fetch: fetcher });
}
