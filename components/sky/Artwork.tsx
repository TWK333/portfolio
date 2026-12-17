import Image from "next/image";
export function Symbols({ logoUrl }: { logoUrl: string }) {
  return (
    <svg
      aria-hidden="true"
      style={{ position: "absolute", width: 0, height: 0 }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Trace the combined silhouette of the logo and type onto white vinyl. */}
        <filter
          id="sky-sticker"
          x="-30%"
          y="-80%"
          width="160%"
          height="280%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" />
          <feComponentTransfer result="outline">
            <feFuncA type="linear" slope="55" intercept="-1.5" />
          </feComponentTransfer>
          <feFlood floodColor="white" />
          <feComposite in2="outline" operator="in" />
          <feDropShadow dx="0" dy="2" stdDeviation="0.55" floodColor="#133982" floodOpacity=".22" />
          <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor="#194693" floodOpacity=".17" result="backing" />
          <feComposite in="SourceGraphic" in2="backing" operator="over" />
        </filter>
        <symbol id="logo" viewBox="0 0 112 45">
          {logoUrl ? (
            <image
              href={logoUrl}
              width="112"
              height="45"
              preserveAspectRatio="xMidYMid meet"
            />
          ) : (
            <g fill="currentColor" transform="skewX(-12) translate(9 0)">
              <path d="M0 6h30v9H20v24H9V15H0zM28 6h11l.8 18L46 6h9l2.6 18L62 6h11L62 39H51l-2.5-17L43 39H31zM73 6h11v13L94 6h13L93 22l11 17H90l-6-12v12H73z" />
            </g>
          )}
        </symbol>
        <symbol id="arrow" viewBox="0 0 24 24">
          <path
            d="M3 12h17M12 4l8 8-8 8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </symbol>
        <symbol id="out" viewBox="0 0 24 24">
          <path
            d="M5 19 19 5M5 5h14v14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>
        <symbol id="spark" viewBox="0 0 60 70">
          <path
            fill="currentColor"
            d="M30 0C34 25 37 30 60 35 37 39 34 45 30 70 26 45 23 39 0 35 23 30 26 25 30 0Z"
          />
        </symbol>
        <symbol id="world" viewBox="0 0 44 44">
          <g fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="22" cy="22" r="20" />
            <ellipse cx="22" cy="22" rx="10.5" ry="20" />
            <path d="M2 22h40M22 2v40M5.5 11.5Q22 17 38.5 11.5M5.5 32.5Q22 27 38.5 32.5" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}
export function Cable() {
  return (
    <svg
      className="link-cord"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
    >
      <defs>
        <path id="lead" d="M0 0" />
        <filter id="blur-wire" x="-20%" y="-20%" width="140%" height="165%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <g className="jacket">
        <use
          href="#lead"
          stroke="#264899"
          opacity=".24"
          transform="translate(0 9)"
          filter="url(#blur-wire)"
        />
        <use href="#lead" stroke="#cc3809" />
        <use href="#lead" stroke="#fb4e0b" strokeWidth=".86em" y="-1" />
        <use href="#lead" stroke="#ff7925" strokeWidth=".56em" y="-2" />
        <use href="#lead" stroke="#ffad69" strokeWidth=".19em" y="-3" />
      </g>
    </svg>
  );
}
export function PortfolioPrint({ name }: { name: string }) {
  return (
    <div className="os-art">
      <div className="os-window">
        <div className="os-bar">
          <svg viewBox="0 0 112 45">
            <use href="#logo" />
          </svg>
          Portfolio OS
          <svg
            viewBox="0 0 80 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          >
            <rect x="1" y="2" width="20" height="13" rx="2" />
            <path d="M11 15v3m-6 0h12" />
            <rect x="36" y="1" width="14" height="18" rx="2" />
            <rect x="65" y="2" width="10" height="16" rx="1.8" />
          </svg>
        </div>
        <div className="os-site">
          <span>{name}</span>
          <Image
            src="/sky/computer.webp"
            width={1274}
            height={658}
            alt=""
            draggable={false}
          />
        </div>
      </div>
      <svg className="os-tune" viewBox="0 0 110 110" fill="none">
        <defs>
          <linearGradient id="orange-key" x2=".3" y2="1">
            <stop stopColor="#ffb04e" />
            <stop offset=".54" stopColor="#ff751a" />
            <stop offset="1" stopColor="#ff4b06" />
          </linearGradient>
          <linearGradient id="slider-key" x2="0" y2="1">
            <stop stopColor="#fff" />
            <stop offset="1" stopColor="#fff3dc" />
          </linearGradient>
        </defs>
        <rect x="3" y="8" width="103" height="100" rx="25" fill="#db3900" />
        <rect
          x="4"
          y="2"
          width="103"
          height="100"
          rx="25"
          fill="url(#orange-key)"
          stroke="#ffaf5b"
          strokeWidth="2"
        />
        <path
          d="M26 32h58M26 53h58M26 74h58"
          stroke="#d03a00"
          strokeLinecap="round"
          strokeWidth="7"
        />
        <path
          d="M26 34h58M26 55h58M26 76h58"
          stroke="#ff9d44"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <g stroke="#d9540a" strokeWidth="2" fill="url(#slider-key)">
          <circle cx="42" cy="32" r="10" />
          <circle cx="70" cy="53" r="10" />
          <circle cx="49" cy="74" r="10" />
        </g>
      </svg>
      <div className="os-graph">
        <svg
          viewBox="0 0 100 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M3 17l12-9 9 5L40 2m-10 0h10v9" />
          <path d="M73 6h23M73 14h14" stroke="#c1cbfa" />
        </svg>
        <div>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </div>
      </div>
    </div>
  );
}
