export type Experience = {
  type: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  highlights?: readonly string[];
  glow?: string;
};

export const experience: readonly Experience[] = [
  {
    type: "Current role",
    period: "Mar 2026 — Present",
    title: "Frontend Developer",
    organization: "Tencent · Kuala Lumpur",
    description:
      "Delivering full-stack features using React, TypeScript, ECharts, Vue 3, and Go for Tencent’s game intelligence and internal AI knowledge platforms.",
    highlights: [
      "Built real-time analytics dashboards, multi-game comparison modules, and data services supporting market intelligence and competitor benchmarking across 50,000+ PC, mobile, and mini-game titles.",
      "Refactored shared frontend architecture across 20+ ranking and intelligence pages with URL state sync and configuration-driven quarterly reports (React & Taro 3), cutting recurring rollout effort by ~70%.",
      "Developed Go (Gin) microservices and BigQuery/MySQL data access layers for multi-region benchmarking and RBAC game-search permissions, with request-level & RWMutex in-memory caching and automated SQL regression tests.",
      "Built modular Vue 3 and TypeScript features for an internal AI knowledge base and RAG platform, delivering knowledge management UIs, reusable composables, and SSE-based AI chat.",
      "Engineered AI-assisted delivery and production alert remediation workflows using MCP—covering ticket-to-PR, cloud log triage, root-cause patching with regression tests, and ChatOps escalation—backed by 30+ reusable AI coding skills.",
    ],
    glow: "rgba(223,255,79,.12)",
  },
  {
    type: "Internship",
    period: "Oct 2024 — Jan 2025",
    title: "Software Engineer Intern",
    organization: "Revnology Group (M) Sdn Bhd",
    description:
      "Built full-stack features for Thrive-OS (merchant POS tablet/portal) and Tazte (consumer ordering platform) using NestJS, Next.js, and React Native, contributing to 3 production releases.",
    highlights: [
      "Implemented real-time order locking via WebSockets and Redis distributed locks (NestJS), preventing concurrent editing conflicts on merchant tablets and eliminating duplicate checkout requests.",
      "Developed a dynamic SST (Sales & Service Tax) pricing module with bidirectional tax calculation across Dine-In, Takeaway, and Drive-Thru fulfillment methods for 100+ merchant outlets.",
      "Authored technical specs and QA test cases in GitLab, shipped 150 commits across 6 repositories, and resolved time-critical production hotfixes with zero regressions.",
    ],
    glow: "rgba(223,255,79,.1)",
  },
  {
    type: "Education",
    period: "Oct 2022 — Oct 2025",
    title: "Bachelor of Software Engineering (Honours)",
    organization: "Universiti Tunku Abdul Rahman (UTAR)",
    description:
      "Honours with Merit — CGPA 3.59 / 4.00. 3-Time Dean’s List Recipient (June 2025, Jan. 2024, May 2023).",
    glow: "rgba(245,240,230,.1)",
  },
  {
    type: "Foundation",
    period: "Oct 2021 — Sep 2022",
    title: "Foundation in Arts (Management and Accountancy)",
    organization: "Universiti Tunku Abdul Rahman (UTAR)",
    description:
      "Completed Management and Accountancy foundation at Sungai Long campus — CGPA 3.36 / 4.00.",
  },
];
