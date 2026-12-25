import type { Alert, DemoState } from "../types";
import { date, money } from "../utils/services";
import { DocumentReview } from "./DocumentReview";

export function AttentionReview({
  alert,
  state,
}: {
  alert: Alert;
  state: DemoState;
}) {
  const transaction = state.transactions.find(
    (t) => t.id === alert.transactionId,
  );
  const documents = state.documents.filter(
    (d) => d.transactionId === alert.transactionId,
  );
  const disclosure = documents.find((d) => d.category === "Seller Disclosures");
  const critical = alert.severity === "critical";
  const severity = critical
    ? "Critical"
    : alert.severity === "warning"
      ? "Warning"
      : "Info";

  // Each warning shows its own source data, rather than a generic document issue.
  let heading = "Attention details";
  let fields = [
    { label: "Flagged item", value: alert.detail, highlighted: true },
  ];
  let nextStep =
    "Review the highlighted information with your transaction team.";

  if (alert.title === "Inspection deadline approaching") {
    const deadline = state.deadlines.find(
      (d) =>
        d.transactionId === alert.transactionId &&
        d.title === "Inspection response",
    );
    heading = "Inspection response deadline";
    fields = [
      {
        label: "Required action",
        value: "Review inspection findings and submit the buyer's response.",
        highlighted: false,
      },
      {
        label: "Response due",
        value: deadline
          ? date(deadline.date)
          : "No matching deadline available",
        highlighted: true,
      },
      {
        label: "Completion",
        value: deadline
          ? deadline.complete
            ? "Completed"
            : "Not completed"
          : "Not available",
        highlighted: false,
      },
    ];
    nextStep =
      "Confirm the response deadline and coordinate the inspection response with the buyer and agent.";
  } else if (alert.title === "Offer information incomplete" && transaction) {
    heading = "Offer terms requiring review";
    fields = [
      {
        label: "Offer price",
        value: money(transaction.offer.price),
        highlighted: false,
      },
      {
        label: "Seller concessions",
        value: `${money(transaction.offer.concessions)} — flagged for review`,
        highlighted: true,
      },
      {
        label: "Additional terms",
        value: transaction.offer.terms || "No additional terms entered",
        highlighted: false,
      },
    ];
    nextStep =
      "Confirm the seller concession amount and intended terms with the buyer before submitting the offer.";
  } else if (alert.title === "Financing document missing") {
    const commitment = documents.find((d) =>
      /(?:final\s+)?loan commitment/i.test(d.name),
    );
    heading = "Financing document checklist";
    fields = [
      {
        label: "Required document: final loan commitment",
        value: commitment
          ? `${commitment.name} — ${commitment.status}`
          : "Not uploaded — required document missing",
        highlighted: true,
      },
      {
        label: "Existing financing files",
        value:
          documents
            .filter((d) => d.category === "Financing Documents")
            .map((d) => d.name)
            .join(", ") || "No financing files uploaded",
        highlighted: false,
      },
    ];
    nextStep = commitment
      ? "Review the uploaded loan commitment and confirm whether this alert still applies."
      : "Request the final loan commitment from the lender. A pre-approval does not replace the final commitment.";
  } else if (alert.title === "Closing date changed" && transaction) {
    heading = "Updated transaction timeline";
    fields = [
      {
        label: "Current closing date",
        value: date(transaction.closingDate),
        highlighted: true,
      },
      {
        label: "Offer closing date",
        value: date(transaction.offer.closingDate),
        highlighted: false,
      },
    ];
    nextStep =
      "Confirm the revised closing date with the buyer, lender, and escrow team.";
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`rounded px-2 py-1 font-semibold ${critical ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-800"}`}
        >
          {severity}
        </span>
        <span className="font-semibold text-slate-700">
          {transaction?.property.address || "Transaction unavailable"}
        </span>
      </div>
      {alert.title === "Missing seller signature" && disclosure ? (
        <DocumentReview
          documents={[disclosure]}
          transactions={state.transactions}
          initialField="Seller signature (required)"
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <section
            aria-label="Attention preview"
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-6"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
              <p className="text-[10px] uppercase tracking-widest text-slate-400">
                Transaction details
              </p>
              <h3 className="mt-2 font-semibold text-slate-900">{heading}</h3>
              <p className="mt-2 text-xs text-slate-500">
                {transaction?.buyer.name}
              </p>
              <div className="mt-5 space-y-4">
                {fields.map((field) => (
                  <div
                    key={field.label}
                    className={`rounded-lg border-2 p-4 ${field.highlighted ? (critical ? "border-red-400 bg-red-50" : "border-yellow-400 bg-yellow-50") : "border-slate-100"}`}
                  >
                    <p className="text-xs font-semibold text-slate-700">
                      {field.label}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-800">
                      {field.value}
                    </p>
                    {field.highlighted && (
                      <p className="mt-2 text-xs font-semibold text-slate-600">
                        Needs attention
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section
            aria-label="Attention explanation"
            className="rounded-xl border border-slate-200 p-5"
          >
            <h3 className="font-semibold">{alert.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {alert.detail}
            </p>
            <h4 className="mt-5 text-sm font-semibold">Next step</h4>
            <p className="mt-2 text-sm leading-6 text-slate-600">{nextStep}</p>
          </section>
        </div>
      )}
    </div>
  );
}
