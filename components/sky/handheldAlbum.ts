import type { SkyProfile } from "@/lib/sky/data";

export function hasTencentAlbum(station?: SkyProfile["stations"][number]) {
  return (
    station?.kind === "experience" &&
    station.id === "experience-1" &&
    /^Tencent(?:\s*·|$)/i.test(station.organization.trim())
  );
}

const photos = [
  {
    src: "/sky/photos/tencent/team.webp",
    alt: "Team photo with the Tencent penguin",
  },
  {
    src: "/sky/photos/tencent/lobby.webp",
    alt: "Five teammates in the Tencent lobby",
  },
  {
    src: "/sky/photos/tencent/friends.webp",
    alt: "Four Tencent teammates in the lift",
  },
];

export type AlbumPhoto = HTMLImageElement;

export type Display =
  | { phase: "city"; attempts: number }
  | { phase: "loading" }
  | { phase: "glitch" | "photos"; album: AlbumPhoto[]; index: number };

export const initialDisplay: Display = { phase: "city", attempts: 0 };

type Action =
  | { type: "press"; direction: -1 | 1; roll: number }
  | { type: "loaded"; album: AlbumPhoto[]; roll: number }
  | { type: "revealed" };

export function changeDisplay(state: Display, action: Action): Display {
  switch (action.type) {
    case "press":
      if (state.phase === "city") {
        if (action.roll < 0.25 || state.attempts >= 4)
          return { phase: "loading" };
        return { phase: "city", attempts: state.attempts + 1 };
      }
      if (state.phase !== "photos") return state;
      const count = state.album.length;
      return {
        ...state,
        index: (state.index + action.direction + count) % count,
      };
    case "loaded":
      if (state.phase !== "loading") return state;
      if (!action.album.length) return { phase: "city", attempts: 4 };
      return {
        phase: "glitch",
        album: action.album,
        index: Math.floor(action.roll * action.album.length),
      };
    case "revealed":
      return state.phase === "glitch" ? { ...state, phase: "photos" } : state;
  }
}

// Decode only on discovery. A failed or stalled image must not trap the controls.
export function loadAlbum(ready: (album: AlbumPhoto[]) => void) {
  const loaded: AlbumPhoto[] = [];
  let active = true;
  function finish() {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    ready(loaded.filter(Boolean));
  }
  const timer = window.setTimeout(finish, 4500);
  Promise.all(
    photos.map(async ({ src, alt }, i) => {
      const img = new Image();
      img.alt = alt;
      img.src = src;
      try {
        await img.decode();
        if (active) loaded[i] = img;
      } catch {
        // Continue with the other photos, even when one file is missing.
      }
    }),
  ).then(finish);
  return () => {
    active = false;
    clearTimeout(timer);
  };
}
