import { MediaManager } from "@/components/admin/MediaManager";
import { listMediaAssets } from "@/lib/media/repository";

export const metadata = { title: "Media manager — Tang Wai Kit" };

export default async function MediaPage() {
  const media = await listMediaAssets().catch((error) => {
    console.error("[media] Failed to load media assets:", error);
    return [];
  });
  return <MediaManager initialMedia={media} />;
}
