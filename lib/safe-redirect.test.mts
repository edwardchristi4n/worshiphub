import { test } from "node:test";
import assert from "node:assert/strict";
import { safeRedirectPath } from "./safe-redirect.ts";

test("hanya menerima alamat di dalam aplikasi", () => {
  assert.equal(safeRedirectPath("/songs"), "/songs");
  assert.equal(safeRedirectPath("/songs/12?x=1"), "/songs/12?x=1");
  for (const bad of [null, "", "//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "/\nevil", "/login"]) {
    assert.equal(safeRedirectPath(bad), "/", `harus ditolak: ${JSON.stringify(bad)}`);
  }
});
