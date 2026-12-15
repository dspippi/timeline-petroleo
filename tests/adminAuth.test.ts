import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  computeAdminToken,
  constantTimeEqual,
  resolveAdminSecret,
  verifyPassword,
} from "../lib/adminAuth";

test("computeAdminToken equals HMAC-SHA256 in hex", async () => {
  const expected = createHmac("sha256", "segredo").update("senha çã").digest("hex");
  assert.equal(await computeAdminToken("segredo", "senha çã"), expected);
});

test("constantTimeEqual compares whole strings", () => {
  assert.equal(constantTimeEqual("abc", "abc"), true);
  assert.equal(constantTimeEqual("abc", "abd"), false);
  assert.equal(constantTimeEqual("abc", "abcd"), false);
  assert.equal(constantTimeEqual("", ""), true);
  assert.equal(constantTimeEqual(undefined, "abc"), false);
});

test("verifyPassword accepts only the exact password", async () => {
  assert.equal(await verifyPassword("senha", "senha"), true);
  assert.equal(await verifyPassword("Senha", "senha"), false);
  assert.equal(await verifyPassword("", "senha"), false);
});

test("resolveAdminSecret only has a default in development", () => {
  assert.equal(resolveAdminSecret("x", false), "x");
  assert.equal(resolveAdminSecret(undefined, false), undefined);
  assert.equal(resolveAdminSecret("", false), undefined);
  assert.equal(resolveAdminSecret(undefined, true), "dev-secret");
});
