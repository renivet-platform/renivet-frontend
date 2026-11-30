import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const source = readFileSync("src/features/admin/admin-module-empty.tsx", "utf8");
const styles = readFileSync("src/features/admin/admin-module-empty.module.css", "utf8");

test("REN2-117 operations routes retain all five source screen IDs", () => {
  for (const screen of ["AD-05", "AD-06", "AD-09", "AD-19", "AD-20"]) assert.ok(source.includes(`id: "${screen}"`), screen);
});

test("REN2-117 operations routes avoid fake decision controls and data", () => {
  assert.doesNotMatch(source, /<fieldset|<table|<button/);
  assert.doesNotMatch(source, /w2Request\(|persisted|verified/);
  assert.match(source, /href="\/operations"/);
  assert.match(source, /Continue in Operations/);
});

test("REN2-117 operations route keeps responsive layout and accessible headings", () => {
  assert.match(source, /aria-labelledby="admin-module-title"/);
  assert.match(styles, /@media\(max-width:760px\)/);
  assert.match(styles, /@media\(max-width:430px\)/);
});
