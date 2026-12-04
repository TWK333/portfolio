export default function AdminLoading() {
  return (
    <section className="mc-page mc-loading" aria-busy="true" aria-label="Loading workspace">
      <div className="mc-skeleton-header">
        <span className="mc-skeleton-bar sm" />
        <span className="mc-skeleton-bar lg" />
        <span className="mc-skeleton-bar md" />
      </div>
      <div className="mc-skeleton-grid">
        <div className="mc-panel mc-skeleton-card" />
        <div className="mc-panel mc-skeleton-card" />
      </div>
    </section>
  );
}
