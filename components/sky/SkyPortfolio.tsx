import type { CSSProperties } from "react";
import { portfolioLinks } from "@/lib/cms/presentation";
import type { PortfolioContent } from "@/lib/cms/types";
import type { SiteSettings } from "@/lib/settings/types";
import { buildSkyProfile, buildSkyProjects } from "@/lib/sky/data";
import { Symbols } from "./Artwork";
import { Stage } from "./Stage";
import { LocalTime, CopyEmail, SkyMotion } from "./SkyMotion";
import { Showcase } from "./Showcase";
import { Profile } from "./Profile";
import "./sky.css";

type Props = {
  content: PortfolioContent;
  settings: SiteSettings;
  isAdminPreview: boolean;
};
export function SkyPortfolio({ content, settings, isAdminPreview }: Props) {
  const { hero, contact } = content;
  const [first, ...rest] = hero.name.trim().split(/\s+/);
  const {
    resumeUrl: resume,
    github,
    linkedin,
    x,
    instagram,
  } = portfolioLinks(content, settings);
  const links = [
    ["GitHub", github],
    ["LinkedIn", linkedin],
    ["X", x],
    ["Instagram", instagram],
  ].filter(([, url]) => url);
  const projects = buildSkyProjects(content.projects);
  return (
    <main
      className="sky-portfolio"
      style={
        settings.skyBackgroundUrl
          ? ({
              "--sky": 'url("' + settings.skyBackgroundUrl + '")',
            } as CSSProperties)
          : undefined
      }
    >
      <SkyMotion />
      <Symbols logoUrl={settings.logoUrl} />
      <section className="hero" id="home" aria-label="Introduction">
        <div className="sky"></div>
        <header>
          <a className="brand" href="#home" aria-label={hero.name + " home"}>
            <svg viewBox="0 0 112 45" width="100%">
              <use href="#logo" />
            </svg>
          </a>
          <nav className="links">
            {projects.length > 0 && <a href="#projects">Work</a>}
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
          {resume && (
            <a className="pill" href={resume} download>
              {hero.primaryCta === "Download resume"
                ? "Résumé"
                : hero.primaryCta || "Résumé"}{" "}
              <svg width="17" height="17">
                <use href="#out" />
              </svg>
            </a>
          )}
        </header>
        <h1
          style={
            hero.name.length > 12
              ? { fontSize: "min(" + 190 / hero.name.length + "vw,27svh)" }
              : undefined
          }
        >
          {first} <span>{rest.join(" ")}</span>
        </h1>
        <Stage />
        <div className="hero-bottom">
          <p className="role">
            {hero.currentRole || hero.title}
            {hero.company && (
              <>
                <br />
                at <strong>{hero.company}</strong>
              </>
            )}
          </p>
          <a
            href={projects.length ? "#projects" : "#about"}
            className="scroll"
            aria-label="Scroll to explore work"
          >
            <i>
              <svg width="26" height="26" style={{ rotate: "90deg" }}>
                <use href="#arrow" />
              </svg>
            </i>
            <span>Scroll to explore</span>
          </a>
          <div className="location">
            <svg viewBox="0 0 44 44">
              <use href="#world" />
            </svg>
            <div>
              Kuala Lumpur, MY
              <br />
              <LocalTime />
            </div>
          </div>
        </div>
      </section>

      {projects.length > 0 && <Showcase projects={projects} name={hero.name} />}
      <Profile
        profile={buildSkyProfile(content)}
        isAdminPreview={isAdminPreview}
      />
      <section id="contact">
        <footer>
          <div className="outro">
            <h2>
              {contact.heading === "See a fit for your team?"
                ? "Say hello!"
                : contact.heading}
            </h2>
            {contact.email && (
              <div className="email row">
                <a href={"mailto:" + contact.email}>{contact.email}</a>
                <CopyEmail email={contact.email} />
              </div>
            )}
          </div>
          <div className="closing row">
            <a className="brand" href="#home" aria-label="Home">
              <svg viewBox="0 0 112 45" width="100%">
                <use href="#logo" />
              </svg>
            </a>
            <div className="row">
              {links.map(([label, url]) => (
                <a key={label} href={url} rel="noopener" target="_blank">
                  {label}
                  <svg width="17" height="17">
                    <use href="#out" />
                  </svg>
                </a>
              ))}
            </div>
            <a href="#home" className="round" aria-label="Back to top">
              <svg width="26" height="26" style={{ rotate: "-90deg" }}>
                <use href="#arrow" />
              </svg>
            </a>
          </div>
        </footer>
      </section>
    </main>
  );
}
