"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

import type { LanyardAnchorTrack } from "@/components/ui/Lanyard";
import {
  MonographDrawers,
  type MonographDrawerMode,
} from "@/components/monograph/MonographDrawers";
import { ProjectBlueprintSvg } from "@/components/monograph/ProjectBlueprintSvg";
import { TechAtlasStage } from "@/components/monograph/TechAtlasStage";
import { TopographicCanvas } from "@/components/monograph/TopographicCanvas";
import type { PortfolioContent } from "@/lib/cms/types";
import {
  buildMonographViewModel,
  type MonographTextSegment,
} from "@/lib/monograph/data";
import {
  createInitialWorldState,
  type MonographChapterKey,
  type MonographTheme,
} from "@/lib/monograph/world-state";
import type { SiteSettings } from "@/lib/settings/types";
import "./monograph.css";

const LanyardCard = dynamic(
  () =>
    import("@/components/monograph/LanyardCard").then(
      (mod) => mod.LanyardCard,
    ),
  { ssr: false },
);

const MONOGRAPH_THEME_KEY = "portfolio-monograph-theme";
const MONOGRAPH_THEME_EVENT = "portfolio-monograph-theme-change";

function subscribeMonographTheme(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(MONOGRAPH_THEME_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(MONOGRAPH_THEME_EVENT, onStoreChange);
  };
}

function getMonographThemeSnapshot(): MonographTheme {
  try {
    return localStorage.getItem(MONOGRAPH_THEME_KEY) === "electric"
      ? "electric"
      : "forest";
  } catch {
    return "forest";
  }
}

function getMonographThemeServerSnapshot(): MonographTheme {
  return "forest";
}

const RAIL_CHAPTERS: Array<{ key: MonographChapterKey; label: string }> = [
  { key: "opening", label: "01 Opening" },
  { key: "profile", label: "02 About" },
  { key: "experience", label: "03 Experience" },
  { key: "projects", label: "04 Projects" },
  { key: "stack", label: "05 Stack" },
  { key: "honours", label: "06 Honours" },
  { key: "finale", label: "07 Contact" },
];

const SECTION_ID_TO_CHAPTER: Record<string, MonographChapterKey> = {
  home: "opening",
  about: "profile",
  work: "experience",
  projects: "projects",
  skills: "stack",
  achievements: "honours",
  contact: "finale",
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function renderSegments(segments: MonographTextSegment[]) {
  return segments.map((segment, index) =>
    segment.bold ? (
      <strong key={index}>{segment.text}</strong>
    ) : (
      <Fragment key={index}>{segment.text}</Fragment>
    ),
  );
}

declare global {
  interface Window {
    __portfolioJumpToSection?: (sectionId: string) => void;
  }
}

export function MonographPortfolio({
  content,
  settings,
}: {
  content: PortfolioContent;
  settings: SiteSettings;
}) {
  const view = useMemo(
    () => buildMonographViewModel(content, settings),
    [content, settings],
  );

  const theme = useSyncExternalStore(
    subscribeMonographTheme,
    getMonographThemeSnapshot,
    getMonographThemeServerSnapshot,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<MonographDrawerMode>({
    kind: "closed",
  });
  const [clockText, setClockText] = useState("KL · --:-- MYT");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [prepareLanyard, setPrepareLanyard] = useState(false);
  const [lanyardDropped, setLanyardDropped] = useState(false);
  const [lanyardActive, setLanyardActive] = useState(false);

  const lanyardIdentity = useMemo(
    () => ({
      name: view.brandName,
      avatarUrl: content.hero.avatarUrl,
    }),
    [view.brandName, content.hero.avatarUrl],
  );

  const worldStateRef = useRef(createInitialWorldState("forest"));
  const jumpToChapterRef = useRef<(chapter: MonographChapterKey) => void>(
    () => undefined,
  );
  const overlayOpenRef = useRef(false);
  const lanyardDroppedRef = useRef(false);
  const lanyardActiveRef = useRef(false);
  const lanyardTrackRef = useRef<LanyardAnchorTrack | null>(null);

  // DOM refs for 60fps inertial camera engine
  const spacerRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLElement>(null);
  const nameLeftRef = useRef<HTMLHeadingElement>(null);
  const nameRightRef = useRef<HTMLSpanElement>(null);
  const asideTopRef = useRef<HTMLDivElement>(null);
  const asideBotRef = useRef<HTMLParagraphElement>(null);
  const openDividerRef = useRef<HTMLDivElement>(null);
  const startCueRef = useRef<HTMLButtonElement>(null);
  const streamRef = useRef<HTMLDivElement>(null);
  const equatorLaserRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const railPctRef = useRef<HTMLSpanElement>(null);
  const railChaptersRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorTextRef = useRef<HTMLSpanElement>(null);

  const profileZoneRef = useRef<HTMLElement | null>(null);
  const lanyardBayRef = useRef<HTMLDivElement | null>(null);
  const experienceZoneRef = useRef<HTMLElement | null>(null);
  const projectsZoneRef = useRef<HTMLElement | null>(null);
  const stackZoneRef = useRef<HTMLElement | null>(null);
  const honoursZoneRef = useRef<HTMLElement | null>(null);
  const finaleZoneRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    overlayOpenRef.current = menuOpen || drawerMode.kind !== "closed";
  }, [menuOpen, drawerMode]);

  useEffect(() => {
    worldStateRef.current.targetTheme = theme === "electric" ? 1 : 0;
  }, [theme]);

  const applyTheme = useCallback((next: MonographTheme) => {
    worldStateRef.current.targetTheme = next === "electric" ? 1 : 0;
    try {
      localStorage.setItem(MONOGRAPH_THEME_KEY, next);
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
    window.dispatchEvent(new Event(MONOGRAPH_THEME_EVENT));
  }, []);

  // Let the opening animation finish before importing Three.js, unless navigation starts first.
  useEffect(() => {
    const prepare = () => {
      setPrepareLanyard(true);
      clearTimeout(timer);
      window.removeEventListener("scroll", prepare);
    };
    const timer = window.setTimeout(prepare, 900);
    window.addEventListener("scroll", prepare, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", prepare);
    };
  }, []);

  // Kuala Lumpur live clock
  useEffect(() => {
    const tick = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kuala_Lumpur",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setClockText(`KL · ${formatted} MYT`);
      } catch {
        setClockText("KL · UTC+8");
      }
    };
    tick();
    const interval = window.setInterval(tick, 15_000);
    return () => window.clearInterval(interval);
  }, []);

  // Escape key closes drawer and Index overlay
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerMode({ kind: "closed" });
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Magnetic inspect reticle over project monoliths
  useEffect(() => {
    const ring = cursorRingRef.current;
    const cTxt = cursorTextRef.current;
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;

    if (!ring || reducedMotion || !finePointer) return;

    const c = { x: -100, y: -100, tx: -100, ty: -100 };
    let raf = 0;

    const tickCursor = () => {
      raf = 0;
      c.x += (c.tx - c.x) * 0.22;
      c.y += (c.ty - c.y) * 0.22;
      ring.style.transform = `translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,0) translate(-50%,-50%)`;
      if (Math.abs(c.tx - c.x) > 0.4 || Math.abs(c.ty - c.y) > 0.4) {
        raf = requestAnimationFrame(tickCursor);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      c.tx = event.clientX;
      c.ty = event.clientY;
      const target = event.target instanceof Element ? event.target : null;
      const host = target?.closest<HTMLElement>("[data-cursor]");
      const inspect =
        Boolean(host && host.dataset.cursor === "inspect") &&
        !overlayOpenRef.current;
      ring.classList.toggle("is-on", inspect);
      ring.classList.toggle("is-inspect", inspect);
      if (cTxt) {
        cTxt.textContent = inspect ? host?.dataset.cursorText || "OPEN" : "";
      }
      if (!raf) raf = requestAnimationFrame(tickCursor);
    };

    const onPointerLeave = () => {
      ring.classList.remove("is-on");
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Continuous horizontal camera engine
  useEffect(() => {
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let introSpan = 900;
    let maxHorizontal = 5000;
    let smoothScroll = window.scrollY || 0;

    const chapterScrollMap: Record<MonographChapterKey, number> = {
      opening: 0,
      profile: 900,
      experience: 2100,
      projects: 3300,
      stack: 5200,
      honours: 6400,
      finale: 7600,
    };

    const isHorizontalActive = () =>
      window.innerWidth > 960 && window.innerHeight > 620 && !reducedMotion;

    const getZoneMap = (): Record<
      Exclude<MonographChapterKey, "opening">,
      HTMLElement | null
    > => ({
      profile: profileZoneRef.current,
      experience: experienceZoneRef.current,
      projects: projectsZoneRef.current,
      stack: stackZoneRef.current,
      honours: honoursZoneRef.current,
      finale: finaleZoneRef.current,
    });

    const calibrateLayout = () => {
      const spacer = spacerRef.current;
      const stream = streamRef.current;
      if (!isHorizontalActive() || !spacer || !stream) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      introSpan = Math.round(vh * 1.1);
      maxHorizontal = Math.max(0, stream.scrollWidth - vw);
      spacer.style.height = `${introSpan + maxHorizontal + vh}px`;

      chapterScrollMap.opening = 0;
      chapterScrollMap.profile = introSpan;

      const zones = getZoneMap();
      (
        [
          "experience",
          "projects",
          "stack",
          "honours",
          "finale",
        ] as const
      ).forEach((key) => {
        const el = zones[key];
        if (el) {
          chapterScrollMap[key] =
            introSpan + clamp(el.offsetLeft, 0, maxHorizontal);
        }
      });
    };

    calibrateLayout();
    window.addEventListener("resize", calibrateLayout, { passive: true });
    window.addEventListener("orientationchange", calibrateLayout, {
      passive: true,
    });
    if (document.fonts?.ready) {
      void document.fonts.ready.then(calibrateLayout);
    }

    const onWheel = (event: WheelEvent) => {
      if (!isHorizontalActive() || overlayOpenRef.current) return;
      if (
        Math.abs(event.deltaX) > Math.abs(event.deltaY) &&
        Math.abs(event.deltaX) > 2
      ) {
        window.scrollBy(0, event.deltaX);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (!isHorizontalActive() || overlayOpenRef.current) return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
      if (event.key === "ArrowRight") {
        window.scrollBy({ top: 340, behavior: "smooth" });
      } else if (event.key === "ArrowLeft") {
        window.scrollBy({ top: -340, behavior: "smooth" });
      }
    };
    document.addEventListener("keydown", onKeyDown);

    const jumpToChapter = (chapter: MonographChapterKey) => {
      setMenuOpen(false);
      if (!isHorizontalActive()) {
        const zones = getZoneMap();
        const targetEl =
          chapter === "opening" ? curtainRef.current : zones[chapter];
        targetEl?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
        });
        return;
      }
      calibrateLayout();
      window.scrollTo({
        top: chapterScrollMap[chapter] ?? 0,
        behavior: "smooth",
      });
    };

    jumpToChapterRef.current = jumpToChapter;
    window.__portfolioJumpToSection = (sectionId: string) => {
      const mapped = SECTION_ID_TO_CHAPTER[sectionId] ?? "opening";
      jumpToChapter(mapped);
    };

    let frameId = 0;
    const monoliths = Array.from(
      streamRef.current?.querySelectorAll<HTMLElement>(".mg-work-monolith") ?? [],
      (element) => ({
        element,
        art: element.querySelector<HTMLElement>(".mg-monolith-art"),
        centerX: 0,
      }),
    );

    let lastFrame = 0;
    const scheduleFrame = () => {
      if (!frameId) frameId = requestAnimationFrame(renderFrame);
    };
    function renderFrame(now: number) {
      frameId = 0;
      const state = worldStateRef.current;

      if (!isHorizontalActive()) {
        state.scrollDark = clamp(
          (window.scrollY || 0) / Math.max(1, window.innerHeight),
          0,
          1,
        );
        if (lanyardBayRef.current) {
          const lr = lanyardBayRef.current.getBoundingClientRect();
          const vh = Math.max(1, window.innerHeight);
          const inView = lr.bottom > -120 && lr.top < vh + 120;
          const inDropZone = lr.top < vh * 0.85 && lr.bottom > vh * 0.15;
          let justDropped = false;
          if (inDropZone && !lanyardDroppedRef.current) {
            lanyardDroppedRef.current = true;
            setLanyardDropped(true);
            justDropped = true;
          }
          const justActivated = inView && !lanyardActiveRef.current;
          lanyardTrackRef.current = {
            xNorm: 0.5,
            yNorm: lr.top / vh,
            visible: inView,
            snap:
              justDropped ||
              justActivated ||
              Boolean(lanyardTrackRef.current?.snap),
          };
          if (inView !== lanyardActiveRef.current) {
            lanyardActiveRef.current = inView;
            setLanyardActive(inView);
          }
        }
        return;
      }

      const vw = window.innerWidth;
      const targetScroll = window.scrollY || window.pageYOffset;
      const delta = targetScroll - smoothScroll;
      // Keep the same settling time on 60 Hz and high-refresh displays.
      const elapsed = lastFrame ? Math.min(50, now - lastFrame) : 1000 / 60;
      smoothScroll += delta * (1 - Math.pow(0.87, elapsed * 0.06));
      if (Math.abs(delta) < 0.25) {
        smoothScroll = targetScroll;
        lastFrame = 0;
      } else {
        lastFrame = now;
        scheduleFrame();
      }

      const totalMax = Math.max(1, introSpan + maxHorizontal);
      const overallProg = clamp(smoothScroll / totalMax, 0, 1);
      state.progress = overallProg;
      state.scrollDark = clamp(smoothScroll / (introSpan * 1.45), 0, 1);

      // Phase 1: Giant Name Split Curtain
      const splitP = clamp(smoothScroll / Math.max(1, introSpan), 0, 1);
      const splitEase = splitP * splitP * (3 - 2 * splitP);

      if (nameLeftRef.current) {
        nameLeftRef.current.style.transform = `translate3d(${(-splitEase * 52).toFixed(2)}vw,0,0)`;
      }
      if (nameRightRef.current) {
        nameRightRef.current.style.transform = `translate3d(${(splitEase * 52).toFixed(2)}vw,0,0)`;
      }
      if (asideTopRef.current) {
        asideTopRef.current.style.transform = `translate3d(${(splitEase * 20).toFixed(2)}vw,0,0)`;
      }
      if (asideBotRef.current) {
        asideBotRef.current.style.transform = `translate3d(${(-splitEase * 20).toFixed(2)}vw,0,0)`;
      }

      const curtainOpacity = clamp(
        1 - Math.max(0, splitP - 0.06) / 0.44,
        0,
        1,
      );
      if (curtainRef.current) {
        curtainRef.current.style.opacity = curtainOpacity.toFixed(3);
        curtainRef.current.style.visibility =
          curtainOpacity < 0.01 ? "hidden" : "visible";
      }
      if (openDividerRef.current) {
        openDividerRef.current.style.transform = `scaleX(${(1 + splitEase * 0.35).toFixed(3)})`;
      }
      if (startCueRef.current) {
        startCueRef.current.style.pointerEvents =
          curtainOpacity > 0.2 ? "auto" : "none";
      }

      // Phase 2: One Continuous Horizontal World
      const emergeP = clamp((splitP - 0.48) / 0.52, 0, 1);
      const emergeEase = 1 - Math.pow(1 - emergeP, 3);
      const horizX = -clamp(smoothScroll - introSpan, 0, maxHorizontal);
      const emergeShift = (1 - emergeEase) * (vw * 0.14);
      const velSkew = lastFrame ? clamp(-delta * 0.012, -2.0, 2.0) : 0;

      state.panX = -horizX / Math.max(1, vw);

      const stream = streamRef.current;
      if (stream) {
        stream.style.opacity = emergeEase.toFixed(3);
        stream.classList.toggle("is-interactive", emergeEase > 0.5);
        stream.style.transform = `translate3d(${(horizX + emergeShift).toFixed(2)}px, 0, 0) scale(${(0.93 + emergeEase * 0.07).toFixed(4)}) skewX(${velSkew.toFixed(3)}deg)`;

        // Read all positions before changing transforms to avoid layout work per card.
        for (const item of monoliths) {
          const rect = item.element.getBoundingClientRect();
          item.centerX = rect.left + rect.width * 0.5;
        }
        for (const { element: m, art, centerX } of monoliths) {
          const d = clamp((centerX - vw * 0.5) / (vw * 0.68), -1.35, 1.35);
          m.style.transform = `translate3d(0,0,${(-Math.abs(d) * 102).toFixed(1)}px) rotateY(${(-d * 19).toFixed(2)}deg)`;
          m.style.opacity = clamp(1 - Math.abs(d) * 0.36, 0.44, 1).toFixed(3);
          if (art) {
            art.style.transform = `translate3d(${(-d * 24).toFixed(1)}px,0,0)`;
          }
        }
      }

      // Experience Equator Laser Progress
      if (equatorLaserRef.current && experienceZoneRef.current) {
        const tr = experienceZoneRef.current.getBoundingClientRect();
        const ep = clamp(
          (vw * 0.85 - tr.left) / Math.max(1, tr.width * 0.85),
          0,
          1,
        );
        equatorLaserRef.current.style.transform = `scaleX(${ep.toFixed(4)})`;
      }

      // Scroll-Triggered 3D Lanyard Overlay Tracking (Full-Viewport, Zero Cutoff)
      if (lanyardBayRef.current) {
        const lr = lanyardBayRef.current.getBoundingClientRect();
        const inView =
          lr.right > -vw * 0.25 && lr.left < vw * 1.15 && emergeEase > 0.35;
        const inDropZone = lr.left < vw * 0.85 && lr.right > vw * 0.10;
        let justDropped = false;
        if (inDropZone && !lanyardDroppedRef.current) {
          lanyardDroppedRef.current = true;
          setLanyardDropped(true);
          justDropped = true;
        } else if (smoothScroll < introSpan * 0.25 && lanyardDroppedRef.current) {
          lanyardDroppedRef.current = false;
          setLanyardDropped(false);
        }
        const justActivated = inView && !lanyardActiveRef.current;
        lanyardTrackRef.current = {
          xNorm: (lr.left + lr.width * 0.5) / Math.max(1, vw),
          yNorm: null,
          visible: inView,
          snap:
            justDropped ||
            justActivated ||
            Boolean(lanyardTrackRef.current?.snap),
        };
        if (inView !== lanyardActiveRef.current) {
          lanyardActiveRef.current = inView;
          setLanyardActive(inView);
        }
      }

      // Bottom 1px Progress Rail & Active Chapter
      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleX(${overallProg.toFixed(4)})`;
      }
      if (railPctRef.current) {
        const pct = String(Math.round(overallProg * 100)).padStart(2, "0");
        const label = `${pct}% · ${overallProg > 0.96 ? "END" : "SCROLL →"}`;
        if (railPctRef.current.textContent !== label) railPctRef.current.textContent = label;
      }

      let activeCh: MonographChapterKey = "opening";
      if (smoothScroll >= chapterScrollMap.finale - vw * 0.35) {
        activeCh = "finale";
      } else if (smoothScroll >= chapterScrollMap.honours - vw * 0.35) {
        activeCh = "honours";
      } else if (smoothScroll >= chapterScrollMap.stack - vw * 0.35) {
        activeCh = "stack";
      } else if (smoothScroll >= chapterScrollMap.projects - vw * 0.35) {
        activeCh = "projects";
      } else if (smoothScroll >= chapterScrollMap.experience - vw * 0.35) {
        activeCh = "experience";
      } else if (smoothScroll >= introSpan * 0.65) {
        activeCh = "profile";
      }

      const railBtns =
        railChaptersRef.current?.querySelectorAll<HTMLButtonElement>(
          ".mg-rail-btn",
        );
      railBtns?.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.ch === activeCh);
      });
    }

    // No gallery measurements or style writes while the camera is stationary.
    const layoutObserver = new ResizeObserver(() => {
      calibrateLayout();
      scheduleFrame();
    });
    if (streamRef.current) layoutObserver.observe(streamRef.current);
    window.addEventListener("scroll", scheduleFrame, { passive: true });
    window.addEventListener("resize", scheduleFrame, { passive: true });
    scheduleFrame();

    return () => {
      layoutObserver.disconnect();
      window.removeEventListener("scroll", scheduleFrame);
      window.removeEventListener("resize", scheduleFrame);
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", calibrateLayout);
      window.removeEventListener("orientationchange", calibrateLayout);
      window.removeEventListener("wheel", onWheel);
      document.removeEventListener("keydown", onKeyDown);
      delete window.__portfolioJumpToSection;
    };
  }, [view.projects.length, view.stations.length]);

  const jumpTo = (chapter: MonographChapterKey) => {
    jumpToChapterRef.current(chapter);
  };

  async function handleCopyEmail() {
    if (!view.contact.email) return;
    let didCopy = false;
    try {
      await navigator.clipboard.writeText(view.contact.email);
      didCopy = true;
    } catch {
      try {
        const helper = document.createElement("textarea");
        helper.value = view.contact.email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        didCopy = false;
      }
    }
    if (didCopy) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  }

  const timelineStations = view.stations.slice(0, 4);

  return (
    <div className="mg-shell" data-monograph-theme={theme}>
      <TopographicCanvas worldStateRef={worldStateRef} activeTheme={theme} />
      <div className="mg-world-grain" aria-hidden="true" />
      <div
        ref={cursorRingRef}
        className="mg-cursor-ring"
        aria-hidden="true"
      >
        <span ref={cursorTextRef} />
      </div>

      {/* WHISPER TOP PERIMETER CHROME */}
      <header className="mg-chrome-top">
        <div className="mg-chrome-left">
          <button
            type="button"
            className="mg-brand-link"
            onClick={() => jumpTo("opening")}
          >
            <span className="mg-brand-dot" aria-hidden="true" />
            {settings.logoUrl ? <Image src={settings.logoUrl} width={80} height={26} style={{height:26,objectFit:"contain"}} unoptimized alt={view.brandName} /> : <span>{view.brandName}</span>}
          </button>
          <span className="mg-chrome-meta">{clockText}</span>
        </div>

        <div className="mg-chrome-right">
          <div className="mg-theme-inline" role="group" aria-label="Color theme">
            <button
              type="button"
              aria-pressed={theme === "forest"}
              onClick={() => applyTheme("forest")}
            >
              Forest
            </button>
            <span className="mg-theme-sep" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              aria-pressed={theme === "electric"}
              onClick={() => applyTheme("electric")}
            >
              Electric
            </button>
          </div>
          <button
            type="button"
            className="mg-menu-link"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            Index
          </button>
        </div>
      </header>

      {/* FULL-SCREEN TYPOGRAPHIC INDEX OVERLAY */}
      <aside
        className={`mg-index-overlay${menuOpen ? " is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="mg-idx-head">
          <span>Portfolio Index — {view.brandName}</span>
          <button
            type="button"
            className="mg-drawer-close"
            onClick={() => setMenuOpen(false)}
          >
            Close [×]
          </button>
        </div>
        <nav className="mg-idx-list" aria-label="Chapters">
          <button
            type="button"
            className="mg-idx-item"
            onClick={() => jumpTo("opening")}
          >
            <span className="mg-idx-num">01</span>
            <span className="mg-idx-title">Opening</span>
            <span className="mg-idx-sub">Introduction</span>
          </button>
          <button
            type="button"
            className="mg-idx-item"
            onClick={() => jumpTo("profile")}
          >
            <span className="mg-idx-num">02</span>
            <span className="mg-idx-title">About</span>
            <span className="mg-idx-sub">Profile &amp; Résumé</span>
          </button>
          <button
            type="button"
            className="mg-idx-item"
            onClick={() => jumpTo("experience")}
          >
            <span className="mg-idx-num">03</span>
            <span className="mg-idx-title">Experience</span>
            <span className="mg-idx-sub">Career &amp; Education</span>
          </button>
          <button
            type="button"
            className="mg-idx-item"
            onClick={() => jumpTo("projects")}
          >
            <span className="mg-idx-num">04</span>
            <span className="mg-idx-title">Projects</span>
            <span className="mg-idx-sub">Selected Builds</span>
          </button>
          <button
            type="button"
            className="mg-idx-item"
            onClick={() => jumpTo("stack")}
          >
            <span className="mg-idx-num">05</span>
            <span className="mg-idx-title">Tech Stack</span>
            <span className="mg-idx-sub">
              {view.domains.length} Domains · {view.totalTools} Tools
            </span>
          </button>
          <button
            type="button"
            className="mg-idx-item"
            onClick={() => jumpTo("honours")}
          >
            <span className="mg-idx-num">06</span>
            <span className="mg-idx-title">Honours</span>
            <span className="mg-idx-sub">
              {view.certifications.length} Verified Credentials
            </span>
          </button>
          <button
            type="button"
            className="mg-idx-item"
            onClick={() => jumpTo("finale")}
          >
            <span className="mg-idx-num">07</span>
            <span className="mg-idx-title">Contact</span>
            <span className="mg-idx-sub">Get in Touch</span>
          </button>
        </nav>
        <div className="mg-idx-foot">
          <span>{view.indexFooterLeft}</span>
          <span>{view.contact.email}</span>
        </div>
      </aside>

      {/* BOTTOM 1PX ARCHITECTURAL PROGRESS RAIL */}
      <nav className="mg-rail-bottom" aria-label="Horizontal chapters">
        <div className="mg-rail-line" aria-hidden="true">
          <div ref={railFillRef} className="mg-rail-fill" />
        </div>
        <div className="mg-rail-labels">
          <div ref={railChaptersRef} className="mg-rail-chapters">
            {RAIL_CHAPTERS.map((chapter, index) => (
              <button
                key={chapter.key}
                type="button"
                className={`mg-rail-btn${index === 0 ? " is-active" : ""}`}
                data-ch={chapter.key}
                onClick={() => jumpTo(chapter.key)}
              >
                {chapter.label}
              </button>
            ))}
          </div>
          <span ref={railPctRef} className="mg-rail-telemetry">
            00% · SCROLL →
          </span>
        </div>
      </nav>

      {/* NATIVE SCROLL RUNWAY DRIVER */}
      <div ref={spacerRef} className="mg-runway-spacer" aria-hidden="true" />

      {/* SINGLE CONTINUOUS CINEMA VIEWPORT */}
      <main className="mg-cinema-viewport">
        {/* LAYER A · 01 OPENING SPLIT CURTAIN */}
        <section
          ref={curtainRef}
          id="home"
          className="mg-opening-curtain"
          aria-label="Opening"
        >
          <div className="mg-open-row top">
            <h1 ref={nameLeftRef} className="mg-giant-name">
              {view.nameLeft}
            </h1>
            <div ref={asideTopRef} className="mg-open-aside">
              <strong>{view.roleCompanyLine}</strong>
              <br />
              Full-Stack Software Engineering
              <br />
              Web · Mobile · Backend APIs · AI Workflows
            </div>
          </div>

          <div ref={openDividerRef} className="mg-open-divider">
            <span className="mg-open-line" />
            <p className="mg-open-tagline">
              {"Frontend "}
              <span>Craft</span>
              {" & Full-Stack Architecture"}
            </p>
            <span className="mg-open-line" />
          </div>

          <div className="mg-open-row bot">
            <p ref={asideBotRef} className="mg-open-aside-left">
              {view.locationBio}
            </p>
            <span
              ref={nameRightRef}
              className="mg-giant-name"
              aria-hidden="true"
            >
              {view.nameRight}
            </span>
          </div>

          <button
            ref={startCueRef}
            type="button"
            className="mg-open-scroll-cue"
            onClick={() => jumpTo("profile")}
          >
            <span>Scroll to Explore</span>
            <span className="mg-cue-bar" aria-hidden="true" />
          </button>
        </section>

        {/* LAYER B · ONE UNBROKEN CONTINUOUS HORIZONTAL WORLD */}
        <div ref={streamRef} className="mg-gallery-stream">
          {/* 02 · ABOUT ME */}
          <section
            ref={profileZoneRef}
            id="about"
            className="mg-chapter-bay"
            data-zone="profile"
          >
            <span className="mg-drift-word" aria-hidden="true">
              PROFILE
            </span>

            <div className="mg-bay-inner mg-thesis-grid">
              <div className="mg-thesis-copy">
                <span className="mg-kicker">02 · About Me</span>
                <h2 className="mg-thesis-headline">
                  Engineering with <span>clarity</span> and intent.
                </h2>
                <p className="mg-thesis-text">
                  <strong>Frontend Developer at Tencent</strong> and{" "}
                  <strong>Software Engineering Honours graduate from UTAR</strong>
                  . I care deeply about code quality, clean architecture, and
                  engineering best practices—building across web, mobile, and
                  backend services while using AI thoughtfully to ship
                  maintainable products.
                </p>
                <div className="mg-thesis-links">
                  {view.resumeUrl ? (
                    <a
                      href={view.resumeUrl}
                      download="Tang-Wai-Kit-Resume.pdf"
                      data-analytics-event="download_resume"
                      className="mg-btn-solid"
                    >
                      <span>Download Résumé (PDF)</span>
                      <span>↓</span>
                    </a>
                  ) : null}
                  <button
                    type="button"
                    className="mg-text-action mg-text-action--muted"
                    onClick={() => jumpTo("experience")}
                  >
                    View Experience →
                  </button>
                </div>
              </div>

              <div className="mg-metrics-constellation">
                {view.proofPoints.map((point, index) => (
                  <div
                    className="mg-stat-node"
                    key={`${point.num}-${point.title}-${index}`}
                  >
                    <span className="mg-stat-num">{point.num}</span>
                    <span className="mg-stat-title">{point.title}</span>
                    {point.sub ? (
                      <span className="mg-stat-sub">{point.sub}</span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 02.5 · SEAMLESS LANYARD BRIDGE TRACKER (NO DIVIDER LINE) */}
          <div
            ref={lanyardBayRef}
            className="mg-lanyard-bay"
            aria-hidden="true"
          />

          {/* 03 · EXPERIENCE & EDUCATION */}
          <section
            ref={experienceZoneRef}
            id="work"
            className="mg-chapter-bay"
            data-zone="experience"
          >
            <span className="mg-drift-word" aria-hidden="true">
              2021—2026
            </span>

            <div className="mg-bay-inner mg-traj-wrap">
              <div className="mg-traj-header">
                <div>
                  <span className="mg-kicker">03 · Experience &amp; Education</span>
                  <h2>
                    Where I’ve <span>worked &amp; studied.</span>
                  </h2>
                </div>
                <p>
                  My path from Software Engineering Honours at UTAR to
                  full-stack product delivery at Revnology and frontend
                  engineering at Tencent.
                </p>
              </div>

              <div className="mg-equator-stage">
                <div className="mg-equator-track" aria-hidden="true">
                  <div ref={equatorLaserRef} className="mg-equator-laser" />
                </div>

                {timelineStations.map((station, index) => {
                  const slot = index + 1;
                  return (
                    <Fragment key={station.id}>
                      <div
                        className={`mg-eq-pin mg-eq-pin--${slot}${station.isCurrent ? " is-current" : ""}`}
                      >
                        <span className="mg-pin-dot" />
                        <span className="mg-pin-year">{station.period}</span>
                      </div>
                      <article className={`mg-eq-card mg-eq-card--${slot}`}>
                        <h3 className="mg-station-role">{station.role}</h3>
                        <span className="mg-station-org">
                          {station.organization}
                        </span>
                        {station.bullets && station.bullets.length > 0 ? (
                          <ul className="mg-station-points">
                            {station.bullets.map((bullet, bIdx) => (
                              <li key={`${station.id}-b-${bIdx}`}>
                                {renderSegments(bullet)}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {station.summary ? (
                          <p className="mg-station-desc">
                            {renderSegments(station.summary)}
                          </p>
                        ) : null}
                      </article>
                    </Fragment>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 04 · SELECTED PROJECTS */}
          <section
            ref={projectsZoneRef}
            id="projects"
            className="mg-zone-works"
            data-zone="projects"
          >
            <span
              className="mg-drift-word"
              style={{ left: "34%" }}
              aria-hidden="true"
            >
              PROJECTS
            </span>

            <div className="mg-works-intro-col">
              <span className="mg-kicker">04 · Selected Projects</span>
              <h2>
                Things I’ve <span>built.</span>
              </h2>
              <p>
                Explore the CMS behind this site, a smart wardrobe, a metro
                tracker, and a publishing platform.
                Select any project to view its architecture and stack.
              </p>
            </div>

            {view.projects.map((project) => (
              <article
                key={project.id}
                className="mg-work-monolith"
                data-cursor="inspect"
                data-cursor-text="DETAILS"
                tabIndex={0}
                role="button"
                aria-label={`View ${project.title} details`}
                onClick={() => {
                  cursorRingRef.current?.classList.remove("is-on", "is-inspect");
                  setDrawerMode({ kind: "project", project });
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    cursorRingRef.current?.classList.remove(
                      "is-on",
                      "is-inspect",
                    );
                    setDrawerMode({ kind: "project", project });
                  }
                }}
              >
                <div className="mg-monolith-canvas" data-artwork={project.artwork}>
                  {project.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.imageUrl}
                      alt=""
                      className="mg-monolith-cover-img"
                    />
                  ) : (
                    <>
                      <div className="mg-monolith-grid-bg" />
                      <div className="mg-monolith-art">
                        <ProjectBlueprintSvg artwork={project.artwork} />
                      </div>
                    </>
                  )}
                </div>
                <div className="mg-monolith-caption">
                  <h3>{project.title}</h3>
                  <span className="mg-monolith-open-cue">View Details →</span>
                </div>
                <p className="mg-monolith-brief">{project.brief}</p>
              </article>
            ))}
          </section>

          {/* 05 · TECH STACK */}
          <section
            ref={stackZoneRef}
            id="skills"
            className="mg-chapter-bay"
            data-zone="stack"
          >
            <span className="mg-drift-word" aria-hidden="true">
              TOOLKIT
            </span>

            <TechAtlasStage
              domains={view.domains}
              totalTools={view.totalTools}
              worldStateRef={worldStateRef}
            />
          </section>

          {/* 06 · CERTIFICATIONS & HONOURS */}
          <section
            ref={honoursZoneRef}
            id="achievements"
            className="mg-chapter-bay"
            data-zone="honours"
          >
            <span className="mg-drift-word" aria-hidden="true">
              HONOURS
            </span>

            <div className="mg-bay-inner mg-honours-wrap">
              <div className="mg-honours-head">
                <div>
                  <span className="mg-kicker">06 · Verified Credentials</span>
                  <h2>
                    {"Certifications & "}
                    <span>honours.</span>
                  </h2>
                </div>
                <p>
                  Academic honours and verified industry certifications across
                  cloud infrastructure, UX design, RAG applications, and
                  full-stack development.
                </p>
              </div>

              <div
                className="mg-cert-ledger"
                style={
                  {
                    "--cert-rows": Math.max(1, view.certifications.length),
                  } as CSSProperties
                }
              >
                {view.certifications.map((cert) => {
                  const inner = (
                    <>
                      <span className="mg-cert-n">{cert.num}</span>
                      <span className="mg-cert-issuer">{cert.issuer}</span>
                      <span className="mg-cert-name">{cert.title}</span>
                      <span className="mg-cert-meta">
                        <span>{cert.year}</span>
                        {cert.href ? (
                          <span className="mg-cert-arr">↗</span>
                        ) : null}
                      </span>
                    </>
                  );

                  if (!cert.href) {
                    return (
                      <div key={cert.id} className="mg-cert-line">
                        {inner}
                      </div>
                    );
                  }

                  return (
                    <a
                      key={cert.id}
                      href={cert.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mg-cert-line"
                    >
                      {inner}
                    </a>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 07 · CONTACT */}
          <section
            ref={finaleZoneRef}
            id="contact"
            className="mg-chapter-bay"
            data-zone="finale"
          >
            <span className="mg-drift-word" aria-hidden="true">
              CONTACT
            </span>

            <div className="mg-bay-inner mg-finale-wrap">
              <span className="mg-kicker">07 · Get in Touch</span>
              <h2 className="mg-finale-title">
                Let’s build <span>something</span>
                <br />
                worth shipping.
              </h2>
              <p className="mg-thesis-text mg-finale-intro">
                Open to thoughtful engineering opportunities, product
                collaborations, or a conversation about frontend and full-stack
                systems.
              </p>

              <div className="mg-finale-row">
                <div className="mg-finale-email-wrap">
                  <a
                    href={`mailto:${view.contact.email}`}
                    className="mg-finale-email"
                  >
                    {view.contact.email}
                  </a>
                  <button
                    type="button"
                    className="mg-copy-tag"
                    onClick={() => void handleCopyEmail()}
                  >
                    {copiedEmail ? "Copied ✓" : "Copy"}
                  </button>
                </div>

                <div className="mg-finale-actions">
                  <button
                    type="button"
                    className="mg-btn-solid"
                    onClick={() => setDrawerMode({ kind: "contact" })}
                  >
                    Send a Message →
                  </button>
                  {view.contact.github ? (
                    <a
                      href={view.contact.github}
                      target="_blank"
                      rel="noreferrer"
                      className="mg-text-action mg-text-action--muted"
                    >
                      GitHub ↗
                    </a>
                  ) : null}
                  {view.contact.linkedin ? (
                    <a
                      href={view.contact.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="mg-text-action mg-text-action--muted"
                    >
                      LinkedIn ↗
                    </a>
                  ) : null}
                  {view.contact.x ? (
                    <a
                      href={view.contact.x}
                      target="_blank"
                      rel="noreferrer"
                      className="mg-text-action mg-text-action--muted"
                    >
                      X ↗
                    </a>
                  ) : null}
                  {view.contact.instagram ? (
                    <a
                      href={view.contact.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="mg-text-action mg-text-action--muted"
                    >
                      Instagram ↗
                    </a>
                  ) : null}
                  {view.resumeUrl ? (
                    <a
                      href={view.resumeUrl}
                      download="Tang-Wai-Kit-Resume.pdf"
                      data-analytics-event="download_resume"
                      className="mg-text-action mg-text-action--muted"
                    >
                      Résumé ↓
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="mg-finale-foot-note">
                <span>
                  Kuala Lumpur · Selangor, Malaysia (UTC+8) · Frontend Developer
                  at Tencent
                </span>
                <button
                  type="button"
                  className="mg-rewind-btn"
                  onClick={() => jumpTo("opening")}
                >
                  ← Back to Start
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* FULL-VIEWPORT PASS-THROUGH 3D LANYARD ACCENT (ZERO CUTOFF) */}
      {(prepareLanyard || lanyardDropped) && (
        <LanyardCard
          theme={theme}
          identity={lanyardIdentity}
          dropped={lanyardDropped}
          active={lanyardActive}
          interactive={!menuOpen && drawerMode.kind === "closed"}
          anchorTrackRef={lanyardTrackRef}
        />
      )}

      {/* SLIDE-OVER PROJECT DETAILS & MESSAGE DRAWER */}
      <MonographDrawers
        mode={drawerMode}
        contactEmail={view.contact.email}
        onClose={() => setDrawerMode({ kind: "closed" })}
      />
    </div>
  );
}
