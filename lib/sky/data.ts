import { PORTFOLIO_COVER, WARDROBE_COVER } from "@/lib/cms/covers";
import { ordered } from "@/lib/cms/presentation";
import type { EducationItem, ExperienceItem, PortfolioContent, ProjectItem } from "@/lib/cms/types";
import { defaultPortfolioContent as defaults } from "@/lib/cms/defaults";
import { journeyCopy } from "./copy";

const artwork: Record<string, string> = {
  WARDROBE: WARDROBE_COVER,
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
    const useDefault = original && (original.description === p.description || legacy);
    const details = p.details ?? (useDefault ? original.details : undefined);
    const image = p.images[0];
    const animatedCover =
      label === "PORTFOLIO" && (!image || image === PORTFOLIO_COVER);
    const short = legacy ? "Portfolio OS" :
      label === "WARDROBE" && original?.title === p.title ? "Wat2Wear" : p.title;
    return {
      id: p.id,
      title: legacy ? short : p.title,
      short,
      summary: legacy && original ? original.description : p.description,
      sections: (details ?? []).map(({ heading, body }) => [
        heading, ...body.split(/\n\s*\n/),
      ]),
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
  const intro =
    "I’m a software engineer who tends to notice the workarounds people get used to. I like figuring out why they’re needed in the first place. Sometimes a small change to the code is enough. Other times, it’s a chance to experiment with AI or automation. The most satisfying part is seeing someone leave the workaround behind.";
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
          : intro,
  };
}

export function buildSkyProfile(content: PortfolioContent) {
  const { title: heading, body: intro } = buildSkyAbout(content);
  const timeline: (ExperienceItem | EducationItem)[] = [
    ...content.education.slice().reverse(),
    ...content.experience.slice().reverse(),
  ];
  const stations = timeline.map((item) => {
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
      highlights: "highlights" in item ? item.highlights : [],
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
      items,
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
