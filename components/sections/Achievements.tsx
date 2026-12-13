import { ordered } from "@/lib/cms/presentation";
import { FiArrowUpRight } from "react-icons/fi";

import { AnimatedReveal } from "@/components/ui/AnimatedReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PortfolioContent } from "@/lib/cms/types";

export function Achievements({
  achievements,
}: {
  achievements: PortfolioContent["certifications"];
}) {
  const sortedAchievements = ordered(achievements);

  return (
    <section
      className="section container"
      id="achievements"
      aria-labelledby="achievements-title"
    >
      <div className="split">
        <SectionHeading
          eyebrow="Achievements"
          title="Recognition"
          headingId="achievements-title"
          className="section-heading"
        />
        <AnimatedReveal className="cert-list">
          {sortedAchievements.map((achievement, index) => {
            const content = (
              <>
                <span className="cert-no">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <b>{achievement.title}</b>
                <span className="cert-meta">
                  <span>{achievement.meta}</span>
                  {achievement.url ? (
                    <FiArrowUpRight className="cert-arrow" aria-hidden="true" />
                  ) : null}
                </span>
              </>
            );

            if (!achievement.url) {
              return (
                <div className="cert-row" key={achievement.id}>
                  {content}
                </div>
              );
            }

            return (
              <a
                className="cert-row"
                href={achievement.url}
                target="_blank"
                rel="noreferrer"
                key={achievement.id}
                aria-label={`View ${achievement.title} certificate`}
              >
                {content}
              </a>
            );
          })}
        </AnimatedReveal>
      </div>
    </section>
  );
}
