import { defaultPortfolioContent } from "./defaults";
import previousProjects from "./previous-project-copy.json";
import type { PortfolioContent } from "./types";

// Refresh only unchanged seed copy when reading an existing CMS installation.
export function refreshCopy(content: PortfolioContent): PortfolioContent {
  return {
    ...content,
    projects: content.projects.map((project) => {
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
