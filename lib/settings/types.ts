import type { BrandField } from "@/lib/media/branding";

export const PORTFOLIO_DESIGN_VERSIONS = ["v3", "v2", "v1"] as const;
export type PortfolioDesignVersion = (typeof PORTFOLIO_DESIGN_VERSIONS)[number];

export const DEFAULT_DESIGN: PortfolioDesignVersion = "v3";

export function isPortfolioDesign(
  value: unknown,
): value is PortfolioDesignVersion {
  return PORTFOLIO_DESIGN_VERSIONS.some((version) => version === value);
}

export type SiteSettings = Record<BrandField, string> & {
  designVersion: PortfolioDesignVersion;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  social: { github: string; linkedin: string; x: string; instagram: string };
  resumeUrl: string;
  metaTags: Record<string, string>;
  themeAccent: string;
};
