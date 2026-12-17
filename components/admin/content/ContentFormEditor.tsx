"use client";

import { useState } from "react";
import { FiImage, FiPlus, FiTrash2 } from "react-icons/fi";

import { MediaPickerModal } from "@/components/admin/ui/MediaPickerModal";
import type { ContentKey, ProjectItem } from "@/lib/cms/types";
import { isHexColor } from "@/lib/validation/shared";

type DraftRecord = Record<string, unknown>;

type PickerTarget =
  | { kind: "field"; field: string; filter: "image" | "resume" }
  | { kind: "project-image"; index: number }
  | { kind: "project-image-add" };

function str(record: DraftRecord, key: string): string {
  return typeof record[key] === "string" ? record[key] : "";
}

function strArr(record: DraftRecord, key: string): string[] {
  return Array.isArray(record[key])
    ? record[key].filter((item): item is string => typeof item === "string")
    : [];
}

export function ContentFormEditor({
  sectionKey,
  value,
  onChange,
}: {
  sectionKey: ContentKey;
  value: DraftRecord;
  onChange: (next: DraftRecord) => void;
}) {
  const [picker, setPicker] = useState<PickerTarget | null>(null);

  const setField = (field: string, nextValue: unknown) => {
    onChange({ ...value, [field]: nextValue });
  };

  const handleMediaSelected = (url: string) => {
    if (!picker) return;
    if (picker.kind === "field") {
      setField(picker.field, url);
      return;
    }
    const images = strArr(value, "images");
    if (picker.kind === "project-image-add") {
      setField("images", [...images, url]);
      return;
    }
    const next = [...images];
    next[picker.index] = url;
    setField("images", next);
  };

  return (
    <>
      <div className="mc-form-fields">
        {sectionKey === "hero" ? (
          <HeroFields
            onOpenPicker={(field, filter) =>
              setPicker({ kind: "field", field, filter })
            }
            setField={setField}
            value={value}
          />
        ) : null}

        {sectionKey === "about" && (
          <>
            <label className="mc-form-field">
              <span>Heading</span>
              <input
                value={str(value, "title")}
                onChange={(event) => setField("title", event.target.value)}
              />
            </label>
            <label className="mc-form-field">
              <span>Introduction</span>
              <textarea
                value={str(value, "body")}
                onChange={(event) => setField("body", event.target.value)}
              />
            </label>
          </>
        )}

        {sectionKey === "contact" ? (
          <>
            <label className="mc-form-field">
              <span>Heading</span>
              <input
                onChange={(event) => setField("heading", event.target.value)}
                value={str(value, "heading")}
              />
            </label>
            <label className="mc-form-field">
              <span>Intro copy</span>
              <textarea
                onChange={(event) => setField("intro", event.target.value)}
                value={str(value, "intro")}
              />
            </label>
            <label className="mc-form-field">
              <span>Email</span>
              <input
                onChange={(event) => setField("email", event.target.value)}
                type="email"
                value={str(value, "email")}
              />
            </label>
            <label className="mc-form-field">
              <span>GitHub URL</span>
              <input
                onChange={(event) => setField("github", event.target.value)}
                type="url"
                value={str(value, "github")}
              />
            </label>
            <label className="mc-form-field">
              <span>LinkedIn URL</span>
              <input
                onChange={(event) => setField("linkedin", event.target.value)}
                type="url"
                value={str(value, "linkedin")}
              />
            </label>
          </>
        ) : null}

        {sectionKey === "experience" ? (
          <ExperienceFields setField={setField} value={value} />
        ) : null}

        {sectionKey === "projects" ? (
          <ProjectFields
            onAddImage={() => setPicker({ kind: "project-image-add" })}
            onPickImage={(index) => setPicker({ kind: "project-image", index })}
            setField={setField}
            value={value}
          />
        ) : null}

        {sectionKey === "skills" ? (
          <SkillFields setField={setField} value={value} />
        ) : null}

        {sectionKey === "education" ? (
          <>
            <label className="mc-form-field">
              <span>Period</span>
              <input
                onChange={(event) => setField("period", event.target.value)}
                value={str(value, "period")}
              />
            </label>
            <label className="mc-form-field">
              <span>Title / Degree</span>
              <input
                onChange={(event) => setField("title", event.target.value)}
                value={str(value, "title")}
              />
            </label>
            <label className="mc-form-field">
              <span>Institution</span>
              <input
                onChange={(event) =>
                  setField("organization", event.target.value)
                }
                value={str(value, "organization")}
              />
            </label>
            <label className="mc-form-field">
              <span>Description</span>
              <textarea
                onChange={(event) =>
                  setField("description", event.target.value)
                }
                value={str(value, "description")}
              />
            </label>
          </>
        ) : null}

        {sectionKey === "certifications" ? (
          <>
            <label className="mc-form-field">
              <span>Certificate title</span>
              <input
                onChange={(event) => setField("title", event.target.value)}
                value={str(value, "title")}
              />
            </label>
            <label className="mc-form-field">
              <span>Year / Metadata</span>
              <input
                onChange={(event) => setField("meta", event.target.value)}
                value={str(value, "meta")}
              />
            </label>
            <label className="mc-form-field">
              <span>Verification URL</span>
              <input
                onChange={(event) => setField("url", event.target.value)}
                type="url"
                value={str(value, "url")}
              />
            </label>
          </>
        ) : null}
      </div>

      <MediaPickerModal
        filter={picker?.kind === "field" ? picker.filter : "image"}
        onClose={() => setPicker(null)}
        onSelect={(asset) => handleMediaSelected(asset.url)}
        open={picker !== null}
        title={
          picker?.kind === "field" && picker.filter === "resume"
            ? "Choose Resume PDF"
            : "Choose Image Asset"
        }
      />
    </>
  );
}

function HeroFields({
  value,
  setField,
  onOpenPicker,
}: {
  value: DraftRecord;
  setField: (field: string, nextValue: unknown) => void;
  onOpenPicker: (field: string, filter: "image" | "resume") => void;
}) {
  const proofPoints = Array.isArray(value.proofPoints)
    ? (value.proofPoints as Array<{ value: string; label: string }>)
    : [];

  return (
    <>
      <label className="mc-form-field">
        <span>Full name</span>
        <input
          onChange={(event) => setField("name", event.target.value)}
          value={str(value, "name")}
        />
      </label>
      <div className="mc-form-row-2">
        <label className="mc-form-field">
          <span>Company</span>
          <input
            onChange={(event) => setField("company", event.target.value)}
            value={str(value, "company")}
          />
        </label>
        <label className="mc-form-field">
          <span>Current role</span>
          <input
            onChange={(event) => {
              setField("currentRole", event.target.value);
            }}
            value={str(value, "currentRole")}
          />
        </label>
      </div>
      <label className="mc-form-field">
        <span>Positioning subtitle</span>
        <textarea
          onChange={(event) => setField("subtitle", event.target.value)}
          value={str(value, "subtitle")}
        />
      </label>
      <div className="mc-form-row-2">
        <label className="mc-form-field">
          <span>Primary CTA</span>
          <input
            onChange={(event) => setField("primaryCta", event.target.value)}
            value={str(value, "primaryCta")}
          />
        </label>
        <label className="mc-form-field">
          <span>Secondary CTA</span>
          <input
            onChange={(event) => setField("secondaryCta", event.target.value)}
            value={str(value, "secondaryCta")}
          />
        </label>
      </div>
      <label className="mc-form-field">
        <span>Avatar URL</span>
        <div className="mc-input-with-btn">
          <input
            onChange={(event) => setField("avatarUrl", event.target.value)}
            placeholder="/api/media/..."
            value={str(value, "avatarUrl")}
          />
          <button
            className="mc-btn sm"
            onClick={() => onOpenPicker("avatarUrl", "image")}
            type="button"
          >
            <FiImage aria-hidden="true" /> Pick
          </button>
        </div>
      </label>
      <label className="mc-form-field">
        <span>Resume URL</span>
        <div className="mc-input-with-btn">
          <input
            onChange={(event) => setField("resumeUrl", event.target.value)}
            placeholder="/Tang-Wai-Kit-Resume.pdf"
            value={str(value, "resumeUrl")}
          />
          <button
            className="mc-btn sm"
            onClick={() => onOpenPicker("resumeUrl", "resume")}
            type="button"
          >
            <FiImage aria-hidden="true" /> Pick
          </button>
        </div>
      </label>

      <div className="mc-repeat-group">
        <div className="mc-repeat-head">
          <span>Proof points ({proofPoints.length}/8)</span>
          <button
            className="mc-icon-btn"
            disabled={proofPoints.length >= 8}
            onClick={() =>
              setField("proofPoints", [
                ...proofPoints,
                { value: "New", label: "Supporting proof detail" },
              ])
            }
            title="Add proof point"
            type="button"
          >
            <FiPlus aria-hidden="true" />
          </button>
        </div>
        {proofPoints.map((point, index) => (
          <div className="mc-proof-item" key={index}>
            <div className="mc-proof-item-head">
              <span>Point {String(index + 1).padStart(2, "0")}</span>
              <button
                aria-label={`Remove proof point ${index + 1}`}
                className="mc-icon-btn"
                onClick={() =>
                  setField(
                    "proofPoints",
                    proofPoints.filter((_, i) => i !== index),
                  )
                }
                type="button"
              >
                <FiTrash2 aria-hidden="true" />
              </button>
            </div>
            <textarea
              aria-label={`Proof point ${index + 1} value`}
              className="mc-proof-value"
              onChange={(event) => {
                const next = [...proofPoints];
                next[index] = { ...point, value: event.target.value };
                setField("proofPoints", next);
              }}
              placeholder="Metric (use Enter for 2 lines)"
              rows={2}
              value={point.value ?? ""}
            />
            <input
              aria-label={`Proof point ${index + 1} label`}
              onChange={(event) => {
                const next = [...proofPoints];
                next[index] = { ...point, label: event.target.value };
                setField("proofPoints", next);
              }}
              placeholder="Supporting label"
              value={point.label ?? ""}
            />
          </div>
        ))}
      </div>
    </>
  );
}

function ExperienceFields({
  value,
  setField,
}: {
  value: DraftRecord;
  setField: (field: string, nextValue: unknown) => void;
}) {
  const highlights = strArr(value, "highlights");

  return (
    <>
      <div className="mc-form-row-2">
        <label className="mc-form-field">
          <span>Type</span>
          <input
            onChange={(event) => setField("type", event.target.value)}
            value={str(value, "type")}
          />
        </label>
        <label className="mc-form-field">
          <span>Period</span>
          <input
            onChange={(event) => setField("period", event.target.value)}
            value={str(value, "period")}
          />
        </label>
      </div>
      <label className="mc-form-field">
        <span>Role title</span>
        <input
          onChange={(event) => setField("title", event.target.value)}
          value={str(value, "title")}
        />
      </label>
      <label className="mc-form-field">
        <span>Organization</span>
        <input
          onChange={(event) => setField("organization", event.target.value)}
          value={str(value, "organization")}
        />
      </label>
      <label className="mc-form-field">
        <span>Description</span>
        <textarea
          onChange={(event) => setField("description", event.target.value)}
          value={str(value, "description")}
        />
      </label>
      <label className="mc-form-field">
        <span>Card glow colour</span>
        <input
          onChange={(event) => setField("glow", event.target.value)}
          placeholder="rgba(223,255,79,.1)"
          value={str(value, "glow")}
        />
      </label>
      <div className="mc-repeat-group">
        <div className="mc-repeat-head">
          <span>Highlights ({highlights.length})</span>
          <button
            className="mc-icon-btn"
            onClick={() => setField("highlights", [...highlights, ""])}
            title="Add highlight"
            type="button"
          >
            <FiPlus aria-hidden="true" />
          </button>
        </div>
        {highlights.map((item, index) => (
          <div className="mc-repeat-row" key={index}>
            <input
              aria-label={`Highlight ${index + 1}`}
              onChange={(event) => {
                const next = [...highlights];
                next[index] = event.target.value;
                setField("highlights", next);
              }}
              value={item}
            />
            <button
              aria-label={`Remove highlight ${index + 1}`}
              className="mc-icon-btn"
              onClick={() =>
                setField(
                  "highlights",
                  highlights.filter((_, i) => i !== index),
                )
              }
              type="button"
            >
              <FiTrash2 aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function ProjectFields({
  value,
  setField,
  onPickImage,
  onAddImage,
}: {
  value: DraftRecord;
  setField: (field: string, nextValue: unknown) => void;
  onPickImage: (index: number) => void;
  onAddImage: () => void;
}) {
  const details: NonNullable<ProjectItem["details"]> = Array.isArray(value.details)
    ? value.details
    : [];
  const updateSection = (index: number, field: "heading" | "body", text: string) =>
    setField("details", details.map((item, i) =>
      i === index ? { ...item, [field]: text } : item,
    ));
  const techStack = strArr(value, "techStack");
  const images = strArr(value, "images");
  const [stackInput, setStackInput] = useState(techStack.join(", "));

  return (
    <>
      <label className="mc-form-field">
        <span>Project title</span>
        <input
          onChange={(event) => setField("title", event.target.value)}
          value={str(value, "title")}
        />
      </label>
      <div className="mc-form-row-2">
        <label className="mc-form-field">
          <span>Cover label</span>
          <input
            onChange={(event) => setField("label", event.target.value)}
            value={str(value, "label")}
          />
        </label>
        <label className="mc-form-field">
          <span>Featured</span>
          <span className="mc-checkbox-row">
            <input
              checked={value.featured === true}
              onChange={(event) => setField("featured", event.target.checked)}
              type="checkbox"
            />
            Highlight card
          </span>
        </label>
      </div>
      <label className="mc-form-field">
        <span>Description</span>
        <textarea
          onChange={(event) => setField("description", event.target.value)}
          value={str(value, "description")}
        />
      </label>
      <div className="mc-repeat-group">
        <div className="mc-repeat-head">
          <span>Project details ({details.length})</span>
          <button
            type="button"
            className="mc-btn sm"
            disabled={details.length >= 12}
            onClick={() => setField("details", [...details, { heading: "", body: "" }])}
          >
            Add section
          </button>
        </div>
        {details.map(({ heading, body }, index) => (
          <div key={index} className="mc-form-field">
            <div className="mc-repeat-row">
              <input
                aria-label={`Section ${index + 1} heading`}
                placeholder="Section heading"
                maxLength={180}
                value={heading}
                onChange={(event) => updateSection(index, "heading", event.target.value)}
              />
              <button
                type="button"
                className="mc-icon-btn"
                aria-label={`Remove section ${index + 1}`}
                onClick={() => setField("details", details.filter((_, i) => i !== index))}
              >
                <FiTrash2 aria-hidden="true" />
              </button>
            </div>
            <textarea
              aria-label={`Section ${index + 1} body`}
              placeholder="Section text"
              maxLength={5000}
              value={body}
              onChange={(event) => updateSection(index, "body", event.target.value)}
            />
          </div>
        ))}
      </div>
      <label className="mc-form-field">
        <span>Tech stack (comma-separated)</span>
        <input
          onBlur={() =>
            setField(
              "techStack",
              stackInput
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
            )
          }
          onChange={(event) => {
            const raw = event.target.value;
            setStackInput(raw);
            setField(
              "techStack",
              raw
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
            );
          }}
          placeholder="Next.js, TypeScript, MongoDB"
          value={stackInput}
        />
      </label>
      <label className="mc-form-field">
        <span>GitHub URL</span>
        <input
          onChange={(event) => setField("githubUrl", event.target.value)}
          type="url"
          value={str(value, "githubUrl")}
        />
      </label>
      <label className="mc-form-field">
        <span>Live URL</span>
        <input
          onChange={(event) => setField("liveUrl", event.target.value)}
          type="url"
          value={str(value, "liveUrl")}
        />
      </label>
      <div className="mc-form-row-2">
        <label className="mc-form-field">
          <span>Cover colour A</span>
          <input
            onChange={(event) => setField("coverA", event.target.value)}
            value={str(value, "coverA")}
          />
        </label>
        <label className="mc-form-field">
          <span>Cover colour B</span>
          <input
            onChange={(event) => setField("coverB", event.target.value)}
            value={str(value, "coverB")}
          />
        </label>
      </div>
      <div className="mc-repeat-group">
        <div className="mc-repeat-head">
          <span>Project images ({images.length}/12)</span>
          <button
            className="mc-btn sm"
            disabled={images.length >= 12}
            onClick={onAddImage}
            type="button"
          >
            <FiImage aria-hidden="true" /> Pick image
          </button>
        </div>
        {images.map((url, index) => (
          <div className="mc-repeat-row" key={index}>
            <div className="mc-input-with-btn">
              <input
                aria-label={`Project image ${index + 1} URL`}
                onChange={(event) => {
                  const next = [...images];
                  next[index] = event.target.value;
                  setField("images", next);
                }}
                value={url}
              />
              <button
                aria-label={`Replace image ${index + 1} from Media Library`}
                className="mc-icon-btn"
                onClick={() => onPickImage(index)}
                title="Pick from Media Library"
                type="button"
              >
                <FiImage aria-hidden="true" />
              </button>
            </div>
            <button
              aria-label={`Remove image ${index + 1}`}
              className="mc-icon-btn"
              onClick={() =>
                setField(
                  "images",
                  images.filter((_, i) => i !== index),
                )
              }
              type="button"
            >
              <FiTrash2 aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function SkillFields({
  value,
  setField,
}: {
  value: DraftRecord;
  setField: (field: string, nextValue: unknown) => void;
}) {
  const items = Array.isArray(value.items)
    ? (value.items as Array<{ name: string; color: string }>)
    : [];

  return (
    <>
      <label className="mc-form-field">
        <span>Category</span>
        <input
          onChange={(event) => setField("category", event.target.value)}
          value={str(value, "category")}
        />
      </label>
      <label className="mc-form-field">
        <span>Subtitle</span>
        <input
          onChange={(event) => setField("subtitle", event.target.value)}
          value={str(value, "subtitle")}
        />
      </label>
      <label className="mc-form-field">
        <span>Optional note</span>
        <textarea
          onChange={(event) => setField("note", event.target.value)}
          value={str(value, "note")}
        />
      </label>
      <div className="mc-repeat-group">
        <div className="mc-repeat-head">
          <span>Skills ({items.length})</span>
          <button
            className="mc-icon-btn"
            onClick={() =>
              setField("items", [
                ...items,
                { name: "New Skill", color: "#dfff4f" },
              ])
            }
            title="Add skill"
            type="button"
          >
            <FiPlus aria-hidden="true" />
          </button>
        </div>
        {items.map((item, index) => (
          <div className="mc-repeat-row skill" key={index}>
            <input
              aria-label={`Skill ${index + 1} name`}
              onChange={(event) => {
                const next = [...items];
                next[index] = { ...item, name: event.target.value };
                setField("items", next);
              }}
              value={item.name ?? ""}
            />
            <input
              aria-label={`Skill ${index + 1} colour picker`}
              onChange={(event) => {
                const next = [...items];
                next[index] = { ...item, color: event.target.value };
                setField("items", next);
              }}
              type="color"
              value={isHexColor(item.color, false) ? item.color : "#dfff4f"}
            />
            <input
              aria-label={`Skill ${index + 1} hex code`}
              onChange={(event) => {
                const next = [...items];
                next[index] = { ...item, color: event.target.value };
                setField("items", next);
              }}
              value={item.color ?? "#dfff4f"}
            />
            <button
              aria-label={`Remove skill ${index + 1}`}
              className="mc-icon-btn"
              onClick={() =>
                setField(
                  "items",
                  items.filter((_, i) => i !== index),
                )
              }
              type="button"
            >
              <FiTrash2 aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
