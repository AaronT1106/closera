import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, RefreshCw } from "lucide-react";
import { useDemo } from "../../state/store";
import { Modal, useToast } from "../ui";
import { summarizeConversation } from "../../utils/crm";
import { ReminderList } from "./ReminderList";
import type { Client, ClientNote, Conversation } from "../../types";
export function ClientPanel({
  client,
  conversation,
}: {
  client: Client;
  conversation: Conversation;
}) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const [editing, setEditing] = useState<ClientNote | null>(null);
  const [deleting, setDeleting] = useState<ClientNote | null>(null);
  const messages = state.chatMessages.filter(
    (m) => m.conversationId === conversation.id,
  );
  const summary = state.summaries.find(
    (s) => s.conversationId === conversation.id,
  );
  const transaction = state.transactions.find(
    (t) => t.id === client.transactionId,
  );
  return (
    <div>
      <section className="crm-section">
        <div className="section-heading">
          <h2>Client information</h2>
          <span className="status status-blue">{client.role}</span>
        </div>
        <dl className="crm-details">
          <div>
            <dt>Email</dt>
            <dd>{client.email}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{client.phone}</dd>
          </div>
          <div>
            <dt>{client.role === "Seller" ? "Sale target" : "Budget"}</dt>
            <dd>{client.budget}</dd>
          </div>
          <div>
            <dt>Preferences</dt>
            <dd>{client.preferences}</dd>
          </div>
          <div>
            <dt>Transaction</dt>
            <dd>
              {transaction ? (
                <Link
                  className="text-link"
                  to={`/transactions/${transaction.id}`}
                >
                  {transaction.property.address}
                </Link>
              ) : (
                "Prospect · No transaction yet"
              )}
            </dd>
          </div>
        </dl>
      </section>
      <section className="crm-section">
        <div className="section-heading">
          <h2>Conversation summary</h2>
          <button
            className="text-link flex items-center gap-1"
            aria-label={
              summary
                ? "Refresh conversation summary"
                : "Generate conversation summary"
            }
            onClick={() => {
              dispatch({
                type: "SAVE_SUMMARY",
                summary: {
                  ...summarizeConversation(client, messages),
                  conversationId: conversation.id,
                },
              });
              toast("Summary refreshed");
            }}
          >
            <RefreshCw size={13} />
            {summary ? "Refresh" : "Generate"}
          </button>
        </div>
        {summary ? (
          <div className="px-5 pb-5">
            <ul className="space-y-3 text-sm leading-5">
              {summary.points.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">
              Updated {new Date(summary.generatedAt).toLocaleString()}
              {messages.length > summary.messageCount
                ? " · New messages available"
                : ""}
            </p>
          </div>
        ) : (
          <p className="px-5 pb-5 text-sm text-slate-500">
            Generate a summary of preferences, questions, and agreed next steps.
          </p>
        )}
      </section>
      <ReminderList conversationId={conversation.id} />
      <section className="crm-section">
        <div className="section-heading">
          <h2>Client notes</h2>
          <button
            className="text-link flex items-center gap-1"
            onClick={() =>
              setEditing({
                id: crypto.randomUUID(),
                clientId: client.id,
                body: "",
                createdAt: new Date().toISOString(),
              })
            }
          >
            <Plus size={14} />
            Add note
          </button>
        </div>
        {state.notes
          .filter((n) => n.clientId === client.id)
          .map((n) => (
            <article className="px-5 pb-5" key={n.id}>
              <p className="whitespace-pre-wrap text-sm leading-6">{n.body}</p>
              <p className="mt-2 text-xs text-slate-500">
                {new Date(n.createdAt).toLocaleDateString()}
              </p>
              <div className="mt-2 flex gap-4 text-xs">
                <button className="text-link" onClick={() => setEditing(n)}>
                  Edit
                </button>
                <button className="text-red-700" onClick={() => setDeleting(n)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        {!state.notes.some((n) => n.clientId === client.id) && (
          <p className="px-5 pb-5 text-sm text-slate-500">
            No notes yet. Record details for your next conversation.
          </p>
        )}
      </section>
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Client note"
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editing.body.trim()) return;
              dispatch({
                type: "SAVE_NOTE",
                note: { ...editing, body: editing.body.trim() },
              });
              setEditing(null);
              toast("Note saved");
            }}
          >
            <label className="label" htmlFor="note-body">
              Note for {client.name}
            </label>
            <textarea
              id="note-body"
              required
              className="input min-h-40"
              value={editing.body}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                disabled={!editing.body.trim()}
              >
                Save note
              </button>
            </div>
          </form>
        )}
      </Modal>
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete note?"
      >
        <p className="text-sm text-slate-600">
          This removes the note from this client’s local record.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className="btn btn-secondary"
            onClick={() => setDeleting(null)}
          >
            Cancel
          </button>
          <button
            className="btn bg-red-700 text-white"
            onClick={() => {
              if (deleting) dispatch({ type: "DELETE_NOTE", id: deleting.id });
              setDeleting(null);
              toast("Note deleted");
            }}
          >
            Delete note
          </button>
        </div>
      </Modal>
    </div>
  );
}
