"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] Unhandled route error:", error);
  }, [error]);

  return (
    <main className="status-page">
      <section className="status-card" aria-labelledby="error-title" role="alert">
        <p className="eyebrow">Unexpected error</p>
        <h1 id="error-title">Something went wrong.</h1>
        <p className="status-copy">
          A temporary error interrupted rendering. Retry the request or return
          to the main portfolio page.
        </p>
        <div className="status-actions">
          <button
            className="hero-action primary"
            onClick={() => reset()}
            type="button"
          >
            Try again
          </button>
          <Link className="hero-action" href="/">
            Back to portfolio
          </Link>
        </div>
      </section>
    </main>
  );
}
