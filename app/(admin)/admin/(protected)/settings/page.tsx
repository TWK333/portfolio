import { SettingsManager } from "@/components/admin/SettingsManager";
import {
  getCachedSiteSettings,
  usesLocalSettings,
} from "@/lib/settings/repository";

export const metadata = { title: "System settings — Tang Wai Kit" };

export default async function SettingsPage() {
  return (
    <SettingsManager
      localOnly={usesLocalSettings()}
      initialSettings={await getCachedSiteSettings()}
    />
  );
}
