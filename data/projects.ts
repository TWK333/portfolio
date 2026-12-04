export type Project = {
  title: string;
  label: string;
  description: string;
  stack: readonly string[];
  coverA: string;
  coverB: string;
  href?: string;
};

export const projects: readonly Project[] = [
  {
    title: "Wat2Wear · Smart Wardrobe Organizer",
    label: "WARDROBE",
    description:
      "Mobile wardrobe organizer using backend APIs, computer vision and cloud deployment pieces.",
    stack: [
      "Expo",
      "NestJS",
      "Python",
      "Google Cloud Vision",
      "PostgreSQL",
      "OCI",
    ],
    coverA: "rgba(223,255,79,.42)",
    coverB: "rgba(181,255,122,.24)",
    href: "https://github.com/TWK333/Wat2Wear_Mobile",
  },
  {
    title: "HighBlog Web Application",
    label: "BLOG",
    description:
      "Blog publishing web application with server-rendered backend flow and a considered interface.",
    stack: ["Laravel", "Tailwind CSS", "MySQL"],
    coverA: "rgba(181,255,122,.42)",
    coverB: "rgba(245,240,230,.24)",
  },
  {
    title: "Real-Time Metro Tracking",
    label: "METRO",
    description:
      "Tracking and routing application for metro-like transit movement and route lookup.",
    stack: ["Python", "FastAPI", "JavaScript", "HTML/CSS", "SQLite"],
    coverA: "rgba(245,240,230,.42)",
    coverB: "rgba(168,214,0,.24)",
  },
  {
    title: "LetsMovie · Ticket Booking App",
    label: "MOVIE",
    description:
      "Mobile movie ticket booking app covering browsing, booking and data storage flows.",
    stack: ["React Native", "SQLite", "Firebase"],
    coverA: "rgba(168,214,0,.42)",
    coverB: "rgba(233,255,138,.24)",
  },
  {
    title: "Prediction Models",
    label: "ML",
    description:
      "Diabetes and COVID-19 ICU admission prediction models using statistical Python workflows.",
    stack: ["Python", "pandas", "NumPy", "scikit-learn"],
    coverA: "rgba(233,255,138,.42)",
    coverB: "rgba(199,255,92,.24)",
  },
  {
    title: "Classic Software Systems",
    label: "SYSTEMS",
    description:
      "Inventory, hotel booking, shopping, marks recording and COVID management systems.",
    stack: ["Java", "JUnit", "PHP", "C++", "MySQL"],
    coverA: "rgba(199,255,92,.42)",
    coverB: "rgba(223,255,79,.24)",
  },
];
