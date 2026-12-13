"use client";

import { useEffect, useRef, useState } from "react";
import { mountMotion } from "./motion";

export function SkyMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".sky-portfolio");
    if (root) return mountMotion(root);
  }, []);
  return null;
}

export function LocalTime() {
  const time = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kuala_Lumpur",
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const tick = () => {
      if (time.current)
        time.current.textContent = clock.format(new Date()) + " GMT+8";
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return <time ref={time} />;
}

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied!");
    } catch {
      const link = document.querySelector(".sky-portfolio .email a");
      if (!link) return;
      const range = document.createRange();
      range.selectNodeContents(link);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setStatus("Email selected");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 2200);
  }
  return (
    <button aria-label="Copy email address" id="copy" onClick={copy}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="8" y="8" width="13" height="13" rx="3" />
        <path d="M5 16H4a2 2 0 0 1-2-2V5a3 3 0 0 1 3-3h9a2 2 0 0 1 2 2v1" />
      </svg>
      <span role="status">{status}</span>
    </button>
  );
}
