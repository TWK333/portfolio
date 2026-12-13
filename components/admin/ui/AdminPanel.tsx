import type { ReactNode } from "react";

export function AdminPanel({
  title,
  subtitle,
  meta,
  className = "",
  children,
}: {
  title?: string;
  subtitle?: string;
  meta?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article className={`mc-panel ${className}`.trim()}>
      {title || meta ? (
        <header className="mc-panel-header">
          <div>
            {title ? <span>{title}</span> : null}
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          {meta ? <div className="mc-panel-meta">{meta}</div> : null}
        </header>
      ) : null}
      {children}
    </article>
  );
}
