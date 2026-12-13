import { FiArrowUp } from "react-icons/fi";

const footerLinks = [
  { href: "#work", label: "Journey" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Tech Stack" },
  { href: "#achievements", label: "Achievements" },
  { href: "#contact", label: "Contact" },
] as const;

export function SiteFooter({ brandName }: { brandName: string }) {
  const year = new Date().getUTCFullYear();

  return (
    <footer className="site-footer container">
      <div className="site-footer-inner">
        <div className="site-footer-meta">
          <b>{brandName}</b>
          <span>© {year} · Built with Next.js & TypeScript</span>
        </div>
        <nav aria-label="Footer navigation" className="site-footer-links">
          {footerLinks.map((item) => (
            <a href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="back-to-top" href="#home">
          <span>Top</span>
          <FiArrowUp aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
