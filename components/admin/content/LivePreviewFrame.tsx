"use client";

import { useCallback, useEffect, useRef } from "react";

import type { ContentKey } from "@/lib/cms/types";

export type PreviewDevice = "desktop" | "tablet" | "mobile";

const PREVIEW_ANCHOR: Partial<Record<ContentKey, string>> = {
  hero: "home",
  experience: "work",
  education: "work",
  projects: "projects",
  skills: "skills",
  certifications: "achievements",
  contact: "contact",
};

export function previewAnchor(key: ContentKey, sky: boolean) {
  if (sky && key !== "hero" && key !== "projects" && key !== "contact")
    return "about";
  return PREVIEW_ANCHOR[key] ?? "home";
}

function navigate(
  doc: Document | null | undefined,
  key: ContentKey,
  sky: boolean,
  behavior: ScrollBehavior,
) {
  const element = doc?.getElementById(previewAnchor(key, sky));
  if (!doc || !element) return;
  if (sky && element.id === "about") {
    element.dataset.preview = key;
    doc.dispatchEvent(new CustomEvent("sky-preview"));
  }
  const target =
    sky && element.id === "about" && key !== "about"
      ? (element.querySelector(".library") ?? element)
      : element;
  target.scrollIntoView({
    behavior,
    block: target === element ? "start" : "center",
  });
}

const PREVIEW_SECTIONS: Array<{ id: string; key: ContentKey }> = [
  { id: "home", key: "hero" },
  { id: "work", key: "experience" },
  { id: "projects", key: "projects" },
  { id: "skills", key: "skills" },
  { id: "achievements", key: "certifications" },
  { id: "contact", key: "contact" },
];

export function LivePreviewFrame({
  active,
  sky,
  activeLabel,
  device,
  version,
  onSectionChange,
}: {
  active: ContentKey;
  sky: boolean;
  activeLabel: string;
  device: PreviewDevice;
  version: number;
  onSectionChange: (key: ContentKey) => void;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const cleanupScrollRef = useRef<(() => void) | null>(null);
  const programmaticScrollUntilRef = useRef(0);
  const onSectionChangeRef = useRef(onSectionChange);
  const activeRef = useRef(active);

  useEffect(() => {
    onSectionChangeRef.current = onSectionChange;
  }, [onSectionChange]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    return () => {
      cleanupScrollRef.current?.();
      cleanupScrollRef.current = null;
    };
  }, []);

  const syncSection = useCallback(() => {
    if (performance.now() < programmaticScrollUntilRef.current) return;
    const doc = frameRef.current?.contentDocument;
    const win = frameRef.current?.contentWindow;
    if (!doc || !win) return;

    const marker = win.innerHeight * 0.36;
    let selected = PREVIEW_SECTIONS[0].key;
    for (const section of PREVIEW_SECTIONS) {
      const element = doc.getElementById(section.id);
      if (element && element.getBoundingClientRect().top <= marker) {
        selected = section.key;
      }
    }
    if (sky) {
      const about = doc.getElementById("about");
      const library = about?.querySelector(".library");
      if (about && about.getBoundingClientRect().top <= marker) {
        selected =
          library && library.getBoundingClientRect().top <= marker
            ? (about.dataset.activeKey as ContentKey) || "about"
            : "about";
      }
      const footer = doc.getElementById("contact");
      if (
        footer &&
        (footer.getBoundingClientRect().top <= marker ||
          win.scrollY + win.innerHeight >= doc.documentElement.scrollHeight - 2)
      )
        selected = "contact";
    }
    onSectionChangeRef.current(selected);
  }, [sky]);

  const attachScrollSync = () => {
    cleanupScrollRef.current?.();
    const win = frameRef.current?.contentWindow;
    if (!win) return;

    let frame = 0;
    const onScroll = () => {
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(syncSection);
    };
    win.addEventListener("scroll", onScroll, { passive: true });
    cleanupScrollRef.current = () => {
      win.cancelAnimationFrame(frame);
      win.removeEventListener("scroll", onScroll);
    };
  };

  useEffect(() => {
    const navigatePreview = (event: Event) => {
      const target = (event as CustomEvent<ContentKey>).detail;
      const sectionId = previewAnchor(target, sky);
      const win = frameRef.current?.contentWindow as
        | (Window & { __portfolioJumpToSection?: (id: string) => void })
        | null;
      if (win?.__portfolioJumpToSection) {
        programmaticScrollUntilRef.current = performance.now() + 700;
        win.__portfolioJumpToSection(sectionId);
        return;
      }
      programmaticScrollUntilRef.current = performance.now() + 700;
      navigate(frameRef.current?.contentDocument, target, sky, "smooth");
    };
    window.addEventListener("portfolio-preview-navigate", navigatePreview);
    return () =>
      window.removeEventListener("portfolio-preview-navigate", navigatePreview);
  }, [sky]);

  return (
    <div className={`mc-real-canvas ${device}`}>
      <iframe
        key={`${device}-${version}`}
        onLoad={() => {
          programmaticScrollUntilRef.current = performance.now() + 500;
          requestAnimationFrame(() => {
            navigate(
              frameRef.current?.contentDocument,
              activeRef.current,
              sky,
              "instant",
            );
            attachScrollSync();
          });
        }}
        ref={frameRef}
        src={`/?adminPreview=${version}`}
        title={`Live portfolio preview: ${activeLabel}`}
      />
    </div>
  );
}
