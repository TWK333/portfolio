"use client";

import { useState, type ChangeEvent } from "react";
import { FaXTwitter } from "react-icons/fa6";
import {
  FiFile,
  FiGithub,
  FiInstagram,
  FiLinkedin,
  FiSave,
} from "react-icons/fi";

import { AdminNotice } from "@/components/admin/ui/AdminNotice";
import { AdminPageHeader } from "@/components/admin/ui/AdminPageHeader";
import { MediaPickerModal } from "@/components/admin/ui/MediaPickerModal";
import { adminFetch, readApiError } from "@/lib/http/admin-client";
import type { SiteSettings } from "@/lib/settings/types";
import { isHexColor, isPlainRecord } from "@/lib/validation/shared";

function parseKeywords(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseMetaTags(
  raw: string,
):
  | { value: Record<string, string>; error: null }
  | { value: null; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: {}, error: null };

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (
      !isPlainRecord(parsed) ||
      !Object.values(parsed).every((entry) => typeof entry === "string")
    ) {
      return {
        value: null,
        error:
          "Custom meta tags must be a JSON object of string key/value pairs.",
      };
    }
    return { value: parsed as Record<string, string>, error: null };
  } catch {
    return { value: null, error: "Custom meta tags contain invalid JSON." };
  }
}

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [keywordsText, setKeywordsText] = useState(
    initialSettings.keywords.join(", "),
  );
  const [metaTagsText, setMetaTagsText] = useState(
    JSON.stringify(initialSettings.metaTags, null, 2),
  );
  const [metaTagsError, setMetaTagsError] = useState<string | null>(null);
  const [resumePickerOpen, setResumePickerOpen] = useState(false);
  const [status, setStatus] = useState<{
    tone: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const update =
    (key: "seoTitle" | "seoDescription" | "resumeUrl" | "themeAccent") =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setSettings((value) => ({ ...value, [key]: event.target.value }));

  const social =
    (key: keyof SiteSettings["social"]) =>
    (event: ChangeEvent<HTMLInputElement>) =>
      setSettings((value) => ({
        ...value,
        social: { ...value.social, [key]: event.target.value },
      }));

  async function save() {
    const parsedMeta = parseMetaTags(metaTagsText);
    if (parsedMeta.error || !parsedMeta.value) {
      setMetaTagsError(parsedMeta.error);
      setStatus({
        tone: "error",
        text: parsedMeta.error ?? "Fix custom meta tags before saving.",
      });
      return;
    }

    const payload: SiteSettings = {
      ...settings,
      keywords: parseKeywords(keywordsText),
      metaTags: parsedMeta.value,
    };

    setSaving(true);
    setStatus(null);
    setMetaTagsError(null);

    try {
      const response = await adminFetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: payload }),
      });

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: await readApiError(response, "Settings could not be saved."),
        });
        return;
      }

      const saved = (await response.json()) as SiteSettings;
      setSettings(saved);
      setKeywordsText(saved.keywords.join(", "));
      setMetaTagsText(JSON.stringify(saved.metaTags, null, 2));
      setStatus({
        tone: "success",
        text: "Settings saved and applied to the public portfolio.",
      });
    } catch {
      setStatus({
        tone: "error",
        text: "Network error while saving settings.",
      });
    } finally {
      setSaving(false);
    }
  }

  const colorPickerValue = isHexColor(settings.themeAccent, false)
    ? settings.themeAccent
    : "#dfff4f";

  const previewLinks = [
    { href: settings.social.github, icon: FiGithub, label: "GitHub" },
    { href: settings.social.linkedin, icon: FiLinkedin, label: "LinkedIn" },
    { href: settings.social.x, icon: FaXTwitter, label: "X" },
    { href: settings.social.instagram, icon: FiInstagram, label: "Instagram" },
  ];

  return (
    <section className="mc-page mc-settings">
      <AdminPageHeader
        actions={
          <button
            className="mc-btn primary"
            disabled={saving}
            onClick={() => void save()}
            type="button"
          >
            <FiSave aria-hidden="true" />
            {saving ? "Saving…" : "Save preferences"}
          </button>
        }
        description="Publishing metadata, public routes and the portfolio appearance."
        eyebrow="Settings"
        title="Configure Portfolio OS."
      />

      {status ? <AdminNotice tone={status.tone}>{status.text}</AdminNotice> : null}

      <div className="mc-settings-grid">
        <article className="mc-setting-panel">
          <header>
            <h2>Search & metadata</h2>
            <span>Public discovery</span>
          </header>
          <p>How the portfolio appears in search and shared links.</p>
          <label>
            SEO title
            <input
              maxLength={120}
              onChange={update("seoTitle")}
              value={settings.seoTitle}
            />
            <small>{settings.seoTitle.length}/120</small>
          </label>
          <label>
            Description
            <textarea
              maxLength={320}
              onChange={update("seoDescription")}
              value={settings.seoDescription}
            />
            <small>{settings.seoDescription.length}/320</small>
          </label>
          <label>
            Keywords
            <input
              onChange={(event) => setKeywordsText(event.target.value)}
              placeholder="Comma-separated keywords"
              value={keywordsText}
            />
          </label>
        </article>

        <article className="mc-setting-panel">
          <header>
            <h2>Social routes</h2>
            <span>Public profile</span>
          </header>
          <p>Links used by the live portfolio contact section.</p>
          <label>
            GitHub
            <input
              onChange={social("github")}
              type="url"
              value={settings.social.github}
            />
          </label>
          <label>
            LinkedIn
            <input
              onChange={social("linkedin")}
              type="url"
              value={settings.social.linkedin}
            />
          </label>
          <label>
            X / Twitter
            <input
              onChange={social("x")}
              type="url"
              value={settings.social.x}
            />
          </label>
          <label>
            Instagram
            <input
              onChange={social("instagram")}
              type="url"
              value={settings.social.instagram}
            />
          </label>
        </article>

        <article className="mc-setting-panel">
          <header>
            <h2>Portfolio display</h2>
            <span>Live surface</span>
          </header>
          <p>Files and visual settings used on the public site.</p>
          <label>
            Resume URL
            <div className="mc-input-with-btn">
              <input
                onChange={update("resumeUrl")}
                value={settings.resumeUrl}
              />
              <button
                className="mc-btn sm"
                onClick={() => setResumePickerOpen(true)}
                type="button"
              >
                <FiFile aria-hidden="true" /> Pick PDF
              </button>
            </div>
          </label>
          <label>
            Theme accent
            <div className="mc-color">
              <input
                aria-label="Theme accent colour picker"
                onChange={update("themeAccent")}
                type="color"
                value={colorPickerValue}
              />
              <input
                aria-label="Theme accent hex code"
                onChange={update("themeAccent")}
                value={settings.themeAccent}
              />
            </div>
          </label>
          <label>
            Custom meta tags (JSON)
            <textarea
              onChange={(event) => {
                const next = event.target.value;
                setMetaTagsText(next);
                setMetaTagsError(parseMetaTags(next).error);
              }}
              spellCheck={false}
              value={metaTagsText}
            />
            {metaTagsError ? (
              <small className="mc-field-error" role="alert">
                {metaTagsError}
              </small>
            ) : null}
          </label>
        </article>

        <article className="mc-settings-preview">
          <p>Search preview</p>
          <h2>{settings.seoTitle}</h2>
          <span>{settings.seoDescription}</span>
          <div>
            {previewLinks.map(({ href, icon: Icon, label }) =>
              href ? (
                <a href={href} key={label} rel="noreferrer" target="_blank">
                  <Icon aria-hidden="true" />
                  {label}
                </a>
              ) : (
                <span className="disabled" key={label}>
                  <Icon aria-hidden="true" />
                  {label}
                </span>
              ),
            )}
          </div>
          <div className="mc-accent-specimen" aria-label="Theme accent preview">
            <div className="mc-accent-specimen-controls">
              <span
                className="mc-accent-cta"
                style={{ background: colorPickerValue }}
              >
                Primary CTA
              </span>
              <span className="mc-accent-status">
                <i style={{ background: colorPickerValue }} />
                Active accent
              </span>
            </div>
            <div className="mc-accent-code">
              <i style={{ background: colorPickerValue }} />
              <code>{settings.themeAccent}</code>
            </div>
          </div>
        </article>
      </div>

      <MediaPickerModal
        filter="resume"
        onClose={() => setResumePickerOpen(false)}
        onSelect={(asset) =>
          setSettings((value) => ({ ...value, resumeUrl: asset.url }))
        }
        open={resumePickerOpen}
        title="Choose Resume PDF"
      />
    </section>
  );
}
