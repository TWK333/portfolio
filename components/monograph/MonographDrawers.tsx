"use client";

import { Fragment, useState, type FormEvent } from "react";

import type { MonographProject } from "@/lib/monograph/data";

export type MonographDrawerMode =
  | { kind: "closed" }
  | { kind: "project"; project: MonographProject }
  | { kind: "contact" };

function ContactDrawerForm({ contactEmail }: { contactEmail: string }) {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "idle" | "success" | "error";
    text: string;
  }>({ tone: "idle", text: "" });

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const website = String(formData.get("website") ?? "");
    const subject = `Portfolio Inquiry from ${name || "Visitor"}`.slice(0, 160);

    setSubmitting(true);
    setFeedback({ tone: "idle", text: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, website }),
      });

      if (response.ok) {
        form.reset();
        setFeedback({
          tone: "success",
          text: "Message sent. Thanks for reaching out — I’ll reply soon.",
        });
        return;
      }

      if (response.status === 503) {
        const mailtoSubject = encodeURIComponent(subject);
        const mailtoBody = encodeURIComponent(
          `${message}\n\n— ${name}${email ? ` (${email})` : ""}`,
        );
        window.location.href = `mailto:${contactEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;
        form.reset();
        setFeedback({
          tone: "success",
          text: `Opening your email client addressed to ${contactEmail}.`,
        });
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setFeedback({
        tone: "error",
        text:
          payload?.error ??
          `Message could not be sent right now. Please email ${contactEmail} directly.`,
      });
    } catch {
      setFeedback({
        tone: "error",
        text: `Network error while sending. Please email ${contactEmail} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h3>Get in touch.</h3>
      <p>
        Share a short message below or email me directly at {contactEmail}.
      </p>
      <form
        className="mg-drawer-form"
        onSubmit={(event) => void handleContactSubmit(event)}
      >
        <input
          aria-hidden="true"
          autoComplete="off"
          className="sr-only"
          name="website"
          tabIndex={-1}
          type="text"
        />
        <div className="mg-drawer-field">
          <label htmlFor="mg-contact-name">01 · Name</label>
          <input
            id="mg-contact-name"
            name="name"
            type="text"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            placeholder="Your name"
            required
          />
        </div>
        <div className="mg-drawer-field">
          <label htmlFor="mg-contact-email">02 · Email</label>
          <input
            id="mg-contact-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="you@company.com"
            required
          />
        </div>
        <div className="mg-drawer-field">
          <label htmlFor="mg-contact-message">03 · Message</label>
          <textarea
            id="mg-contact-message"
            name="message"
            rows={4}
            minLength={10}
            maxLength={3000}
            placeholder="How can we work together?"
            required
          />
        </div>
        <button type="submit" className="mg-btn-solid" disabled={submitting}>
          {submitting ? "Sending…" : "Send Message →"}
        </button>
        {feedback.text ? (
          <p
            className={`mg-drawer-feedback${feedback.tone === "error" ? " is-error" : ""}`}
            role="status"
            aria-live="polite"
          >
            {feedback.text}
          </p>
        ) : null}
      </form>
    </>
  );
}

export function MonographDrawers({
  mode,
  contactEmail,
  onClose,
}: {
  mode: MonographDrawerMode;
  contactEmail: string;
  onClose: () => void;
}) {
  const isOpen = mode.kind !== "closed";

  const kickerText =
    mode.kind === "project"
      ? `Project ${mode.project.num} · ${mode.project.category}`
      : mode.kind === "contact"
        ? "Send a Message"
        : "Project Overview";

  return (
    <>
      <div
        className={`mg-drawer-backdrop${isOpen ? " is-open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`mg-side-drawer${isOpen ? " is-open" : ""}`}
        aria-hidden={!isOpen}
      >
        <div className="mg-drawer-top">
          <span className="mg-kicker">{kickerText}</span>
          <button
            type="button"
            className="mg-drawer-close"
            onClick={onClose}
          >
            Close [×]
          </button>
        </div>

        <div className="mg-drawer-body">
          {mode.kind === "project" ? (
            <>
              <h3>{mode.project.title}</h3>
              <p>{mode.project.description}</p>
              {mode.project.points.length > 0 ? (
                <div className="mg-drawer-stack">
                  <small>Key Implementation</small>
                  <ul className="mg-station-points">
                    {mode.project.points.map((point, index) => (
                      <li key={`${mode.project.id}-pt-${index}`}>{point}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="mg-drawer-stack">
                <small>Tech Stack</small>
                {mode.project.stack.map((tech, index) => (
                  <Fragment key={`${mode.project.id}-tech-${tech}-${index}`}>
                    {index > 0 ? <span className="mg-sep">/</span> : null}
                    {tech}
                  </Fragment>
                ))}
              </div>
            </>
          ) : null}

          {mode.kind === "contact" ? (
            <ContactDrawerForm contactEmail={contactEmail} />
          ) : null}
        </div>

        <div className="mg-drawer-foot">
          {mode.kind === "project" ? (
            <div className="mg-drawer-foot-actions">
              {mode.project.githubUrl ? (
                <a
                  href={mode.project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mg-btn-solid"
                >
                  View on GitHub ↗
                </a>
              ) : null}
              {mode.project.liveUrl ? (
                <a
                  href={mode.project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={
                    mode.project.githubUrl
                      ? "mg-text-action mg-text-action--muted"
                      : "mg-btn-solid"
                  }
                >
                  Live Demo ↗
                </a>
              ) : null}
              {!mode.project.githubUrl && !mode.project.liveUrl ? (
                <span className="mg-kicker">Source Available on Request</span>
              ) : null}
            </div>
          ) : null}
        </div>
      </aside>
    </>
  );
}
