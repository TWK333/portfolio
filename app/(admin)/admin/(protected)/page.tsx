import { AdminOverview } from "@/components/admin/AdminOverview";
import { getAnalyticsDashboard } from "@/lib/analytics/dashboard";
import { getUnreadMessageCount } from "@/lib/contact/repository";

export const metadata = { title: "Portfolio OS — Tang Wai Kit" };

export default async function AdminOverviewPage() {
  const [data, unreadMessages] = await Promise.all([
    getAnalyticsDashboard("7d"),
    getUnreadMessageCount(),
  ]);
  return <AdminOverview data={data} unreadMessages={unreadMessages} />;
}
