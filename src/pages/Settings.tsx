import {
  AlertTriangle,
  Database,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { useDemo } from "../state/store";
import { Modal, PageHeader, useToast } from "../components/ui";
export function Settings() {
  const { state, dispatch } = useDemo();
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  const reset = () => {
    dispatch({ type: "RESET" });
    setConfirm(false);
    toast("Demo data restored to its original state");
  };
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Prototype controls"
        title="Settings"
        subtitle="Manage the fictional demo environment and review prototype limitations."
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_.7fr]">
        <div className="space-y-6">
          <section className="card p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Sparkles size={21} />
              </div>
              <div>
                <h2 className="font-bold">Demo Mode</h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  This environment contains fictional people, properties,
                  documents, and simulated AI responses. It is designed for
                  customer demonstrations only.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <Count
                    value={state.transactions.length}
                    label="Transactions"
                  />
                  <Count value={state.documents.length} label="Documents" />
                  <Count value={state.activities.length} label="Activities" />
                </div>
              </div>
            </div>
          </section>
          <section className="card p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
                <RefreshCcw size={21} />
              </div>
              <div className="flex-1">
                <h2 className="font-bold">Reset demo data</h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Restore the original six transactions, alerts, documents,
                  deadlines, client conversations, notes, follow-ups, and tour
                  progress. All local prototype changes will be discarded.
                </p>
                <button
                  onClick={() => setConfirm(true)}
                  className="btn mt-4 border border-rose-200 bg-rose-50 text-rose-700"
                >
                  Reset Demo Data
                </button>
              </div>
            </div>
          </section>
        </div>
        <div className="space-y-6">
          <section className="card p-6">
            <div className="mb-4 flex items-center gap-3">
              <ShieldCheck className="text-teal-600" />
              <h2 className="font-bold">Prototype safeguards</h2>
            </div>
            {[
              "No real AI or document analysis",
              "No MLS or brokerage integrations",
              "No emails, texts, or signatures sent",
              "No legal or compliance verification",
              "No production authentication or database",
            ].map((x) => (
              <div
                key={x}
                className="flex gap-3 border-b border-slate-50 py-3 text-sm text-slate-600"
              >
                <span className="mt-1 h-2 w-2 rounded-full bg-teal-400" />
                {x}
              </div>
            ))}
          </section>
          <section className="card p-6">
            <div className="mb-3 flex items-center gap-3">
              <Database className="text-blue-600" />
              <h2 className="font-bold">Local persistence</h2>
            </div>
            <p className="text-sm leading-6 text-slate-500">
              Demo state is saved in this browser using localStorage. Refreshing
              keeps your changes; resetting restores the fictional seed data. If
              browser storage is unavailable or full, changes remain in memory
              for this session.
            </p>
          </section>
        </div>
      </div>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset all demo data?"
      >
        <div className="flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle className="shrink-0" size={19} />
          <p>
            This removes saved offers, messages, handoffs, amendment changes,
            reviewed alerts, client notes, summaries, follow-ups, and tour
            progress from this browser.
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={() => setConfirm(false)}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button onClick={reset} className="btn bg-rose-600 text-white">
            Reset everything
          </button>
        </div>
      </Modal>
    </div>
  );
}
function Count({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}
