"use client";

import { useCallback, useEffect, useRef } from "react";

import type { ContentKey } from "@/lib/cms/types";

export type PreviewDevice = "desktop" | "tablet" | "mobile";

export const PREVIEW_ANCHOR: Partial<Record<ContentKey, string>> = {
  hero: "home",
  experience: "work",
  education: "work",
  projects: "projects",
  skills: "skills",
  certifications: "achievements",
  contact: "contact",
};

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
  activeLabel,
  device,
  version,
  onSectionChange,
}: {
  active: ContentKey;
  activeLabel: string;
  device: PreviewDevice;
  version: number;
  onSectionChange: (key: ContentKey) => void;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const cleanupScrollRef = useRef<(() => void) | null>(null);
  const programmaticScrollUntilRef = useRef(0);
  const onSectionChangeRef = useRef(onSectionChange);
  const anchor = PREVIEW_ANCHOR[active] ?? "home";
  const anchorRef = useRef(anchor);

  useEffect(() => {
    onSectionChangeRef.current = onSectionChange;
  }, [onSectionChange]);

  useEffect(() => {
    anchorRef.current = anchor;
  }, [anchor]);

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
    onSectionChangeRef.current(selected);
  }, []);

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
      const element = frameRef.current?.contentDocument?.getElementById(
        PREVIEW_ANCHOR[target] ?? "home",
      );
      if (element) {
        programmaticScrollUntilRef.current = performance.now() + 700;
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("portfolio-preview-navigate", navigatePreview);
    return () =>
      window.removeEventListener("portfolio-preview-navigate", navigatePreview);
  }, []);

  return (
    <div className={`mc-real-canvas ${device}`}>
      <iframe
        key={`${device}-${version}`}
        onLoad={() => {
          programmaticScrollUntilRef.current = performance.now() + 500;
          frameRef.current?.contentDocument
            ?.getElementById(anchorRef.current)
            ?.scrollIntoView({ behavior: "auto", block: "start" });
          requestAnimationFrame(() => {
            frameRef.current?.contentDocument
              ?.getElementById(anchorRef.current)
              ?.scrollIntoView({ behavior: "auto", block: "start" });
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
