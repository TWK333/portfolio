import { PORTFOLIO_COVER, WARDROBE_COVER } from "@/lib/cms/covers";

export type Project = {
  id: string;
  title: string;
  label: string;
  description: string;
  details: { heading: string; body: string }[];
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
    details: [
      {
        heading: "Publishing a project",
        body: "From one dashboard, I can upload a cover, edit the tech stack and reorder projects. The live preview shows the site at desktop, tablet and phone widths.",
      },
      {
        heading: "Managing the site",
        body: "I can switch between three layouts without rewriting the content, replace my résumé from the media library and update search metadata. MongoDB stores the content, while GridFS holds images and PDFs.",
      },
      {
        heading: "Analytics and inquiries",
        body: "The analytics dashboard shows traffic sources, section views and average time spent in each section. A built-in inbox lets me review inquiries and flag messages as unread.",
      },
    ],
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
      "I built Wat2Wear so people can plan outfits with clothes they already own. The app turns photos into cutouts you can arrange on a canvas, then lets you check the forecast and pick a day to wear the outfit.",
    details: [
      {
        heading: "Turning photos into a wardrobe",
        body: "To make it easy to layer pieces, I built a Python service that removes photo backgrounds with rembg. Google Cloud Vision then analyses each cutout and suggests a garment type and dominant colour. The NestJS API saves those details with the image link in PostgreSQL.",
      },
      {
        heading: "Keeping clothes on the canvas",
        body: "I built the outfit editor with React Native Gesture Handler and Reanimated. You can drag a shirt over a pair of jeans, resize it and turn it at an angle. When you let go, the editor accounts for the new size and rotation before sliding any overhanging edges back into view.",
      },
      {
        heading: "Planning around the forecast",
        body: "The app shows local conditions and daily highs and lows from Open-Meteo. You can check whether tomorrow calls for a raincoat, save an outfit to that date and get a reminder through OneSignal. If you remove the plan, the backend cancels the pending reminder.",
      },
    ],
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Reanimated",
      "NestJS",
      "PostgreSQL",
      "Python",
      "rembg",
      "Google Cloud Vision",
      "OneSignal",
    ],
    coverA: "#183a4f",
    coverB: "#79bbcf",
    href: "https://github.com/TWK333/Wat2Wear_Mobile",
  },
  {
    id: "project-5",
    title: "IBetter",
    label: "IBETTER",
    description:
      "I built IBetter to turn photos and messages into invoices for Malaysian businesses. Users can check the details in a live preview, track overdue invoices and export to PDF, Word or Excel.",
    details: [
      {
        heading: "From a photo to an editable invoice",
        body: "I designed the editor around a single draft. A business owner can answer guided questions, fill in a form or let OpenAI extract details from a photo or pasted text. Each route opens the same live preview, so they can correct a quantity or a customer name before saving.",
      },
      {
        heading: "Getting the totals right",
        body: "I used decimal arithmetic to apply discounts and calculate Malaysia’s sales and service tax (SST) on each line. The editor rounds each amount to the nearest sen before adding it up. The server recalculates the totals when the invoice is saved.",
      },
      {
        heading: "Finding and sharing invoices",
        body: "I built a searchable library where each business can filter invoices by status, find overdue payments and download up to 50 invoices in one ZIP file. PDF preserves the layout for clients, while the Excel export keeps formulas editable.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Zustand", "Prisma", "PostgreSQL", "OpenAI"],
    images: ["/projects/ibetter.webp"],
    coverA: "#103e3b",
    coverB: "#ef935e",
    href: "https://github.com/TWK333/IBetter",
  },
];
