import { ContentManager } from "@/components/admin/ContentManager";
import { getPortfolioContent } from "@/lib/cms/repository";

import { buildSkyAbout } from "@/lib/sky/data";
import { getCachedSiteSettings } from "@/lib/settings/repository";

export const metadata = { title: "Content CMS — Tang Wai Kit" };

export default async function ContentPage() {
  const [content, settings] = await Promise.all([
    getPortfolioContent(),
    getCachedSiteSettings(),
  ]);
  const sky = settings.designVersion === "v3";
  return (
    <ContentManager
      initialContent={
        sky ? { ...content, about: buildSkyAbout(content) } : content
      }
      sky={sky}
    />
  );
}
