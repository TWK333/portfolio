import Link from "next/link";

export default function NotFound() {
  return (
    <main className="status-page">
      <section className="status-card" aria-labelledby="not-found-title">
        <p className="eyebrow">404 · Route not found</p>
        <h1 id="not-found-title">This page does not exist.</h1>
        <p className="status-copy">
          The link may be outdated or the route is unavailable. Return to the
          portfolio overview to explore selected work and experience.
        </p>
        <div className="status-actions">
          <Link className="hero-action primary" href="/">
            Back to portfolio
          </Link>
        </div>
      </section>
    </main>
  );
}
