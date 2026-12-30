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
      "Portfolio OS combines a public portfolio with a private CMS. A live preview shows how edits will look across devices before publication. Content and layout changes go live without a redeployment.",
    details: [
      {
        heading: "Publishing and previews",
        body: "The dashboard brings project descriptions, cover images and technology lists into one editor. Authors can reorder projects and preview the result at desktop, tablet and phone widths.",
      },
      {
        heading: "One collection, three layouts",
        body: "All three layouts read from the same content in MongoDB. Switching designs preserves project details, search metadata and media references. GridFS stores images and résumé PDFs.",
      },
      {
        heading: "Visitor analytics and enquiries",
        body: "The analytics dashboard shows how visitors arrive, which sections they view and how long they spend there. A private inbox collects enquiries and lets the site owner mark messages for follow-up.",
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
      "Wat2Wear turns photos of clothes into a digital wardrobe. Users can combine pieces they already own, check the forecast and plan outfits for specific days.",
    details: [
      {
        heading: "From photo to wardrobe",
        body: "A Python service removes the background from each photo using rembg. Google Cloud Vision suggests the garment type and dominant colour. The NestJS API stores these details alongside the image link in PostgreSQL.",
      },
      {
        heading: "Outfit editor",
        body: "Users can layer, resize and rotate garments on a canvas. When a gesture ends, the editor uses the new dimensions and angle to slide any overhanging edges back into view. React Native Gesture Handler and Reanimated handle the interaction.",
      },
      {
        heading: "Weather and reminders",
        body: "Local forecasts from Open-Meteo show daily highs and lows alongside outfit plans. Saving an outfit to a date schedules a OneSignal reminder. Removing the plan cancels it.",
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
      "IBetter helps Malaysian businesses turn photos and messages into invoices. Users can review a live draft, track overdue payments and export invoices to PDF, Word or Excel.",
    details: [
      {
        heading: "Invoice capture",
        body: "Guided questions, manual entry and AI-assisted extraction all lead to the same editable draft. OpenAI extracts invoice details from photos or pasted text, and a live preview makes it easy to check names and quantities before saving.",
      },
      {
        heading: "Discounts and tax",
        body: "The editor uses decimal arithmetic to apply discounts and calculate Malaysian sales and service tax (SST) for each line item. It rounds each amount to the nearest sen before adding the totals. The server recalculates them when the invoice is saved.",
      },
      {
        heading: "Search and export",
        body: "Businesses can filter invoices by status, find overdue payments and download up to 50 invoices in one ZIP file. PDF preserves the invoice layout, while Excel keeps formulas editable.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Zustand", "Prisma", "PostgreSQL", "OpenAI"],
    images: ["/projects/ibetter.webp"],
    coverA: "#103e3b",
    coverB: "#ef935e",
    href: "https://github.com/TWK333/IBetter",
  },
  {
    id: "project-6",
    title: "Wren",
    label: "GRAMMAR ASSISTANT",
    description:
      "Wren is a Mac menu bar app that explains English grammar as you write. It checks text offline, suggests alternatives and lets you choose which edits to apply.",
    details: [
      {
        heading: "A lesson with each correction",
        body: "When a writer types “a idea”, Wren suggests “an idea” and explains why the vowel sound calls for “an”. The SwiftUI practice pad pairs corrections with examples. Harper runs locally as WebAssembly inside a WebKit view, so grammar checks work offline.",
      },
      {
        heading: "Editing across Mac apps",
        body: "A small green bird appears beside supported text fields. Wren uses AppKit and the macOS Accessibility API to show suggestions without taking focus from the editor. Before applying an edit, it checks that the field and the original text still match.",
      },
      {
        heading: "From mixed drafts to English",
        body: "Writers can mix Chinese and English in a draft and preview the paragraph in English. On supported Macs, Apple Intelligence offers four styles, from friendly to professional. Writers can copy the preview or replace the original paragraph.",
      },
    ],
    stack: ["Swift", "macOS", "WebAssembly", "JavaScript"],
    images: ["/projects/wren.webp"],
    coverA: "#151515",
    coverB: "#e9e9e9",
  },
];
