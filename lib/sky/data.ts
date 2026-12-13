import { PORTFOLIO_COVER, WARDROBE_COVER } from "@/lib/cms/covers";
import { ordered } from "@/lib/cms/presentation";
import type { PortfolioContent, ProjectItem } from "@/lib/cms/types";
import { defaultPortfolioContent as defaults } from "@/lib/cms/defaults";
import { projectCopy, journeyCopy } from "./copy";

const artwork: Record<string, string> = {
  WARDROBE: WARDROBE_COVER,
  METRO: "/sky/metro.webp",
  BLOG: "/sky/blog.webp",
};

export function buildSkyProjects(projects: ProjectItem[]) {
  return ordered(projects).map((p) => {
    const original = defaults.projects.find(
      (item) => item.id === p.id && item.label === p.label,
    );
    const label = p.label.toUpperCase();
    const legacy =
      label === "PORTFOLIO" &&
      p.title === "Portfolio & Custom CMS · V2" &&
      p.description.includes("Both portfolio designs");
    const preset = original ? projectCopy[label] : undefined;
    const useCopy =
      preset && (original?.description === p.description || legacy);
    const image = p.images[0];
    const animatedCover =
      label === "PORTFOLIO" && (!image || image === PORTFOLIO_COVER);
    const short =
      preset && (original?.title === p.title || legacy)
        ? preset.short
        : p.title;
    return {
      id: p.id,
      title: legacy ? short : p.title,
      short,
      summary: useCopy
        ? (preset.summary ?? original?.description ?? p.description)
        : p.description,
      sections: useCopy ? preset.sections : [],
      stack: p.techStack,
      github: p.githubUrl,
      live: p.liveUrl,
      animatedCover,
      fallbackImage: artwork[label] || "",
      portfolioArtwork: label === "PORTFOLIO",
      image: animatedCover ? "" : image || artwork[label] || "",
      colors: [p.coverA, p.coverB],
    };
  });
}

export type SkyProject = ReturnType<typeof buildSkyProjects>[number];

const defaultStations = new Map(
  [...defaults.experience, ...defaults.education].map((item) => [
    item.id,
    item,
  ]),
);

export function buildSkyAbout(content: PortfolioContent) {
  const { hero, about } = content;
  const givenName =
    hero.name.trim().split(/\s+/).slice(1).join(" ") || hero.name;
  const current = hero.currentRole || hero.title;
  return {
    title:
      about.title === defaults.about.title
        ? "Hi, I’m " + givenName + "."
        : about.title,
    body:
      about.body !== defaults.about.body
        ? about.body
        : hero.subtitle !== defaults.hero.subtitle
          ? hero.subtitle
          : "I’m a " +
            current.toLowerCase() +
            (hero.company ? " at " + hero.company : "") +
            " in Kuala Lumpur. I build tools for comparing more than 50,000 games and searching internal knowledge bases.",
  };
}

export function buildSkyProfile(content: PortfolioContent) {
  const { title: heading, body: intro } = buildSkyAbout(content);
  const stations = [
    ...content.education.slice().reverse(),
    ...content.experience.slice().reverse(),
  ].map((item) => {
    const base = defaultStations.get(item.id);
    const preset = base && journeyCopy[item.id];
    return {
      id: item.id,
      kind: "type" in item ? "experience" : "education",
      year: /present|current/i.test(item.period)
        ? "Now"
        : item.period.match(/\d{4}/)?.[0] || item.period,
      organization:
        preset && base?.organization === item.organization
          ? preset.organization
          : item.organization,
      role: preset && base?.title === item.title ? preset.role : item.title,
      period: item.period,
      description:
        preset && base?.description === item.description
          ? preset.description
          : item.description,
    };
  });
  return {
    heading,
    intro,
    stations,
    skills: content.skills.map(({ id, category, items }) => ({
      id,
      title: category,
      items: items.map((i) => i.name),
    })),
    awards: content.certifications.map(({ id, title, meta, url }) => ({
      id,
      title,
      meta,
      url,
    })),
  };
}
export type SkyProfile = ReturnType<typeof buildSkyProfile>;
