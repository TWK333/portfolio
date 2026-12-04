import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { Achievements } from "@/components/sections/Achievements";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
import { Projects } from "@/components/sections/Projects";
import { TechStack } from "@/components/sections/TechStack";
import { MotionController } from "@/components/ui/MotionController";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { getCachedPortfolioContent } from "@/lib/cms/repository";
import { isDatabaseConfigured } from "@/lib/db/mongodb";
import { getCachedSiteSettings } from "@/lib/settings/repository";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ adminPreview?: string }>;
}) {
  const [content, settings, params] = await Promise.all([
    getCachedPortfolioContent(),
    getCachedSiteSettings(),
    searchParams,
  ]);

  const isAdminPreview = params.adminPreview !== undefined;
  const hero = {
    ...content.hero,
    resumeUrl: settings.resumeUrl || content.hero.resumeUrl,
  };
  const contact = {
    ...content.contact,
    github: settings.social.github || content.contact.github,
    linkedin: settings.social.linkedin || content.contact.linkedin,
  };

  return (
    <div className={isAdminPreview ? "admin-preview" : undefined}>
      <AnalyticsTracker enabled={isDatabaseConfigured() && !isAdminPreview} />
      {!isAdminPreview ? <MotionController /> : null}
      <div className="progress-bar" aria-hidden="true" />
      <div className="orb" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <SiteHeader brandName={hero.name} />
      <main>
        <Hero data={hero} />
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            ENGINEER · ARCHITECT · BUILD · REFINE · SHIP · ENGINEER ·
            ARCHITECT · BUILD · REFINE · SHIP ·
          </div>
        </div>
        <Journey experience={content.experience} education={content.education} />
        <Projects projects={content.projects} />
        <TechStack techStack={content.skills} />
        <Achievements achievements={content.certifications} />
        <Contact data={contact} extraSocial={settings.social} />
      </main>
      <SiteFooter brandName={hero.name} />
    </div>
  );
}
