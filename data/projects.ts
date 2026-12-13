import { PORTFOLIO_COVER, WARDROBE_COVER } from "@/lib/cms/covers";

export type Project = {
  id: string;
  title: string;
  label: string;
  description: string;
  stack: readonly string[];
  coverA: string;
  coverB: string;
  href?: string;
  images?: readonly string[];
};

export const projects: readonly Project[] = [
  {
    id: "project-4",
    title: "Portfolio OS",
    label: "PORTFOLIO",
    description:
      "I built this portfolio and its private CMS. I can publish projects and switch layouts without redeploying. Built-in analytics show where visitors spend their time.",
    stack: ["Next.js", "TypeScript", "Three.js", "WebGL", "React", "MongoDB", "GridFS"],
    images: [PORTFOLIO_COVER],
    coverA: "rgba(223,255,79,.42)",
    coverB: "rgba(56,148,255,.24)",
    href: "https://github.com/TWK333/portfolio",
  },
  {
    id: "project-1",
    title: "Wat2Wear · Smart Wardrobe Organizer",
    label: "WARDROBE",
    images: [WARDROBE_COVER],
    description:
      "AI-powered wardrobe mobile app (Jul–Dec 2025) that auto-tags clothing and removes photo backgrounds via Google Cloud Vision and Python (Rembg), featuring a gesture-driven Reanimated outfit collage canvas and a Dockerized NestJS + PostgreSQL backend on OCI with Open-Meteo weather forecasts and OneSignal alerts.",
    stack: [
      "Expo",
      "React Native",
      "NestJS",
      "Python",
      "Rembg",
      "Google Cloud Vision",
      "PostgreSQL",
      "OCI",
      "Docker",
    ],
    coverA: "rgba(223,255,79,.42)",
    coverB: "rgba(181,255,122,.24)",
    href: "https://github.com/TWK333/Wat2Wear_Mobile",
  },
  {
    id: "project-2",
    title: "Real-Time Metro Tracking",
    label: "METRO",
    description:
      "Tracking and routing web application built for real-time metro transit movement, station lookup, and live route visibility.",
    stack: ["Python", "FastAPI", "JavaScript", "HTML/CSS", "SQLite"],
    coverA: "rgba(245,240,230,.38)",
    coverB: "rgba(168,214,0,.24)",
  },
  {
    id: "project-3",
    title: "HighBlog Web Application",
    label: "BLOG",
    description:
      "Server-rendered publishing platform featuring structured authoring flows, responsive layout craft, and relational content storage.",
    stack: ["Laravel", "Tailwind CSS", "MySQL"],
    coverA: "rgba(181,255,122,.42)",
    coverB: "rgba(245,240,230,.24)",
  },
];
