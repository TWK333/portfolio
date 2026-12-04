"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FiCheck, FiMail, FiTrash2 } from "react-icons/fi";

import { AdminNotice } from "@/components/admin/ui/AdminNotice";
import { AdminPageHeader } from "@/components/admin/ui/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import type { ContactMessage, MessagesInboxData } from "@/lib/contact/types";
import { adminFetch, readApiError } from "@/lib/http/admin-client";

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

export function MessagesInbox({
  initialData,
}: {
  initialData: MessagesInboxData;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ContactMessage[]>(
    initialData.messages,
  );
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialData.messages[0]?.id ?? null,
  );
  const [pendingDelete, setPendingDelete] = useState<ContactMessage | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{
    tone: "info" | "success" | "error";
    text: string;
  } | null>(null);

  const unreadCount = useMemo(
    () => messages.filter((item) => !item.read).length,
    [messages],
  );
  const visibleMessages = useMemo(
    () =>
      filter === "unread" ? messages.filter((item) => !item.read) : messages,
    [filter, messages],
  );
  const selected =
    visibleMessages.find((item) => item.id === selectedId) ??
    visibleMessages[0] ??
    null;

  async function toggleRead(message: ContactMessage, nextRead: boolean) {
    setBusy(true);
    setStatus(null);
    try {
      const response = await adminFetch(`/api/admin/messages/${message.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: nextRead }),
      });

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: await readApiError(response, "Could not update message status."),
        });
        return;
      }

      const updated = (await response.json()) as ContactMessage;
      setMessages((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      router.refresh();
      setStatus({
        tone: "success",
        text: nextRead ? "Marked as read." : "Marked as unread.",
      });
    } catch {
      setStatus({ tone: "error", text: "Network error while updating message." });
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
        `/api/admin/messages/${pendingDelete.id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        setStatus({
          tone: "error",
          text: await readApiError(response, "Could not delete message."),
        });
        return;
      }

      setMessages((current) =>
        current.filter((item) => item.id !== pendingDelete.id),
      );
      if (selectedId === pendingDelete.id) setSelectedId(null);
      setPendingDelete(null);
      router.refresh();
      setStatus({ tone: "success", text: "Message deleted." });
    } catch {
      setStatus({ tone: "error", text: "Network error while deleting message." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mc-page mc-messages">
      <AdminPageHeader
        actions={
          <div className="mc-range" aria-label="Filter inbox messages">
            <button
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
              type="button"
            >
              All ({messages.length})
            </button>
            <button
              className={filter === "unread" ? "active" : ""}
              onClick={() => setFilter("unread")}
              type="button"
            >
              Unread ({unreadCount})
            </button>
          </div>
        }
        description="Messages submitted from your public portfolio contact form."
        eyebrow="Inbox"
        title="Visitor inquiries."
      />

      {!initialData.configured ? (
        <AdminNotice>
          Connect MongoDB in <code>.env.local</code> to store and review
          messages submitted through your contact form.
        </AdminNotice>
      ) : null}

      {status ? <AdminNotice tone={status.tone}>{status.text}</AdminNotice> : null}

      <div className="mc-inbox-grid">
        <aside className="mc-panel mc-inbox-list" aria-label="Message list">
          {visibleMessages.length > 0 ? (
            visibleMessages.map((item) => (
              <button
                className={
                  selected?.id === item.id
                    ? "mc-inbox-row active"
                    : "mc-inbox-row"
                }
                key={item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  if (!item.read) void toggleRead(item, true);
                }}
                type="button"
              >
                <div className="mc-inbox-row-top">
                  <b>{item.name}</b>
                  {!item.read ? (
                    <span className="mc-inbox-dot" aria-label="Unread" />
                  ) : null}
                </div>
                <span>{item.subject}</span>
                <small>{formatDateTime(item.createdAt)}</small>
              </button>
            ))
          ) : (
            <p className="mc-inbox-empty">
              {filter === "unread"
                ? "All caught up — no unread messages."
                : "No contact messages yet."}
            </p>
          )}
        </aside>

        <article className="mc-panel mc-inbox-detail">
          {selected ? (
            <>
              <header className="mc-inbox-detail-head">
                <div>
                  <p className="mc-eyebrow">
                    {selected.read ? "Read" : "Unread"} ·{" "}
                    {formatDateTime(selected.createdAt)}
                  </p>
                  <h2>{selected.subject}</h2>
                  <p>
                    From <strong>{selected.name}</strong> ({selected.email})
                  </p>
                </div>
                <div className="mc-inbox-detail-actions">
                  <a
                    className="mc-btn primary sm"
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  >
                    <FiMail aria-hidden="true" /> Reply
                  </a>
                  <button
                    className="mc-btn sm"
                    disabled={busy}
                    onClick={() => void toggleRead(selected, !selected.read)}
                    type="button"
                  >
                    <FiCheck aria-hidden="true" />
                    {selected.read ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    className="mc-btn danger sm"
                    disabled={busy}
                    onClick={() => setPendingDelete(selected)}
                    type="button"
                  >
                    <FiTrash2 aria-hidden="true" /> Delete
                  </button>
                </div>
              </header>
              <p className="mc-inbox-body">{selected.message}</p>
            </>
          ) : (
            <p className="mc-inbox-empty">
              Select a message to read its full contents.
            </p>
          )}
        </article>
      </div>

      <ConfirmDialog
        busy={busy}
        confirmLabel="Delete message"
        description={`Permanently delete the message "${pendingDelete?.subject ?? ""}" from ${pendingDelete?.name ?? ""}?`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmRemove()}
        open={pendingDelete !== null}
        title="Delete contact message?"
      />
    </section>
  );
}
