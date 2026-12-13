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
      { name: "TypeScript", color: "#3178c6" },
      { name: "JavaScript", color: "#f7df1e" },
      { name: "Go (Golang)", color: "#00add8" },
      { name: "Python", color: "#ffd43b" },
      { name: "Java", color: "#f89820" },
      { name: "PHP", color: "#777bb4" },
      { name: "SQL", color: "#336791" },
      { name: "HTML5", color: "#e34f26" },
      { name: "CSS3/SCSS", color: "#cc6699" },
    ],
  },
  {
    title: "Frontend",
    subtitle: "Interface layer",
    items: [
      { name: "React", color: "#61dafb" },
      { name: "Vue 3", color: "#42b883" },
      { name: "Next.js", color: "#f5f0e6" },
      { name: "UmiJS", color: "#1890ff" },
      { name: "Redux Toolkit", color: "#764abc" },
      { name: "Tailwind CSS", color: "#38bdf8" },
      { name: "ECharts", color: "#aa344d" },
      { name: "WebSockets", color: "#f5f0e6" },
      { name: "Tea-Design", color: "#006eff" },
      { name: "Ant Design", color: "#1677ff" },
      { name: "Rspack", color: "#f59e0b" },
      { name: "Webpack", color: "#8dd6f9" },
    ],
  },
  {
    title: "Mobile",
    subtitle: "App & mini-app",
    items: [
      { name: "React Native", color: "#61dafb" },
      { name: "Expo", color: "#000020" },
      { name: "Taro", color: "#2d7ff9" },
    ],
  },
  {
    title: "Backend & Databases",
    subtitle: "API & data layer",
    items: [
      { name: "Node.js", color: "#339933" },
      { name: "NestJS", color: "#e0234e" },
      { name: "Gin", color: "#00add8" },
      { name: "FastAPI", color: "#009688" },
      { name: "PostgreSQL", color: "#336791" },
      { name: "MySQL", color: "#00758f" },
      { name: "Redis", color: "#dc382d" },
      { name: "Google BigQuery", color: "#669df6" },
      { name: "TypeORM", color: "#fe0803" },
    ],
  },
  {
    title: "Cloud & DevOps",
    subtitle: "Infra & delivery",
    items: [
      { name: "Oracle Cloud (OCI)", color: "#f80000" },
      { name: "Google Cloud", color: "#4285f4" },
      { name: "Docker", color: "#2496ed" },
      { name: "Linux/Ubuntu", color: "#e95420" },
      { name: "AWS S3", color: "#ff9900" },
      { name: "CI/CD", color: "#2088ff" },
    ],
  },
  {
    title: "Engineering & Tools",
    subtitle: "Practices & workflow",
    items: [
      { name: "Git", color: "#f05032" },
      { name: "GitHub", color: "#f5f0e6" },
      { name: "GitLab", color: "#fc6d26" },
      { name: "RESTful APIs", color: "#62d2ff" },
      { name: "Postman", color: "#ff6c37" },
      { name: "Figma", color: "#f24e1e" },
      { name: "VS Code", color: "#007acc" },
      { name: "Agile/Scrum", color: "#70ffc7" },
    ],
  },
  {
    title: "AI & Agentic Engineering",
    subtitle: "Daily workflow",
    items: [
      { name: "AI Native", color: "#dfff4f" },
      { name: "MCP", color: "#8ee7ff" },
      { name: "Skills & Rules", color: "#dfff4f" },
      { name: "Cursor", color: "#f5f0e6" },
      { name: "Codex", color: "#f5f0e6" },
      { name: "Claude Code", color: "#d97757" },
      { name: "Antigravity", color: "#70ffc7" },
      { name: "Prompt Engineering", color: "#b69cff" },
    ],
    note:
      "Using MCP servers, structured codebase specs, and agentic CLI tools across planning, implementation, testing, and debugging—keeping engineering judgment and maintainability first.",
  },
];
