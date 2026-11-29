import assert from "node:assert/strict";
import test from "node:test";
import { requestEmailLoginChallenge, verifyEmailLogin } from "../src/features/identity/auth-api";

test("email OTP sign-in uses the typed challenge purpose and verifies into an authenticated session", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; init: RequestInit }> = [];
  const challengeId = "37a7d0bf-8414-4f75-bd11-311c7a442d84";
  const userId = "7d785d72-ea2c-44bb-9d82-87b272112b32";
  globalThis.fetch = async (input, init = {}) => {
    requests.push({ url: String(input), init });
    return requests.length === 1
      ? new Response(JSON.stringify({ status: "accepted", challengeId }), { status: 202 })
      : new Response(JSON.stringify({ authenticationState: "authenticated", user: { id: userId } }), { status: 200 });
  };

  try {
    assert.deepEqual(await requestEmailLoginChallenge("buyer@example.test"), { status: "accepted", challengeId });
    assert.deepEqual(await verifyEmailLogin(challengeId, "123456"), { authenticationState: "authenticated", user: { id: userId } });
    assert.equal(requests[0].url, "/api/auth/challenges");
    assert.deepEqual(JSON.parse(String(requests[0].init.body)), {
      channel: "email", purpose: "email_login", destination: "buyer@example.test",
    });
    assert.equal(requests[1].url, `/api/auth/challenges/${challengeId}/verify`);
    assert.deepEqual(JSON.parse(String(requests[1].init.body)), { purpose: "email_login", code: "123456" });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
