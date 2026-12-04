import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";
import { getAnalyticsDashboard } from "@/lib/analytics/dashboard";

export const metadata = { title: "Analytics — Tang Wai Kit" };

export default async function AnalyticsPage() {
  return <AnalyticsDashboard initialData={await getAnalyticsDashboard("7d")} />;
}
