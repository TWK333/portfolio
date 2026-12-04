import { SettingsManager } from "@/components/admin/SettingsManager";
import { getCachedSiteSettings } from "@/lib/settings/repository";

export const metadata = { title: "System settings — Tang Wai Kit" };

export default async function SettingsPage() {
  return <SettingsManager initialSettings={await getCachedSiteSettings()} />;
}
