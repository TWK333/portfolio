import { defaultPortfolioContent } from "./defaults";
import previousProjects from "./previous-project-copy.json";
import type { PortfolioContent } from "./types";

// Extend the previous three-project catalogue until the next CMS save.
// A versioned save is authoritative, including deliberate deletions.
export function refreshCopy(
  content: PortfolioContent,
  projectSeedVersion = 1,
): PortfolioContent {
  const projects = content.projects;
  const wren = defaultPortfolioContent.projects.find((p) => p.id === "project-6");
  const includeWren =
    projectSeedVersion < 2 &&
    wren &&
    projects.length === previousProjects.length &&
    previousProjects.every((old) => projects.some((p) => p.id === old.id)) &&
    !projects.some((p) => p.title.trim().toLowerCase() === "wren");
  const catalogue = includeWren
    ? [
        ...projects,
        { ...structuredClone(wren), order: Math.max(...projects.map((p) => p.order)) + 1 },
      ]
    : projects;
  return {
    ...content,
    projects: catalogue.map((project) => {
      const previous = previousProjects.find((p) => p.id === project.id);
      const current = defaultPortfolioContent.projects.find(
        (p) => p.id === project.id && p.label === project.label,
      );
      if (!previous || !current) return project;
      return {
        ...project,
        description: project.description === previous.description
          ? current.description
          : project.description,
        details: project.details?.map((section) => {
          const index = previous.details.findIndex(
            (old) => old.heading === section.heading && old.body === section.body,
          );
          const updated = current.details?.[index];
          return updated ? { ...updated } : section;
        }),
      };
    }),
    certifications: content.certifications.map((award) =>
      award.title === "Meta: Discovering AI — Unlocking the Future" &&
      award.url?.includes("17FGUgu1qlBiZogwfODPOzfzZtHomtnfh")
        ? { ...award, url: "" }
        : award,
    ),
  };
}
