export type Identified = {
  id: string;
  order: number;
};

export type HeroContent = {
  name: string;
  title: string;
  subtitle: string;
  company: string;
  currentRole: string;
  avatarUrl: string;
  resumeUrl: string;
  primaryCta: string;
  secondaryCta: string;
  proofPoints: Array<{ value: string; label: string }>;
};

export type AboutContent = {
  title: string;
  body: string;
};

export type ExperienceItem = Identified & {
  type: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  highlights: string[];
  glow: string;
};

export type ProjectItem = Identified & {
  title: string;
  label: string;
  description: string;
  details?: { heading: string; body: string }[];
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
  images: string[];
  featured: boolean;
  coverA: string;
  coverB: string;
};

export type SkillGroupItem = Identified & {
  category: string;
  subtitle: string;
  note: string;
  items: Array<{ name: string; color: string }>;
};

export type EducationItem = Identified & {
  period: string;
  title: string;
  organization: string;
  description: string;
};

export type CertificationItem = Identified & {
  title: string;
  meta: string;
  url: string;
};

export type ContactContent = {
  heading: string;
  intro: string;
  email: string;
  github: string;
  linkedin: string;
};

export type PortfolioContent = {
  hero: HeroContent;
  about: AboutContent;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillGroupItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  contact: ContactContent;
};

export type ContentKey = keyof PortfolioContent;
export type SingletonContentKey = "hero" | "about" | "contact";
export type CollectionContentKey = Exclude<ContentKey, SingletonContentKey>;
export type CollectionContentItem<K extends CollectionContentKey> =
  PortfolioContent[K][number];

export const CONTENT_KEYS: ContentKey[] = [
  "hero",
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "certifications",
  "contact",
];

export const CONTENT_ITEM_TEMPLATES: {
  [K in CollectionContentKey]: Omit<CollectionContentItem<K>, "id" | "order">;
} = {
  experience: {
    type: "Experience",
    period: "2026 — Present",
    title: "Role title",
    organization: "Organization",
    description: "Short summary of scope and impact.",
    highlights: [],
    glow: "rgba(223,255,79,.1)",
  },
  projects: {
    title: "Project title",
    label: "PROJECT",
    description: "Concise overview of what was built and why.",
    techStack: ["TypeScript", "Next.js"],
    githubUrl: "",
    liveUrl: "",
    images: [],
    featured: false,
    coverA: "rgba(223,255,79,.42)",
    coverB: "rgba(181,255,122,.24)",
  },
  skills: {
    category: "Category",
    subtitle: "Layer",
    note: "",
    items: [{ name: "Skill", color: "#dfff4f" }],
  },
  education: {
    period: "2022 — 2025",
    title: "Degree or program",
    organization: "Institution",
    description: "Summary of academic focus and honours.",
  },
  certifications: {
    title: "Certificate title",
    meta: "2026",
    url: "",
  },
};
