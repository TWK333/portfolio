import { ContentManager } from "@/components/admin/ContentManager";
import { getPortfolioContent } from "@/lib/cms/repository";

export const metadata = { title: "Content CMS — Tang Wai Kit" };

export default async function ContentPage() {
  return <ContentManager initialContent={await getPortfolioContent()} />;
}
