"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";

export function ProjectCover({
  index,
  title,
  label,
  images,
  coverA,
  coverB,
}: {
  index: number;
  title: string;
  label: string;
  images: string[];
  coverA: string;
  coverB: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentImage = images[activeIndex] ?? images[0];
  const coverStyle: Record<string, string> = {};
  if (coverA) coverStyle["--cover-a"] = coverA;
  if (coverB) coverStyle["--cover-b"] = coverB;

  return (
    <div
      className={`cover${currentImage ? " has-image" : ""}`}
      data-label={label}
      style={coverStyle as CSSProperties}
    >
      <span className="cover-index" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      {currentImage ? (
        <Image
          alt={`${title} preview ${activeIndex + 1}`}
          fill
          sizes="(max-width: 760px) 100vw, 33vw"
          src={currentImage}
          unoptimized
        />
      ) : null}
      {images.length > 1 ? (
        <div
          aria-label={`${title} image gallery`}
          className="cover-dots"
          role="tablist"
        >
          {images.map((url, dotIndex) => (
            <button
              aria-label={`Show image ${dotIndex + 1} of ${images.length}`}
              aria-selected={dotIndex === activeIndex}
              className={dotIndex === activeIndex ? "active" : undefined}
              key={`${url}-${dotIndex}`}
              onClick={() => setActiveIndex(dotIndex)}
              role="tab"
              type="button"
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
