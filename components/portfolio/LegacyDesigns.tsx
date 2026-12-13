"use client";

import dynamic from "next/dynamic";

// Keep server rendering, but only download the chosen legacy design on demand.
export const ClassicPortfolio = dynamic(() =>
  import("./ClassicPortfolio").then((mod) => mod.ClassicPortfolio),
);
export const MonographPortfolio = dynamic(() =>
  import("@/components/monograph/MonographPortfolio").then(
    (mod) => mod.MonographPortfolio,
  ),
);
