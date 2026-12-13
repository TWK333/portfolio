import assert from "node:assert/strict";
import test from "node:test";

import { matchesDeclaredMediaType } from "@/lib/media/validate";

test("validates media magic bytes instead of trusting browser MIME", () => {
  assert.equal(
    matchesDeclaredMediaType(
      Uint8Array.from([0xff, 0xd8, 0xff, 0x00]),
      "image/jpeg",
    ),
    true,
  );
  assert.equal(
    matchesDeclaredMediaType(
      new TextEncoder().encode("%PDF-1.7"),
      "application/pdf",
    ),
    true,
  );
  assert.equal(
    matchesDeclaredMediaType(
      new TextEncoder().encode("\x00\x00\x00\x1cftypmif1\x00\x00\x00\x00mif1avif"),
      "image/avif",
    ),
    true,
  );
  assert.equal(
    matchesDeclaredMediaType(new TextEncoder().encode("<script>"), "image/png"),
    false,
  );
  assert.equal(
    matchesDeclaredMediaType(Uint8Array.from([0xff]), "image/jpeg"),
    false,
  );
});
