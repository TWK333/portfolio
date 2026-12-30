import assert from "node:assert/strict";
import test from "node:test";

import { defaultPortfolioContent } from "@/lib/cms/defaults";
import { refreshCopy } from "@/lib/cms/refresh-copy";
import previousProjects from "@/lib/cms/previous-project-copy.json";
import { buildSkyProfile, buildSkyProjects } from "@/lib/sky/data";

test("V3 presents the portfolio CMS and preserves the Wat2Wear cover on old records", () => {
  const projects = structuredClone(defaultPortfolioContent.projects);
  const wardrobe = projects.find((p) => p.label === "WARDROBE")!;
  assert.equal(wardrobe.images[0], "/projects/wat2wear.webp");
  wardrobe.images = [];
  const entries = buildSkyProjects(projects);
  assert.equal(entries[0].animatedCover, true);
  assert.match(entries[0].summary, /private CMS/);
  assert.match(entries[0].sections.flat().join(" "), /three layouts/);
  assert.equal(
    entries.find((item) => item.short === "Wat2Wear")?.image,
    "/projects/wat2wear.webp",
  );
});

test("V3 respects CMS ordering, new entries, edits, custom media and deletions", () => {
  const [portfolio, wardrobe] = structuredClone(
    defaultPortfolioContent.projects,
  );
  portfolio.images = ["/api/media/custom.webp"];
  delete wardrobe.details; // Legacy CMS record without editable sections.
  wardrobe.title = "New wardrobe";
  wardrobe.description = "Revised project description";
  wardrobe.order = -1;
  const added = {
    ...portfolio,
    id: "new",
    title: "Studio",
    images: [],
    label: "STUDIO",
    order: 1,
  };
  const entries = buildSkyProjects([added, portfolio, wardrobe]);
  assert.deepEqual(
    entries.map((p) => p.short),
    ["New wardrobe", "Portfolio OS", "Studio"],
  );
  assert.equal(entries[0].summary, wardrobe.description);
  assert.deepEqual(entries[0].sections, []);
  assert.equal(entries[1].animatedCover, false);
  assert.equal(entries[1].image, portfolio.images[0]);
  assert.equal(entries[2].image, "");
  assert.deepEqual(buildSkyProjects([]), []);
});

test("V3 maps education and work into one timeline and reflects profile edits", () => {
  const content = structuredClone(defaultPortfolioContent);
  content.about = { title: "My story", body: "An edited introduction." };
  content.experience[0].organization = "Studio";
  content.experience[0].description = "An edited description.";
  content.skills = [];
  content.certifications = [];
  const profile = buildSkyProfile(content);
  assert.equal(profile.heading, content.about.title);
  assert.equal(profile.intro, content.about.body);
  assert.equal(profile.stations[0].kind, "education");
  assert.equal(profile.stations.at(-1)?.kind, "experience");
  assert.equal(profile.stations.at(-1)?.organization, "Studio");
  assert.equal(profile.stations.at(-1)?.description, "An edited description.");
  assert.deepEqual(profile.skills, []);
  assert.deepEqual(profile.awards, []);
});

test("IBetter summaries and detailed sections can be edited independently", () => {
  const projects = structuredClone(defaultPortfolioContent.projects);
  const invoice = projects.find((p) => p.label === "IBETTER")!;
  invoice.description = "Updated summary";
  invoice.details = [{ heading: "New section", body: "First\n\nSecond" }];
  const [entry] = buildSkyProjects([invoice]);
  assert.equal(entry.summary, invoice.description);
  assert.deepEqual(entry.sections, [["New section", "First", "Second"]]);
  invoice.details = [];
  assert.deepEqual(buildSkyProjects([invoice])[0].sections, []);
});

test("Wren follows the existing work and includes its cover and case study", () => {
  const entries = buildSkyProjects(defaultPortfolioContent.projects);
  assert.deepEqual(entries.map((p) => p.short), ["Portfolio OS", "Wat2Wear", "IBetter", "Wren"]);
  const wren = entries.at(-1)!;
  assert.equal(wren.image, "/projects/wren.webp");
  assert.equal(wren.sections.length, 3);
  assert.ok(wren.stack.includes("Swift"));
});

test("Sky preserves full contributions and keeps Meta recognition unlinked", () => {
  const profile = buildSkyProfile(defaultPortfolioContent);
  assert.doesNotMatch(profile.intro, /Tencent|Kuala Lumpur|50,000/);
  for (const role of defaultPortfolioContent.experience) {
    const station = profile.stations.find((s) => s.id === role.id);
    assert.deepEqual(station?.highlights, role.highlights);
  }
  assert.equal(profile.awards.find((a) => a.title.startsWith("Meta:"))?.url, "");
});

test("CMS refresh keeps edited sections and updates unchanged seed copy", () => {
  const content = structuredClone(defaultPortfolioContent);
  const project = content.projects[0];
  Object.assign(project, structuredClone(previousProjects[0]));
  project.details![0].body = "Custom copy";
  const updated = refreshCopy(content).projects[0];
  assert.equal(updated.description, defaultPortfolioContent.projects[0].description);
  assert.equal(updated.details![0].body, "Custom copy");
  assert.deepEqual(updated.details![1], defaultPortfolioContent.projects[0].details![1]);
});
