import assert from "node:assert/strict";
import test from "node:test";

import {
  createTokenPair,
  isAuthSecretConfigured,
  verifyToken,
} from "@/lib/auth/tokens";
import { isSafeRedirectPath } from "@/lib/validation/shared";

test("issues verifiable typed JWTs and rejects tampering", async () => {
  process.env.AUTH_JWT_SECRET =
    "test-only-secret-with-at-least-thirty-two-characters";
  assert.equal(isAuthSecretConfigured(), true);

  const pair = await createTokenPair("admin", false);
  const access = await verifyToken(pair.accessToken, "access");
  const refresh = await verifyToken(pair.refreshToken, "refresh");
  assert.equal(access?.sub, "admin");
  assert.equal(refresh?.sid, access?.sid);
  assert.equal(refresh?.persistent, false);
  assert.equal(
    await verifyToken(`${pair.accessToken.slice(0, -1)}x`, "access"),
    null,
  );
  assert.equal(await verifyToken(pair.accessToken, "refresh"), null);
});

test("rejects open redirect targets including backslash tricks", () => {
  assert.equal(isSafeRedirectPath("/admin/content?tab=projects"), "/admin/content?tab=projects");
  assert.equal(isSafeRedirectPath("//evil.com/phish"), "/admin");
  assert.equal(isSafeRedirectPath("/\\evil.com/phish"), "/admin");
  assert.equal(isSafeRedirectPath("https://evil.com"), "/admin");
  assert.equal(isSafeRedirectPath(undefined), "/admin");
});
