import assert from "node:assert/strict";
import test from "node:test";

import { defaultPortfolioContent } from "@/lib/cms/defaults";
import {
  CONTENT_ITEM_TEMPLATES,
  CONTENT_KEYS,
  type CollectionContentKey,
} from "@/lib/cms/types";
import {
  isSingletonKey,
  validateContentList,
  validateContentValue,
} from "@/lib/cms/validate";
import { defaultSiteSettings } from "@/lib/settings/defaults";
import { validateSettings } from "@/lib/settings/validate";

test("all migrated portfolio defaults and item templates satisfy CMS validation", () => {
  for (const key of CONTENT_KEYS) {
    const value = defaultPortfolioContent[key];
    assert.equal(
      isSingletonKey(key)
        ? validateContentValue(key, value)
        : validateContentList(key, value),
      true,
      key,
    );
  }

  for (const [key, template] of Object.entries(CONTENT_ITEM_TEMPLATES)) {
    assert.equal(
      validateContentValue(key as CollectionContentKey, template),
      true,
      `template:${key}`,
    );
  }
});

test("rejects malformed or unsafe content payloads", () => {
  assert.equal(validateContentValue("hero", { name: "Only a name" }), false);
  assert.equal(
    validateContentList("projects", [{ title: "Missing fields" }]),
    false,
  );
  assert.equal(
    validateContentValue("contact", {
      ...defaultPortfolioContent.contact,
      email: "not-an-email",
    }),
    false,
  );
  assert.equal(
    validateContentValue("hero", {
      ...defaultPortfolioContent.hero,
      resumeUrl: "/\\evil.com/payload.pdf",
    }),
    false,
  );
  assert.equal(
    validateContentValue("projects", {
      ...CONTENT_ITEM_TEMPLATES.projects,
      coverA: "url(javascript:alert(1))",
    }),
    false,
  );
  assert.equal(
    validateContentValue("about", {
      ...defaultPortfolioContent.about,
      unexpectedField: "injected",
    }),
    false,
  );
});

test("default settings pass and unsafe or malformed settings fail", () => {
  assert.equal(validateSettings(defaultSiteSettings), true);
  assert.equal(
    validateSettings({ ...defaultSiteSettings, resumeUrl: "javascript:alert(1)" }),
    false,
  );
  assert.equal(
    validateSettings({ ...defaultSiteSettings, resumeUrl: "/\\evil.com" }),
    false,
  );
  assert.equal(
    validateSettings({ ...defaultSiteSettings, themeAccent: "red" }),
    false,
  );
  assert.equal(
    validateSettings({
      ...defaultSiteSettings,
      metaTags: ["not", "an", "object"],
    }),
    false,
  );
  assert.equal(
    validateSettings({
      ...defaultSiteSettings,
      metaTags: { "$bad.key": "value" },
    }),
    false,
  );
  assert.equal(
    validateSettings({
      ...defaultSiteSettings,
      extraField: true,
    }),
    false,
  );
});
