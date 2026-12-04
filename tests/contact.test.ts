import assert from "node:assert/strict";
import test from "node:test";

import { parseContactSubmission } from "@/lib/contact/validate";

test("accepts valid contact submissions and normalizes email", () => {
  const result = parseContactSubmission({
    name: "  Alex Chen  ",
    email: "Alex@Example.COM",
    subject: "Frontend role",
    message: "Would love to discuss an engineering opportunity on our team.",
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.name, "Alex Chen");
    assert.equal(result.data.email, "alex@example.com");
  }
});

test("rejects invalid email, short message, script tags, or unknown keys with clear error", () => {
  const badEmail = parseContactSubmission({
    name: "Alex",
    email: "not-an-email",
    subject: "Hello",
    message: "This is a long enough message.",
  });
  assert.equal(badEmail.ok, false);
  if (!badEmail.ok) assert.match(badEmail.error, /email/i);

  const shortMessage = parseContactSubmission({
    name: "Alex",
    email: "alex@example.com",
    subject: "Hello",
    message: "Too short",
  });
  assert.equal(shortMessage.ok, false);

  const scriptPayload = parseContactSubmission({
    name: "<script>alert(1)</script>",
    email: "alex@example.com",
    subject: "Hello",
    message: "This is a long enough message.",
  });
  assert.equal(scriptPayload.ok, false);

  const extraField = parseContactSubmission({
    name: "Alex",
    email: "alex@example.com",
    subject: "Hello",
    message: "This is a long enough message.",
    role: "admin",
  });
  assert.equal(extraField.ok, false);
});
