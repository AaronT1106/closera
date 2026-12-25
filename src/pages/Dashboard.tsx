import { ReminderList } from "../components/messaging/ReminderList";
import {
  AlertTriangle,
  CalendarClock,
  FileSignature,
  FileText,
  Plus,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import type { Alert } from "../types";
import { AttentionReview } from "../components/AttentionReview";
import { useDemo } from "../state/store";
import { date, money } from "../utils/services";
import {
  AlertIcon,
  Modal,
  PageHeader,
  StatusBadge,
  TxLink,
  useToast,
} from "../components/ui";
const Metric = ({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: typeof TrendingUp;
}) => (
  <div className="metric">
    <div className="mb-3 flex items-center justify-between">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <Icon size={16} className="text-slate-500" />
    </div>
    <div className="text-3xl font-bold tracking-tight text-slate-900">
      {value}
    </div>

    <div className="mt-1 text-xs text-slate-400">{detail}</div>
  </div>
);
export function Dashboard() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const active = state.transactions.filter((t) => t.status !== "Closed").length;
  const issues = state.alerts.filter((a) => !a.reviewed);
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Workspace overview"
        title="Dashboard"
        subtitle="Your pipeline, priorities, and client follow-ups at a glance."
        action={
          <Link to="/offers/pinecrest" className="btn btn-primary">
            <Plus size={16} />
            Create offer
          </Link>
        }
      />
      <div className="card mb-6 grid grid-cols-2 overflow-hidden xl:grid-cols-5">
        <Metric
          label="Active transactions"
          value={active}
          detail={`${new Set(state.transactions.filter((t) => t.status !== "Closed").map((t) => t.status)).size} active stages`}
          icon={TrendingUp}
        />
        <Metric
          label="Needs attention"
          value={issues.length}
          detail={`${issues.filter((a) => a.severity === "critical").length} high priority`}
          icon={AlertTriangle}
        />
        <Metric
          label="Draft offers"
          value={
            state.transactions.filter((t) => t.status === "Draft Offer").length
          }
          detail="Ready to complete"
          icon={FileText}
        />
        <Metric
          label="Open deadlines"
          value={state.deadlines.filter((d) => !d.complete).length}
          detail="Across all transactions"
          icon={CalendarClock}
        />
        <Metric
          label="Signature issues"
          value={
            state.documents.filter((d) => d.status === "Needs Signature").length
          }
          detail="Action required"
          icon={FileSignature}
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">Active transactions</h2>
              <p className="text-xs text-slate-400">Latest active deals</p>
            </div>
            <Link
              to="/transactions"
              className="text-xs font-bold text-blue-600"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Property</th>
                  <th>Status</th>
                  <th>Buyer</th>
                  <th>Closing</th>
                  <th>Progress</th>
                </tr>
              </thead>
              <tbody>
                {state.transactions
                  .filter((t) => t.status !== "Closed")
                  .slice(0, 5)
                  .map((t) => (
                    <tr
                      key={t.id}
                      className="border-b border-slate-50 text-sm hover:bg-slate-50/50"
                    >
                      <td className="px-5 py-4">
                        <TxLink id={t.id} address={t.property.address} />
                        <span className="text-xs text-slate-400">
                          {money(t.property.price)}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="text-slate-600">{t.buyer.name}</td>
                      <td className="text-slate-600">{date(t.closingDate)}</td>
                      <td className="pr-5">
                        <div className="mb-1 text-right text-[10px] font-bold text-slate-400">
                          {t.progress}%
                        </div>
                        <div className="h-1.5 w-24 rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${t.progress}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
        <section id="attention" className="card scroll-mt-24">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-slate-500" />
                <h2 className="font-bold text-slate-900">Needs attention</h2>
              </div>
              <p className="text-xs text-slate-400">
                Prioritized across your workspace
              </p>
            </div>
            <span className="rounded-full bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-600">
              {issues.length} open
            </span>
          </div>
          <div className="max-h-[440px] divide-y divide-slate-100 overflow-auto">
            {!issues.length && (
              <p className="p-5 text-sm text-slate-500">
                All items have been reviewed.
              </p>
            )}
            {issues.map((a) => (
              <div key={a.id} className="flex gap-3 p-4">
                <AlertIcon severity={a.severity} />
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setSelectedAlert(a)}
                    aria-haspopup="dialog"
                    className="block w-full text-left hover:text-blue-600"
                  >
                    <span className="text-sm font-bold">{a.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      {a.detail}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      dispatch({ type: "REVIEW_ALERT", id: a.id });
                      toast("Alert marked as reviewed");
                    }}
                    className="mt-2 text-[11px] font-bold text-blue-600"
                  >
                    Mark reviewed
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ReminderList dashboard />
        <section className="card p-5">
          <h2 className="mb-4 font-bold">Upcoming deadlines</h2>
          <div className="space-y-3">
            {state.deadlines
              .filter((d) => !d.complete)
              .sort((a, b) => a.date.localeCompare(b.date))
              .slice(0, 4)
              .map((d) => {
                const t = state.transactions.find(
                  (x) => x.id === d.transactionId,
                )!;
                return (
                  <Link
                    key={d.id}
                    to={`/deadlines?transaction=${t.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 hover:border-blue-200"
                  >
                    <div
                      className={`h-9 w-1 rounded-full ${d.urgency === "Overdue" ? "bg-rose-500" : d.urgency === "Approaching" ? "bg-amber-400" : "bg-emerald-400"}`}
                    />
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{d.title}</div>
                      <div className="text-xs text-slate-400">
                        {t.property.address}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-slate-600">
                      {date(d.date)}
                    </div>
                  </Link>
                );
              })}
          </div>
        </section>
        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-4 font-bold">Recent activity</h2>
          <div className="space-y-5">
            {state.activities.slice(0, 4).map((a) => (
              <div key={a.id} className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-teal-400 ring-4 ring-teal-50" />
                <div>
                  <div className="text-sm font-semibold text-slate-700">
                    {a.text}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    {a.actor} • {a.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <Modal
        open={selectedAlert !== null}
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert?.title || "Needs attention"}
        size="large"
      >
        {selectedAlert && (
          <AttentionReview
            key={selectedAlert.id}
            alert={selectedAlert}
            state={state}
          />
        )}
      </Modal>
    </div>
  );
}
