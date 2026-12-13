import { AnimatedReveal } from "@/components/ui/AnimatedReveal";
import ProfileCard from "@/components/ui/ProfileCard";
import type { PortfolioContent } from "@/lib/cms/types";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "WK";
  return parts
    .slice(0, 3)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Hero({ data }: { data: PortfolioContent["hero"] }) {
  const [firstName = "", ...restName] = data.name.trim().split(/\s+/);
  const lastName = restName.join(" ");
  const initials = getInitials(data.name);

  return (
    <section
      className="hero v3 container"
      id="home"
      aria-labelledby="hero-title"
    >
      <div className="v3-hero-stage">
        <div className="v3-title-grid">
          <div className="v3-title-card">
            <h1 className="v3-hero-title hero-title" id="hero-title">
              <span className="line">
                <span>{firstName}</span>
              </span>
              {lastName ? (
                <span className="line">
                  <span>{lastName}</span>
                </span>
              ) : null}
            </h1>

            <AnimatedReveal className="v3-title-bottom">
              <div>
                <p className="v3-intro">{data.subtitle}</p>
                <div className="hero-actions">
                  {data.resumeUrl ? (
                    <a
                      className="hero-action primary"
                      data-analytics-event="download_resume"
                      href={data.resumeUrl}
                      download
                    >
                      {data.primaryCta}
                    </a>
                  ) : null}
                  <a className="hero-action" href="#contact">
                    {data.secondaryCta}
                  </a>
                </div>
              </div>
            </AnimatedReveal>
          </div>

          <aside className="v3-side" aria-label="Current profile">
            <AnimatedReveal className="v3-portrait-slot">
              <ProfileCard
                avatarUrl={data.avatarUrl}
                avatarAlt={`${data.name} portrait`}
                name=""
                title=""
                showUserInfo={false}
                theme="auto"
                holo={0.8}
                glare={0.5}
                tiltStrength={12}
                parallax={8}
                radius={20}
                enableTilt={true}
                intro={true}
                enableMobileTilt={false}
                className="v3-profile-card"
              >
                <div className="v3-specimen" aria-hidden="true">
                  <div className="v3-specimen-top">
                    <span>SPECIMEN · 01</span>
                    <span>MY · 3.0°N</span>
                  </div>
                  <div className="v3-specimen-mark">
                    <i className="v3-specimen-ring" />
                    <strong>{initials}</strong>
                  </div>
                  <div className="v3-specimen-foot">
                    <span>UI ENGINEERING</span>
                    <span>FULL-STACK SYSTEMS</span>
                  </div>
                </div>
              </ProfileCard>
            </AnimatedReveal>

            <AnimatedReveal className="v3-current">
              <div className="v3-current-head">
                <small>Current role</small>
                <span className="v3-status-pill">
                  <i aria-hidden="true" />
                  Active
                </span>
              </div>
              <div className="v3-current-body">
                <b>{data.company}</b>
                <span>{data.currentRole}</span>
              </div>
            </AnimatedReveal>
          </aside>
        </div>

        <AnimatedReveal className="v3-proof-strip">
          {data.proofPoints.map((point, index) => (
            <div className="v3-proof" key={`${point.label}-${index}`}>
              <em className="v3-proof-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </em>
              <strong>
                {point.value.split("\n").map((line, lineIndex) => (
                  <span
                    className="proof-line"
                    key={`${index}-${lineIndex}-${line}`}
                  >
                    {line}
                  </span>
                ))}
              </strong>
              <span>{point.label}</span>
            </div>
          ))}
        </AnimatedReveal>
      </div>
    </section>
  );
}
