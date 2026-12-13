"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";

import { ThemeToggle } from "@/components/ui/ThemeToggle";

const navigation = [
  { href: "#work", id: "work", label: "Journey" },
  { href: "#projects", id: "projects", label: "Projects" },
  { href: "#skills", id: "skills", label: "Tech Stack" },
  { href: "#achievements", id: "achievements", label: "Achievements" },
  { href: "#contact", id: "contact", label: "Contact" },
] as const;

export function SiteHeader({
  brandName = "Tang Wai Kit", logoUrl,
}: {
  brandName?: string; logoUrl?:string;
}) {
  const [activeId, setActiveId] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = navigation
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top),
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -58% 0px", threshold: [0, 0.25, 0.6] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="nav" ref={headerRef}>
      <a
        href="#home"
        className="brand"
        aria-label={`${brandName}, back to top`}
        onClick={() => {
          setActiveId("");
          setMenuOpen(false);
        }}
      >
        {logoUrl ? <Image src={logoUrl} width={88} height={32} style={{height:32,objectFit:"contain"}} unoptimized alt={brandName} /> : brandName}
      </a>

      <nav className="nav-links" aria-label="Primary navigation">
        {navigation.map((item) => (
          <a
            aria-current={activeId === item.id ? "location" : undefined}
            className={activeId === item.id ? "active" : undefined}
            key={item.href}
            href={item.href}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="nav-controls">
        <button
          aria-controls="mobile-primary-nav"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="nav-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
        <ThemeToggle />
      </div>

      {menuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="nav-mobile-menu"
          id="mobile-primary-nav"
        >
          {navigation.map((item, index) => (
            <a
              aria-current={activeId === item.id ? "location" : undefined}
              className={activeId === item.id ? "active" : undefined}
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <span className="nav-mobile-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
