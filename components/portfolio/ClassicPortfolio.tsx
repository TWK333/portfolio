import { portfolioLinks } from "@/lib/cms/presentation";
import { Achievements } from "@/components/sections/Achievements";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
import { Projects } from "@/components/sections/Projects";
import { TechStack } from "@/components/sections/TechStack";
import { MotionController } from "@/components/ui/MotionController";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SiteHeader } from "@/components/ui/SiteHeader";
import type { PortfolioContent } from "@/lib/cms/types";
import type { SiteSettings } from "@/lib/settings/types";

export function ClassicPortfolio({
  content,
  settings,
  isAdminPreview,
}: {
  content: PortfolioContent;
  settings: SiteSettings;
  isAdminPreview: boolean;
}) {
  const { resumeUrl, github, linkedin } = portfolioLinks(content, settings);
  const hero = { ...content.hero, resumeUrl };
  const contact = { ...content.contact, github, linkedin };

  return (
    <div className={isAdminPreview ? "admin-preview" : undefined}>
      {!isAdminPreview ? <MotionController /> : null}
      <div className="progress-bar" aria-hidden="true" />
      <div className="orb" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <SiteHeader brandName={hero.name} logoUrl={settings.logoUrl} />
      <main>
        <Hero data={hero} />
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            ENGINEER · ARCHITECT · BUILD · REFINE · SHIP · ENGINEER · ARCHITECT
            · BUILD · REFINE · SHIP ·
          </div>
        </div>
        <Journey
          experience={content.experience}
          education={content.education}
        />
        <Projects projects={content.projects} />
        <TechStack techStack={content.skills} />
        <Achievements achievements={content.certifications} />
        <Contact data={contact} extraSocial={settings.social} />
      </main>
      <SiteFooter brandName={hero.name} />
    </div>
  );
}
