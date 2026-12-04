"use client";

import type { CSSProperties, PointerEvent } from "react";
import Image from "next/image";
import type { IconType } from "react-icons";
import { FaDatabase, FaPenRuler } from "react-icons/fa6";
import {
  SiClaudecode,
  SiCursor,
  SiModelcontextprotocol,
  SiVmware,
} from "react-icons/si";
import { TbBraces, TbBrandOpenai, TbSparkles } from "react-icons/tb";

import { AnimatedReveal } from "@/components/ui/AnimatedReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PortfolioContent } from "@/lib/cms/types";

/**
 * Fallback icon components only for skills without a local SVG/PNG asset in
 * `public/tech-icons/`, keeping the client bundle lean.
 */
const techIcons: Record<string, IconType> = {
  SQL: FaDatabase,
  "Axure RP": FaPenRuler,
  VMware: SiVmware,
  Cursor: SiCursor,
  Codex: TbBrandOpenai,
  "Claude Code": SiClaudecode,
  MCP: SiModelcontextprotocol,
  Rules: TbBraces,
  Skills: TbSparkles,
};

const techLogoPaths: Record<string, string> = {
  JavaScript: "/tech-icons/javascript.svg",
  TypeScript: "/tech-icons/typescript.svg",
  Python: "/tech-icons/python.svg",
  Java: "/tech-icons/java.svg",
  "C++": "/tech-icons/cplusplus.svg",
  PHP: "/tech-icons/php.svg",
  React: "/tech-icons/react.svg",
  "Next.js": "/tech-icons/nextjs.svg",
  "Tailwind CSS": "/tech-icons/tailwindcss.svg",
  "Material UI": "/tech-icons/materialui.svg",
  Redux: "/tech-icons/redux.svg",
  "React Native": "/tech-icons/react.svg",
  Expo: "/tech-icons/expo.svg",
  Ionic: "/tech-icons/ionic.svg",
  "Node.js": "/tech-icons/nodejs.svg",
  NestJS: "/tech-icons/nestjs.svg",
  Laravel: "/tech-icons/laravel.svg",
  FastAPI: "/tech-icons/fastapi.svg",
  PostgreSQL: "/tech-icons/postgresql.svg",
  MySQL: "/tech-icons/mysql.svg",
  SQLite: "/tech-icons/sqlite.svg",
  "Oracle Cloud": "/tech-icons/oracle.svg",
  "Cloud Vision": "/tech-icons/googlecloud.svg",
  pandas: "/tech-icons/pandas.svg",
  NumPy: "/tech-icons/numpy.svg",
  "scikit-learn": "/tech-icons/scikitlearn.svg",
  Git: "/tech-icons/git.svg",
  Figma: "/tech-icons/figma.svg",
  Docker: "/tech-icons/docker.svg",
  Postman: "/tech-icons/postman.svg",
  "VS Code": "/tech-icons/vscode.svg",
  CodeBuddy: "/tech-icons/codebuddy.png",
};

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
    chipMin: "150px",
  },
  Mobile: {
    cardClassName: "stack-row--mobile",
    chipMin: "132px",
  },
  Backend: {
    cardClassName: "stack-row--backend",
    chipMin: "140px",
  },
  "Data & Cloud": {
    cardClassName: "stack-row--data",
    chipMin: "144px",
  },
  Workflow: {
    cardClassName: "stack-row--workflow",
    chipMin: "138px",
  },
  "AI-assisted Engineering": {
    cardClassName: "stack-row--ai",
    chipMin: "136px",
  },
};

function isLightHexColor(hex: string): boolean {
  const clean = hex.trim().replace(/^#/, "");
  const normalized =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return false;
  const r = Number.parseInt(normalized.slice(0, 2), 16) / 255;
  const g = Number.parseInt(normalized.slice(2, 4), 16) / 255;
  const b = Number.parseInt(normalized.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.56;
}

export function TechStack({
  techStack,
}: {
  techStack: PortfolioContent["skills"];
}) {
  const sortedGroups = [...techStack].sort((a, b) => a.order - b.order);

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
                      item={item}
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

function TechIcon({
  item,
}: {
  item: PortfolioContent["skills"][number]["items"][number];
}) {
  const Icon = techIcons[item.name] ?? TbSparkles;
  const logoPath = techLogoPaths[item.name];
  const needsDarkLogoBackground = !logoPath && isLightHexColor(item.color);

  return (
    <span className="stack-icon">
      <span
        className={`si-logo${logoPath ? " has-image" : ""}${needsDarkLogoBackground ? " is-dark-chip" : ""}`}
        style={
          {
            "--c": item.color,
            "--logo-bg": needsDarkLogoBackground ? "#141513" : undefined,
            color: item.color,
          } as CSSProperties
        }
        aria-hidden="true"
      >
        {logoPath ? (
          <Image src={logoPath} alt="" width={22} height={22} />
        ) : (
          <Icon />
        )}
      </span>
      {item.name}
    </span>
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
