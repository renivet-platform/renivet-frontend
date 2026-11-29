import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const shell = readFileSync("src/components/layout/workspace-shell.tsx", "utf8");
const styles = readFileSync("src/components/layout/workspace-shell.module.css", "utf8");

test("unavailable workspace verification offers recovery without exposing infrastructure details", () => {
  assert.match(shell, /data-session-gate="unavailable"/);
  assert.match(shell, /We could not verify your account/);
  assert.match(shell, /Try again/);
  assert.match(shell, /href=\{.*encodeURIComponent\(pathname\)/);
  assert.doesNotMatch(shell, /Connection unavailable|Check the backend connection/);
  assert.match(shell, /sessionRetry/);
  assert.match(styles, /\.sessionActions/);
});
