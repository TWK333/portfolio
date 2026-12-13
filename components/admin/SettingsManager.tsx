"use client";

import Image from "next/image";
import { brandFields, type BrandField } from "@/lib/media/branding";
import { useState, type ChangeEvent } from "react";
import { FaXTwitter } from "react-icons/fa6";
import {
  FiExternalLink,
  FiFile,
  FiGithub,
  FiInstagram,
  FiLayers,
  FiLinkedin,
  FiSave,
} from "react-icons/fi";

import { AdminNotice } from "@/components/admin/ui/AdminNotice";
import { AdminPageHeader } from "@/components/admin/ui/AdminPageHeader";
import { MediaPickerModal } from "@/components/admin/ui/MediaPickerModal";
import { adminFetch, readApiError } from "@/lib/http/admin-client";
import {
  PORTFOLIO_DESIGN_VERSIONS,
  DEFAULT_DESIGN,
  type PortfolioDesignVersion,
  type SiteSettings,
} from "@/lib/settings/types";
import { isHexColor, isPlainRecord } from "@/lib/validation/shared";

const branding = {
  logoUrl: { label: "Site logo", hint: "All headers · wide transparent image" },
  faviconUrl: { label: "Favicon", hint: "Browser tab · square image" },
  skyBackgroundUrl: {
    label: "V3 sky",
    hint: "Hero and footer · landscape image",
  },
} as const;

const designs = {
  v3: {
    name: "Above the Clouds",
    description:
      "Blue skies, a 3D computer, project prints and a playable profile.",
  },
  v2: {
    name: "Spatial Monograph",
    description: "Horizontal gallery, WebGL landscape and a draggable badge.",
  },
  v1: {
    name: "Classic Editorial",
    description:
      "Vertical layout with a 3D profile card and light or dark themes.",
  },
} satisfies Record<
  PortfolioDesignVersion,
  { name: string; description: string }
>;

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
  localOnly,
}: {
  localOnly: boolean;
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
  const [picker, setPicker] = useState<BrandField | "resumeUrl" | null>(null);
  const [status, setStatus] = useState<{
    tone: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const update =
    (key: "seoTitle" | "seoDescription" | "resumeUrl" | "themeAccent") =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setSettings((value) => ({ ...value, [key]: event.target.value }));

  const setDesignVersion = (designVersion: PortfolioDesignVersion) =>
    setSettings((value) => ({ ...value, designVersion }));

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
        text: localOnly
          ? "Settings saved to this development server."
          : "Settings saved and applied to the public portfolio.",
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

      {status ? (
        <AdminNotice tone={status.tone}>{status.text}</AdminNotice>
      ) : null}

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
          <p>
            Active design version, files, and visual settings used on the public
            site.
          </p>

          <div className="mc-design-switcher">
            <div className="mc-design-switcher-head">
              <span className="mc-design-switcher-title">
                <FiLayers aria-hidden="true" />
                Portfolio design
              </span>
            </div>

            <div
              aria-label="Select portfolio design version"
              className="mc-design-options"
              role="group"
            >
              {PORTFOLIO_DESIGN_VERSIONS.map((version) => {
                const selected = settings.designVersion === version;
                return (
                  <button
                    key={version}
                    type="button"
                    aria-pressed={selected}
                    className={`mc-design-option${selected ? " is-active" : ""}`}
                    onClick={() => setDesignVersion(version)}
                  >
                    <span className="mc-design-option-top">
                      <strong>
                        {version.toUpperCase()} · {designs[version].name}
                      </strong>
                      {selected || version === DEFAULT_DESIGN ? (
                        <em className="mc-design-badge">
                          {selected ? "Selected" : "Default"}
                        </em>
                      ) : null}
                    </span>
                    <span>{designs[version].description}</span>
                  </button>
                );
              })}
            </div>

            <div className="mc-design-preview-links">
              <small>
                {localOnly
                  ? "Local preview only. Connect MongoDB to publish settings in production."
                  : "Save preferences to publish the selected design live."}
              </small>
              <a
                className="mc-design-preview-link"
                href={`/?adminPreview=1&design=${settings.designVersion}`}
                rel="noreferrer"
                target="_blank"
              >
                Preview {settings.designVersion.toUpperCase()}
                <FiExternalLink aria-hidden="true" />
              </a>
            </div>
          </div>

          <section className="mc-branding" aria-label="Brand images">
            <h2>Brand images</h2>
            <p>
              {localOnly
                ? "Connect MongoDB to use the Media Library."
                : "Upload images in Media, then pick one here and save preferences."}
            </p>
            {brandFields.map((key) => {
              const { label, hint } = branding[key];
              return (
                <div key={key} className="mc-brand-row">
                  <div className="mc-brand-swatch">
                    {settings[key] ? (
                      <Image
                        src={settings[key]}
                        unoptimized
                        fill
                        alt={label + " preview"}
                      />
                    ) : (
                      <span>Default</span>
                    )}
                  </div>
                  <div>
                    <strong>{label}</strong>
                    <small>{hint}</small>
                  </div>
                  <div className="mc-brand-controls">
                    <button
                      type="button"
                      className="mc-btn sm"
                      disabled={localOnly}
                      aria-label={"Choose " + label}
                      onClick={() => setPicker(key)}
                    >
                      Choose
                    </button>
                    {settings[key] && (
                      <button
                        type="button"
                        className="mc-btn sm"
                        aria-label={"Reset " + label}
                        onClick={() =>
                          setSettings((value) => ({ ...value, [key]: "" }))
                        }
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
          <label>
            Resume URL
            <div className="mc-input-with-btn">
              <input
                onChange={update("resumeUrl")}
                value={settings.resumeUrl}
              />
              <button
                className="mc-btn sm"
                onClick={() => setPicker("resumeUrl")}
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
                {settings.designVersion.toUpperCase()} ·{" "}
                {designs[settings.designVersion].name}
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
        filter={picker === "resumeUrl" ? "resume" : "image"}
        onClose={() => setPicker(null)}
        onSelect={(asset) => {
          if (picker)
            setSettings((value) => ({ ...value, [picker]: asset.url }));
        }}
        open={picker !== null}
        title={
          picker && picker !== "resumeUrl"
            ? "Choose " + branding[picker].label
            : "Choose Resume PDF"
        }
      />
    </section>
  );
}
