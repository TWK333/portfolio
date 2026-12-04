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
    period: "Mar 2026 — Current",
    title: "Frontend Developer",
    organization: "Tencent",
    description:
      "Working as a frontend developer in a production engineering environment. Product scope and responsibilities remain private until cleared for publication.",
    glow: "rgba(223,255,79,.12)",
  },
  {
    type: "Internship",
    period: "Oct 2024 — Jan 2025",
    title: "Full-stack Developer Intern",
    organization: "Revnology Group",
    description:
      "Contributed to multi-surface food-ordering products across backend, web, mobile, admin and merchant portals.",
    highlights: [
      "Implemented responsive frontend components with high design accuracy.",
      "Built and tested REST APIs and PostgreSQL queries.",
      "Prepared technical implementation plans and collaborated through review and QA.",
    ],
    glow: "rgba(223,255,79,.1)",
  },
  {
    type: "Education",
    period: "Oct 2022 — Oct 2025",
    title: "Bachelor of Software Engineering",
    organization: "UTAR",
    description:
      "Upper Second Class Honours with Merit, CGPA 3.5923 / 4.00, and three Dean’s List sessions.",
    glow: "rgba(245,240,230,.1)",
  },
  {
    type: "Foundation",
    period: "Oct 2021 — Sep 2022",
    title: "Foundation in Arts",
    organization: "UTAR",
    description:
      "Completed Management and Accountancy foundation with CGPA 3.3588 / 4.00.",
  },
];
