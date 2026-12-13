import type { SiteSettings } from "@/lib/settings/types";
import type { Identified, PortfolioContent } from "./types";

// Repository data is normally ordered. Avoid copying and sorting it again.
export function ordered<T extends Identified>(items: T[]): T[] {
  return items.some((item, i) => i > 0 && item.order < items[i - 1].order)
    ? [...items].sort((a, b) => a.order - b.order)
    : items;
}

export function portfolioLinks(
  content: PortfolioContent,
  settings: SiteSettings,
) {
  const { social } = settings;
  return {
    resumeUrl: settings.resumeUrl || content.hero.resumeUrl,
    github: social.github || content.contact.github,
    linkedin: social.linkedin || content.contact.linkedin,
    x: social.x,
    instagram: social.instagram,
  };
}
