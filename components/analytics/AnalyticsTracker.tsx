"use client";

import { useEffect } from "react";

import type {
  AnalyticsEventInput,
  AnalyticsEventType,
} from "@/lib/analytics/types";

const VISITOR_KEY = "portfolio_visitor_id_v1";
const SESSION_KEY = "portfolio_session_id_v1";
const MAX_BATCH_SIZE = 30;
const SECTION_NAMES: Record<string, string> = {
  home: "Hero",
  about: "About",
  work: "Experience",
  projects: "Projects",
  skills: "Skills",
  achievements: "Certifications",
  contact: "Contact",
};

function createAnonymousId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 18)}`;
}

function getOrCreateId(storage: Storage | null, key: string): string {
  if (!storage) return createAnonymousId();

  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const value = createAnonymousId();
    storage.setItem(key, value);
    return value;
  } catch {
    return createAnonymousId();
  }
}

export function AnalyticsTracker({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;

    const visitorId = getOrCreateId(
      typeof localStorage !== "undefined" ? localStorage : null,
      VISITOR_KEY,
    );
    const sessionId = getOrCreateId(
      typeof sessionStorage !== "undefined" ? sessionStorage : null,
      SESSION_KEY,
    );
    const queue: AnalyticsEventInput[] = [];
    const viewed = new Set<string>();
    const activeSections = new Set<string>();
    const enteredAt = new Map<string, number>();
    let maxScrollDepth = 0;
    let completionSent = false;
    const params = new URLSearchParams(location.search);

    const flush = (beacon = false) => {
      while (queue.length > 0) {
        const batch = queue.splice(0, MAX_BATCH_SIZE);
        const payload = JSON.stringify({ events: batch });

        if (beacon && typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon(
            "/api/analytics/events",
            new Blob([payload], { type: "application/json" }),
          );
          continue;
        }

        void fetch("/api/analytics/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => undefined);
      }
    };

    const track = (
      type: AnalyticsEventType,
      details: Partial<AnalyticsEventInput> = {},
    ) => {
      queue.push({
        type,
        sessionId,
        visitorId,
        timestamp: new Date().toISOString(),
        path: location.pathname,
        ...details,
      });
      if (queue.length >= 10) flush();
    };

    track("page_view", {
      referrer: document.referrer,
      utmSource: params.get("utm_source")?.slice(0, 80) || undefined,
    });

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[id]"),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          const section = SECTION_NAMES[element.id] ?? element.id;
          if (entry.isIntersecting) {
            activeSections.add(section);
            if (!enteredAt.has(section)) {
              enteredAt.set(section, performance.now());
            }
            if (!viewed.has(section)) {
              viewed.add(section);
              track("section_view", { section });
            }
          } else {
            activeSections.delete(section);
            const start = enteredAt.get(section);
            if (start !== undefined) {
              track("section_leave", {
                section,
                durationMs: Math.round(performance.now() - start),
              });
              enteredAt.delete(section);
            }
          }
        }
      },
      { threshold: 0.35 },
    );
    sections.forEach((section) => observer.observe(section));

    const onScroll = () => {
      const available = document.documentElement.scrollHeight - innerHeight;
      const depth =
        available > 0
          ? Math.min(100, Math.round((scrollY / available) * 100))
          : 100;

      if (depth >= 98 && !completionSent) {
        completionSent = true;
        maxScrollDepth = Math.max(maxScrollDepth, depth);
        track("page_complete", { scrollDepth: depth, completed: true });
        return;
      }

      if (depth >= maxScrollDepth + 10) {
        maxScrollDepth = depth;
        track("scroll_depth", { scrollDepth: depth, completed: false });
      }
    };

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>("a, button");
      if (!target) return;

      const href = target instanceof HTMLAnchorElement ? target.href : "";
      const label = (
        target.getAttribute("aria-label") ||
        target.textContent ||
        "interaction"
      )
        .trim()
        .slice(0, 160);

      let type: AnalyticsEventType = "button_click";
      const explicitEvent = target.dataset.analyticsEvent;

      if (
        explicitEvent === "download_resume" ||
        target.hasAttribute("download") ||
        href.toLowerCase().endsWith(".pdf")
      ) {
        type = "download_resume";
      } else if (
        href.startsWith("mailto:") ||
        (!href && target.closest("#contact"))
      ) {
        type = "contact_click";
      } else if (href) {
        try {
          const parsed = new URL(href, location.href);
          if (
            (parsed.protocol === "http:" || parsed.protocol === "https:") &&
            parsed.origin !== location.origin
          ) {
            type = "external_link_click";
          }
        } catch {
          // Ignore malformed URLs and fall back to button_click.
        }
      }

      track(type, { target: label });
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        for (const [section, start] of enteredAt) {
          track("section_leave", {
            section,
            durationMs: Math.round(performance.now() - start),
          });
        }
        enteredAt.clear();
        flush(true);
        return;
      }

      const resumedAt = performance.now();
      for (const section of activeSections) {
        enteredAt.set(section, resumedAt);
      }
    };

    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);
    const interval = window.setInterval(() => flush(), 5000);

    return () => {
      observer.disconnect();
      removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(interval);
      for (const [section, start] of enteredAt) {
        track("section_leave", {
          section,
          durationMs: Math.round(performance.now() - start),
        });
      }
      enteredAt.clear();
      flush(true);
    };
  }, [enabled]);

  return null;
}
