import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth/session";
import { getUnreadMessageCount } from "@/lib/contact/repository";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, unreadMessages] = await Promise.all([
    getAdminSession(),
    getUnreadMessageCount(),
  ]);
  if (!session) redirect("/admin/login");
  return (
    <AdminShell unreadMessages={unreadMessages} username={session.sub}>
      {children}
    </AdminShell>
  );
}
