// Only explicitly mapped names can request files. Custom CMS entries use initials.
const logos = new Map<string, string[]>();
function register(files: string, ...names: string[]) {
  const paths = files.split(" ").map((file) => `/tech-icons/${file}`);
  for (const name of names) logos.set(name.toLowerCase(), paths);
}

register("typescript.svg", "TypeScript", "TS");
register("javascript.svg", "JavaScript", "JS");
register("swift.svg", "Swift");
register("apple.svg", "macOS");
register("webassembly.svg", "WebAssembly");
register("go.svg", "Go (Golang)", "Go", "Golang");
register("python.svg", "Python");
register("java.svg", "Java");
register("php.svg", "PHP");
register("sql.svg", "SQL");
register("html5.svg", "HTML", "HTML5");
register("css3.svg sass.svg", "CSS3/SCSS");
register("css3.svg", "CSS3", "CSS");
register("sass.svg", "SCSS", "Sass");
register("cplusplus.svg", "C++");
register("react.svg", "React", "React.js");
register("vue.svg", "Vue 3", "Vue", "Vue.js");
register("nextjs.svg", "Next.js", "NextJS");
register("umi.svg", "UmiJS", "Umi");
register("redux.svg", "Redux", "Redux Toolkit");
register("tailwindcss.svg", "Tailwind CSS", "TailwindCSS");
register("echarts.png", "ECharts", "Apache ECharts");
register("websocket.svg", "WebSockets", "WebSocket");
register("tea.png", "Tea-Design", "Tea Design");
register("antdesign.svg", "Ant Design", "AntD");
register("rspack.svg", "Rspack");
register("webpack.svg", "Webpack");
register("reactnative.svg", "React Native");
register("expo.svg", "Expo");
register("taro.png", "Taro");
register("nodejs.svg", "Node.js", "NodeJS");
register("nestjs.svg", "NestJS", "Nest.js");
register("gin.svg", "Gin");
register("fastapi.svg", "FastAPI");
register("postgresql.svg", "PostgreSQL", "Postgres");
register("mysql.svg", "MySQL");
register("redis.svg", "Redis");
register("bigquery.svg", "Google BigQuery", "BigQuery");
register("typeorm.svg", "TypeORM");
register("oracle.svg", "Oracle Cloud (OCI)", "Oracle Cloud", "OCI");
register("googlecloud.svg", "Google Cloud", "GCP");
register("docker.svg", "Docker");
register("linux.svg ubuntu.svg", "Linux/Ubuntu");
register("linux.svg", "Linux");
register("ubuntu.svg", "Ubuntu");
register("s3.svg", "AWS S3", "Amazon S3", "S3");
register("git.svg", "Git");
register("github.svg", "GitHub");
register("gitlab.svg", "GitLab");
register("postman.svg", "Postman");
register("figma.svg", "Figma");
register("vscode.svg", "VS Code", "Visual Studio Code", "VSCode");
register("mcp.svg", "MCP", "Model Context Protocol");
register("cursor.svg", "Cursor");
register("codex.svg", "Codex", "OpenAI Codex");
register("claudecode.svg", "Claude Code");
register("antigravity.svg", "Antigravity", "Google Antigravity");
register("threejs.svg", "Three.js", "ThreeJS");
register("webgl.svg", "WebGL");
register("mongodb.svg", "MongoDB");
register("gridfs.svg", "GridFS");
register("reanimated.svg", "Reanimated", "React Native Reanimated");
register("rembg.png", "rembg");
register("vision.svg", "Google Cloud Vision", "Cloud Vision", "Cloud Vision API");
register("onesignal.svg", "OneSignal");
register("zustand.svg", "Zustand");
register("prisma.svg", "Prisma");
register("openai.svg", "OpenAI");
register("codebuddy.svg", "CodeBuddy");
register("ionic.svg", "Ionic");
register("materialui.svg", "Material UI", "MUI");
register("laravel.svg", "Laravel");
register("numpy.svg", "NumPy");
register("pandas.svg", "pandas");
register("scikitlearn.svg", "scikit-learn");
register("sqlite.svg", "SQLite");
register("vmware.svg", "VMware");

// Unbranded workflows use dedicated Carbon pictograms, never vendor logos.
register("ci.svg cd.svg", "CI/CD");
register("api.svg", "RESTful APIs", "REST API");
register("ai.svg", "AI Native");
register("rules.svg", "Skills & Rules");
register("prompt.svg", "Prompt Engineering");

register("sprint.svg", "Agile/Scrum", "Agile", "Scrum");

export function technologyMark(name: string) {
  const key = name.trim().toLowerCase();
  const paths = logos.get(key);
  if (paths) return { paths };
  const initials = name.trim().split(/\s+/).slice(0, 2)
    .map((word) => word[0]).join("");
  return { text: initials.toUpperCase() };
}
