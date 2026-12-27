"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null),
    grip = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let stopped = false,
      dispose: (() => void) | undefined;
    let idle: number | undefined;
    let timer: number | undefined;
    async function start() {
      try {
        const gl = canvas.current?.getContext("webgl2", {
          alpha: true,
          antialias: true,
        });
        if (!gl) return;
        const { startMachine } = await import("./machine");
        if (stopped || !canvas.current || !grip.current) return;
        dispose = startMachine(canvas.current, grip.current, gl);
      } catch (error) {
        console.warn("Using the still illustration", error);
      }
    }
    // Paint the preloaded illustration before allocating a WebGL context.
    const frame = requestAnimationFrame(() => {
      if (typeof window.requestIdleCallback === "function") {
        idle = window.requestIdleCallback(start, { timeout: 600 });
      } else {
        timer = window.setTimeout(start, 120);
      }
    });
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      dispose?.();
    };
  }, []);
  return (
    <div className="stage">
      <svg className="star s1" viewBox="0 0 60 70" color="#ffdf35">
        <use href="#spark" />
      </svg>
      <svg className="star s2" viewBox="0 0 60 70">
        <use href="#spark" />
      </svg>
      <svg className="star s3" viewBox="0 0 60 70" color="#ffdf35">
        <use href="#spark" />
      </svg>
      <svg className="star s4" viewBox="0 0 60 70">
        <use href="#spark" />
      </svg>
      <Image
        alt="A smiling retro computer in cobalt headphones"
        className="still"
        src="/sky/computer.webp"
        width={1274}
        height={658}
        preload
      />
      <canvas ref={canvas} id="machine" aria-hidden="true"></canvas>
      <button
        ref={grip}
        id="spin"
        aria-label="Drag to turn the computer or click to show heart eyes"
      ></button>
      <svg
        className="hint"
        viewBox="0 0 146 103"
        aria-label="Drag me"
        role="img"
      >
        <g
          stroke="white"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.65"
        >
          <path d="M16 9Q11 20 8 33M5 12C17 3 36 5 29 17Q24 26 5 33M34 19l-3 12q8-15 14-13M56 20c-3-7-17 8-13 11 3 2 10-7 13-12q-5 16 1 11M73 20c-3-8-17 8-12 11q4 1 12-12c-4 15-11 33-17 28-4-5 13-13 22-17M90 18l-4 14q11-21 10-10l-2 9q12-21 10-9t4 8M112 27c12-2 13-12 6-9-8 3-11 20 6 10M138 8l-7 16m-2 6-1 2" />
          <path
            className="mobile-arrow"
            d="M148 25 Q182 30 189 -13 M176 -3 L190 -15 L197 1"
          />
          <path
            className="desktop-arrow"
            d="M54 57C58 80 102 80 104 63 107 42 63 76 131 91m-10-13 12 14-18 3"
            strokeWidth="2.35"
          />
        </g>
      </svg>
    </div>
  );
}
