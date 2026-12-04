export type SiteSettings = {
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  social: { github: string; linkedin: string; x: string; instagram: string };
  resumeUrl: string;
  metaTags: Record<string, string>;
  themeAccent: string;
};
