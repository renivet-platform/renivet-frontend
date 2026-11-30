import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_GUEST_RECENT, normalizeGuestSearch, pruneGuestRecent } from "../src/features/storefront/recent-history";

describe("REN2-147 guest recent history", () => {
  it("keeps browser-local history bounded to consent-safe rolling records", () => {
    assert.equal(MAX_GUEST_RECENT, 20);
    const now = Date.parse("2026-11-30T00:00:00Z");
    const items = Array.from({ length: 22 }, (_, index) => ({ productId: `p${index}`, viewedAt: new Date(now - index * 86_400_000).toISOString() }));
    assert.equal(pruneGuestRecent(items, now).length, 20);
    assert.equal(pruneGuestRecent([...items, { productId: "old", viewedAt: "2026-08-31T23:59:59Z" }], now).some(item => item.productId === "old"), false);
  });

  it("normalizes guest searches without collecting empty or oversized values", () => {
    assert.equal(normalizeGuestSearch("  Linen   shirt "), "linen shirt");
    assert.equal(normalizeGuestSearch(""), null);
    assert.equal(normalizeGuestSearch("x".repeat(201)), null);
  });
});
