"use client";

import { useEffect, useState, useMemo, useSyncExternalStore, type MutableRefObject } from "react";

import Lanyard, { type LanyardAnchorTrack } from "@/components/ui/Lanyard";
import {
  createCardBackCanvas,
  createCardFrontCanvas,
  createStrapCanvas,
  type LanyardCardIdentity,
} from "@/lib/monograph/lanyard-textures";
import type { MonographTheme } from "@/lib/monograph/world-state";

const PORTRAIT = "/portfolio-portrait-color.webp";

const THEME_LANYARD_COLORS: Record<
  MonographTheme,
  { cardColor: string; strapColor: string }
> = {
  forest: {
    cardColor: "#06110b",
    strapColor: "#091810",
  },
  electric: {
    cardColor: "#051026",
    strapColor: "#071229",
  },
};

function subscribeViewportMode(onChange: () => void) {
  window.addEventListener("resize", onChange, { passive: true });
  return () => window.removeEventListener("resize", onChange);
}

function getIsCompactViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth <= 960 || window.innerHeight <= 620;
}

function getIsCompactServerSnapshot(): boolean {
  return false;
}

export function LanyardCard({
  theme,
  identity,
  dropped,
  active,
  interactive,
  anchorTrackRef,
}: {
  theme: MonographTheme;
  identity: LanyardCardIdentity;
  dropped: boolean;
  active: boolean;
  interactive: boolean;
  anchorTrackRef: MutableRefObject<LanyardAnchorTrack | null>;
}) {
  const isCompact = useSyncExternalStore(
    subscribeViewportMode,
    getIsCompactViewport,
    getIsCompactServerSnapshot,
  );

  const { name, avatarUrl } = identity;
  const [portrait, setPortrait] = useState<{
    source: string;
    image: HTMLImageElement | null;
  } | null>(null);

  useEffect(() => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => setPortrait({ source: avatarUrl, image });
    image.onerror = () => {
      if (image.getAttribute("src") !== PORTRAIT) {
        image.src = PORTRAIT;
      } else {
        setPortrait({ source: avatarUrl, image: null });
      }
    };
    image.src = avatarUrl || PORTRAIT;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [avatarUrl]);

  // Prepare once, before the scroll trigger. Returning to the hero only pauses the scene.
  const assets = useMemo(() => {
    if (portrait?.source !== avatarUrl) return null;
    return {
      front: createCardFrontCanvas(theme, name, portrait.image),
      back: createCardBackCanvas(theme, name),
      strap: createStrapCanvas(theme),
    };
  }, [theme, name, portrait, avatarUrl]);

  const colors = THEME_LANYARD_COLORS[theme];

  return (
    <div
      className={`mg-lanyard-overlay${dropped && active ? " is-dropped" : ""}`}
      aria-hidden="true"
    >
      {assets ? (
        <Lanyard
          canvases={assets}
          cardColor={colors.cardColor}
          strapColor={colors.strapColor}
          orientation="portrait"
          finish="matte"
          metal="silver"
          cornerRadius={0.27}
          size={isCompact ? 0.29 : 0.375}
          anchor="center"
          strapLength={isCompact ? 0.08 : 0.54}
          strapStyle="cords"
          strapWidth={0.63}
          gravity={0.95}
          damping={0.48}
          elasticity={0.32}
          breeze={0.22}
          interactive={interactive}
          intro={dropped}
          active={dropped && active}
          passThrough
          anchorTrackRef={anchorTrackRef}
        />
      ) : null}
    </div>
  );
}
