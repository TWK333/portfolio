import type { CSSProperties } from "react";

import { AnimatedReveal } from "@/components/ui/AnimatedReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PortfolioContent } from "@/lib/cms/types";

export function Journey({
  experience,
  education,
}: {
  experience: PortfolioContent["experience"];
  education: PortfolioContent["education"];
}) {
  const sortedExperience = [...experience].sort((a, b) => a.order - b.order);
  const sortedEducation = [...education]
    .sort((a, b) => a.order - b.order)
    .map((item) => ({
      ...item,
      type: "Education",
      highlights: [] as string[],
      glow: "",
    }));

  const items = [...sortedExperience, ...sortedEducation];

  return (
    <section
      className="section container"
      id="work"
      aria-labelledby="journey-title"
    >
      <div className="split">
        <SectionHeading
          eyebrow="Career / Education"
          title="Journey"
          headingId="journey-title"
          className="section-heading"
        />

        <div className="timeline">
          {items.map((item) => (
            <AnimatedReveal
              as="article"
              className="time-card"
              key={item.id}
              style={
                item.glow
                  ? ({ "--glow": item.glow } as CSSProperties)
                  : undefined
              }
            >
              <div className="time-top">
                <span className="type">{item.type}</span>
                <span className="period">{item.period}</span>
              </div>
              <h3>
                <span className="role-title">{item.title}</span>
                <span className="organization-title">{item.organization}</span>
              </h3>
              <p>{item.description}</p>
              {item.highlights.length > 0 ? (
                <ul>
                  {item.highlights.map((highlight, index) => (
                    <li key={`${item.id}-highlight-${index}`}>{highlight}</li>
                  ))}
                </ul>
              ) : null}
            </AnimatedReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
