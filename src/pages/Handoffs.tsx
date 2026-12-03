import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Loader2,
  Send,
  Sparkles,
  UserRound,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { date, generateHandoff, money } from "../utils/services";
import { useDemo } from "../state/store";
import { AiNote, PageHeader, useToast } from "../components/ui";
export function Handoffs() {
  const { state, dispatch } = useDemo();
  const [params, setParams] = useSearchParams();
  const id = params.get("transaction") || "redwood";
  const t =
    state.transactions.find((x) => x.id === id) || state.transactions[0];
  const docs = state.documents.filter((d) => d.transactionId === t.id);
  const deadlines = state.deadlines.filter((d) => d.transactionId === t.id);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const generate = async () => {
    setBusy(true);
    const content = await generateHandoff(t);
    dispatch({ type: "SAVE_HANDOFF", transactionId: t.id, content });
    setBusy(false);
    toast("Handoff packet generated");
  };
  const share = () => {
    dispatch({ type: "SHARE_HANDOFF", transactionId: t.id });
    toast(`Demo packet shared with ${t.tc.name}`);
  };
  const score = Math.min(
    100,
    Math.round(
      (docs.filter((d) => d.status === "Complete").length /
        Math.max(1, docs.length)) *
        60 +
        30,
    ),
  );
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Agent → TC coordination"
        title="Transaction handoff"
        subtitle="Turn scattered transaction details into a complete, structured handoff packet."
        action={
          <select
            aria-label="Select transaction"
            className="input min-w-64"
            value={t.id}
            onChange={(e) => setParams({ transaction: e.target.value })}
          >
            {state.transactions.map((x) => (
              <option value={x.id} key={x.id}>
                {x.property.address}
              </option>
            ))}
          </select>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[.75fr_1.25fr]">
        <div className="space-y-6">
          <section className="card p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <span className="label">Handoff readiness</span>
                <div className="text-3xl font-bold">{score}%</div>
              </div>
              <div className="relative grid h-16 w-16 place-items-center rounded-full bg-teal-50 text-teal-600">
                <ClipboardCheck size={26} />
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Complete the highlighted items before sharing with {t.tc.name}.
            </p>
          </section>
          <section className="card p-5">
            <h2 className="mb-4 font-bold">Readiness checklist</h2>
            {[
              ["Purchase agreement added", true],
              ["Parties & contact details", true],
              ["Key deadlines extracted", deadlines.length > 0],
              [
                "Seller disclosure signed",
                !docs.some((d) => d.status === "Needs Signature"),
              ],
              [
                "Financing documents complete",
                !state.alerts.some(
                  (a) =>
                    a.transactionId === t.id && a.title.includes("Financing"),
                ),
              ],
            ].map(([x, ok]) => (
              <div
                key={x as string}
                className="flex items-center gap-3 border-b border-slate-50 py-3 text-sm"
              >
                <div className={ok ? "text-emerald-500" : "text-rose-500"}>
                  {ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                </div>
                <span className="font-semibold text-slate-600">
                  {x as string}
                </span>
              </div>
            ))}
          </section>
          <section className="card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-blue-600">
                <UserRound size={18} />
              </div>
              <div>
                <span className="label mb-0">
                  Assigned transaction coordinator
                </span>
                <b className="text-sm">{t.tc.name}</b>
                <div className="text-xs text-slate-400">{t.tc.email}</div>
              </div>
            </div>
          </section>
        </div>
        <section className="card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold">Handoff packet</h2>
              <p className="text-xs text-slate-400">
                AI-structured briefing for the transaction coordinator
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                id="tour-handoff"
                onClick={generate}
                disabled={busy}
                className="btn btn-primary"
              >
                {busy ? (
                  <Loader2 className="animate-spin" size={15} />
                ) : (
                  <Sparkles size={15} />
                )}
                Generate Handoff Packet
              </button>
              {t.handoff && (
                <button onClick={share} className="btn btn-secondary">
                  <Send size={15} />
                  {t.handoffShared ? "Shared" : "Share with TC"}
                </button>
              )}
            </div>
          </div>
          {t.handoff ? (
            <div className="p-6">
              <AiNote>
                Generated from the current transaction record. Review the
                missing items and recommended actions before sharing.
              </AiNote>
              <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-6 font-sans text-sm leading-7 text-slate-600 shadow-sm">
                {t.handoff}
              </pre>
              {t.handoffShared && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700">
                  <Check size={17} />
                  Demo packet shared with {t.tc.name}. No real email was sent.
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-h-[580px] flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 rounded-full bg-blue-50 p-4 text-blue-600">
                <FileText size={26} />
              </div>
              <h3 className="font-bold">Ready to assemble the handoff</h3>
              <p className="mt-2 max-w-sm text-sm text-slate-400">
                AI will summarize {t.property.address}, {money(t.offer.price)},
                closing {date(t.closingDate)}, documents, deadlines, and open
                issues.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
