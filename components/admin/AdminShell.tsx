"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiActivity,
  FiArrowUpRight,
  FiCommand,
  FiEdit3,
  FiGrid,
  FiImage,
  FiInbox,
  FiSettings,
  FiX,
} from "react-icons/fi";

import { LogoutButton } from "@/components/admin/LogoutButton";

const navigation = [
  { href: "/admin", icon: FiGrid, label: "Dashboard" },
  { href: "/admin/content", icon: FiEdit3, label: "Content" },
  { href: "/admin/media", icon: FiImage, label: "Media" },
  { href: "/admin/analytics", icon: FiActivity, label: "Analytics" },
  { href: "/admin/messages", icon: FiInbox, label: "Inbox" },
  { href: "/admin/settings", icon: FiSettings, label: "Settings" },
] as const;

export function AdminShell({
  children,
  username,
  unreadMessages = 0,
}: {
  children: React.ReactNode;
  username: string;
  unreadMessages?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const workspaceRef = useRef<HTMLElement>(null);
  const routeContentRef = useRef<HTMLDivElement>(null);

  const filteredCommands = useMemo(() => {
    const term = paletteQuery.trim().toLowerCase();
    if (!term) return navigation;
    return navigation.filter(
      (item) =>
        item.label.toLowerCase().includes(term) ||
        item.href.toLowerCase().includes(term),
    );
  }, [paletteQuery]);

  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;
    workspace.scrollTop = 0;
    workspace.scrollLeft = 0;
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let context: { revert: () => void } | undefined;

    void import("gsap").then(({ gsap }) => {
      if (disposed) return;
      const routeContent = routeContentRef.current;
      if (!routeContent) return;

      context = gsap.context(() => {
        gsap.fromTo(
          routeContent,
          { opacity: 0.98, y: 8 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" },
        );
        gsap.fromTo(
          routeContent.querySelectorAll(
            ".mc-header, .mc-panel, .mc-canvas-shell, .mc-settings-grid",
          ),
          { opacity: 0.98, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            ease: "power3.out",
            stagger: 0.035,
            delay: 0.04,
          },
        );
      }, routeContent);
    });

    return () => {
      disposed = true;
      context?.revert();
    };
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => {
          if (open) setPaletteQuery("");
          return !open;
        });
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setPaletteQuery("");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const resetScroll = () => {
    const workspace = workspaceRef.current;
    if (!workspace) return;
    workspace.scrollTop = 0;
    workspace.scrollLeft = 0;
  };

  const closePalette = () => {
    setPaletteOpen(false);
    setPaletteQuery("");
  };

  const navigate = (href: string) => {
    resetScroll();
    closePalette();
    router.push(href);
  };

  return (
    <div className="mc-shell">
      <header className="mc-topbar">
        <Link className="mc-brand" href="/admin" onClick={resetScroll}>
          <i aria-hidden="true" />
          <span>
            <b>Portfolio OS</b>
            <small>Private Mission Control</small>
          </span>
        </Link>

        <div className="mc-top-actions">
          <span className="mc-live">
            <i aria-hidden="true" />
            Portfolio live
          </span>
          <button
            aria-label="Open command palette"
            onClick={() => setPaletteOpen(true)}
            title="Command palette (⌘K)"
            type="button"
          >
            <FiCommand aria-hidden="true" />
          </button>
          <span className="mc-mobile-logout">
            <LogoutButton />
          </span>
          <span className="mc-avatar" title={username}>
            {username.slice(0, 2).toUpperCase()}
          </span>
        </div>
      </header>

      <aside className="mc-rail">
        <nav aria-label="Portfolio OS navigation">
          {navigation.map(({ href, icon: Icon, label }) => {
            const active =
              href === "/admin" ? pathname === href : pathname.startsWith(href);
            const showBadge =
              href === "/admin/messages" && unreadMessages > 0;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={active ? "active" : ""}
                href={href}
                key={href}
                onClick={resetScroll}
                title={label}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
                {showBadge ? (
                  <span
                    aria-label={`${unreadMessages} unread messages`}
                    className="mc-rail-badge"
                  >
                    {unreadMessages > 99 ? "99+" : unreadMessages}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div>
          <a
            aria-label="View public portfolio"
            href="/"
            rel="noreferrer"
            target="_blank"
            title="View portfolio"
          >
            <FiArrowUpRight aria-hidden="true" />
          </a>
          <LogoutButton />
        </div>
      </aside>

      <main className="mc-workspace" ref={workspaceRef}>
        <div className="mc-route-content" ref={routeContentRef}>
          {children}
        </div>
      </main>

      {paletteOpen ? (
        <div
          className="mc-palette-backdrop"
          onMouseDown={closePalette}
          role="presentation"
        >
          <section
            aria-label="Command palette"
            className="mc-palette"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <FiCommand aria-hidden="true" />
              <input
                aria-label="Search commands"
                autoFocus
                onChange={(event) => setPaletteQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && filteredCommands[0]) {
                    event.preventDefault();
                    navigate(filteredCommands[0].href);
                  }
                }}
                placeholder="Search commands…"
                value={paletteQuery}
              />
              <button aria-label="Close" onClick={closePalette} type="button">
                <FiX aria-hidden="true" />
              </button>
            </header>

            {filteredCommands.length > 0 ? (
              filteredCommands.map(({ href, icon: Icon, label }) => (
                <button
                  key={href}
                  onClick={() => navigate(href)}
                  type="button"
                >
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                  <kbd>↵</kbd>
                </button>
              ))
            ) : (
              <p className="mc-palette-empty">No matching commands.</p>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
