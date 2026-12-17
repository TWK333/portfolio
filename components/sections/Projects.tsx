"use client";

import { TechIcon } from "@/components/ui/TechIcon";

import { ordered } from "@/lib/cms/presentation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
} from "react";
import { useTheme } from "next-themes";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
} from "react-icons/fi";

import CircularCarousel, {
  type CircularCarouselHandle,
  type CircularCarouselItem,
} from "@/components/ui/CircularCarousel";
import type { PortfolioContent, ProjectItem } from "@/lib/cms/types";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sanitizeCssColor(color: string, fallback: string): string {
  const trimmed = color.trim();
  if (
    /^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,%\s/]+\)|hsla?\([0-9.,%\s/deg]+\))$/.test(
      trimmed,
    )
  ) {
    return trimmed;
  }
  return fallback;
}

function truncateText(text: string, maxLength: number): string {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

function formatWholeStackLine(stack: string[], maxLength: number): string {
  const picked: string[] = [];
  for (const raw of stack) {
    const token = raw.trim().toUpperCase();
    if (!token) continue;
    const candidate =
      picked.length > 0 ? `${picked.join(" · ")} · ${token}` : token;
    if (candidate.length <= maxLength) {
      picked.push(token);
    } else if (picked.length === 0) {
      picked.push(truncateText(token, maxLength));
      break;
    } else {
      break;
    }
  }
  return picked.length > 0 ? picked.join(" · ") : "SELECTED WORK";
}

type DomainVisualTheme = {
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  accent: string;
  secondaryGlow: string;
  schematic: string;
};

function buildDomainVisual(
  label: string,
  coverA: string,
  coverB: string,
): DomainVisualTheme {
  const key = label.trim().toLowerCase();

  if (/wardrobe|wear|vision|ai|fashion|closet/.test(key)) {
    return {
      bgStart: "#11130e",
      bgMid: "#181c13",
      bgEnd: "#0d0f0b",
      accent: "#dfff4f",
      secondaryGlow: coverB,
      schematic: `
        <g fill="none">
          <!-- Left Interactive Outfit Collage Canvas -->
          <rect x="52" y="102" width="446" height="292" rx="20" fill="rgba(12,13,10,0.68)" stroke="rgba(245,240,230,0.16)" stroke-width="1.5"/>
          <rect x="74" y="124" width="218" height="248" rx="14" fill="rgba(223,255,79,0.06)" stroke="#dfff4f" stroke-opacity="0.52" stroke-width="1.6"/>
          <!-- CV Detection Corner Brackets -->
          <path d="M74 156V124H106M260 124H292V156M292 340V372H260M106 372H74V340" stroke="#dfff4f" stroke-width="3" stroke-linecap="round"/>
          <!-- Stylized Garment Silhouette & Segmentation Reticle -->
          <path d="M150 176L168 164H198L216 176L238 198L222 222L206 212V312H160V212L144 222L128 198L150 176Z" fill="rgba(223,255,79,0.12)" stroke="rgba(245,240,230,0.72)" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="183" cy="242" r="28" stroke="#dfff4f" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 4"/>
          <circle cx="183" cy="242" r="5" fill="#dfff4f"/>
          <!-- Confidence Chip -->
          <rect x="92" y="330" width="142" height="26" rx="13" fill="rgba(11,11,9,0.82)" stroke="rgba(223,255,79,0.48)" stroke-width="1.1"/>
          <circle cx="108" cy="343" r="4" fill="#dfff4f"/>
          <text x="120" y="348" fill="#f5f0e6" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700" letter-spacing="1.2">98.4% TAGGED</text>

          <!-- Collage Layer Stack on right inside canvas -->
          <rect x="312" y="128" width="164" height="108" rx="12" fill="rgba(245,240,230,0.045)" stroke="rgba(245,240,230,0.18)" stroke-width="1.2"/>
          <rect x="328" y="144" width="54" height="54" rx="8" fill="rgba(223,255,79,0.14)" stroke="rgba(223,255,79,0.4)" stroke-width="1.1"/>
          <line x1="396" y1="158" x2="458" y2="158" stroke="rgba(245,240,230,0.72)" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="396" y1="176" x2="444" y2="176" stroke="rgba(245,240,230,0.34)" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="396" y1="194" x2="430" y2="194" stroke="#dfff4f" stroke-opacity="0.65" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="328" y1="216" x2="458" y2="216" stroke="rgba(245,240,230,0.16)" stroke-width="1.2"/>

          <rect x="312" y="254" width="164" height="118" rx="12" fill="rgba(245,240,230,0.035)" stroke="rgba(245,240,230,0.16)" stroke-width="1.2"/>
          <text x="328" y="280" fill="rgba(245,240,230,0.52)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="600" letter-spacing="1.6">WEATHER SYNC</text>
          <text x="328" y="316" fill="#f5f0e6" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800">28°C</text>
          <text x="404" y="314" fill="#dfff4f" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700">CLEAR</text>
          <rect x="328" y="334" width="132" height="20" rx="10" fill="rgba(223,255,79,0.12)" stroke="rgba(223,255,79,0.38)" stroke-width="1"/>
          <text x="394" y="348" text-anchor="middle" fill="#dfff4f" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="700" letter-spacing="1.1">REMBG · ALPHA</text>

          <!-- Right Pipeline Telemetry Modules -->
          <rect x="524" y="102" width="324" height="86" rx="16" fill="rgba(245,240,230,0.04)" stroke="rgba(245,240,230,0.16)" stroke-width="1.3"/>
          <text x="546" y="132" fill="rgba(245,240,230,0.52)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="600" letter-spacing="1.8">VISION PIPELINE</text>
          <rect x="546" y="150" width="276" height="8" rx="4" fill="rgba(245,240,230,0.1)"/>
          <rect x="546" y="150" width="224" height="8" rx="4" fill="#dfff4f"/>

          <rect x="524" y="206" width="324" height="86" rx="16" fill="rgba(245,240,230,0.035)" stroke="rgba(245,240,230,0.15)" stroke-width="1.3"/>
          <text x="546" y="236" fill="rgba(245,240,230,0.52)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="600" letter-spacing="1.8">COLLAGE ENGINE</text>
          <rect x="546" y="254" width="276" height="8" rx="4" fill="rgba(245,240,230,0.1)"/>
          <rect x="546" y="254" width="190" height="8" rx="4" fill="rgba(245,240,230,0.78)"/>

          <rect x="524" y="310" width="324" height="84" rx="16" fill="rgba(245,240,230,0.03)" stroke="rgba(245,240,230,0.14)" stroke-width="1.3"/>
          <text x="546" y="340" fill="rgba(245,240,230,0.52)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="600" letter-spacing="1.8">OCI · POSTGRESQL</text>
          <circle cx="818" cy="352" r="6" fill="#dfff4f"/>
          <circle cx="818" cy="352" r="14" stroke="#dfff4f" stroke-opacity="0.32" stroke-width="1.5"/>
          <text x="546" y="368" fill="#f5f0e6" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" font-weight="600">DOCKERIZED NESTJS API</text>
        </g>
      `,
    };
  }

  if (/metro|transit|rail|map|track|route/.test(key)) {
    return {
      bgStart: "#101417",
      bgMid: "#151b20",
      bgEnd: "#0c0f12",
      accent: "#7dd3fc",
      secondaryGlow: "rgba(125,211,252,0.24)",
      schematic: `
        <g fill="none">
          <!-- Architectural Transit Network Map Frame -->
          <rect x="52" y="102" width="796" height="292" rx="20" fill="rgba(10,13,16,0.72)" stroke="rgba(245,240,230,0.16)" stroke-width="1.5"/>
          <!-- Subtle coordinate lines -->
          <line x1="250" y1="102" x2="250" y2="394" stroke="rgba(245,240,230,0.07)" stroke-width="1.2" stroke-dasharray="5 6"/>
          <line x1="450" y1="102" x2="450" y2="394" stroke="rgba(245,240,230,0.07)" stroke-width="1.2" stroke-dasharray="5 6"/>
          <line x1="650" y1="102" x2="650" y2="394" stroke="rgba(245,240,230,0.07)" stroke-width="1.2" stroke-dasharray="5 6"/>
          <line x1="52" y1="248" x2="848" y2="248" stroke="rgba(245,240,230,0.07)" stroke-width="1.2"/>

          <!-- Secondary Chalk Loop Line -->
          <path d="M98 166H246C296 166 322 296 392 296H676C722 296 742 232 804 232" stroke="rgba(245,240,230,0.28)" stroke-width="3" stroke-linecap="round"/>
          <!-- Cyan Northern Corridor -->
          <path d="M116 334C210 334 252 204 356 204H562C634 204 666 328 796 328" stroke="#7dd3fc" stroke-opacity="0.72" stroke-width="4" stroke-linecap="round"/>
          <!-- Primary Chartreuse Express Line -->
          <path d="M92 266H236C310 266 338 164 432 164H618C688 164 714 236 808 236" stroke="#dfff4f" stroke-opacity="0.9" stroke-width="4.5" stroke-linecap="round"/>

          <!-- Station Nodes -->
          <circle cx="156" cy="266" r="7" fill="#101417" stroke="#dfff4f" stroke-width="3"/>
          <circle cx="294" cy="242" r="9" fill="#101417" stroke="#7dd3fc" stroke-width="3"/>
          <circle cx="432" cy="164" r="11" fill="#101417" stroke="#dfff4f" stroke-width="3.4"/>
          <circle cx="432" cy="164" r="24" stroke="#dfff4f" stroke-opacity="0.3" stroke-width="1.6"/>
          <circle cx="562" cy="204" r="8" fill="#7dd3fc"/>
          <circle cx="628" cy="168" r="8" fill="#dfff4f"/>
          <circle cx="718" cy="296" r="7" fill="#101417" stroke="rgba(245,240,230,0.72)" stroke-width="2.6"/>
          <circle cx="782" cy="236" r="8" fill="#101417" stroke="#dfff4f" stroke-width="3"/>

          <!-- Live Telemetry HUD Pill -->
          <rect x="466" y="122" width="184" height="30" rx="15" fill="rgba(16,20,23,0.9)" stroke="rgba(223,255,79,0.52)" stroke-width="1.2"/>
          <circle cx="484" cy="137" r="4.5" fill="#dfff4f"/>
          <text x="498" y="142" fill="#f5f0e6" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700" letter-spacing="1.4">LIVE · INTERCHANGE</text>

          <!-- Bottom-left route telemetry inside map -->
          <rect x="78" y="122" width="152" height="28" rx="14" fill="rgba(125,211,252,0.12)" stroke="rgba(125,211,252,0.42)" stroke-width="1.1"/>
          <text x="154" y="140" text-anchor="middle" fill="#7dd3fc" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11.5" font-weight="700" letter-spacing="1.5">LINE 01 · EXPRESS</text>

          <text x="78" y="370" fill="rgba(245,240,230,0.52)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="600" letter-spacing="1.6">FASTAPI ROUTE ENGINE · REAL-TIME ETA</text>
        </g>
      `,
    };
  }

  if (/blog|publish|editorial|cms|web|write/.test(key)) {
    return {
      bgStart: "#151412",
      bgMid: "#1d1b17",
      bgEnd: "#100f0d",
      accent: "#b5ff7a",
      secondaryGlow: "rgba(245,240,230,0.18)",
      schematic: `
        <g fill="none">
          <!-- Swiss Editorial Browser / Publishing Canvas -->
          <rect x="56" y="102" width="788" height="292" rx="20" fill="rgba(14,13,11,0.74)" stroke="rgba(245,240,230,0.18)" stroke-width="1.5"/>
          <line x1="56" y1="146" x2="844" y2="146" stroke="rgba(245,240,230,0.14)" stroke-width="1.3"/>
          <circle cx="84" cy="124" r="5" fill="#dfff4f"/>
          <circle cx="102" cy="124" r="5" fill="rgba(245,240,230,0.34)"/>
          <circle cx="120" cy="124" r="5" fill="rgba(245,240,230,0.2)"/>
          <rect x="688" y="112" width="134" height="24" rx="12" fill="rgba(181,255,122,0.12)" stroke="rgba(181,255,122,0.44)" stroke-width="1.1"/>
          <text x="755" y="128" text-anchor="middle" fill="#b5ff7a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="700" letter-spacing="1.4">SSR · PUBLISHED</text>

          <!-- Left Hero Editorial Column -->
          <rect x="84" y="168" width="326" height="202" rx="14" fill="rgba(181,255,122,0.08)" stroke="rgba(181,255,122,0.42)" stroke-width="1.4"/>
          <line x1="108" y1="204" x2="210" y2="204" stroke="#b5ff7a" stroke-width="3" stroke-linecap="round"/>
          <line x1="108" y1="234" x2="372" y2="234" stroke="rgba(245,240,230,0.82)" stroke-width="8" stroke-linecap="round"/>
          <line x1="108" y1="258" x2="328" y2="258" stroke="rgba(245,240,230,0.72)" stroke-width="8" stroke-linecap="round"/>
          <line x1="108" y1="292" x2="366" y2="292" stroke="rgba(245,240,230,0.3)" stroke-width="3" stroke-linecap="round"/>
          <line x1="108" y1="312" x2="344" y2="312" stroke="rgba(245,240,230,0.24)" stroke-width="3" stroke-linecap="round"/>
          <rect x="108" y="332" width="104" height="22" rx="11" fill="rgba(245,240,230,0.12)"/>

          <!-- Right Article Feed & Authoring Rail -->
          <rect x="434" y="168" width="384" height="92" rx="14" fill="rgba(245,240,230,0.04)" stroke="rgba(245,240,230,0.16)" stroke-width="1.2"/>
          <rect x="454" y="186" width="56" height="56" rx="10" fill="rgba(245,240,230,0.08)" stroke="rgba(245,240,230,0.18)" stroke-width="1.1"/>
          <line x1="530" y1="202" x2="778" y2="202" stroke="rgba(245,240,230,0.72)" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="530" y1="224" x2="722" y2="224" stroke="rgba(245,240,230,0.3)" stroke-width="3" stroke-linecap="round"/>

          <rect x="434" y="278" width="384" height="92" rx="14" fill="rgba(245,240,230,0.035)" stroke="rgba(245,240,230,0.14)" stroke-width="1.2"/>
          <rect x="454" y="296" width="56" height="56" rx="10" fill="rgba(181,255,122,0.12)" stroke="rgba(181,255,122,0.36)" stroke-width="1.1"/>
          <line x1="530" y1="312" x2="758" y2="312" stroke="rgba(245,240,230,0.64)" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="530" y1="334" x2="692" y2="334" stroke="rgba(245,240,230,0.28)" stroke-width="3" stroke-linecap="round"/>
        </g>
      `,
    };
  }

  return {
    bgStart: "#131411",
    bgMid: "#1a1c17",
    bgEnd: "#0f100d",
    accent: "#dfff4f",
    secondaryGlow: coverB,
    schematic: `
      <g fill="none">
        <rect x="52" y="102" width="796" height="292" rx="20" fill="rgba(12,13,10,0.64)" stroke="rgba(245,240,230,0.16)" stroke-width="1.5"/>
        <circle cx="628" cy="248" r="108" stroke="rgba(245,240,230,0.16)" stroke-width="1.4" stroke-dasharray="6 6"/>
        <circle cx="628" cy="248" r="72" stroke="rgba(245,240,230,0.3)" stroke-width="1.5"/>
        <circle cx="628" cy="248" r="32" fill="rgba(223,255,79,0.09)" stroke="#dfff4f" stroke-opacity="0.65" stroke-width="1.6"/>
        <line x1="494" y1="248" x2="762" y2="248" stroke="rgba(245,240,230,0.16)" stroke-width="1.2"/>
        <line x1="628" y1="126" x2="628" y2="370" stroke="rgba(245,240,230,0.16)" stroke-width="1.2"/>
        <circle cx="628" cy="176" r="6" fill="#dfff4f"/>
        <rect x="86" y="146" width="320" height="204" rx="14" fill="rgba(245,240,230,0.035)" stroke="rgba(245,240,230,0.15)" stroke-width="1.2"/>
        <line x1="114" y1="194" x2="344" y2="194" stroke="rgba(245,240,230,0.72)" stroke-width="5" stroke-linecap="round"/>
        <line x1="114" y1="226" x2="296" y2="226" stroke="rgba(245,240,230,0.32)" stroke-width="3" stroke-linecap="round"/>
        <rect x="114" y="264" width="248" height="8" rx="4" fill="rgba(245,240,230,0.12)"/>
        <rect x="114" y="264" width="184" height="8" rx="4" fill="#dfff4f"/>
        <rect x="114" y="294" width="248" height="8" rx="4" fill="rgba(245,240,230,0.12)"/>
        <rect x="114" y="294" width="136" height="8" rx="4" fill="${coverA}"/>
      </g>
    `,
  };
}

function buildProjectCoverDataUri(
  project: ProjectItem,
  index: number,
  total: number,
): string {
  const coverA = sanitizeCssColor(project.coverA, "rgba(223,255,79,0.42)");
  const coverB = sanitizeCssColor(project.coverB, "rgba(181,255,122,0.24)");
  const indexTag = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  const rawLabel = (project.label || project.title || "PROJECT")
    .trim()
    .toUpperCase();
  const displayLabel = escapeXml(truncateText(rawLabel, 12));
  const labelFontSize =
    rawLabel.length > 9 ? 62 : rawLabel.length > 7 ? 74 : 86;
  const stackLine = escapeXml(formatWholeStackLine(project.techStack, 28));
  const badgeText = project.featured ? "FEATURED" : "CASE STUDY";
  const visual = buildDomainVisual(rawLabel, coverA, coverB);
  const badgeStroke = project.featured
    ? "rgba(223,255,79,0.62)"
    : "rgba(245,240,230,0.22)";
  const badgeColor = project.featured ? "#dfff4f" : "rgba(245,240,230,0.78)";

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 580" width="900" height="580">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${visual.bgStart}"/>
      <stop offset="52%" stop-color="${visual.bgMid}"/>
      <stop offset="100%" stop-color="${visual.bgEnd}"/>
    </linearGradient>
    <radialGradient id="glowA" cx="18%" cy="14%" r="54%">
      <stop offset="0%" stop-color="${coverA}"/>
      <stop offset="100%" stop-color="rgba(18,20,16,0)"/>
    </radialGradient>
    <radialGradient id="glowB" cx="84%" cy="84%" r="54%">
      <stop offset="0%" stop-color="${visual.secondaryGlow}"/>
      <stop offset="100%" stop-color="rgba(18,20,16,0)"/>
    </radialGradient>
    <linearGradient id="bottomScrim" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(11,11,9,0)"/>
      <stop offset="100%" stop-color="rgba(11,11,9,0.88)"/>
    </linearGradient>
    <linearGradient id="topSheen" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="rgba(245,240,230,0.06)"/>
      <stop offset="50%" stop-color="rgba(245,240,230,0.34)"/>
      <stop offset="100%" stop-color="rgba(245,240,230,0.06)"/>
    </linearGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(245,240,230,0.05)" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="900" height="580" fill="url(#bg)"/>
  <rect width="900" height="580" fill="url(#grid)"/>
  <rect width="900" height="580" fill="url(#glowA)"/>
  <rect width="900" height="580" fill="url(#glowB)"/>

  ${visual.schematic}

  <rect x="0" y="388" width="900" height="192" fill="url(#bottomScrim)"/>

  <g>
    <rect x="52" y="38" width="114" height="38" rx="19" fill="rgba(11,11,9,0.74)" stroke="rgba(245,240,230,0.24)" stroke-width="1.3"/>
    <text x="109" y="63" text-anchor="middle" fill="#f5f0e6" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="18" font-weight="700" letter-spacing="2">${indexTag}</text>
  </g>

  <g>
    <rect x="698" y="38" width="150" height="38" rx="19" fill="rgba(11,11,9,0.78)" stroke="${badgeStroke}" stroke-width="1.3"/>
    <text x="773" y="63" text-anchor="middle" fill="${badgeColor}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="15" font-weight="700" letter-spacing="2.2">${badgeText}</text>
  </g>

  <line x1="52" y1="424" x2="848" y2="424" stroke="rgba(245,240,230,0.16)" stroke-width="1.2"/>

  <text x="54" y="476" fill="${visual.accent}" fill-opacity="0.82" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13.5" font-weight="700" letter-spacing="2.4">CORE STACK</text>
  <text x="54" y="512" fill="rgba(245,240,230,0.9)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="18.5" font-weight="600" letter-spacing="1">${stackLine}</text>

  <text x="848" y="524" text-anchor="end" fill="#f5f0e6" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="${labelFontSize}" font-weight="900" letter-spacing="-3">${displayLabel}</text>

  <rect x="2" y="2" width="896" height="576" rx="44" fill="none" stroke="rgba(245,240,230,0.22)" stroke-width="3"/>
  <line x1="56" y1="3.5" x2="844" y2="3.5" stroke="url(#topSheen)" stroke-width="2"/>
</svg>`.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function Projects({
  projects,
}: {
  projects: PortfolioContent["projects"];
}) {
  const sortedProjects = useMemo(
    () => ordered(projects),
    [projects],
  );
  const count = sortedProjects.length;

  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const isLight = mounted && resolvedTheme === "light";

  const sectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<CircularCarouselHandle>(null);
  const activeRingIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [captionEngaged, setCaptionEngaged] = useState(false);
  const [isAdminPreview, setIsAdminPreview] = useState(false);
  const [projectImageIndex, setProjectImageIndex] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    setIsAdminPreview(Boolean(sectionRef.current?.closest(".admin-preview")));
  }, []);

  // Target ~12 evenly spaced slots when 2-6 projects exist (e.g. 4 cycles for
  // 3 projects) so the 3D cylinder spans the full 1160px portfolio grid rails
  // without enlarging individual cards or creating sparse gaps.
  const cycles = useMemo(() => {
    if (count <= 1) return 1;
    if (count <= 4) return Math.ceil(11 / count);
    if (count <= 6) return 2;
    return 1;
  }, [count]);

  const ringItems = useMemo<CircularCarouselItem[]>(() => {
    if (count === 0) return [];
    const baseItems: CircularCarouselItem[] = sortedProjects.map(
      (project, index) => {
        const chosenImageIdx = projectImageIndex[project.id] ?? 0;
        const uploadedImage =
          project.images[chosenImageIdx] ?? project.images[0] ?? "";
        return {
          src: uploadedImage || buildProjectCoverDataUri(project, index, count),
          alt: `${project.title} — ${project.label}`,
          title: project.title,
          subtitle: project.techStack.slice(0, 3).join(" · "),
        };
      },
    );

    const repeated: CircularCarouselItem[] = [];
    for (let cycle = 0; cycle < cycles; cycle++) {
      repeated.push(...baseItems);
    }
    return repeated;
  }, [count, cycles, projectImageIndex, sortedProjects]);

  const handleCarouselChange = useCallback(
    (ringIndex: number) => {
      activeRingIndexRef.current = ringIndex;
      if (count > 0) {
        setActiveIndex(ringIndex % count);
      }
    },
    [count],
  );

  const handleItemClick = useCallback(
    (_item: CircularCarouselItem, ringIndex: number) => {
      if (count === 0) return;
      const projectIndex = ringIndex % count;
      if (ringIndex !== activeRingIndexRef.current) {
        setActiveIndex(projectIndex);
        return;
      }
      const project = sortedProjects[projectIndex];
      const href = project?.liveUrl || project?.githubUrl;
      if (href) {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    },
    [count, sortedProjects],
  );

  const handleCaptionBlur = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setCaptionEngaged(false);
      }
    },
    [],
  );

  const safeActiveIndex = count > 0 ? activeIndex % count : 0;
  const activeProject = sortedProjects[safeActiveIndex];
  if (!activeProject) return null;

  const activePhotoIndex = projectImageIndex[activeProject.id] ?? 0;
  const shouldPauseDrift = isAdminPreview || count <= 1 || captionEngaged;

  return (
    <section
      className="section projects-showcase"
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-title"
    >
      <div className="projects-showcase-shell">
        <header className="reel-header container">
          <div className="reel-header-title">
            <p className="eyebrow">Projects</p>
            <h2 className="reveal" id="projects-title">
              Things I’ve built.
            </h2>
          </div>

          <div
            className="reel-header-meta"
            onPointerEnter={() => setCaptionEngaged(true)}
            onPointerLeave={() => setCaptionEngaged(false)}
          >
            <div className="reel-progress-block">
              <span className="reel-counter">
                {String(safeActiveIndex + 1).padStart(2, "0")}
                <em>/ {String(count).padStart(2, "0")}</em>
              </span>
              <span className="reel-scroll-cue">
                {count > 1 ? "Drag · Click · Keys" : "Selected work"}
              </span>
            </div>

            {count > 1 ? (
              <div
                className="reel-controls"
                role="group"
                aria-label="Project navigation"
              >
                <button
                  type="button"
                  className="reel-ctrl-btn"
                  aria-label="Previous project"
                  onClick={() => carouselRef.current?.stepBy(-1)}
                >
                  <FiArrowLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="reel-ctrl-btn"
                  aria-label="Next project"
                  onClick={() => carouselRef.current?.stepBy(1)}
                >
                  <FiArrowRight aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        </header>

        <div className="projects-carousel-stage">
          <CircularCarousel
            ref={carouselRef}
            className="projects-circular-carousel"
            ariaLabel="Interactive 3D project carousel"
            items={ringItems}
            preset="cylinder"
            intro={isAdminPreview ? "none" : "rise"}
            cardWidth={326}
            aspectRatio={900 / 580}
            gap={52}
            curve={0.92}
            tilt={-4.2}
            perspective={2800}
            autoplay={shouldPauseDrift ? "off" : "drift"}
            speed={8}
            direction="left"
            draggable={count > 1}
            momentum={0.62}
            snap
            pauseOnHover
            focusOnClick
            parallax={0.25}
            stretch={0.34}
            depthFade={isLight ? 0.56 : 0.68}
            fadeColor={isLight ? "#f6f3ec" : "#0b0b09"}
            innerShade={isLight ? 0.58 : 0.34}
            cornerRadius={18}
            captions={false}
            onChange={handleCarouselChange}
            onItemClick={handleItemClick}
          />
        </div>

        <div
          className="reel-caption container"
          aria-live="polite"
          onPointerEnter={() => setCaptionEngaged(true)}
          onPointerLeave={() => setCaptionEngaged(false)}
          onFocusCapture={() => setCaptionEngaged(true)}
          onBlurCapture={handleCaptionBlur}
        >
          <article className="projects-dossier-card" key={activeProject.id}>
            <div className="projects-dossier-story">
              <div className="projects-dossier-eyebrow">
                <span className="projects-dossier-index">
                  {String(safeActiveIndex + 1).padStart(2, "0")} ·{" "}
                  {activeProject.label || "PROJECT"}
                </span>
                {activeProject.featured ? (
                  <span className="reel-featured-pill">Featured</span>
                ) : null}
              </div>

              <h3>{activeProject.title}</h3>
              <p>{activeProject.description}</p>
              {!!activeProject.details?.length && (
                <details className="project-details">
                  <summary>Project details</summary>
                  {activeProject.details.map(({ heading, body }, index) => (
                    <section key={index}>
                      <h4>{heading}</h4>
                      <p>{body}</p>
                    </section>
                  ))}
                </details>
              )}
            </div>

            <div className="projects-dossier-meta">
              <div className="projects-dossier-stack">
                <span className="projects-dossier-label">
                  Stack &amp; Architecture
                </span>
                <div
                  className="tags"
                  aria-label={`${activeProject.title} technologies`}
                >
                  {activeProject.techStack.map((tag, tagIndex) => (
                    <span
                      className="tag"
                      key={`${activeProject.id}-${tag}-${tagIndex}`}
                    >
                      <TechIcon name={tag} />
                    </span>
                  ))}
                </div>
              </div>

              <div className="projects-dossier-footer">
                {activeProject.githubUrl || activeProject.liveUrl ? (
                  <div className="project-actions">
                    {activeProject.liveUrl ? (
                      <a
                        className="primary-link"
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>Live site</span>
                        <FiArrowUpRight aria-hidden="true" />
                      </a>
                    ) : null}
                    {activeProject.githubUrl ? (
                      <a
                        className={
                          !activeProject.liveUrl ? "primary-link" : undefined
                        }
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>View on GitHub</span>
                        <FiArrowUpRight aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <span className="projects-dossier-status">
                    Selected architecture build
                  </span>
                )}

                {activeProject.images.length > 1 ? (
                  <div
                    className="reel-gallery-dots"
                    role="tablist"
                    aria-label={`${activeProject.title} screenshots`}
                  >
                    {activeProject.images.map((url, imageIdx) => (
                      <button
                        key={`${url}-${imageIdx}`}
                        type="button"
                        role="tab"
                        aria-selected={imageIdx === activePhotoIndex}
                        aria-label={`Show screenshot ${imageIdx + 1} of ${activeProject.images.length}`}
                        className={
                          imageIdx === activePhotoIndex ? "active" : undefined
                        }
                        onClick={() =>
                          setProjectImageIndex((prev) => ({
                            ...prev,
                            [activeProject.id]: imageIdx,
                          }))
                        }
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
