"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiLogOut } from "react-icons/fi";

export function LogoutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function logout() {
    setIsPending(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setIsPending(false);
    }
  }

  return (
    <button
      aria-label="Log out"
      className="admin-logout"
      disabled={isPending}
      onClick={() => void logout()}
      title="Log out"
      type="button"
    >
      <FiLogOut aria-hidden="true" />
      <span>{isPending ? "Signing out…" : "Log out"}</span>
    </button>
  );
}
