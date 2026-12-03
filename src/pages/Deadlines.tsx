import {
  CalendarDays,
  Check,
  Clock3,
  FileDiff,
  List,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { date } from "../utils/services";
import { useDemo } from "../state/store";
import { AiNote, Modal, PageHeader, useToast } from "../components/ui";

export function Deadlines() {
  const { state, dispatch } = useDemo();
  const [params, setParams] = useSearchParams();
  const txId = params.get("transaction") || "all";
  const [view, setView] = useState<"list" | "calendar">("list");
  const [amend, setAmend] = useState(false);
  const [approved, setApproved] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const toast = useToast();
  const rows = state.deadlines.filter(
    (d) => txId === "all" || d.transactionId === txId,
  );
  const redwood = state.transactions.find((t) => t.id === "redwood")!;
  const apply = () => {
    dispatch({
      type: "APPROVE_AMENDMENT",
      transactionId: "redwood",
      newDate: "2026-12-23",
    });
    setApproved(true);
    toast("Amendment approved and timeline updated");
  };
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="AI deadline intelligence"
        title="Deadlines & timeline"
        subtitle="Contract dates, reminders, and approved changes kept in sync across the transaction."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              onClick={async () => {
                setExtracting(true);
                await new Promise((r) => setTimeout(r, 850));
                setExtracting(false);
                toast("6 contract dates extracted");
              }}
              className="btn btn-secondary"
            >
              {extracting ? (
                <Loader2 className="animate-spin" size={15} />
              ) : (
                <Sparkles size={15} />
              )}
              Extract dates
            </button>
            <button
              id="tour-amendment"
              onClick={() => {
                setAmend(true);
                setApproved(false);
              }}
              className="btn btn-primary"
            >
              <FileDiff size={15} />
              Simulate Amendment
            </button>
          </div>
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <select
          aria-label="Select transaction"
          value={txId}
          onChange={(e) =>
            setParams(
              e.target.value === "all" ? {} : { transaction: e.target.value },
            )
          }
          className="input sm:w-72"
        >
          <option value="all">All transactions</option>
          {state.transactions.map((t) => (
            <option value={t.id} key={t.id}>
              {t.property.address}
            </option>
          ))}
        </select>
        <div className="flex rounded-xl border bg-white p-1">
          <button
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className="btn"
          >
            <List size={15} />
            List
          </button>
          <button
            aria-pressed={view === "calendar"}
            onClick={() => setView("calendar")}
            className="btn"
          >
            <CalendarDays size={15} />
            Calendar
          </button>
        </div>
      </div>
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Urgency
          label="Overdue"
          count={rows.filter((d) => d.urgency === "Overdue").length}
          tone="rose"
        />
        <Urgency
          label="Approaching"
          count={rows.filter((d) => d.urgency === "Approaching").length}
          tone="amber"
        />
        <Urgency
          label="On track"
          count={rows.filter((d) => d.urgency === "On Track").length}
          tone="emerald"
        />
      </div>
      {view === "list" ? (
        <div className="card overflow-hidden">
          {rows.map((d) => {
            const t = state.transactions.find((x) => x.id === d.transactionId)!;
            return (
              <div
                key={d.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-slate-50 p-5"
              >
                <div
                  className={`grid h-10 w-10 place-items-center rounded-xl ${d.urgency === "Overdue" ? "bg-rose-50 text-rose-600" : d.urgency === "Approaching" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}`}
                >
                  <Clock3 size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold">{d.title}</div>
                  <div className="text-xs text-slate-400">
                    {t.property.address} • {t.buyer.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">{date(d.date)}</div>
                  <div className="text-[11px] font-bold text-slate-500">
                    {d.urgency}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-5">
          <h2 className="mb-5 text-center font-semibold">
            Transaction calendar
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((d) => (
              <div className="rounded-xl border p-3" key={d.id}>
                <span className="label">{date(d.date)}</span>
                <b className="text-sm">{d.title}</b>
              </div>
            ))}
          </div>
        </div>
      )}
      <Modal
        open={amend}
        onClose={() => setAmend(false)}
        title="AI amendment change detection"
        wide
      >
        {approved ? (
          <div className="py-10 text-center">
            <Check size={30} className="mx-auto mb-4 text-emerald-600" />
            <h3 className="text-lg font-bold">Timeline updated</h3>
            <p className="mt-2 text-sm text-slate-500">
              Closing is now December 23 across the transaction.
            </p>
            <button
              className="btn btn-primary mt-6"
              onClick={() => setAmend(false)}
            >
              Done
            </button>
          </div>
        ) : (
          <div>
            <AiNote>
              AI found one material date change. No unrelated deadlines will
              change without approval.
            </AiNote>
            <div className="my-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-rose-50 p-4">
                <span className="label">Previous date</span>
                <b className="text-rose-700 line-through">
                  {date(
                    redwood.closingDate === "2026-12-23"
                      ? "2026-12-18"
                      : redwood.closingDate,
                  )}
                </b>
              </div>
              <div className="rounded-xl bg-emerald-50 p-4">
                <span className="label">Proposed date</span>
                <b className="text-emerald-700">December 23, 2026</b>
              </div>
            </div>
            {[
              "Final walkthrough — move to Dec 22",
              "Closing disclosure review — confirm timing",
              "Notify buyer, seller, lender, title, and TC",
            ].map((x) => (
              <div key={x} className="mb-2 flex gap-2 text-sm text-slate-600">
                <Check size={16} className="text-teal-500" />
                {x}
              </div>
            ))}
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setAmend(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button onClick={apply} className="btn btn-primary">
                Approve proposed changes
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
function Urgency({
  label,
  count,
  tone,
}: {
  label: string;
  count: number;
  tone: string;
}) {
  const c: Record<string, string> = {
    rose: "bg-rose-50 text-rose-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };
  return (
    <div className="card flex items-center gap-4 p-4">
      <div
        className={`grid h-11 w-11 place-items-center rounded-xl ${c[tone]}`}
      >
        <Clock3 size={19} />
      </div>
      <div>
        <div className="text-2xl font-bold">{count}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </div>
  );
}
