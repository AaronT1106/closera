import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CircleDollarSign,
  FileText,
  Mail,
  UserRound,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useDemo } from "../state/store";
import { date, money } from "../utils/services";
import {
  AlertIcon,
  Empty,
  PageHeader,
  StatusBadge,
  useToast,
} from "../components/ui";
export function TransactionDetail() {
  const { id } = useParams();
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const t = state.transactions.find((x) => x.id === id);
  if (!t)
    return (
      <Empty
        title="Transaction not found"
        body="This fictional transaction is not in the demo data."
      />
    );
  const docs = state.documents.filter((d) => d.transactionId === id),
    deadlines = state.deadlines.filter((d) => d.transactionId === id),
    alerts = state.alerts.filter((a) => a.transactionId === id && !a.reviewed),
    activity = state.activities.filter((a) => a.transactionId === id);
  return (
    <div className="page-enter">
      <Link
        to="/transactions"
        className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-slate-500"
      >
        <ArrowLeft size={14} />
        All transactions
      </Link>
      <PageHeader
        eyebrow={t.status}
        title={t.property.address}
        subtitle={`${t.property.city}, ${t.property.state} ${t.property.zip} • ${t.property.beds} beds • ${t.property.baths} baths • ${t.property.sqft.toLocaleString()} sq ft`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link to={`/offers/${t.id}`} className="btn btn-secondary">
              <FileText size={15} />
              Offer
            </Link>
            {t.status === "Draft Offer" && (
              <button
                onClick={() => {
                  dispatch({
                    type: "SET_STATUS",
                    transactionId: t.id,
                    status: "Under Contract",
                  });
                  toast("Moved to under contract");
                }}
                className="btn btn-primary"
              >
                Move under contract
              </button>
            )}
          </div>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Info
          icon={CircleDollarSign}
          label="Purchase price"
          value={money(t.offer.price)}
        />
        <Info
          icon={Calendar}
          label="Closing date"
          value={date(t.closingDate)}
        />
        <Info icon={UserRound} label="Agent" value={t.agent.name} />
        <Info
          icon={CheckCircle2}
          label="Transaction progress"
          value={`${t.progress}% complete`}
        />
      </div>
      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.map((a) => (
            <div
              key={a.id}
              className="card flex items-center gap-3 border-rose-100 p-4"
            >
              <AlertIcon severity={a.severity} />
              <div className="flex-1">
                <b className="text-sm">{a.title}</b>
                <p className="text-xs text-slate-500">{a.detail}</p>
              </div>
              <button
                className="text-xs font-bold text-blue-600"
                onClick={() => dispatch({ type: "REVIEW_ALERT", id: a.id })}
              >
                Review
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_.7fr]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-bold">Transaction team</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [t.buyer, "Buyer"],
                [t.seller, "Seller"],
                [t.agent, "Agent"],
                [t.tc, "Transaction coordinator"],
              ].map(([p, role]) => (
                <div
                  key={(p as typeof t.buyer).id}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-white text-blue-600">
                    <UserRound size={17} />
                  </div>
                  <div>
                    <div className="text-sm font-bold">
                      {(p as typeof t.buyer).name}
                    </div>
                    <div className="text-xs text-slate-400">
                      {role as string} • {(p as typeof t.buyer).email}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="font-bold">Documents</h2>
              <Link
                className="text-xs font-bold text-blue-600"
                to={`/documents?transaction=${t.id}`}
              >
                View workspace
              </Link>
            </div>
            {docs.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-3 border-b border-slate-50 px-5 py-3"
              >
                <FileText size={17} className="text-slate-400" />
                <span className="flex-1 text-sm font-semibold">{d.name}</span>
                <StatusBadge status={d.status} />
              </div>
            ))}
          </section>
        </div>
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-bold">Key deadlines</h2>
            <div className="space-y-4">
              {deadlines.map((d) => (
                <div key={d.id} className="flex gap-3">
                  <div
                    className={`mt-1 h-2.5 w-2.5 rounded-full ${d.urgency === "Overdue" ? "bg-rose-500" : d.urgency === "Approaching" ? "bg-amber-400" : "bg-emerald-400"}`}
                  />
                  <div>
                    <div className="text-sm font-semibold">{d.title}</div>
                    <div className="text-xs text-slate-400">
                      {date(d.date)} • {d.urgency}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="card p-5">
            <h2 className="mb-4 font-bold">Activity</h2>
            <div className="space-y-5">
              {activity.length ? (
                activity.map((a) => (
                  <div key={a.id} className="border-l-2 border-teal-200 pl-3">
                    <div className="text-sm font-semibold">{a.text}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {a.actor} • {a.time}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No recent activity.</p>
              )}
            </div>
          </section>
          <Link
            to={`/messages?transaction=${t.id}`}
            className="btn btn-secondary w-full"
          >
            <Mail size={16} />
            Draft an update
          </Link>
        </div>
      </div>
    </div>
  );
}
function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
        <Icon size={18} />
      </div>
      <div>
        <div className="text-xs text-slate-400">{label}</div>
        <div className="text-sm font-bold text-slate-800">{value}</div>
      </div>
    </div>
  );
}
