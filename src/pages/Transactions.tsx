import { useState } from "react";
import { Search } from "lucide-react";
import { useDemo } from "../state/store";
import { date, money } from "../utils/services";
import { Empty, PageHeader, StatusBadge, TxLink } from "../components/ui";
export function Transactions() {
  const { state } = useDemo();
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("All stages");
  const rows = state.transactions.filter(
    (t) =>
      `${t.property.address} ${t.buyer.name} ${t.status}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (stage === "All stages" || t.status === stage),
  );
  return (
    <div className="page-enter">
      <PageHeader
        title="Transactions"
        subtitle="A clear view of every deal, from offer to closing."
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-3 text-slate-500" />
          <input
            aria-label="Search transactions"
            className="input pl-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search property, client, or stage…"
          />
        </div>
        <select
          aria-label="Filter by transaction stage"
          className="input sm:w-52"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <option>All stages</option>
          {[
            "Draft Offer",
            "Offer Submitted",
            "Under Contract",
            "Inspection",
            "Financing",
            "Closing",
            "Closed",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className="data-table min-w-[760px]">
            <thead>
              <tr>
                <th>Property</th>
                <th>Client</th>
                <th>Stage</th>
                <th>Purchase price</th>
                <th>Closing</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td>
                    <TxLink id={t.id} address={t.property.address} />
                    <p className="mt-1 text-xs text-slate-500">
                      {t.property.city}, {t.property.state} · {t.property.beds}{" "}
                      bd · {t.property.baths} ba
                    </p>
                  </td>
                  <td>{t.buyer.name}</td>
                  <td>
                    <StatusBadge status={t.status} />
                  </td>
                  <td>{money(t.offer.price)}</td>
                  <td>{date(t.closingDate)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="h-1 w-16 overflow-hidden rounded bg-slate-100">
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${t.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">
                        {t.progress}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title="No transactions found"
          body="Try a different search or stage filter."
        />
      )}
    </div>
  );
}
