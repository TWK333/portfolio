import { MessagesInbox } from "@/components/admin/MessagesInbox";
import { listContactMessages } from "@/lib/contact/repository";

export const metadata = { title: "Inbox — Tang Wai Kit" };

export default async function MessagesPage() {
  const data = await listContactMessages().catch((error) => {
    console.error("[messages] Failed to load inbox:", error);
    return { configured: true, unreadCount: 0, messages: [] };
  });
  return <MessagesInbox initialData={data} />;
}
