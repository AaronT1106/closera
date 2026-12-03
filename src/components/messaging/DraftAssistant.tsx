import { useState } from "react";
import { Clipboard, Check, FileText } from "lucide-react";
import { useDemo } from "../../state/store";
import { generateMessage } from "../../utils/services";
import { Modal, useToast } from "../ui";
import type { Transaction } from "../../types";
const templates = [
  "Request missing signatures",
  "Remind client about a deadline",
  "Notify TC about amendment",
  "Request missing documents",
  "Send transaction status update",
  "Prepare handoff message",
];
export function DraftAssistant({
  transaction,
  onClose,
}: {
  transaction: Transaction;
  onClose: () => void;
}) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const [type, setType] = useState(templates[2]);
  const [body, setBody] = useState("");
  const [savedId, setSavedId] = useState<string>();
  const [busy, setBusy] = useState(false);
  const save = (approved: boolean) => {
    const id = savedId || crypto.randomUUID();
    dispatch({
      type: "SAVE_MESSAGE",
      message: {
        id,
        transactionId: transaction.id,
        type,
        body: body.trim(),
        approved,
      },
    });
    setSavedId(id);
    toast(
      approved
        ? "Draft marked approved. Nothing was sent."
        : "Draft saved locally",
    );
  };
  return (
    <Modal open onClose={onClose} title="Draft assistant" wide>
      <p className="mb-5 text-sm text-slate-500">
        {transaction.property.address} · Transaction team communications
      </p>
      <label className="label" htmlFor="draft-template">
        Communication goal
      </label>
      <select
        id="draft-template"
        className="input"
        value={type}
        onChange={(e) => {
          setType(e.target.value);
          setSavedId(undefined);
        }}
      >
        {templates.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <button
        id="tour-message"
        className="btn btn-secondary my-4"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            setBody(await generateMessage(transaction, type));
            setSavedId(undefined);
          } finally {
            setBusy(false);
          }
        }}
      >
        <FileText size={15} />
        {busy ? "Preparing…" : "Generate draft"}
      </button>
      <label className="label" htmlFor="draft-body">
        Review and edit
      </label>
      <textarea
        id="draft-body"
        className="input min-h-60 text-sm"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Generate a draft or write your own…"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          className="btn btn-secondary"
          disabled={!body.trim()}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(body);
              toast("Copied to clipboard");
            } catch {
              toast(
                "Clipboard unavailable. Select the text and copy manually.",
              );
            }
          }}
        >
          <Clipboard size={15} />
          Copy
        </button>
        <button
          className="btn btn-secondary"
          disabled={!body.trim()}
          onClick={() => save(false)}
        >
          Save draft
        </button>
        <button
          className="btn btn-primary"
          disabled={!body.trim()}
          onClick={() => save(true)}
        >
          <Check size={15} />
          Mark approved
        </button>
      </div>
      <h3 className="mt-6 mb-2 font-semibold">Saved drafts</h3>
      <div className="divide-y">
        {state.messages
          .filter((m) => m.transactionId === transaction.id)
          .map((m) => (
            <button
              className="flex w-full items-center justify-between py-3 text-left text-sm"
              key={m.id}
              onClick={() => {
                setType(m.type);
                setBody(m.body);
                setSavedId(m.id);
              }}
            >
              {m.type}
              <span className="text-xs text-slate-500">
                {m.approved ? "Approved" : "Draft"}
              </span>
            </button>
          ))}
      </div>
      {!state.messages.some((m) => m.transactionId === transaction.id) && (
        <p className="text-sm text-slate-500">
          No saved drafts for this transaction.
        </p>
      )}
      <p className="mt-5 text-xs text-slate-500">
        Demo only. Approval saves this draft locally.
      </p>
    </Modal>
  );
}
