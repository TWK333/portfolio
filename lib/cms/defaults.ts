import { achievements } from "@/data/achievements";
import { experience } from "@/data/experience";
import { profile, proofPoints } from "@/data/profile";
import { projects } from "@/data/projects";
import { techStack } from "@/data/tech-stack";
import type { PortfolioContent } from "@/lib/cms/types";

const work = experience.filter((item) => !["Education", "Foundation"].includes(item.type));
const education = experience.filter((item) => ["Education", "Foundation"].includes(item.type));

export const defaultPortfolioContent: PortfolioContent = {
  hero: {
    name: profile.name,
    title: profile.role,
    subtitle: profile.positioning,
    company: profile.company,
    currentRole: profile.role,
    avatarUrl: "",
    resumeUrl: "/Tang-Wai-Kit-Resume.pdf",
    primaryCta: "Download resume",
    secondaryCta: "Contact me",
    proofPoints: proofPoints.map((item) => ({ ...item })),
  },
  about: { title: "Engineering with intent.", body: profile.positioning },
  experience: work.map((item, order) => ({ id: `experience-${order + 1}`, order, ...item, highlights: [...(item.highlights ?? [])], glow: item.glow ?? "" })),
  projects: projects.map((item, order) => ({ id: item.id, order, title: item.title, label: item.label, description: item.description, details: item.details.map((section) => ({ ...section })), techStack: [...item.stack], githubUrl: item.href ?? "", liveUrl: "", images: [...(item.images ?? [])], featured: order === 0, coverA: item.coverA, coverB: item.coverB })),
  skills: techStack.map((group, order) => ({ id: `skill-${order + 1}`, order, category: group.title, subtitle: group.subtitle, note: group.note ?? "", items: group.items.map((item) => ({ ...item })) })),
  education: education.map((item, order) => ({ id: `education-${order + 1}`, order, period: item.period, title: item.title, organization: item.organization, description: item.description })),
  certifications: achievements.map((item, order) => ({ id: `certification-${order + 1}`, order, title: item.title, meta: item.meta, url: item.href })),
  contact: { heading: "See a fit for your team?", intro: "I’m open to hearing about thoughtful opportunities where I can contribute, learn, and create meaningful impact. If my experience aligns with what you’re looking for, send me a message.", email: profile.email, github: profile.github, linkedin: profile.linkedin },
};
