import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth/session";
import { isSafeRedirectPath } from "@/lib/validation/shared";

export const metadata = { title: "Portfolio OS — Secure access" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [session, params] = await Promise.all([getAdminSession(), searchParams]);
  const nextPath = isSafeRedirectPath(params.next, "/admin");

  if (session) {
    redirect(nextPath);
  }

  return (
    <main className="mc-login">
      <section className="mc-login-card" aria-labelledby="admin-login-title">
        <header className="mc-login-brand">
          <i aria-hidden="true" />
          <div>
            <b>Portfolio OS</b>
            <span>Secure creator workspace</span>
          </div>
        </header>
        <div className="mc-login-intro">
          <p>Private access</p>
          <h1 id="admin-login-title">Enter Mission Control.</h1>
          <span>
            Manage your portfolio, understand visitor behaviour and publish
            changes from one focused workspace.
          </span>
        </div>
        <AdminLoginForm nextPath={nextPath} />
        <footer className="mc-login-footer">
          <span>JWT-encrypted session</span>
          <span>Private workspace</span>
        </footer>
      </section>
    </main>
  );
}
