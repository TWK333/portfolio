"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { FiFile, FiSearch, FiX } from "react-icons/fi";

import { adminFetch } from "@/lib/http/admin-client";
import type { MediaAsset } from "@/lib/media/types";

type MediaPickerProps = {
  open: boolean;
  filter?: "all" | "image" | "resume";
  title?: string;
  onSelect: (asset: MediaAsset) => void;
  onClose: () => void;
};

export function MediaPickerModal(props: MediaPickerProps) {
  if (!props.open) return null;
  return <MediaPickerDialog {...props} />;
}

function MediaPickerDialog({
  filter = "all",
  title = "Select from Media Library",
  onSelect,
  onClose,
}: MediaPickerProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;

    void adminFetch("/api/admin/media")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load media library.");
        return (await response.json()) as MediaAsset[];
      })
      .then((list) => {
        if (!cancelled) {
          setAssets(list);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not load assets from the Media Library.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return assets.filter((item) => {
      if (filter === "image" && !item.contentType.startsWith("image/")) {
        return false;
      }
      if (filter === "resume" && item.contentType !== "application/pdf") {
        return false;
      }
      if (!term) return true;
      return (
        item.filename.toLowerCase().includes(term) ||
        item.kind.toLowerCase().includes(term)
      );
    });
  }, [assets, filter, query]);

  return (
    <div
      className="mc-modal-backdrop"
      onMouseDown={onClose}
      role="presentation"
    >
      <section
        aria-label={title}
        aria-modal="true"
        className="mc-picker-modal"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header>
          <div>
            <span>Media Library</span>
            <h2>{title}</h2>
          </div>
          <button
            aria-label="Close media picker"
            onClick={onClose}
            type="button"
          >
            <FiX aria-hidden="true" />
          </button>
        </header>

        <div className="mc-picker-search">
          <FiSearch aria-hidden="true" />
          <input
            aria-label="Filter media assets"
            autoFocus
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search uploaded assets…"
            value={query}
          />
        </div>

        <div className="mc-picker-body">
          {loading ? (
            <p className="mc-picker-empty">Loading uploaded assets…</p>
          ) : error ? (
            <p className="mc-picker-empty">{error}</p>
          ) : filtered.length === 0 ? (
            <p className="mc-picker-empty">
              No matching assets found. Upload files in Media Library first.
            </p>
          ) : (
            <div className="mc-picker-grid">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  type="button"
                >
                  <div>
                    {item.contentType.startsWith("image/") ? (
                      <Image
                        alt=""
                        fill
                        sizes="180px"
                        src={item.url}
                        unoptimized
                      />
                    ) : (
                      <FiFile aria-hidden="true" />
                    )}
                  </div>
                  <span>{item.kind}</span>
                  <b>{item.filename}</b>
                  <small>{(item.size / 1024).toFixed(1)} KB</small>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
