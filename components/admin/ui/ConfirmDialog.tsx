"use client";

import { useEffect } from "react";
import { FiAlertTriangle, FiX } from "react-icons/fi";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        event.preventDefault();
        onCancel();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="mc-modal-backdrop"
      onMouseDown={() => {
        if (!busy) onCancel();
      }}
      role="presentation"
    >
      <section
        aria-describedby="mc-confirm-desc"
        aria-labelledby="mc-confirm-title"
        aria-modal="true"
        className="mc-confirm-dialog"
        onMouseDown={(event) => event.stopPropagation()}
        role="alertdialog"
      >
        <header>
          <span className="mc-confirm-icon" aria-hidden="true">
            <FiAlertTriangle />
          </span>
          <div>
            <h2 id="mc-confirm-title">{title}</h2>
            <p id="mc-confirm-desc">{description}</p>
          </div>
          <button
            aria-label="Close dialog"
            disabled={busy}
            onClick={onCancel}
            type="button"
          >
            <FiX aria-hidden="true" />
          </button>
        </header>
        <footer>
          <button
            className="mc-btn"
            disabled={busy}
            onClick={onCancel}
            type="button"
          >
            {cancelLabel}
          </button>
          <button
            autoFocus
            className={danger ? "mc-btn danger" : "mc-btn primary"}
            disabled={busy}
            onClick={onConfirm}
            type="button"
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </footer>
      </section>
    </div>
  );
}
