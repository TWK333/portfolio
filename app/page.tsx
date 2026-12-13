import { SkyPortfolio } from "@/components/sky/SkyPortfolio";
import {
  ClassicPortfolio,
  MonographPortfolio,
} from "@/components/portfolio/LegacyDesigns";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { getCachedPortfolioContent } from "@/lib/cms/repository";
import { isDatabaseConfigured } from "@/lib/db/mongodb";
import { getCachedSiteSettings } from "@/lib/settings/repository";
import { isPortfolioDesign } from "@/lib/settings/types";

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{ adminPreview?: string; design?: string }>;
};

export async function generateMetadata({ searchParams }: HomeProps) {
  return (await searchParams).adminPreview !== undefined
    ? { robots: { index: false } }
    : {};
}

export default async function Home({ searchParams }: HomeProps) {
  const [content, settings, params] = await Promise.all([
    getCachedPortfolioContent(),
    getCachedSiteSettings(),
    searchParams,
  ]);

  const isAdminPreview = params.adminPreview !== undefined;
  const analyticsEnabled = isDatabaseConfigured() && !isAdminPreview;
  const activeDesign =
    isAdminPreview && isPortfolioDesign(params.design)
      ? params.design
      : settings.designVersion;

  const Design = {
    v1: ClassicPortfolio,
    v2: MonographPortfolio,
    v3: SkyPortfolio,
  }[activeDesign];
  return (
    <>
      <Design
        content={content}
        settings={settings}
        isAdminPreview={isAdminPreview}
      />
      {analyticsEnabled && <AnalyticsTracker />}
    </>
  );
}
