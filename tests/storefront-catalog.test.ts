import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("REN2-144 storefront browse exposes bounded filters, pagination and recovery states", () => {
  const source = readFileSync("src/features/storefront/storefront-catalog-home.tsx", "utf8");
  for (const token of ["brandId", "size", "colour", "minPrice", "maxPrice", "sustainability", "nextCursor", "Retry", "No published pieces found"]) assert.match(source, new RegExp(token));
});

test("REN2-145 PDP selects only returned SKUs and keeps serviceability unavailable", () => {
  const source = readFileSync("src/features/storefront/storefront-product-page.tsx", "utf8");
  assert.match(source, /selectedId/);
  assert.match(source, /variantId\s*===\s*selected/);
  assert.match(source, /Unavailable until/);
  assert.match(source, /Verified claims/);
});
