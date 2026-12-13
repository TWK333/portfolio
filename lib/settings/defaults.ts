import {defaultBranding} from "@/lib/media/branding";
import { DEFAULT_DESIGN, type SiteSettings } from "@/lib/settings/types";

export const defaultSiteSettings: SiteSettings = {
  ...defaultBranding,
  designVersion: DEFAULT_DESIGN,
  seoTitle: "Tang Wai Kit — Frontend & Full-Stack Developer",
  seoDescription:
    "Portfolio of Tang Wai Kit — Frontend Developer at Tencent with a full-stack Software Engineering background across web, mobile, backend APIs, and AI-assisted development.",
  keywords: ["Tang Wai Kit", "Frontend Developer", "Full-stack Developer", "React", "TypeScript", "Vue 3", "Go", "Next.js", "Tencent", "Kuala Lumpur", "Malaysia"],
  social: { github: "https://github.com/TWK333", linkedin: "https://www.linkedin.com/in/wai-kit-tang-6873b4315/", x: "", instagram: "" },
  resumeUrl: "/Tang-Wai-Kit-Resume.pdf",
  metaTags: {},
  themeAccent: "#dfff4f",
};
