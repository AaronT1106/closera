import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Plus } from "lucide-react";
import { useDemo } from "../../state/store";
import { Modal, useToast } from "../ui";
import { localDate, reminderUrgency } from "../../utils/dates";
import { date } from "../../utils/services";
import type { Reminder } from "../../types";
export function ReminderList({
  conversationId,
  dashboard = false,
}: {
  conversationId?: string;
  dashboard?: boolean;
}) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const [editing, setEditing] = useState<Reminder | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const rows = state.reminders
    .filter(
      (r) =>
        (!conversationId || r.conversationId === conversationId) &&
        (dashboard
          ? r.status === "active"
          : r.status === "active" ||
            r.status === "suggested" ||
            (showCompleted && r.status === "completed")),
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const update = (r: Reminder, status: Reminder["status"]) => {
    dispatch({ type: "SAVE_REMINDER", reminder: { ...r, status } });
    toast(
      status === "completed"
        ? "Follow-up completed"
        : status === "dismissed"
          ? "Suggestion dismissed"
          : "Follow-up scheduled",
    );
  };
  return (
    <section className={dashboard ? "card overflow-hidden" : "crm-section"}>
      <div className="section-heading">
        <h2>Follow-ups</h2>
        {!dashboard && (
          <button
            className="text-link flex items-center gap-1"
            onClick={() =>
              setEditing({
                id: crypto.randomUUID(),
                conversationId: conversationId!,
                title: "",
                dueDate: localDate(),
                status: "active",
              })
            }
          >
            <Plus size={14} />
            Add
          </button>
        )}
      </div>
      {!rows.length && (
        <p className="px-5 pb-5 text-sm text-slate-500">
          {dashboard ? "No pending follow-ups." : "No follow-ups here yet."}
        </p>
      )}
      <div className="divide-y divide-slate-100">
        {rows.slice(0, dashboard ? 5 : undefined).map((r) => {
          const conversation = state.conversations.find(
            (c) => c.id === r.conversationId,
          );
          const client = state.clients.find(
            (c) => c.id === conversation?.clientId,
          );
          const urgency = reminderUrgency(r.dueDate);
          const source = state.chatMessages.find(
            (m) => m.id === r.sourceMessageId,
          );
          return (
            <div key={r.id} className="px-5 py-4">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span
                  className={`status ${r.status === "suggested" ? "status-blue" : r.status === "completed" ? "status-green" : urgency === "Overdue" ? "status-red" : "status-amber"}`}
                >
                  {r.status === "suggested"
                    ? "Suggested"
                    : r.status === "completed"
                      ? "Completed"
                      : urgency}
                </span>
                <span className="text-xs text-slate-500">
                  {date(r.dueDate)}
                </span>
              </div>
              {dashboard ? (
                <Link
                  className="text-sm font-medium hover:text-blue-700"
                  to={`/messages?conversation=${r.conversationId}`}
                >
                  {r.title}
                </Link>
              ) : (
                <p className="text-sm font-medium leading-5">{r.title}</p>
              )}
              {dashboard && (
                <p className="mt-1 text-xs text-slate-500">{client?.name}</p>
              )}
              {r.status === "suggested" && source && (
                <details className="mt-2 text-xs text-slate-500">
                  <summary className="cursor-pointer">
                    Detected commitment
                  </summary>
                  <p className="mt-2 border-l-2 pl-3 leading-5">
                    {source.body}
                  </p>
                </details>
              )}
              <div className="mt-3 flex flex-wrap gap-4 text-xs">
                {r.status === "suggested" && (
                  <>
                    <button
                      className="text-link"
                      onClick={() => update(r, "active")}
                    >
                      Accept
                    </button>
                    <button
                      className="text-slate-600"
                      onClick={() => update(r, "dismissed")}
                    >
                      Dismiss
                    </button>
                  </>
                )}
                {r.status !== "completed" && (
                  <button className="text-link" onClick={() => setEditing(r)}>
                    Edit
                  </button>
                )}
                {r.status === "active" && (
                  <button
                    className="text-link flex items-center gap-1"
                    onClick={() => update(r, "completed")}
                  >
                    <Check size={13} />
                    Complete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {!dashboard && (
        <button
          className="px-5 pb-4 text-xs text-slate-500 underline underline-offset-4"
          onClick={() => setShowCompleted(!showCompleted)}
        >
          {showCompleted ? "Hide completed" : "Show completed"}
        </button>
      )}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Edit follow-up"
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editing.title.trim() || !editing.dueDate) return;
              dispatch({
                type: "SAVE_REMINDER",
                reminder: { ...editing, title: editing.title.trim() },
              });
              setEditing(null);
              toast("Follow-up saved");
            }}
          >
            <label className="label" htmlFor="reminder-title">
              Reason
            </label>
            <textarea
              id="reminder-title"
              className="input"
              required
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
            />
            <label className="label mt-4" htmlFor="reminder-date">
              Follow-up date
            </label>
            <input
              id="reminder-date"
              type="date"
              className="input"
              required
              value={editing.dueDate}
              onChange={(e) =>
                setEditing({ ...editing, dueDate: e.target.value })
              }
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button className="btn btn-primary">Save follow-up</button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
