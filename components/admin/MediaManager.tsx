"use client";

import { prepareUpload } from "@/lib/media/prepare-upload";
import { useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  FiCopy,
  FiFile,
  FiImage,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiX,
} from "react-icons/fi";

import { AdminNotice } from "@/components/admin/ui/AdminNotice";
import { AdminPageHeader } from "@/components/admin/ui/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { adminFetch, readApiError } from "@/lib/http/admin-client";
import type { MediaAsset, MediaKind } from "@/lib/media/types";

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const RESUME_ACCEPT = "application/pdf";

function formatUploadDate(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function MediaManager({
  initialMedia,
}: {
  initialMedia: MediaAsset[];
}) {
  const [media, setMedia] = useState(initialMedia);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MediaAsset | null>(null);
  const [status, setStatus] = useState<{
    tone: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadKind, setUploadKind] = useState<MediaKind>("image");
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selected = media.find((item) => item.id === selectedId) ?? null;
  const assets = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return media;
    return media.filter(
      (item) =>
        item.filename.toLowerCase().includes(term) ||
        item.kind.toLowerCase().includes(term),
    );
  }, [media, query]);

  const imageCount = useMemo(
    () => media.filter((item) => item.contentType.startsWith("image/")).length,
    [media],
  );
  const visibleTotalMb = useMemo(
    () =>
      (assets.reduce((sum, item) => sum + item.size, 0) / 1024 / 1024).toFixed(
        1,
      ),
    [assets],
  );

  const resetUploadForm = () => {
    formRef.current?.reset();
    setDroppedFile(null);
    setUploadKind("image");
    setDragging(false);
  };

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (!file) return;

    setDroppedFile(file);
    if (file.type === "application/pdf") {
      setUploadKind("resume");
    } else if (uploadKind === "resume" && file.type.startsWith("image/")) {
      setUploadKind("image");
    }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chosenFile = droppedFile ?? fileInputRef.current?.files?.[0] ?? null;
    if (!chosenFile) {
      setStatus({ tone: "error", text: "Choose or drop a file to upload." });
      return;
    }

    setUploading(true);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.set("file", await prepareUpload(chosenFile));
      formData.set("kind", uploadKind);

      const response = await adminFetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: await readApiError(
            response,
            response.status === 413
              ? "File exceeds the hosting upload limit. Try a smaller file."
              : "Upload failed.",
          ),
        });
        return;
      }

      const data = (await response.json()) as MediaAsset;
      setMedia((items) => [data, ...items]);
      resetUploadForm();
      setUploadOpen(false);
      setStatus({ tone: "success", text: "Asset uploaded and ready to use." });
    } catch (error) {
      setStatus({ tone: "error", text: error instanceof Error ? error.message : "Could not upload this asset." });
    } finally {
      setUploading(false);
    }
  }

  async function confirmRemove() {
    if (!pendingDelete || deleting) return;

    setDeleting(true);
    setStatus(null);

    try {
      const response = await adminFetch(`/api/admin/media/${pendingDelete.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setPendingDelete(null);
        setSelectedId(null);
        setStatus({
          tone: "error",
          text: await readApiError(response, "Asset could not be deleted."),
        });
        return;
      }

      setMedia((items) =>
        items.filter((entry) => entry.id !== pendingDelete.id),
      );
      if (selectedId === pendingDelete.id) setSelectedId(null);
      setPendingDelete(null);
      setStatus({ tone: "success", text: "Asset deleted." });
    } catch {
      setStatus({ tone: "error", text: "Network error while deleting asset." });
    } finally {
      setDeleting(false);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setStatus({ tone: "success", text: "Asset URL copied." });
    } catch {
      setStatus({
        tone: "error",
        text: "Could not copy URL. Copy it directly from the open asset link.",
      });
    }
  }

  return (
    <section className="mc-page mc-media">
      <AdminPageHeader
        description="Search, upload, and reuse images and documents directly across Content Studio and Settings."
        eyebrow="Media Library"
        title="Manage portfolio assets."
      />

      {status ? <AdminNotice tone={status.tone}>{status.text}</AdminNotice> : null}

      <div className="mc-media-toolbar">
        <label>
          <FiSearch aria-hidden="true" />
          <input
            aria-label="Search visual assets"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search visual assets…"
            value={query}
          />
        </label>
        <span>
          {assets.length}
          {assets.length !== media.length ? ` of ${media.length}` : ""} assets ·{" "}
          {visibleTotalMb} MB
        </span>
        <button
          className="mc-btn primary"
          onClick={() => setUploadOpen(true)}
          type="button"
        >
          <FiUpload aria-hidden="true" /> Upload media
        </button>
      </div>

      <div className="mc-media-grid">
        {assets.map((item) => (
          <button
            className={selectedId === item.id ? "active" : ""}
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            type="button"
          >
            <div>
              {item.contentType.startsWith("image/") ? (
                <Image alt="" fill sizes="280px" src={item.url} unoptimized />
              ) : (
                <FiFile aria-hidden="true" />
              )}
            </div>
            <span>{item.kind}</span>
            <b>{item.filename}</b>
            <small>{(item.size / 1024).toFixed(1)} KB</small>
          </button>
        ))}
        {assets.length === 0 ? (
          <p className="mc-empty">No assets match this view.</p>
        ) : null}
      </div>

      {uploadOpen ? (
        <form
          className="mc-upload-sheet open"
          onSubmit={upload}
          ref={formRef}
        >
          <header>
            <div>
              <span>New asset</span>
              <b>Upload to library</b>
            </div>
            <button
              aria-label="Close upload panel"
              onClick={() => {
                resetUploadForm();
                setUploadOpen(false);
              }}
              type="button"
            >
              <FiX aria-hidden="true" />
            </button>
          </header>

          <div
            className={dragging ? "mc-dropzone dragging" : "mc-dropzone"}
            onDragLeave={() => setDragging(false)}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDrop={handleDrop}
          >
            <FiUpload aria-hidden="true" />
            <b>Drop a file here or browse</b>
            <span>Still images up to 8 MiB → WebP, max 2560 px. PDFs up to 12 MiB, subject to hosting limits.</span>
            <input
              accept={uploadKind === "resume" ? RESUME_ACCEPT : IMAGE_ACCEPT}
              id="media-file"
              name="file"
              onChange={(event) =>
                setDroppedFile(event.target.files?.[0] ?? null)
              }
              ref={fileInputRef}
              required={!droppedFile}
              type="file"
            />
            {droppedFile ? (
              <small>
                Selected: {droppedFile.name} (
                {(droppedFile.size / 1024).toFixed(1)} KB)
              </small>
            ) : null}
          </div>

          <label>
            Asset type
            <select
              name="kind"
              onChange={(event) =>
                setUploadKind(event.target.value as MediaKind)
              }
              value={uploadKind}
            >
              <option value="image">Project or brand image</option>
              <option value="avatar">Avatar</option>
              <option value="resume">Resume PDF</option>
            </select>
          </label>

          <p className="mc-upload-summary">
            <span>
              <b>{media.length}</b> total
            </span>
            <span>
              <b>{imageCount}</b> images
            </span>
            <span>
              <b>{media.length - imageCount}</b> docs
            </span>
          </p>

          {status?.tone==="error" && <AdminNotice tone="error">{status.text}</AdminNotice>}
          <button className="mc-btn primary" disabled={uploading} type="submit">
            {uploading ? "Uploading…" : "Upload asset"}
          </button>
        </form>
      ) : null}

      {selected ? (
        <aside className="mc-media-drawer">
          <header>
            <div>
              <span>Asset inspector</span>
              <h2>{selected.filename}</h2>
            </div>
            <button
              aria-label="Close inspector"
              onClick={() => setSelectedId(null)}
              type="button"
            >
              <FiX aria-hidden="true" />
            </button>
          </header>

          <div className="visual">
            {selected.contentType.startsWith("image/") ? (
              <Image
                alt={selected.filename}
                fill
                sizes="370px"
                src={selected.url}
                unoptimized
              />
            ) : (
              <FiFile aria-hidden="true" />
            )}
          </div>

          <p>
            {selected.contentType} · {(selected.size / 1024).toFixed(1)} KB
            {formatUploadDate(selected.uploadedAt)
              ? ` · Uploaded ${formatUploadDate(selected.uploadedAt)}`
              : ""}
          </p>

          {!!selected.usedBy?.length && <p>In use by {selected.usedBy.join(", ")}. Replace it there before deleting.</p>}
          <button onClick={() => void copyUrl(selected.url)} type="button">
            <FiCopy aria-hidden="true" /> Copy URL
          </button>
          <a href={selected.url} rel="noreferrer" target="_blank">
            <FiImage aria-hidden="true" /> Open asset
          </a>
          <button
            className="danger"
            disabled={!!selected.usedBy?.length}
            onClick={() => setPendingDelete(selected)}
            type="button"
          >
            <FiTrash2 aria-hidden="true" /> Delete
          </button>
        </aside>
      ) : null}

      <ConfirmDialog
        busy={deleting}
        confirmLabel="Delete asset"
        description={`Permanently delete "${pendingDelete?.filename ?? ""}"? Files referenced by saved content or settings cannot be deleted.`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmRemove()}
        open={pendingDelete !== null}
        title="Delete media asset?"
      />
    </section>
  );
}
