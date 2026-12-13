// Editorial copy for the original entries. Custom CMS copy takes priority.
export const projectCopy: Record<
  string,
  { short: string; summary?: string; sections: string[][] }
> = {
  PORTFOLIO: {
    short: "Portfolio OS",
    sections: [
      [
        "Publishing a project",
        "From one dashboard, I can upload a cover, edit the tech stack and reorder projects. The live preview shows the site at desktop, tablet and phone widths.",
      ],
      [
        "Managing the site",
        "I can switch between three layouts without rewriting the content, replace my résumé from the media library and update search metadata. MongoDB stores the content, while GridFS holds images and PDFs.",
      ],
      [
        "Analytics and inquiries",
        "The analytics dashboard shows traffic sources, section views and average time spent in each section. A built-in inbox lets me review inquiries and flag messages as unread.",
      ],
    ],
  },
  WARDROBE: {
    short: "Wat2Wear",
    summary:
      "An AI wardrobe organizer that tags clothes from photos and lets you drag pieces together to plan an outfit.",
    sections: [
      [
        "From photo to outfit",
        "Google Cloud Vision tags each garment. A Python service removes the background so you can move the pieces around a collage with touch gestures.",
        "The mobile app pairs outfits with Open-Meteo forecasts and OneSignal alerts. A Dockerized NestJS API on Oracle Cloud stores wardrobe data in PostgreSQL.",
      ],
    ],
  },
  METRO: {
    short: "Metro Tracking",
    summary:
      "A live transit map for finding stations, following trains and planning a metro trip.",
    sections: [
      [
        "A live view of the line",
        "The map brings train movements, station lookup and route information into a single view. You can find a station and check where trains are along a route.",
        "A Python and FastAPI backend works with SQLite, while JavaScript updates the transit view in the browser.",
      ],
    ],
  },
  BLOG: {
    short: "HighBlog",
    summary:
      "A publishing platform that takes a post from the author’s editor to a responsive reading page.",
    sections: [
      [
        "Writing and reading",
        "HighBlog gives authors a structured space to write posts and readers a layout that adapts to their screens.",
        "Laravel renders the pages on the server. MySQL stores the content, and Tailwind CSS handles responsive typography and layout.",
      ],
    ],
  },
};
export const journeyCopy: Record<
  string,
  { organization: string; role: string; description: string }
> = {
  "education-2": {
    organization: "UTAR",
    role: "Foundation in Arts",
    description:
      "I started at Universiti Tunku Abdul Rahman’s Sungai Long campus, studying management and accountancy. I finished my foundation year with a 3.36/4.00 CGPA.",
  },
  "education-1": {
    organization: "UTAR",
    role: "Software Engineering (Honours)",
    description:
      "I graduated from Universiti Tunku Abdul Rahman with Merit and a 3.59/4.00 CGPA. I made the Dean’s List three times.",
  },
  "experience-2": {
    organization: "Revnology Group",
    role: "Software Engineer Intern",
    description:
      "Across three releases of Thrive-OS and Tazte, I built checkout locks to prevent duplicate orders and tax calculations for more than 100 merchant outlets.",
  },
  "experience-1": {
    organization: "Tencent",
    role: "Frontend Developer",
    description:
      "I rebuilt shared React and Taro components across 20+ ranking pages, cutting work on quarterly rollouts by about 70%. I also build Go services and streaming chat interfaces with Vue 3.",
  },
};
