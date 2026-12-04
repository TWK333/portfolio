"use client";

import { useState, type FormEvent } from "react";
import { FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FiCheck, FiCopy } from "react-icons/fi";
import { SiGithub, SiX } from "react-icons/si";

import type { PortfolioContent } from "@/lib/cms/types";

export function Contact({
  data,
  extraSocial,
}: {
  data: PortfolioContent["contact"];
  extraSocial?: { x?: string; instagram?: string };
}) {
  const [status, setStatus] = useState<{
    tone: "idle" | "success" | "error";
    text: string;
  }>({ tone: "idle", text: "" });
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    setSubmitting(true);
    setStatus({ tone: "idle", text: "" });

    try {
      const formData = new FormData(form);
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          subject: String(formData.get("subject") ?? ""),
          message: String(formData.get("message") ?? ""),
          website: String(formData.get("website") ?? ""),
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setStatus({
          tone: "error",
          text:
            payload?.error ??
            "Message could not be sent right now. Please email me directly.",
        });
        return;
      }

      form.reset();
      setStatus({
        tone: "success",
        text: "Message sent. Thanks for reaching out — I’ll reply soon.",
      });
    } catch {
      setStatus({
        tone: "error",
        text: "Network error while sending. Please email me directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function copyEmail() {
    if (!data.email) return;
    let didCopy = false;

    try {
      await navigator.clipboard.writeText(data.email);
      didCopy = true;
    } catch {
      try {
        const helper = document.createElement("textarea");
        helper.value = data.email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <section
      className="section container contact"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="contact-card reveal">
        <div className="contact-copy">
          <p className="eyebrow dark">Contact</p>
          <h2 id="contact-title">{data.heading}</h2>
          <p>{data.intro}</p>
          <div className="contact-info-list">
            {data.email ? (
              <div className="contact-info-item">
                <span>Email</span>
                <div className="contact-email-row">
                  <a href={`mailto:${data.email}`}>{data.email}</a>
                  <button
                    aria-label={copied ? "Email copied" : "Copy email address"}
                    className="copy-email-btn"
                    onClick={() => void copyEmail()}
                    title="Copy email"
                    type="button"
                  >
                    {copied ? (
                      <>
                        <FiCheck aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <FiCopy aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : null}
            <div className="contact-socials">
              {data.github ? (
                <a href={data.github} target="_blank" rel="noreferrer">
                  <SiGithub aria-hidden="true" />
                  <span className="sr-only">GitHub</span>
                </a>
              ) : null}
              {data.linkedin ? (
                <a href={data.linkedin} target="_blank" rel="noreferrer">
                  <FaLinkedinIn aria-hidden="true" />
                  <span className="sr-only">LinkedIn</span>
                </a>
              ) : null}
              {extraSocial?.x ? (
                <a href={extraSocial.x} target="_blank" rel="noreferrer">
                  <SiX aria-hidden="true" />
                  <span className="sr-only">X</span>
                </a>
              ) : null}
              {extraSocial?.instagram ? (
                <a href={extraSocial.instagram} target="_blank" rel="noreferrer">
                  <FaInstagram aria-hidden="true" />
                  <span className="sr-only">Instagram</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <h3 className="contact-form-title">Send a message</h3>
          <p className="contact-form-subtitle">
            Share a little context and I’ll get back to you.
          </p>
          <input
            aria-hidden="true"
            autoComplete="off"
            className="sr-only"
            name="website"
            tabIndex={-1}
            type="text"
          />
          <div className="form-row">
            <div className="field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="subject">Subject</label>
            <input
              id="subject"
              name="subject"
              minLength={2}
              maxLength={160}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              minLength={10}
              maxLength={3000}
              required
            />
          </div>
          <button
            className="contact-submit"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Sending…" : "Send message"}
          </button>
          <p
            className={`form-status${status.tone !== "idle" ? ` ${status.tone}` : ""}`}
            role="status"
            aria-live="polite"
          >
            {status.text}
          </p>
        </form>
      </div>
    </section>
  );
}
