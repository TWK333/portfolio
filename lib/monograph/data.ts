import { WARDROBE_COVER } from "@/lib/cms/covers";
import { ordered, portfolioLinks } from "@/lib/cms/presentation";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioContent,
  ProjectItem,
  SkillGroupItem,
} from "@/lib/cms/types";
import type { SiteSettings } from "@/lib/settings/types";

export type MonographTextSegment = {
  text: string;
  bold?: boolean;
};

export type MonographProofPoint = {
  num: string;
  title: string;
  sub: string;
};

export type MonographStation = {
  id: string;
  period: string;
  role: string;
  organization: string;
  isCurrent: boolean;
  bullets?: MonographTextSegment[][];
  summary?: MonographTextSegment[];
};

export type MonographProjectArtwork = "wardrobe" | "metro" | "blog" | "generic";

export type MonographProject = {
  id: string;
  num: string;
  category: string;
  title: string;
  brief: string;
  description: string;
  points: string[];
  stack: string[];
  artwork: MonographProjectArtwork;
  imageUrl: string;
  githubUrl: string;
  liveUrl: string;
};

export type MonographArtKind =
  | "astrolabe"
  | "planes"
  | "ripples"
  | "streams"
  | "orbital"
  | "compass"
  | "neural";

export type MonographSkillNode = {
  name: string;
  x: number;
  y: number;
  hero?: boolean;
};

export type MonographDomain = {
  id: string;
  num: string;
  art: MonographArtKind;
  title: string;
  note: string;
  wide?: boolean;
  nodes: MonographSkillNode[];
};

export type MonographCertification = {
  id: string;
  num: string;
  issuer: string;
  title: string;
  year: string;
  href: string;
};

export type MonographViewModel = {
  brandName: string;
  nameLeft: string;
  nameRight: string;
  roleCompanyLine: string;
  locationBio: string;
  indexFooterLeft: string;
  resumeUrl: string;
  proofPoints: MonographProofPoint[];
  stations: MonographStation[];
  projects: MonographProject[];
  domains: MonographDomain[];
  totalTools: number;
  certifications: MonographCertification[];
  contact: {
    email: string;
    github: string;
    linkedin: string;
    x: string;
    instagram: string;
  };
};

const CURATED_PROOF_POINTS: MonographProofPoint[] = [
  {
    num: "3.59",
    title: "CGPA · Honours with Merit",
    sub: "B.Sc. (Hons) Software Engineering at UTAR · 3-Time Dean’s List",
  },
  {
    num: "11+",
    title: "End-to-End Projects Built",
    sub: "Spanning web apps, mobile apps, REST APIs, cloud infra & ML",
  },
  {
    num: "7",
    title: "Verified Certifications & Honours",
    sub: "Google UX, Oracle Cloud (OCI), MongoDB RAG, React & Dean’s List",
  },
  {
    num: "1+ Yr",
    title: "Production Engineering",
    sub: "Shipping commercial web, POS & enterprise systems at Tencent & Revnology",
  },
];

const LEGACY_V1_PROOF_VALUES = ["Upper\nSecond", "8", "1+", "11"];

function mapProofPoints(
  raw: PortfolioContent["hero"]["proofPoints"],
): MonographProofPoint[] {
  const isDefaultV1Bootstrap =
    raw.length === LEGACY_V1_PROOF_VALUES.length &&
    raw.every((point, index) => point.value === LEGACY_V1_PROOF_VALUES[index]);

  if (isDefaultV1Bootstrap || raw.length === 0) {
    return CURATED_PROOF_POINTS;
  }

  return raw.map((point) => {
    const cleanNum = point.value.replace(/\s*\n\s*/g, " ").trim();
    const parts = point.label.split(/\s+[—–·]\s+/);
    if (parts.length > 1) {
      return {
        num: cleanNum,
        title: parts[0]?.trim() || point.label,
        sub: parts.slice(1).join(" · ").trim(),
      };
    }
    return {
      num: cleanNum,
      title: point.label,
      sub: "",
    };
  });
}

function isUnmodifiedTencentExperience(item: ExperienceItem): boolean {
  return (
    /tencent/i.test(item.organization) &&
    item.highlights.some((line) => /50,000\+|Taro 3/i.test(line))
  );
}

function isUnmodifiedRevnologyExperience(item: ExperienceItem): boolean {
  return (
    /revnology/i.test(item.organization) &&
    item.highlights.some((line) => /150 commits|SST/i.test(line))
  );
}

function mapExperienceStation(
  item: ExperienceItem,
  index: number,
): MonographStation {
  const isCurrent =
    index === 0 ||
    /present|current/i.test(item.period) ||
    /current/i.test(item.type);

  if (isUnmodifiedTencentExperience(item)) {
    return {
      id: item.id,
      period: item.period,
      role: item.title,
      organization: item.organization,
      isCurrent,
      bullets: [
        [
          {
            text: "Built real-time analytics dashboards and multi-game comparison modules using ",
          },
          { text: "React, TypeScript & ECharts", bold: true },
          { text: "." },
        ],
        [
          { text: "Refactored shared " },
          { text: "React & Taro 3", bold: true },
          { text: " architecture across " },
          { text: "20+ ranking pages", bold: true },
          {
            text: " with URL state sync, cutting recurring rollout work by ",
          },
          { text: "~70%", bold: true },
          { text: "." },
        ],
        [
          { text: "Developed " },
          { text: "Vue 3 RAG", bold: true },
          {
            text: " knowledge-base interfaces with streaming AI chat alongside ",
          },
          { text: "Go (Gin)", bold: true },
          {
            text: " microservices and BigQuery/MySQL data layers.",
          },
        ],
      ],
    };
  }

  if (isUnmodifiedRevnologyExperience(item)) {
    return {
      id: item.id,
      period: item.period,
      role: item.title,
      organization: item.organization,
      isCurrent,
      bullets: [
        [
          { text: "Implemented real-time POS order locking with " },
          { text: "NestJS, WebSockets & Redis", bold: true },
          {
            text: " distributed locks to prevent concurrent tablet checkout conflicts.",
          },
        ],
        [
          { text: "Built a bidirectional " },
          { text: "SST tax pricing module", bold: true },
          {
            text: " across Dine-In, Takeaway, and Drive-Thru flows for ",
          },
          { text: "100+ merchant outlets", bold: true },
          { text: "." },
        ],
        [
          { text: "Delivered full-stack features across " },
          { text: "NestJS, Next.js & React Native", bold: true },
          { text: " through " },
          { text: "3 production releases", bold: true },
          {
            text: ", authoring technical specs and resolving hotfixes.",
          },
        ],
      ],
    };
  }

  if (item.highlights.length > 0) {
    return {
      id: item.id,
      period: item.period,
      role: item.title,
      organization: item.organization,
      isCurrent,
      bullets: item.highlights
        .slice(0, 3)
        .map((line) => [{ text: line }]),
    };
  }

  return {
    id: item.id,
    period: item.period,
    role: item.title,
    organization: item.organization,
    isCurrent,
    summary: [{ text: item.description }],
  };
}

function mapEducationStation(item: EducationItem): MonographStation {
  if (/software engineering/i.test(item.title) && /3\.59/.test(item.description)) {
    return {
      id: item.id,
      period: item.period,
      role: "B.Sc. Software Engineering (Honours)",
      organization: item.organization,
      isCurrent: false,
      summary: [
        { text: "Graduated " },
        { text: "Honours with Merit — CGPA 3.59 / 4.00", bold: true },
        { text: ". Recognized as a " },
        { text: "3-Time Dean’s List Recipient", bold: true },
        { text: " (Jun 2025, Jan 2024, May 2023)." },
      ],
    };
  }

  if (/foundation in arts/i.test(item.title) && /3\.36/.test(item.description)) {
    return {
      id: item.id,
      period: item.period,
      role: "Foundation in Arts",
      organization: "UTAR · Management & Accountancy",
      isCurrent: false,
      summary: [
        {
          text: "Management and Accountancy stream at Sungai Long campus — ",
        },
        { text: "CGPA 3.36 / 4.00", bold: true },
        { text: "." },
      ],
    };
  }

  return {
    id: item.id,
    period: item.period,
    role: item.title,
    organization: item.organization,
    isCurrent: false,
    summary: [{ text: item.description }],
  };
}

type ProjectPreset = {
  category: string;
  artwork: MonographProjectArtwork;
  brief: string;
  points: string[];
};

const PROJECT_PRESETS: Record<string, ProjectPreset> = {
  portfolio: {
    category: "Full-Stack Web · Custom CMS",
    artwork: "generic",
    brief:
      "I built a custom CMS to publish projects, switch site designs, and track which sections visitors explore.",
    points: [
      "The admin editor saves content to MongoDB and shows the result in desktop, tablet, and mobile previews.",
      "A media library and contact inbox keep uploaded assets and visitor messages in the same dashboard.",
      "The analytics view tracks unique and returning visitors, daily traffic, and views by section.",
      "V2 pairs a scroll-responsive WebGL landscape with a draggable Three.js badge that simulates cord tension.",
    ],
  },
  wardrobe: {
    category: "AI Mobile · Computer Vision",
    artwork: "wardrobe",
    brief:
      "AI wardrobe app with Google Cloud Vision tagging, Rembg background stripping, Reanimated outfit collage canvas, and Dockerized NestJS on OCI.",
    points: [
      "Automated garment background removal and multi-attribute tagging pipeline combining Python (Rembg) with Google Cloud Vision.",
      "Interactive gesture-driven outfit collage canvas built with Expo and React Native Reanimated.",
      "Dockerized NestJS + PostgreSQL backend deployed on Oracle Cloud Infrastructure (OCI) with Open-Meteo weather forecasts and OneSignal push notifications.",
    ],
  },
  metro: {
    category: "Spatial Transit · Real-Time Web",
    artwork: "metro",
    brief:
      "Real-time transit movement tracking, instant station lookup, and live route visibility engineered with FastAPI and lightweight client rendering.",
    points: [
      "Python and FastAPI backend serving route calculation, live line movement coordinates, and station search endpoints.",
      "Lightweight JavaScript and HTML/CSS transit map interface focused on fast station lookup and clear corridor status.",
      "Relational SQLite schema storing line topology, station connections, and schedule intervals.",
    ],
  },
  blog: {
    category: "Server-Rendered · Editorial CMS",
    artwork: "blog",
    brief:
      "Server-rendered publishing platform featuring structured authoring flows, responsive layout craft, and clean relational content storage.",
    points: [
      "Server-rendered Laravel MVC architecture handling article authoring, publication workflows, and clean semantic routing.",
      "Responsive reading and editorial layouts styled with Tailwind CSS across desktop and mobile screens.",
      "Normalized MySQL database schema managing articles, authors, categories, and publishing states.",
    ],
  },
};

function resolveProjectPresetKey(item: ProjectItem): string | null {
  const haystack = `${item.label} ${item.title}`.toLowerCase();
  if (item.label.toLowerCase() === "portfolio") return "portfolio";
  if (/wardrobe|wat2wear/.test(haystack)) return "wardrobe";
  if (/metro|transit/.test(haystack)) return "metro";
  if (/blog|highblog/.test(haystack)) return "blog";
  return null;
}

function mapProjects(items: ProjectItem[]): MonographProject[] {
  const sorted = ordered(items);

  return sorted.map((item, index) => {
    const num = String(index + 1).padStart(2, "0");
    const presetKey = resolveProjectPresetKey(item);
    const preset = presetKey ? PROJECT_PRESETS[presetKey] : undefined;
    const stack = item.techStack.length > 0 ? item.techStack : ["TypeScript"];

    return {
      id: item.id,
      num,
      category: preset?.category ?? item.label,
      title: item.title,
      brief: preset?.brief ?? item.description,
      description: item.description,
      points: preset?.points ?? [],
      stack,
      artwork: preset?.artwork ?? "generic",
      imageUrl: item.images[0] || (presetKey === "wardrobe" ? WARDROBE_COVER : ""),
      githubUrl: item.githubUrl,
      liveUrl: item.liveUrl,
    };
  });
}

type DomainPreset = {
  art: MonographArtKind;
  displayTitle: string;
  defaultNote: string;
  wide?: boolean;
  coords: Record<string, { x: number; y: number; hero?: boolean }>;
  preferredOrder: string[];
};

const DOMAIN_PRESETS: Record<string, DomainPreset> = {
  languages: {
    art: "astrolabe",
    displayTitle: "Languages",
    defaultNote:
      "Typed systems across web, backend microservices, scripting, and relational query engines.",
    preferredOrder: [
      "TypeScript",
      "Go (Golang)",
      "Python",
      "JavaScript",
      "SQL",
      "Java",
      "HTML5",
      "CSS3/SCSS",
      "PHP",
    ],
    coords: {
      TypeScript: { x: 10, y: 22, hero: true },
      "Go (Golang)": { x: 42, y: 16, hero: true },
      Python: { x: 74, y: 28, hero: true },
      JavaScript: { x: 8, y: 50 },
      SQL: { x: 40, y: 46 },
      Java: { x: 70, y: 53 },
      HTML5: { x: 14, y: 77 },
      "CSS3/SCSS": { x: 44, y: 80 },
      PHP: { x: 75, y: 75 },
    },
  },
  frontend: {
    art: "planes",
    displayTitle: "Frontend",
    defaultNote:
      "High-craft component architectures, real-time analytics visualizations, and modern bundler pipelines.",
    preferredOrder: [
      "React",
      "Next.js",
      "UmiJS",
      "Vue 3",
      "Tailwind CSS",
      "ECharts",
      "Redux Toolkit",
      "WebSockets",
      "Ant Design",
      "Tea-Design",
      "Rspack",
      "Webpack",
    ],
    coords: {
      React: { x: 11, y: 17, hero: true },
      "Next.js": { x: 43, y: 14, hero: true },
      UmiJS: { x: 74, y: 20 },
      "Vue 3": { x: 17, y: 39, hero: true },
      "Tailwind CSS": { x: 46, y: 37 },
      ECharts: { x: 76, y: 43 },
      "Redux Toolkit": { x: 9, y: 62 },
      WebSockets: { x: 42, y: 60 },
      "Ant Design": { x: 72, y: 66 },
      "Tea-Design": { x: 18, y: 84 },
      Rspack: { x: 48, y: 85 },
      Webpack: { x: 74, y: 84 },
    },
  },
  mobile: {
    art: "ripples",
    displayTitle: "Mobile",
    defaultNote:
      "Cross-platform mobile apps, gesture-driven canvases, and multi-channel mini-program surfaces.",
    preferredOrder: ["React Native", "Expo", "Taro"],
    coords: {
      "React Native": { x: 14, y: 33, hero: true },
      Expo: { x: 62, y: 28, hero: true },
      Taro: { x: 42, y: 69, hero: true },
    },
  },
  backend: {
    art: "streams",
    displayTitle: "Backend & Data",
    defaultNote:
      "Concurrent API services, distributed Redis locks, relational schemas, and analytical BigQuery warehousing.",
    preferredOrder: [
      "Node.js",
      "NestJS",
      "Gin",
      "FastAPI",
      "PostgreSQL",
      "Redis",
      "MySQL",
      "Google BigQuery",
      "TypeORM",
    ],
    coords: {
      "Node.js": { x: 11, y: 20, hero: true },
      NestJS: { x: 44, y: 17, hero: true },
      Gin: { x: 75, y: 25 },
      FastAPI: { x: 10, y: 48 },
      PostgreSQL: { x: 40, y: 47, hero: true },
      Redis: { x: 74, y: 51 },
      MySQL: { x: 14, y: 77 },
      "Google BigQuery": { x: 40, y: 79 },
      TypeORM: { x: 74, y: 76 },
    },
  },
  cloud: {
    art: "orbital",
    displayTitle: "Cloud & DevOps",
    defaultNote:
      "Containerized production workloads, cloud object storage, Linux server hardening, and CI/CD pipelines.",
    preferredOrder: [
      "Oracle Cloud (OCI)",
      "Google Cloud",
      "Docker",
      "Linux/Ubuntu",
      "AWS S3",
      "CI/CD",
    ],
    coords: {
      "Oracle Cloud (OCI)": { x: 10, y: 24, hero: true },
      "Google Cloud": { x: 58, y: 22, hero: true },
      Docker: { x: 40, y: 49, hero: true },
      "Linux/Ubuntu": { x: 12, y: 74 },
      "AWS S3": { x: 46, y: 80 },
      "CI/CD": { x: 74, y: 72 },
    },
  },
  engineering: {
    art: "compass",
    displayTitle: "Engineering",
    defaultNote:
      "Disciplined Git release workflows, API design, Figma-to-code fidelity, and agile iteration.",
    preferredOrder: [
      "Git",
      "GitHub",
      "GitLab",
      "RESTful APIs",
      "Figma",
      "Postman",
      "VS Code",
      "Agile/Scrum",
    ],
    coords: {
      Git: { x: 14, y: 20, hero: true },
      GitHub: { x: 44, y: 16 },
      GitLab: { x: 74, y: 22 },
      "RESTful APIs": { x: 14, y: 49, hero: true },
      Figma: { x: 60, y: 48, hero: true },
      Postman: { x: 14, y: 78 },
      "VS Code": { x: 44, y: 82 },
      "Agile/Scrum": { x: 70, y: 76 },
    },
  },
  ai: {
    art: "neural",
    displayTitle: "AI & Agentic",
    wide: true,
    defaultNote:
      "Using MCP servers, structured codebase specs, and agentic CLI tools across planning, implementation, testing, and debugging—keeping engineering judgment and maintainability first.",
    preferredOrder: [
      "AI Native",
      "MCP",
      "Skills & Rules",
      "Claude Code",
      "Cursor",
      "Codex",
      "Antigravity",
      "Prompt Engineering",
    ],
    coords: {
      "AI Native": { x: 12, y: 20, hero: true },
      MCP: { x: 46, y: 16, hero: true },
      "Skills & Rules": { x: 70, y: 24 },
      "Claude Code": { x: 13, y: 50, hero: true },
      Cursor: { x: 48, y: 48 },
      Codex: { x: 75, y: 52 },
      Antigravity: { x: 20, y: 79, hero: true },
      "Prompt Engineering": { x: 56, y: 79 },
    },
  },
};

const ART_CYCLE: MonographArtKind[] = [
  "astrolabe",
  "planes",
  "ripples",
  "streams",
  "orbital",
  "compass",
  "neural",
];

function matchDomainPresetKey(category: string): string | null {
  const key = category.toLowerCase();
  if (/language/.test(key)) return "languages";
  if (/frontend/.test(key)) return "frontend";
  if (/mobile/.test(key)) return "mobile";
  if (/backend|database|data/.test(key)) return "backend";
  if (/cloud|devops|infra/.test(key)) return "cloud";
  if (/ai|agentic/.test(key)) return "ai";
  if (/engineering|tool|workflow/.test(key)) return "engineering";
  return null;
}

function computeFallbackNodeCoords(
  index: number,
  total: number,
): { x: number; y: number; hero: boolean } {
  const cols = total <= 4 ? 2 : 3;
  const rows = Math.max(1, Math.ceil(total / cols));
  const col = index % cols;
  const row = Math.floor(index / cols);
  const jitterX = ((index * 17) % 7) - 3;
  const jitterY = ((index * 13) % 7) - 3;
  const x = Math.min(78, Math.max(10, 12 + col * (62 / Math.max(1, cols - 1)) + jitterX));
  const y = Math.min(
    84,
    Math.max(16, rows === 1 ? 48 : 18 + row * (62 / Math.max(1, rows - 1)) + jitterY),
  );
  return { x: Math.round(x), y: Math.round(y), hero: index < Math.min(3, total) };
}

function mapDomains(groups: SkillGroupItem[]): MonographDomain[] {
  const sorted = ordered(groups);

  return sorted.map((group, groupIndex) => {
    const num = String(groupIndex + 1).padStart(2, "0");
    const presetKey = matchDomainPresetKey(group.category);
    const preset = presetKey ? DOMAIN_PRESETS[presetKey] : undefined;

    // Upgrade legacy seeded "Rembg" inside Engineering & Tools to "VS Code"
    const normalizedNames = group.items.map((item) =>
      presetKey === "engineering" && item.name === "Rembg"
        ? "VS Code"
        : item.name,
    );

    const orderedNames = preset
      ? [
          ...preset.preferredOrder.filter((name) =>
            normalizedNames.includes(name),
          ),
          ...normalizedNames.filter(
            (name) => !preset.preferredOrder.includes(name),
          ),
        ]
      : normalizedNames;

    const nodes: MonographSkillNode[] = orderedNames.map((name, idx) => {
      const curated = preset?.coords[name];
      if (curated) {
        return { name, x: curated.x, y: curated.y, hero: curated.hero };
      }
      return { name, ...computeFallbackNodeCoords(idx, orderedNames.length) };
    });

    const isLegacyAiNote = /30\+\s+reusable AI coding skills|ticket-to-PR/i.test(
      group.note,
    );
    const resolvedNote =
      group.note && !isLegacyAiNote
        ? group.note
        : preset?.defaultNote || group.subtitle || "";

    return {
      id: group.id,
      num,
      art: preset?.art ?? ART_CYCLE[groupIndex % ART_CYCLE.length],
      title: preset?.displayTitle ?? group.category,
      note: resolvedNote,
      wide: preset?.wide ?? (groupIndex === sorted.length - 1 && sorted.length % 2 === 1),
      nodes,
    };
  });
}

function inferCertificationIssuer(item: CertificationItem): {
  issuer: string;
  cleanTitle: string;
} {
  const title = item.title.trim();
  const url = item.url.toLowerCase();

  if (/\(utar\)/i.test(title) || /utar\.edu/i.test(url)) {
    return {
      issuer: "UTAR",
      cleanTitle: title.replace(/\s*\(UTAR\)\s*$/i, "").trim(),
    };
  }
  if (/^google\b/i.test(title) || /coursera/i.test(url) && /google/i.test(title)) {
    return { issuer: "Google", cleanTitle: title };
  }
  if (/^oracle\b/i.test(title) || /oracle\.com/i.test(url)) {
    return { issuer: "Oracle", cleanTitle: title };
  }
  if (/mongodb/i.test(title) || /credly/i.test(url) && /mongodb/i.test(title)) {
    return { issuer: "MongoDB", cleanTitle: title };
  }
  if (/^codesignal\b/i.test(title) || /codesignal\.com/i.test(url)) {
    return { issuer: "CodeSignal", cleanTitle: title };
  }
  if (/^hackerrank\b/i.test(title) || /hackerrank\.com/i.test(url)) {
    return { issuer: "HackerRank", cleanTitle: title };
  }
  if (/^meta[:\s]/i.test(title)) {
    return { issuer: "Meta", cleanTitle: title };
  }

  const colonPrefix = title.match(/^([A-Za-z0-9.+-]{2,16}):\s+/);
  if (colonPrefix?.[1]) {
    return { issuer: colonPrefix[1], cleanTitle: title };
  }

  return { issuer: "Verified", cleanTitle: title };
}

function mapCertifications(
  items: CertificationItem[],
): MonographCertification[] {
  const sorted = ordered(items);
  return sorted.map((item, index) => {
    const { issuer, cleanTitle } = inferCertificationIssuer(item);
    return {
      id: item.id,
      num: String(index + 1).padStart(2, "0"),
      issuer,
      title: cleanTitle,
      year: item.meta,
      href: item.url,
    };
  });
}

export function buildMonographViewModel(
  content: PortfolioContent,
  settings: SiteSettings,
): MonographViewModel {
  const brandName = content.hero.name.trim() || "Tang Wai Kit";
  const [nameLeft = "Tang", ...restTokens] = brandName.split(/\s+/);
  const nameRight = restTokens.join(" ") || "Wai Kit";

  const role = (content.hero.currentRole || content.hero.title).trim();
  const company = content.hero.company.trim();
  const roleCompanyLine =
    role && company ? `${role} · ${company}` : role || company || "Software Engineer";

  const sortedExp = ordered(content.experience);
  const sortedEdu = ordered(content.education);
  const stations: MonographStation[] = [
    ...sortedExp.map((item, idx) => mapExperienceStation(item, idx)),
    ...sortedEdu.map((item) => mapEducationStation(item)),
  ];

  const domains = mapDomains(content.skills);
  const totalTools = domains.reduce(
    (sum, domain) => sum + domain.nodes.length,
    0,
  );

  const { resumeUrl, ...social } = portfolioLinks(content, settings);

  return {
    brandName,
    nameLeft,
    nameRight,
    roleCompanyLine,
    locationBio:
      "Based in Kuala Lumpur, Malaysia — Software engineer focused on clean architecture, intuitive user interfaces, and maintainable full-stack systems.",
    indexFooterLeft: company
      ? `${role || "Frontend Developer"} · ${company} Kuala Lumpur`
      : role || "Frontend & Full-Stack Software Engineer",
    resumeUrl: resumeUrl || "/Tang-Wai-Kit-Resume.pdf",
    proofPoints: mapProofPoints(content.hero.proofPoints),
    stations,
    projects: mapProjects(content.projects),
    domains,
    totalTools,
    certifications: mapCertifications(content.certifications),
    contact: {
      email: content.contact.email || "tang25712@gmail.com",
      ...social,
    },
  };
}
