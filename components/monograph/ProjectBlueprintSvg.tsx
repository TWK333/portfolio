import type { MonographProjectArtwork } from "@/lib/monograph/data";

export function ProjectBlueprintSvg({
  artwork,
}: {
  artwork: MonographProjectArtwork;
}) {
  if (artwork === "wardrobe") {
    return (
      <svg
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M124 72 L124 44 L154 44 M296 72 L296 44 L266 44 M124 188 L124 216 L154 216 M296 188 L296 216 L266 216"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M174 72 L210 86 L246 72 L276 94 L260 132 L244 124 L244 196 L176 196 L176 124 L160 132 L144 94 Z"
          fill="rgba(255,255,255,0.035)"
          stroke="var(--text)"
          strokeOpacity="0.82"
          strokeWidth="1.5"
        />
        <circle
          cx="210"
          cy="136"
          r="28"
          stroke="var(--accent)"
          strokeOpacity="0.4"
          strokeDasharray="4 5"
        />
        <circle cx="210" cy="136" r="4.5" fill="var(--accent)" />
      </svg>
    );
  }

  if (artwork === "metro") {
    return (
      <svg
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M32 184 C118 184 148 92 222 92 C292 92 326 146 392 78"
          stroke="var(--text)"
          strokeOpacity="0.22"
          strokeWidth="1.6"
          strokeDasharray="5 6"
        />
        <path
          d="M32 164 C124 164 156 112 222 112 C286 112 316 122 392 104"
          stroke="var(--accent)"
          strokeOpacity="0.9"
          strokeWidth="2.2"
        />
        <circle r="5" fill="var(--accent)">
          <animateMotion
            dur="7s"
            repeatCount="indefinite"
            path="M32 164 C124 164 156 112 222 112 C286 112 316 122 392 104"
          />
        </circle>
        <circle
          cx="126"
          cy="144"
          r="5"
          fill="var(--bg-deep)"
          stroke="var(--text)"
          strokeWidth="1.8"
        />
        <circle
          cx="222"
          cy="112"
          r="7"
          fill="var(--accent)"
          stroke="var(--bg-deep)"
          strokeWidth="2"
        />
        <circle
          cx="322"
          cy="114"
          r="5"
          fill="var(--bg-deep)"
          stroke="var(--text)"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (artwork === "blog") {
    return (
      <svg
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="82"
          y="54"
          width="256"
          height="152"
          rx="10"
          fill="rgba(255,255,255,0.03)"
          stroke="var(--text)"
          strokeOpacity="0.34"
          strokeWidth="1.4"
        />
        <line
          x1="82"
          y1="86"
          x2="338"
          y2="86"
          stroke="var(--text)"
          strokeOpacity="0.16"
        />
        <circle cx="102" cy="70" r="3.5" fill="var(--accent)" />
        <circle
          cx="115"
          cy="70"
          r="3.5"
          fill="var(--text)"
          fillOpacity="0.35"
        />
        <rect
          x="104"
          y="106"
          width="96"
          height="8"
          rx="3"
          fill="var(--accent)"
          fillOpacity="0.88"
        />
        <rect
          x="104"
          y="126"
          width="112"
          height="6"
          rx="3"
          fill="var(--text)"
          fillOpacity="0.28"
        />
        <rect
          x="104"
          y="142"
          width="84"
          height="6"
          rx="3"
          fill="var(--text)"
          fillOpacity="0.16"
        />
        <rect
          x="234"
          y="106"
          width="82"
          height="76"
          rx="7"
          fill="rgba(255,255,255,0.04)"
          stroke="var(--text)"
          strokeOpacity="0.22"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx="210"
        cy="130"
        r="64"
        stroke="var(--text)"
        strokeOpacity="0.24"
        strokeWidth="1.4"
      />
      <circle
        cx="210"
        cy="130"
        r="38"
        stroke="var(--accent)"
        strokeOpacity="0.58"
        strokeDasharray="4 5"
        strokeWidth="1.5"
      />
      <line
        x1="120"
        y1="130"
        x2="300"
        y2="130"
        stroke="var(--text)"
        strokeOpacity="0.2"
      />
      <circle cx="210" cy="130" r="5" fill="var(--accent)" />
    </svg>
  );
}
