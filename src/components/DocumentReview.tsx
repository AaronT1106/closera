import { useEffect, useRef, useState } from "react";
import type { Document, Transaction } from "../types";
import { createReviewPages } from "../mock/documentReview";
import { Empty } from "./ui";

export function DocumentReview({
  documents,
  transactions,
  initialField,
}: {
  documents: Document[];
  transactions: Transaction[];
  initialField?: string;
}) {
  const pages = createReviewPages(documents);
  const issues = pages.flatMap((page, pageIndex) =>
    page.fields.flatMap((field, fieldIndex) =>
      field.issue ? [{ pageIndex, fieldIndex, field, page }] : [],
    ),
  );
  const [selectedIssue, setSelectedIssue] = useState(() =>
    Math.max(
      0,
      issues.findIndex((issue) => issue.field.label === initialField),
    ),
  );
  const highlightedField = useRef<HTMLDivElement>(null);
  const selected = issues[selectedIssue];
  const page = selected?.page || pages[0];
  const transaction = transactions.find(
    (t) => t.id === page?.document.transactionId,
  );

  useEffect(() => {
    highlightedField.current?.scrollIntoView({ block: "nearest" });
  }, [selectedIssue]);

  if (!page) {
    return (
      <Empty
        title="No documents to review"
        body="Close this dialog and adjust the document filters before running another check."
      />
    );
  }

  return (
    <div>
      <p className="mb-5 text-xs leading-5 text-slate-500">
        Simulated review of {documents.length} document
        {documents.length === 1 ? "" : "s"} in this review. These fictional page
        excerpts and findings are for the demo. Select an issue to view its
        highlighted field.
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section
          aria-label="Document review preview"
          className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-5 lg:max-h-[65vh] lg:overflow-y-auto"
        >
          <div
            aria-live="polite"
            aria-atomic="true"
            className="mb-4 text-xs text-slate-500"
          >
            <p className="break-words font-semibold text-slate-800">
              {page.document.name}
            </p>
            <p>
              Page {page.page} · {transaction?.property.address}
            </p>
            {selected && (
              <p className="mt-1">
                Selected: {selected.field.label} — {selected.field.severity}
              </p>
            )}
          </div>
          <article
            key={`${page.document.id}-${page.page}`}
            className="rounded border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          >
            <div className="mb-6 border-b-2 border-slate-700 pb-4">
              <p className="text-[10px] uppercase tracking-widest text-slate-400">
                Fictional document · page {page.page}
              </p>
              <h3 className="mt-2 font-serif text-xl font-bold">
                {page.heading}
              </h3>
              <p className="mt-2 text-xs text-slate-500">
                Property: {transaction?.property.address}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Buyer: {transaction?.buyer.name}
              </p>
            </div>
            <p className="mb-6 text-sm leading-6 text-slate-600">{page.text}</p>
            <div className="space-y-4">
              {page.fields.map((field, index) => (
                <div
                  key={field.label}
                  ref={selected?.fieldIndex === index ? highlightedField : null}
                  className={`rounded-lg border-2 p-3 ${
                    field.severity === "Critical"
                      ? "border-red-400 bg-red-50"
                      : field.severity === "Warning"
                        ? "border-yellow-400 bg-yellow-50"
                        : "border-slate-100"
                  } ${selected?.fieldIndex === index ? "ring-2 ring-blue-500 ring-offset-2" : ""}`}
                >
                  <p className="text-xs font-semibold text-slate-700">
                    {field.label}
                  </p>
                  <p className="mt-2 break-words text-sm leading-6">
                    {field.value}
                  </p>
                  {field.issue && (
                    <p className="mt-2 text-xs font-medium text-slate-600">
                      {field.severity}: {field.issue}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
              Sample excerpt · {page.document.name} · Page {page.page}
            </p>
          </article>
        </section>
        <section aria-label="Detected document issues" className="min-w-0">
          <h3 className="font-semibold text-slate-900">
            Detected issues ({issues.length})
          </h3>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Red: missing signature or required field. Yellow: warning or
            inconsistency. Blue outline: selected issue.
          </p>
          <div className="mt-4 space-y-3 lg:max-h-[60vh] lg:overflow-y-auto lg:p-1">
            {issues.map((issue, index) => (
              <button
                key={`${issue.page.document.id}-${issue.page.page}-${issue.fieldIndex}`}
                type="button"
                aria-pressed={selectedIssue === index}
                onClick={() => setSelectedIssue(index)}
                className={`w-full rounded-xl border p-4 text-left ${selectedIssue === index ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500" : "border-slate-200 hover:bg-slate-50"}`}
              >
                <span
                  className={`inline-block rounded px-2 py-1 text-[10px] font-bold ${issue.field.severity === "Critical" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-800"}`}
                >
                  {issue.field.severity}
                </span>
                <span className="mt-2 block break-words text-sm font-semibold">
                  {issue.page.document.name}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  Page {issue.page.page} · {issue.field.label}
                </span>
                <span className="mt-2 block text-xs leading-5 text-slate-600">
                  {issue.field.issue}
                </span>
              </button>
            ))}
            {!issues.length && (
              <Empty
                title="No simulated issues found"
                body="This sample document type has no configured findings."
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
