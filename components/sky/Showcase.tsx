"use client";

import { TechIcon } from "@/components/ui/TechIcon";

import { WARDROBE_COVER } from "@/lib/cms/covers";
import Image from "next/image";
import { useRef, useState } from "react";
import type { SkyProject } from "@/lib/sky/data";
import { PortfolioPrint } from "./Artwork";
import { DetailsDialog, type DetailsDialogHandle } from "./DetailsDialog";

const lift = "translate(-13%,-12%) rotate(-17deg) rotateY(32deg) scale(.96)";
const flip = [
  { transform: "rotate(-4deg)", zIndex: 4 },
  { transform: lift, zIndex: 4, offset: 0.45 },
  { transform: lift, zIndex: 0, offset: 0.46 },
  { transform: "translate(5%,-5%) rotate(10deg) scale(.945)", zIndex: 1 },
];

function Cover({
  project,
  name,
  active,
}: {
  project: SkyProject;
  name: string;
  active: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = [project.image, project.fallbackImage].find(
    (url) => url && !failed.includes(url),
  );
  if (project.animatedCover || (!src && project.portfolioArtwork))
    return <PortfolioPrint name={name} />;
  if (src)
    return (
      <Image
        src={src}
        key={src}
        onError={() => setFailed((previous) => [...previous, src])}
        className={
          src === "/projects/wat2wear.png" ? "wardrobe-cover" : undefined
        }
        alt=""
        loading="lazy"
        decoding="async"
        fetchPriority={active ? "auto" : "low"}
        width={1920}
        height={1080}
        draggable={false}
        sizes="(max-width: 740px) 82vw, (min-width: 1800px) 800px, 45vw"
        unoptimized={src !== WARDROBE_COVER && !src.startsWith("/api/media/")}
      />
    );
  return (
    <div
      className="plain-cover"
      style={{
        backgroundImage:
          "linear-gradient(135deg," + project.colors.join(",") + ")",
      }}
    >
      {project.short}
    </div>
  );
}

export function Showcase({
  projects,
  name,
}: {
  projects: SkyProject[];
  name: string;
}) {
  const [current, setCurrent] = useState(0);
  const stack = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const dialog = useRef<DetailsDialogHandle>(null);
  const n = projects.length;
  const project = projects[current];
  const [title, subtitle] = project.title.split(/ · (.+)/);
  function turn(direction: number) {
    if (n < 2) return;
    const next = (current + direction + n) % n;
    const cards = stack.current?.children;
    if (cards && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const card of cards) card.getAnimations().forEach((a) => a.cancel());
      cards[direction > 0 ? current : next].animate(flip, {
        duration: 560,
        easing: "cubic-bezier(.32,0,.22,1)",
        direction: direction > 0 ? "normal" : "reverse",
      });
    }
    setCurrent(next);
  }
  function open() {
    dialog.current?.open();
  }
  return (
    <>
      <section id="projects" className="chapter">
        <div className="work-heading row">
          <h2>Selected work</h2>
          <svg className="flower" viewBox="0 0 100 100" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="17">
              <path d="M50 1v98M1 50h98M15 15l70 70M85 15 15 85" />
            </g>
          </svg>
        </div>
        <div
          className="showcase"
          role="group"
          aria-roledescription="carousel"
          aria-label="Selected work"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              turn(e.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          <div
            className="stack"
            ref={stack}
            aria-hidden="true"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerCancel={() => {
              start.current = null;
            }}
            onPointerUp={(e) => {
              if (!e.isPrimary || start.current === null) return;
              const travel = e.clientX - start.current;
              start.current = null;
              if (Math.abs(travel) > 28) turn(travel > 0 ? -1 : 1);
              else open();
            }}
          >
            {projects.map((item, i) => (
              <figure
                key={item.id}
                className="print"
                data-order={(i - current + n) % n}
              >
                <Cover project={item} name={name} active={i === current} />
              </figure>
            ))}
          </div>
          <div className="work-copy">
            {n > 1 && (
              <div className="controls row">
                <button
                  className="round prev"
                  aria-label="Previous project"
                  onClick={() => turn(-1)}
                >
                  <svg width="25" height="25" style={{ rotate: "180deg" }}>
                    <use href="#arrow" />
                  </svg>
                </button>
                <span className="position">
                  {String(current + 1).padStart(2, "0")} /{" "}
                  {String(n).padStart(2, "0")}
                </span>
                <button
                  className="round next"
                  aria-label="Next project"
                  onClick={() => turn(1)}
                >
                  <svg width="25" height="25">
                    <use href="#arrow" />
                  </svg>
                </button>
              </div>
            )}
            <div
              className="alternatives"
              aria-live="polite"
              aria-atomic="true"
              id="project"
            >
              {projects.map((item, i) => (
                <div className="entry-copy" key={item.id} inert={i !== current}>
                  <h3>{item.short}</h3>
                  <p>{item.summary}</p>
                </div>
              ))}
            </div>
            <button
              className="under"
              id="detail"
              onClick={open}
              aria-haspopup="dialog"
            >
              Project details <span>+</span>
            </button>
          </div>
        </div>
      </section>
      <DetailsDialog
        ref={dialog}
        id="project-title"
        title={title}
        subtitle={subtitle}
        closeLabel="Close project"
      >
        {project.sections.length ? (
          project.sections.map(([heading, ...paragraphs], index) => (
            <div key={index}>
              <h4>{heading}</h4>
              {paragraphs.map((text, i) => (
                <p key={i} style={{ whiteSpace: "pre-line" }}>
                  {text}
                </p>
              ))}
            </div>
          ))
        ) : (
          <p>{project.summary}</p>
        )}
        {project.stack.length > 0 && (
          <>
            <h4>Built with</h4>
            <ul className="tech-stickers">
              {project.stack.map((name, index) => (
                <li key={index}>
                  <TechIcon name={name} />
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="case-links">
          {[
            ["Live site", project.live],
            ["GitHub", project.github],
          ].map(
            ([label, url]) =>
              url && (
                <a
                  className="under"
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener"
                >
                  {label}
                  <svg width="19" height="19">
                    <use href="#out" />
                  </svg>
                </a>
              ),
          )}
        </div>
      </DetailsDialog>
    </>
  );
}
