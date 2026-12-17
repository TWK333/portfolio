"use client";

import { ordered } from "@/lib/cms/presentation";
import type { CSSProperties, PointerEvent } from "react";
import { TechIcon } from "@/components/ui/TechIcon";
import { AnimatedReveal } from "@/components/ui/AnimatedReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PortfolioContent } from "@/lib/cms/types";

const techGroupStyles: Record<
  string,
  { cardClassName: string; chipMin?: string }
> = {
  Languages: {
    cardClassName: "stack-row--languages",
    chipMin: "142px",
  },
  Frontend: {
    cardClassName: "stack-row--frontend",
    chipMin: "140px",
  },
  Mobile: {
    cardClassName: "stack-row--mobile",
    chipMin: "132px",
  },
  Backend: {
    cardClassName: "stack-row--backend",
    chipMin: "144px",
  },
  "Backend & Databases": {
    cardClassName: "stack-row--backend",
    chipMin: "144px",
  },
  "Data & Cloud": {
    cardClassName: "stack-row--data",
    chipMin: "144px",
  },
  "Cloud & DevOps": {
    cardClassName: "stack-row--data",
    chipMin: "148px",
  },
  Workflow: {
    cardClassName: "stack-row--workflow",
    chipMin: "138px",
  },
  "Engineering & Tools": {
    cardClassName: "stack-row--workflow",
    chipMin: "138px",
  },
  "AI-assisted Engineering": {
    cardClassName: "stack-row--ai",
    chipMin: "140px",
  },
  "AI & Agentic Engineering": {
    cardClassName: "stack-row--ai",
    chipMin: "140px",
  },
};

export function TechStack({
  techStack,
}: {
  techStack: PortfolioContent["skills"];
}) {
  const sortedGroups = ordered(techStack);

  return (
    <section
      className="section container"
      id="skills"
      aria-labelledby="skills-title"
    >
      <SectionHeading
        eyebrow="Tech Stack"
        title="Technologies I work with."
        headingId="skills-title"
        className="stack-heading"
      />

      <div className="stack-lab">
        <div className="stack-wall">
          {sortedGroups.map((group) => {
            const preset = techGroupStyles[group.category];
            return (
              <AnimatedReveal
                className={`stack-row ${preset?.cardClassName ?? ""}`.trim()}
                key={group.id}
                onPointerMove={handleStackRowPointerMove}
                onPointerLeave={handleStackRowPointerLeave}
                style={
                  {
                    ...(preset
                      ? {}
                      : group.items[0]?.color
                        ? { "--accent": group.items[0].color }
                        : {}),
                    "--chip-min": preset?.chipMin ?? "144px",
                  } as CSSProperties
                }
              >
                <div className="stack-row-glow" aria-hidden="true" />
                <div className="stack-row-title">
                  <b>{group.category}</b>
                  <span>{group.subtitle}</span>
                  {group.note ? <p className="ai-note">{group.note}</p> : null}
                </div>
                <div className="stack-icons">
                  {group.items.map((item, index) => (
                    <TechIcon
                      name={item.name}
                      color={item.color}
                      classic
                      key={`${group.id}-${item.name}-${index}`}
                    />
                  ))}
                </div>
              </AnimatedReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function handleStackRowPointerMove(event: PointerEvent<HTMLDivElement>) {
  const { currentTarget, clientX, clientY } = event;
  const bounds = currentTarget.getBoundingClientRect();

  currentTarget.style.setProperty("--mx", `${clientX - bounds.left}px`);
  currentTarget.style.setProperty("--my", `${clientY - bounds.top}px`);
  currentTarget.style.setProperty("--glow-opacity", "1");
}

function handleStackRowPointerLeave(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.setProperty("--glow-opacity", "0");
}
