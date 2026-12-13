"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FiArrowDown,
  FiArrowUp,
  FiEdit3,
  FiMonitor,
  FiPlus,
  FiSave,
  FiSmartphone,
  FiTablet,
  FiTrash2,
} from "react-icons/fi";

import { ContentFormEditor } from "@/components/admin/content/ContentFormEditor";
import {
  LivePreviewFrame,
  previewAnchor,
  type PreviewDevice,
} from "@/components/admin/content/LivePreviewFrame";
import { AdminNotice } from "@/components/admin/ui/AdminNotice";
import { AdminPageHeader } from "@/components/admin/ui/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import {
  CONTENT_ITEM_TEMPLATES,
  CONTENT_KEYS,
  type CollectionContentKey,
  type ContentKey,
  type PortfolioContent,
} from "@/lib/cms/types";
import { adminFetch, readApiError } from "@/lib/http/admin-client";
import { isPlainRecord } from "@/lib/validation/shared";

const labels: Record<ContentKey, string> = {
  hero: "Hero",
  about: "About (V3)",
  experience: "Journey",
  projects: "Projects",
  skills: "Tech Stack",
  education: "Education",
  certifications: "Achievements",
  contact: "Contact",
};



type Item = Record<string, unknown>;
type EditorMode = "form" | "json";
type EditorState = {
  id?: string;
  draft: Item;
  json: string;
  mode: EditorMode;
};

const deviceOptions = [
  ["desktop", FiMonitor, "Desktop"],
  ["tablet", FiTablet, "Tablet"],
  ["mobile", FiSmartphone, "Mobile"],
] as const;

function itemTitle(item: Item): string {
  return String(
    item.title || item.name || item.category || item.organization || "Untitled",
  );
}

function itemCopy(item: Item): string {
  return String(
    item.description || item.body || item.intro || item.subtitle || "",
  );
}

function sectionTitle(data: unknown, key: ContentKey): string {
  const item = (data || {}) as Item;
  return key === "hero"
    ? String(item.name || "Portfolio")
    : String(item.heading || item.title || labels[key]);
}

export function ContentManager({
  initialContent,
  sky,
}: {
  sky: boolean;
  initialContent: PortfolioContent;
}) {
  const manageableKeys = CONTENT_KEYS.filter((item) => sky || item !== "about");
  const [content, setContent] = useState(initialContent);
  const [key, setKey] = useState<ContentKey>("hero");
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [device, setDevice] = useState<PreviewDevice>("desktop");
  const [status, setStatus] = useState<{
    tone: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(0);

  const editorOpenRef = useRef(false);
  useEffect(() => {
    editorOpenRef.current = editor !== null;
  }, [editor]);

  const current = content[key];
  const isSingleton = !Array.isArray(current);
  const items = useMemo(
    () => (Array.isArray(current) ? (current as Item[]) : []),
    [current],
  );

  const beginEdit = (item?: Item) => {
    const initialValue = structuredClone(
      (item ??
        (isSingleton
          ? current
          : CONTENT_ITEM_TEMPLATES[key as CollectionContentKey])) as Item,
    );
    setEditor({
      id: typeof item?.id === "string" ? item.id : undefined,
      draft: initialValue,
      json: JSON.stringify(initialValue, null, 2),
      mode: "form",
    });
    setStatus(null);
  };

  const chooseSection = (next: ContentKey) => {
    setKey(next);
    setEditor(null);
    window.dispatchEvent(
      new CustomEvent<ContentKey>("portfolio-preview-navigate", {
        detail: next,
      }),
    );
  };

  const handlePreviewScrollSection = useCallback((next: ContentKey) => {
    if (editorOpenRef.current) return;
    setKey((previous) => (previous === next ? previous : next));
  }, []);

  const switchEditorMode = (nextMode: EditorMode) => {
    if (!editor || editor.mode === nextMode) return;
    if (nextMode === "json") {
      setEditor({
        ...editor,
        json: JSON.stringify(editor.draft, null, 2),
        mode: "json",
      });
      return;
    }

    try {
      const parsed: unknown = JSON.parse(editor.json);
      if (!isPlainRecord(parsed)) {
        setStatus({
          tone: "error",
          text: "JSON must be an object to switch back to Visual mode.",
        });
        return;
      }
      setStatus(null);
      setEditor({ ...editor, draft: parsed, mode: "form" });
    } catch {
      setStatus({
        tone: "error",
        text: "Fix the JSON syntax before switching back to Visual mode.",
      });
    }
  };

  async function save() {
    if (!editor || busy) return;

    let data: unknown = editor.draft;
    if (editor.mode === "json") {
      try {
        data = JSON.parse(editor.json);
      } catch {
        setStatus({
          tone: "error",
          text: "Fix the JSON syntax before saving.",
        });
        return;
      }
    }

    setBusy(true);
    setStatus(null);

    try {
      const endpoint = editor.id
        ? `/api/admin/content/${key}/${editor.id}`
        : `/api/admin/content/${key}`;
      const method = isSingleton ? "PUT" : editor.id ? "PATCH" : "POST";
      const response = await adminFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: await readApiError(response, "Content could not be saved."),
        });
        return;
      }

      const refreshed = await adminFetch("/api/admin/content");
      if (refreshed.ok) {
        setContent((await refreshed.json()) as PortfolioContent);
      }
      setPreviewVersion((value) => value + 1);
      setEditor(null);
      setStatus({ tone: "success", text: "Saved to the live portfolio." });
    } catch {
      setStatus({ tone: "error", text: "Network error while saving content." });
    } finally {
      setBusy(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    if (busy) return;
    const next = index + direction;
    if (next < 0 || next >= items.length) return;

    const reordered = [...items];
    [reordered[index], reordered[next]] = [reordered[next], reordered[index]];
    const data = reordered.map((item, order) => ({ ...item, order }));

    setBusy(true);
    setStatus(null);

    try {
      const response = await adminFetch(`/api/admin/content/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: await readApiError(response, "Could not reorder items."),
        });
        return;
      }

      setContent((previous) => ({ ...previous, [key]: data }));
      setPreviewVersion((value) => value + 1);
      setStatus({
        tone: "success",
        text: "Order updated on the live portfolio.",
      });
    } catch {
      setStatus({
        tone: "error",
        text: "Network error while reordering items.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function confirmRemove() {
    if (!pendingDelete || busy) return;

    setBusy(true);
    setStatus(null);

    try {
      const response = await adminFetch(
        `/api/admin/content/${key}/${pendingDelete.id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: await readApiError(response, "Item could not be deleted."),
        });
        return;
      }

      setContent((previous) => ({
        ...previous,
        [key]: (previous[key] as Item[])
          .filter((item) => item.id !== pendingDelete.id)
          .map((item, order) => ({ ...item, order })),
      }));
      if (editor?.id === pendingDelete.id) setEditor(null);
      setPendingDelete(null);
      setPreviewVersion((value) => value + 1);
      setStatus({
        tone: "success",
        text: "Item deleted from the live portfolio.",
      });
    } catch {
      setStatus({
        tone: "error",
        text: "Network error while deleting item.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mc-page mc-content">
      <AdminPageHeader
        actions={
          <button
            className="mc-btn primary"
            onClick={() => beginEdit()}
            type="button"
          >
            {isSingleton ? (
              <>
                <FiEdit3 aria-hidden="true" /> Edit section
              </>
            ) : (
              <>
                <FiPlus aria-hidden="true" /> Add {labels[key]}
              </>
            )}
          </button>
        }
        description="The canvas renders the published portfolio itself, with visual fields and JSON editing side by side."
        eyebrow="Canvas Studio"
        title="Edit the real portfolio."
      />

      {status ? (
        <AdminNotice tone={status.tone}>{status.text}</AdminNotice>
      ) : null}

      <div className="mc-canvas-shell">
        <aside className="mc-canvas-outline">
          <header>
            <b>Sections</b>
            <span>One-page portfolio</span>
          </header>
          {manageableKeys.map((item) => (
            <button
              className={key === item ? "active" : ""}
              key={item}
              onClick={() => chooseSection(item)}
              type="button"
            >
              <i aria-hidden="true" />
              <span>{labels[item]}</span>
              <small>
                {Array.isArray(content[item])
                  ? (content[item] as unknown[]).length
                  : 1}
              </small>
            </button>
          ))}
          <footer>
            <span>Portfolio</span>
            <b>Published</b>
          </footer>
        </aside>

        <div className="mc-canvas-main">
          <div className="mc-canvas-toolbar">
            <div>
              <span>Portfolio / {labels[key]}</span>
              <div className="mc-toolbar-live">
                <span>Live</span>
                <b>/{previewAnchor(key, sky)}</b>
              </div>
            </div>
            <div>
              {deviceOptions.map(([value, Icon, label]) => (
                <button
                  aria-pressed={device === value}
                  className={device === value ? "active" : ""}
                  key={value}
                  onClick={() => setDevice(value)}
                  type="button"
                >
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mc-canvas-frame">
            <LivePreviewFrame
              sky={sky}
              active={key}
              activeLabel={labels[key]}
              device={device}
              onSectionChange={handlePreviewScrollSection}
              version={previewVersion}
            />
          </div>

          <div className="mc-content-list">
            {isSingleton ? (
              <article className="mc-singleton-row">
                <div>
                  <span>Selected section</span>
                  <b>{sectionTitle(current, key)}</b>
                  <p>{itemCopy((current || {}) as Item)}</p>
                </div>
                {editor ? (
                  <span className="mc-editing-pill">Editing in inspector</span>
                ) : (
                  <button
                    className="mc-btn"
                    onClick={() => beginEdit()}
                    type="button"
                  >
                    <FiEdit3 aria-hidden="true" /> Edit section
                  </button>
                )}
              </article>
            ) : (
              items.map((item, index) => {
                const title = itemTitle(item);
                const id = String(item.id);
                return (
                  <article key={id}>
                    <i aria-hidden="true">⠿</i>
                    <div>
                      <span>
                        {String(
                          item.period ||
                            item.label ||
                            item.category ||
                            "Published content",
                        )}
                      </span>
                      <b>{title}</b>
                      <p>{itemCopy(item)}</p>
                    </div>
                    <nav aria-label={`Actions for ${title}`}>
                      <button
                        aria-label={`Move ${title} up`}
                        disabled={busy || index === 0}
                        onClick={() => void move(index, -1)}
                        title="Move up"
                        type="button"
                      >
                        <FiArrowUp aria-hidden="true" />
                      </button>
                      <button
                        aria-label={`Move ${title} down`}
                        disabled={busy || index === items.length - 1}
                        onClick={() => void move(index, 1)}
                        title="Move down"
                        type="button"
                      >
                        <FiArrowDown aria-hidden="true" />
                      </button>
                      <button
                        aria-label={`Edit ${title}`}
                        disabled={busy}
                        onClick={() => beginEdit(item)}
                        title="Edit"
                        type="button"
                      >
                        <FiEdit3 aria-hidden="true" />
                      </button>
                      <button
                        aria-label={`Delete ${title}`}
                        disabled={busy}
                        onClick={() => setPendingDelete({ id, title })}
                        title="Delete"
                        type="button"
                      >
                        <FiTrash2 aria-hidden="true" />
                      </button>
                    </nav>
                  </article>
                );
              })
            )}
          </div>
        </div>

        <aside className="mc-content-inspector">
          <header>
            <div>
              <span>Selected section</span>
              <b>{labels[key]}</b>
            </div>
            {editor ? (
              <div
                className="mc-mode-tabs"
                role="tablist"
                aria-label="Editor mode"
              >
                <button
                  aria-selected={editor.mode === "form"}
                  className={editor.mode === "form" ? "active" : ""}
                  onClick={() => switchEditorMode("form")}
                  role="tab"
                  type="button"
                >
                  Visual
                </button>
                <button
                  aria-selected={editor.mode === "json"}
                  className={editor.mode === "json" ? "active" : ""}
                  onClick={() => switchEditorMode("json")}
                  role="tab"
                  type="button"
                >
                  JSON
                </button>
              </div>
            ) : null}
          </header>

          {editor ? (
            <>
              {editor.mode === "form" ? (
                <ContentFormEditor
                  key={`${key}-${editor.id ?? "new"}`}
                  onChange={(nextDraft) =>
                    setEditor({
                      ...editor,
                      draft: nextDraft,
                      json: JSON.stringify(nextDraft, null, 2),
                    })
                  }
                  sectionKey={key}
                  value={editor.draft}
                />
              ) : (
                <textarea
                  aria-label="Content JSON"
                  className="mc-json-area"
                  onChange={(event) =>
                    setEditor({ ...editor, json: event.target.value })
                  }
                  spellCheck={false}
                  value={editor.json}
                />
              )}

              <div className="mc-inspector-actions">
                <button
                  className="mc-btn"
                  disabled={busy}
                  onClick={() => setEditor(null)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="mc-btn primary"
                  disabled={busy}
                  onClick={() => void save()}
                  type="button"
                >
                  <FiSave aria-hidden="true" />{" "}
                  {busy ? "Saving…" : "Save changes"}
                </button>
              </div>
            </>
          ) : (
            <>
              <p>
                Choose Edit section or an item to open the visual editor. The
                preview always reflects the published public page.
              </p>
              <button
                className="mc-btn"
                onClick={() => beginEdit()}
                type="button"
              >
                <FiEdit3 aria-hidden="true" />{" "}
                {isSingleton ? "Edit section" : `Add ${labels[key]}`}
              </button>
            </>
          )}
        </aside>
      </div>

      <ConfirmDialog
        busy={busy}
        confirmLabel="Delete item"
        description={`Remove "${pendingDelete?.title ?? ""}" from ${labels[key]}? This immediately updates the live portfolio.`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmRemove()}
        open={pendingDelete !== null}
        title="Delete content item?"
      />
    </section>
  );
}
