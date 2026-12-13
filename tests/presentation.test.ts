import assert from "node:assert/strict";
import test from "node:test";

import { defaultPortfolioContent } from "@/lib/cms/defaults";
import { ordered, portfolioLinks } from "@/lib/cms/presentation";
import { defaultSiteSettings } from "@/lib/settings/defaults";
import { buildSkyAbout, buildSkyProfile } from "@/lib/sky/data";
import { getSiteOrigin } from "@/lib/site-origin";

test("CMS ordering preserves the source and reuses sorted lists", () => {
  const original = defaultPortfolioContent.projects;
  const reversed = [...original].reverse();
  assert.equal(ordered(original), original);
  assert.deepEqual(ordered(reversed), original);
  assert.equal(reversed[0], original.at(-1));
});

test("all designs prefer site links and fall back to CMS fields individually", () => {
  const settings = structuredClone(defaultSiteSettings);
  settings.resumeUrl = "";
  settings.social.github = "https://github.com/example";
  settings.social.linkedin = "";
  const links = portfolioLinks(defaultPortfolioContent, settings);
  assert.equal(links.resumeUrl, defaultPortfolioContent.hero.resumeUrl);
  assert.equal(links.github, settings.social.github);
  assert.equal(links.linkedin, defaultPortfolioContent.contact.linkedin);
});

test("About editor and public profile show the same introduction", () => {
  const content = structuredClone(defaultPortfolioContent);
  content.hero.subtitle = "Custom introduction";
  const about = buildSkyAbout(content);
  const profile = buildSkyProfile(content);
  assert.equal(about.body, content.hero.subtitle);
  assert.deepEqual(about, { title: profile.heading, body: profile.intro });
});

test("production metadata uses the canonical origin without a localhost fallback", () => {
  const original = process.env;
  try {
    process.env = {
      ...original,
      NODE_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "",
      VERCEL_PROJECT_PRODUCTION_URL: "",
    };
    assert.equal(getSiteOrigin(), undefined);
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "example.vercel.app";
    assert.equal(getSiteOrigin(), "https://example.vercel.app");
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.org/";
    assert.equal(getSiteOrigin(), "https://example.org");
  } finally {
    process.env = original;
  }
});
