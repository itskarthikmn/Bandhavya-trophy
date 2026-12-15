import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPassword } from "../server/auth.js";

test("admin password ignores surrounding spaces but nothing else", () => {
  assert.equal(checkPassword("Secret.1", "Secret.1"), true);
  assert.equal(checkPassword(" Secret.1 ", "Secret.1"), true);
  assert.equal(checkPassword("Secret.1", "Secret.1\n"), true);
  assert.equal(checkPassword("secret.1", "Secret.1"), false);
  assert.equal(checkPassword("Secret.", "Secret.1"), false);
  assert.equal(checkPassword("   ", "Secret.1"), false);
  assert.equal(checkPassword("Secret.1", undefined), false);
});
