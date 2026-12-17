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
import { buildMonographViewModel } from "@/lib/monograph/data";
import { defaultSiteSettings } from "@/lib/settings/defaults";
import { parseSettings, validateSettings } from "@/lib/settings/validate";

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
  assert.equal(defaultSiteSettings.designVersion, "v3");
  assert.equal(validateSettings(defaultSiteSettings), true);
  assert.equal(validateSettings({ ...defaultSiteSettings, designVersion: "v2" }), true);
  assert.equal(
    validateSettings({ ...defaultSiteSettings, designVersion: "v1" }),
    true,
  );
  assert.equal(
    validateSettings({
      ...defaultSiteSettings,
      designVersion: "v4",
    }),
    false,
  );

  const legacyWithoutDesign = { ...defaultSiteSettings } as Record<
    string,
    unknown
  >;
  delete legacyWithoutDesign.designVersion;
  const parsedLegacy = parseSettings(legacyWithoutDesign);
  assert.equal(parsedLegacy.ok, true);
  if (parsedLegacy.ok) {
    assert.equal(parsedLegacy.data.designVersion, "v3");
  }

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

test("buildMonographViewModel maps CMS content cleanly and propagates admin overrides", () => {
  const vm = buildMonographViewModel(
    defaultPortfolioContent,
    defaultSiteSettings,
  );

  assert.equal(vm.nameLeft, "Tang");
  assert.equal(vm.nameRight, "Wai Kit");
  assert.deepEqual(
    vm.proofPoints.map((p) => p.num),
    ["3.59", "11+", "7", "1+ Yr"],
  );
  assert.equal(vm.stations.length, 4);
  const serializedStations = JSON.stringify(vm.stations);
  assert.equal(serializedStations.includes("50,000+"), false);
  assert.equal(serializedStations.includes("150 commits"), false);

  assert.equal(vm.domains.length, 7);
  assert.equal(vm.totalTools, 55);
  const engineeringTools =
    vm.domains.find((d) => d.title === "Engineering")?.nodes.map((n) => n.name) ??
    [];
  assert.equal(engineeringTools.includes("VS Code"), true);
  assert.equal(engineeringTools.includes("Rembg"), false);

  assert.equal(vm.certifications.length, 7);
  assert.equal(vm.certifications[0]?.issuer, "UTAR");
  assert.equal(vm.certifications[0]?.title, "3-Time Dean’s List Recipient");

  // Verify custom CMS edits propagate dynamically
  const customizedVm = buildMonographViewModel(
    {
      ...defaultPortfolioContent,
      hero: {
        ...defaultPortfolioContent.hero,
        proofPoints: [{ value: "99%", label: "Uptime — Production SLA" }],
      },
    },
    {
      ...defaultSiteSettings,
      resumeUrl: "/api/media/custom-resume.pdf",
    },
  );
  assert.equal(customizedVm.resumeUrl, "/api/media/custom-resume.pdf");
  assert.equal(customizedVm.proofPoints[0]?.num, "99%");
  assert.equal(customizedVm.proofPoints[0]?.title, "Uptime");
  assert.equal(customizedVm.proofPoints[0]?.sub, "Production SLA");
});

test("V2 uses editable project copy and the CMS checks each detail section", () => {
  const content = structuredClone(defaultPortfolioContent);
  const project = content.projects[2];
  project.details = [{ heading: "New heading", body: "New text" }];
  project.description = "New summary";
  assert.ok(validateContentValue("projects", project));
  const entry = buildMonographViewModel(content, defaultSiteSettings).projects[2];
  assert.equal(entry.brief, project.description);
  assert.deepEqual(entry.details, project.details);
  project.details[0].body = "<script>alert(1)</script>";
  assert.equal(validateContentValue("projects", project), false);
});
