export type TechItem = {
  name: string;
  color: string;
};

export type TechGroup = {
  title: string;
  subtitle: string;
  items: readonly TechItem[];
  note?: string;
};

export const techStack: readonly TechGroup[] = [
  {
    title: "Languages",
    subtitle: "Core syntax",
    items: [
      { name: "JavaScript", color: "#f7df1e" },
      { name: "TypeScript", color: "#3178c6" },
      { name: "Python", color: "#ffd43b" },
      { name: "Java", color: "#f89820" },
      { name: "C++", color: "#659ad2" },
      { name: "PHP", color: "#777bb4" },
      { name: "SQL", color: "#336791" },
    ],
  },
  {
    title: "Frontend",
    subtitle: "Interface layer",
    items: [
      { name: "React", color: "#61dafb" },
      { name: "Next.js", color: "#f5f0e6" },
      { name: "Tailwind CSS", color: "#38bdf8" },
      { name: "Material UI", color: "#007fff" },
      { name: "Redux", color: "#764abc" },
    ],
  },
  {
    title: "Mobile",
    subtitle: "App layer",
    items: [
      { name: "React Native", color: "#61dafb" },
      { name: "Expo", color: "#000020" },
      { name: "Ionic", color: "#3880ff" },
    ],
  },
  {
    title: "Backend",
    subtitle: "API layer",
    items: [
      { name: "Node.js", color: "#339933" },
      { name: "NestJS", color: "#e0234e" },
      { name: "Laravel", color: "#ff2d20" },
      { name: "FastAPI", color: "#009688" },
    ],
  },
  {
    title: "Data & Cloud",
    subtitle: "Storage / ML / infra",
    items: [
      { name: "PostgreSQL", color: "#336791" },
      { name: "MySQL", color: "#00758f" },
      { name: "SQLite", color: "#003b57" },
      { name: "Oracle Cloud", color: "#f80000" },
      { name: "Cloud Vision", color: "#4285f4" },
      { name: "pandas", color: "#150458" },
      { name: "NumPy", color: "#4dabcf" },
      { name: "scikit-learn", color: "#f7931e" },
    ],
  },
  {
    title: "Workflow",
    subtitle: "Design / dev tools",
    items: [
      { name: "Git", color: "#f05032" },
      { name: "Figma", color: "#f24e1e" },
      { name: "Axure RP", color: "#1f7ae0" },
      { name: "Docker", color: "#2496ed" },
      { name: "Postman", color: "#ff6c37" },
      { name: "VS Code", color: "#007acc" },
      { name: "VMware", color: "#607078" },
    ],
  },
  {
    title: "AI-assisted Engineering",
    subtitle: "Daily workflow",
    items: [
      { name: "Cursor", color: "#f5f0e6" },
      { name: "Codex", color: "#f5f0e6" },
      { name: "Claude Code", color: "#d97757" },
      { name: "CodeBuddy", color: "#5b6cff" },
      { name: "MCP", color: "#8ee7ff" },
      { name: "Rules", color: "#dfff4f" },
      { name: "Skills", color: "#dfff4f" },
    ],
    note:
      "Used across analysis, implementation, review and delivery—with engineering judgement and code quality remaining the priority.",
  },
];
