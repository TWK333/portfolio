import Image from "next/image";
import type { CSSProperties } from "react";
import { technologyMark } from "@/lib/tech-logos";
import "./TechIcon.css";

export function TechIcon({
  name,
  color,
  classic = false,
}: {
  name: string;
  color?: string;
  classic?: boolean;
}) {
  const { paths, text } = technologyMark(name);
  return (
    <span
      className={classic ? "stack-icon" : "tech-name"}
      style={color ? ({ "--c": color } as CSSProperties) : undefined}
    >
      <span className="tech-marks" aria-hidden="true">
        {paths ? (
          paths.map((src) => (
            <span className="tech-symbol" key={src}>
              <Image src={src} alt="" width={32} height={32} unoptimized />
            </span>
          ))
        ) : (
          <span className="tech-symbol tech-abbreviation">
            <span>{text}</span>
          </span>
        )}
      </span>
      {name}
    </span>
  );
}
