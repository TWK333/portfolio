import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

import { projects } from "@/data/projects";
import { techStack } from "@/data/tech-stack";
import { technologyMark } from "@/lib/tech-logos";

test("every bundled technology resolves to local artwork", () => {
  const names = new Set([
    ...techStack.flatMap((group) => group.items.map((item) => item.name)),
    ...projects.flatMap((project) => project.stack),
  ]);
  for (const name of names) {
    const { paths } = technologyMark(name);
    assert.ok(paths?.length, name);
    for (const path of paths) assert.ok(existsSync(`public${path}`), path);
  }
});

test("combined labels and product-specific logos are preserved", () => {
  assert.deepEqual(technologyMark("CSS3/SCSS").paths, [
    "/tech-icons/css3.svg",
    "/tech-icons/sass.svg",
  ]);
  assert.equal(technologyMark("Linux/Ubuntu").paths?.length, 2);
  assert.deepEqual(technologyMark("  gOLang "), technologyMark("Go (Golang)"));
  assert.notDeepEqual(technologyMark("Codex"), technologyMark("OpenAI"));
  assert.notDeepEqual(technologyMark("Google Cloud Vision"), technologyMark("Google Cloud"));
  assert.deepEqual(technologyMark("New tool"), { text: "NT" });
});
