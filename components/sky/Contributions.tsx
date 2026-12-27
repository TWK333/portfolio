import { useLayoutEffect, useRef } from "react";
import type { SkyProfile } from "@/lib/sky/data";
import { mountCity } from "./city";
import { HandheldFace } from "./Handheld";
import { turnHandheld } from "./turnHandheld";
import "./contributions.css";

type Props = {
  station: SkyProfile["stations"][number];
  index: number;
  onClose: () => void;
};

function Cartridge({ company }: { company: string }) {
  return (
    <div className="game-cart" aria-hidden="true">
      <div className="cart-back" />
      <div className="cart-spine" />
      <div className="cart-side" />
      <div className="cart-side cart-right" />
      <div className="cart-face">
        <svg viewBox="0 0 112 45">
          <use href="#logo" />
        </svg>
        <div className="cart-label">
          <span className={company.length > 10 ? "long-name" : undefined}>
            {company}
          </span>
          <i />
        </div>
        <div className="cart-contacts" />
      </div>
    </div>
  );
}

export function Contributions({ station, index, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const flight = useRef<ReturnType<typeof turnHandheld>>(null);
  const outside = useRef(false);

  useLayoutEffect(() => {
    const reader = dialog.current!;
    reader.showModal();
    const city = mountCity(screen.current!, 0, index, 0, true);
    const motion = turnHandheld(reader, (paused) => city?.setPaused(paused));
    flight.current = motion;
    return () => {
      motion.dispose();
      city?.dispose();
    };
  }, [index]);

  function dismiss() {
    flight.current?.land();
  }

  function scroll(pages: number) {
    const lcd = content.current!;
    lcd.scrollBy({
      top: lcd.clientHeight * pages,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <dialog
      ref={dialog}
      className="contributions"
      aria-labelledby="contributions-title"
      aria-describedby="reader-hint"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onKeyDown={(event) => {
        if (
          event.key.toLowerCase() === "b" &&
          !event.metaKey &&
          !event.altKey &&
          !event.ctrlKey
        )
          dismiss();
      }}
      onPointerDown={(event) => {
        outside.current =
          event.target === event.currentTarget && event.button === 0;
      }}
      onClick={(event) => {
        if (outside.current && event.target === event.currentTarget) dismiss();
        outside.current = false;
      }}
      onClose={onClose}
    >
      <div className="reader-rotor">
        <div className="reader-casing" aria-hidden="true" />
        <Cartridge company={station.organization} />
        <div className="reader-back" aria-hidden="true">
          <div className="cart-bay">
            <svg viewBox="0 0 112 45">
              <use href="#logo" />
            </svg>
            <span>{station.organization}</span>
          </div>
          <div className="battery-door" />
        </div>
        <HandheldFace
          reader
          pad={
            <>
              <button aria-label="Scroll up" onClick={() => scroll(-0.4)} />
              <button
                aria-label="Previous page"
                onClick={() => scroll(-0.86)}
              />
              <button aria-label="Next page" onClick={() => scroll(0.86)} />
              <button aria-label="Scroll down" onClick={() => scroll(0.4)} />
            </>
          }
          fire={
            <>
              <button aria-label="B — Back" onClick={dismiss}>
                B
              </button>
              <button aria-label="A — Scroll down" onClick={() => scroll(0.86)}>
                A
              </button>
            </>
          }
        >
          <canvas className="reader-start" aria-hidden="true" />
          <div
            className="reader-screen"
            ref={content}
            tabIndex={0}
            role="region"
            aria-label="Contributions"
          >
            <div className="reader-scene">
              <canvas
                ref={screen}
                width="420"
                height="120"
                aria-hidden="true"
              />
              <div>
                <h2 id="contributions-title">{station.organization}</h2>
                <p>{station.role}</p>
                <time>{station.period}</time>
              </div>
            </div>
            <ul className="reader-copy">
              {station.highlights.map((point, i) => (
                <li key={i}>
                  <svg aria-hidden="true" viewBox="0 0 14 14">
                    <path
                      fill="currentColor"
                      d="M1 1h6v2h2v2h2v1h2v2h-2v1H9v2H7v2H1v-2h2V9h2V5H3V3H1z"
                    />
                  </svg>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </HandheldFace>
      </div>
      <div id="reader-hint">
        <b>B</b> Back <b>A</b> Scroll
      </div>
    </dialog>
  );
}
