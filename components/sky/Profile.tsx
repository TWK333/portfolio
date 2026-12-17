"use client";

import { TechIcon } from "@/components/ui/TechIcon";
import { useState, useEffect, type KeyboardEvent } from "react";
import type { SkyProfile } from "@/lib/sky/data";
import { Cable } from "./Artwork";
import { Handheld } from "./Handheld";
import { KeyIcon } from "./KeyIcon";

const modes = ["Experience", "Toolkit", "Recognition"];
const selectors = ["years", "tool-keys", "award-keys"];
function initialIndexes(profile: SkyProfile) {
  return [
    Math.max(0, profile.stations.length - 1),
    Math.max(
      0,
      profile.skills.findIndex((item) => /frontend/i.test(item.title)),
    ),
    0,
  ];
}
export function Profile({
  profile,
  isAdminPreview,
}: {
  profile: SkyProfile;
  isAdminPreview: boolean;
}) {
  const { stations, skills, awards } = profile;
  const groups = [stations, skills, awards];
  const [mode, setMode] = useState(() =>
    Math.max(
      0,
      groups.findIndex((group) => group.length),
    ),
  );
  const [indexes, setIndexes] = useState(() => initialIndexes(profile));
  const index = indexes[mode];
  const items = groups[mode];
  const count = items.length;
  function select(i: number) {
    if (count)
      setIndexes((prev) =>
        prev.map((v, j) => (j === mode ? (i + count) % count : v)),
      );
  }
  function step(delta: number) {
    select(index + delta);
  }
  function changeMode(delta: number) {
    for (let i = 1; i <= 3; i++) {
      const j = (mode + delta * i + 3) % 3;
      if (groups[j].length) {
        setMode(j);
        return;
      }
    }
  }
  useEffect(() => {
    if (!isAdminPreview) return;
    const about = document.getElementById("about")!;
    function sync() {
      const key = about.dataset.preview;
      if (!key || key === "about") return;
      const next = key === "skills" ? 1 : key === "certifications" ? 2 : 0;
      if (
        (next === 0 && !stations.length) ||
        (next === 1 && !skills.length) ||
        (next === 2 && !awards.length)
      )
        return;
      const idx =
        next === 0 ? stations.findLastIndex((s) => s.kind === key) : 0;
      setMode(next);
      if (idx >= 0)
        setIndexes((prev) =>
          prev.map((value, i) => (i === next ? idx : value)),
        );
    }
    document.addEventListener("sky-preview", sync);
    if (about.dataset.preview) sync();
    return () => document.removeEventListener("sky-preview", sync);
  }, [isAdminPreview, stations, skills.length, awards.length]);
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    )
      return;
    event.preventDefault();
    const delta = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const target = event.target as HTMLElement;
    const container = target.closest(".modes,.selector");
    const vertical = event.key === "ArrowUp" || event.key === "ArrowDown";
    if (vertical || target.closest(".modes")) changeMode(delta);
    else step(delta);
    if (container)
      requestAnimationFrame(() =>
        container
          .querySelector<HTMLButtonElement>('[aria-pressed="true"]')
          ?.focus({ preventScroll: true }),
      );
  }
  const active =
    mode === 1
      ? "skills"
      : mode === 2
        ? "certifications"
        : stations[index]?.kind;
  const award = awards[index];
  const station = stations[index];
  return (
    <section id="about" aria-labelledby="bio-title" data-active-key={active}>
      <div className="chapter">
        {count > 0 && <Cable />}
        <div className="bio" onKeyDown={navigate}>
          <div className="hello">
            <h2 id="bio-title">{profile.heading}</h2>
            <p>{profile.intro}</p>
          </div>
          {count > 0 && (
            <Handheld
              mode={mode}
              index={index}
              count={count}
              step={step}
              changeMode={changeMode}
            />
          )}
          {groups.some((group) => group.length > 0) && (
            <div className="library">
              <div className="modes" role="group" aria-label="About me">
                {modes.map(
                  (label, i) =>
                    groups[i].length > 0 && (
                      <button
                        key={label}
                        aria-pressed={i === mode}
                        aria-controls="entry"
                        onClick={() => setMode(i)}
                      >
                        {label}
                      </button>
                    ),
                )}
              </div>
              <div
                className={"selector " + selectors[mode]}
                role="group"
                aria-label={"Select " + modes[mode]}
              >
                {items.map((item, i) => {
                  const label =
                    "year" in item
                      ? [item.year, item.organization, item.role].join(", ")
                      : item.title;
                  return (
                    <button
                      key={item.id}
                      aria-label={label}
                      data-tip={"year" in item ? undefined : label}
                      aria-pressed={i === index}
                      aria-controls="entry"
                      onClick={() => select(i)}
                    >
                      {"year" in item ? (
                        item.year
                      ) : (
                        <KeyIcon title={item.title} award={mode === 2} />
                      )}
                    </button>
                  );
                })}
              </div>
              <div id="entry" aria-live="polite" aria-atomic="true">
                <div className="entry-copy" key={items[index]?.id}>
                  {mode === 0 && station && (
                    <>
                      <h3>{station.organization}</h3>
                      <h4>{station.role}</h4>
                      <time>{station.period}</time>
                      <p>{station.description}</p>
                    </>
                  )}
                  {mode === 1 && skills[index] && (
                    <>
                      <h3 id="toolkit-title">{skills[index].title}</h3>
                      <ul className="tech-stickers" aria-labelledby="toolkit-title">
                        {skills[index].items.map((skill, i) => (
                          <li key={i}>
                            <TechIcon name={skill.name} color={skill.color} />
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {mode === 2 && award && (
                    <>
                      <h3 className="credential">{award.title}</h3>
                      <time>{award.meta}</time>
                      <br />
                      {award.url && (
                        <a
                          className="under"
                          href={award.url}
                          target="_blank"
                          rel="noopener"
                        >
                          View{" "}
                          {/dean/i.test(award.title)
                            ? "honour list"
                            : "credential"}{" "}
                          <svg width="19" height="19">
                            <use href="#out" />
                          </svg>
                        </a>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
