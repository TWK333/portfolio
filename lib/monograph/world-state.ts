export type MonographTheme = "forest" | "electric";

export type MonographChapterKey =
  | "opening"
  | "profile"
  | "experience"
  | "projects"
  | "stack"
  | "honours"
  | "finale";

/**
 * Shared 60fps animation state mutated inside requestAnimationFrame loops
 * without triggering React component re-renders.
 */
export type MonographWorldState = {
  progress: number;
  scrollDark: number;
  panX: number;
  themeMix: number;
  targetTheme: number;
};

export function createInitialWorldState(
  initialTheme: MonographTheme = "forest",
): MonographWorldState {
  const mix = initialTheme === "electric" ? 1 : 0;
  return {
    progress: 0,
    scrollDark: 0,
    panX: 0,
    themeMix: mix,
    targetTheme: mix,
  };
}
