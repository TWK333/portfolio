import { FiArrowUpRight } from "react-icons/fi";

import { ProjectCover } from "@/components/sections/ProjectCover";
import { AnimatedReveal } from "@/components/ui/AnimatedReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PortfolioContent } from "@/lib/cms/types";

export function Projects({
  projects,
}: {
  projects: PortfolioContent["projects"];
}) {
  const sortedProjects = [...projects].sort((a, b) => a.order - b.order);

  return (
    <section
      className="section container"
      id="projects"
      aria-labelledby="projects-title"
    >
      <SectionHeading
        eyebrow="Projects"
        title="Things I’ve built."
        headingId="projects-title"
        description="A selection of projects I’ve designed and developed across web, mobile, backend, cloud and machine learning."
        className="projects-heading"
      />

      <div className="project-grid">
        {sortedProjects.map((project, index) => (
          <AnimatedReveal
            as="article"
            className={project.featured ? "project featured" : "project"}
            key={project.id}
          >
            <ProjectCover
              coverA={project.coverA}
              coverB={project.coverB}
              images={project.images}
              index={index}
              label={project.label}
              title={project.title}
            />
            <div className="project-body">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div
                className="tags"
                aria-label={`${project.title} technologies`}
              >
                {project.techStack.map((tag, tagIndex) => (
                  <span
                    className="tag"
                    key={`${project.id}-${tag}-${tagIndex}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {project.githubUrl || project.liveUrl ? (
                <div className="project-actions">
                  {project.liveUrl ? (
                    <a
                      className="primary-link"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Live site</span>
                      <FiArrowUpRight aria-hidden="true" />
                    </a>
                  ) : null}
                  {project.githubUrl ? (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer">
                      <span>GitHub</span>
                      <FiArrowUpRight aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </AnimatedReveal>
        ))}
      </div>
    </section>
  );
}
