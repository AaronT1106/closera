import {
  FileCheck2,
  FileSearch,
  FileText,
  FolderOpen,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { classifyDocument, runDocumentCheck } from "../utils/services";
import { useDemo } from "../state/store";
import type { Document } from "../types";
import { DocumentReview } from "../components/DocumentReview";
import {
  AiNote,
  Empty,
  Modal,
  PageHeader,
  StatusBadge,
  useToast,
} from "../components/ui";

const folders = [
  { name: "Contracts & Addenda", category: "Contracts and Amendments" },
  { name: "Disclosures", category: "Seller Disclosures" },
  { name: "Inspections & Repairs", category: "Inspection Reports" },
  { name: "Financing & Appraisal", category: "Financing Documents" },
  { name: "Title & Escrow", category: "Title Documents" },
  { name: "Closing & Settlement", category: "Closing Documents" },
];

export function Documents() {
  const { state, dispatch } = useDemo();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [selectedFolder, setSelectedFolder] = useState("all");
  const [preview, setPreview] = useState<Document | null>(null);
  const [reviewDocuments, setReviewDocuments] = useState<Document[] | null>(
    null,
  );
  const [upload, setUpload] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const txId = params.get("transaction") || "all";
  const filtered = useMemo(
    () =>
      state.documents.filter((d) => {
        const t = state.transactions.find((x) => x.id === d.transactionId)!;
        return (
          (txId === "all" || d.transactionId === txId) &&
          (selectedFolder === "all" || d.category === selectedFolder) &&
          (status === "All" || d.status === status) &&
          (d.name + t.property.address + d.category + d.status)
            .toLowerCase()
            .includes(q.toLowerCase())
        );
      }),
    [state.documents, state.transactions, txId, selectedFolder, status, q],
  );
  const check = async () => {
    const documents = [...filtered];
    setBusy(true);
    await runDocumentCheck();
    for (const transactionId of new Set(
      documents.map((d) => d.transactionId),
    )) {
      dispatch({ type: "CHECK_DOCUMENTS", transactionId });
    }
    setBusy(false);
    setReviewDocuments(documents);
  };
  const add = async (name: string) => {
    setBusy(true);
    const cat = await classifyDocument(name);
    const target = txId === "all" ? "redwood" : txId;
    dispatch({
      type: "ADD_DOCUMENT",
      document: {
        id: crypto.randomUUID(),
        transactionId: target,
        name,
        category: cat,
        uploaded: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        status: name.includes("Disclosure")
          ? "Needs Signature"
          : "Needs Review",
        signature: name.includes("Disclosure")
          ? "Seller missing"
          : "Not required",
        version: 1,
        issue: name.includes("Disclosure")
          ? "Seller signature missing on page 7"
          : undefined,
      },
    });
    setBusy(false);
    setUpload(false);
    toast(`Classified as ${cat}`);
  };
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="AI document workspace"
        title="Documents"
        subtitle="One organized source of truth for every file across every transaction."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setUpload(true)}
              className="btn btn-secondary"
            >
              <Upload size={15} />
              Add sample document
            </button>
            <button
              id="tour-doc-check"
              onClick={check}
              disabled={busy}
              className="btn btn-primary"
            >
              {busy ? (
                <Loader2 className="animate-spin" size={15} />
              ) : (
                <Sparkles size={15} />
              )}
              Run AI Document Check
            </button>
          </div>
        }
      />
      <div className="mb-3">
        <button
          type="button"
          className={`btn ${selectedFolder === "all" ? "btn-primary" : "btn-secondary"}`}
          aria-pressed={selectedFolder === "all"}
          onClick={() => setSelectedFolder("all")}
        >
          All Documents
        </button>
      </div>
      <div className="mb-5 grid gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {folders.map((folder) => (
          <button
            key={folder.category}
            type="button"
            aria-pressed={selectedFolder === folder.category}
            onClick={() => setSelectedFolder(folder.category)}
            className={`card p-4 text-left hover:border-blue-300 ${
              selectedFolder === folder.category
                ? "ring-2 ring-blue-500 bg-blue-50"
                : ""
            }`}
          >
            <FolderOpen size={18} className="mb-3 text-blue-500" />
            <div className="text-2xl font-bold">
              {
                state.documents.filter((d) => d.category === folder.category)
                  .length
              }
            </div>
            <div className="mt-1 text-[11px] font-semibold leading-4 text-slate-500">
              {folder.name}
            </div>
          </button>
        ))}
      </div>
      <AiNote>
        Sample files include simulated classifications, versions, and review
        findings.
      </AiNote>
      <div className="card mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              className="input pl-9"
              aria-label="Search documents"
              placeholder="Search file, property, category, or status…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter documents by transaction"
            value={txId}
            onChange={(e) =>
              setParams(
                e.target.value === "all" ? {} : { transaction: e.target.value },
              )
            }
            className="input lg:w-60"
          >
            <option value="all">All transactions</option>
            {state.transactions.map((t) => (
              <option value={t.id} key={t.id}>
                {t.property.address}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter documents by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input lg:w-44"
          >
            <option>All</option>
            {[
              "Complete",
              "Needs Signature",
              "Needs Review",
              "Updated",
              "Pending",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[800px]">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3">Document</th>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Signature</th>
                  <th>Version</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => {
                  const t = state.transactions.find(
                    (x) => x.id === d.transactionId,
                  )!;
                  return (
                    <tr
                      key={d.id}
                      className="cursor-pointer border-t border-slate-50 hover:bg-blue-50/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-blue-50 p-2 text-blue-500">
                            <FileText size={17} />
                          </div>
                          <div>
                            <button
                              className="text-left font-medium hover:text-blue-700"
                              onClick={() => setPreview(d)}
                            >
                              {d.name}
                            </button>
                            <div className="text-[11px] text-slate-400">
                              Uploaded {d.uploaded}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{t.property.address}</td>
                      <td className="text-slate-500">{d.category}</td>
                      <td>
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="text-slate-500">{d.signature}</td>
                      <td className="font-bold text-slate-500">v{d.version}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <Empty
              title="No documents match"
              body="Adjust the search or filters to see more files."
            />
          </div>
        )}
      </div>
      <Modal
        open={reviewDocuments !== null}
        onClose={() => setReviewDocuments(null)}
        title="AI Document Review"
        size="large"
      >
        {reviewDocuments && (
          <DocumentReview
            documents={reviewDocuments}
            transactions={state.transactions}
          />
        )}
      </Modal>
      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.name || ""}
        wide
      >
        {preview && (
          <div>
            <div className="mb-5 flex items-center gap-3">
              <StatusBadge status={preview.status} />
              <span className="text-xs text-slate-400">
                Version {preview.version} • {preview.uploaded}
              </span>
            </div>
            <div className="min-h-[430px] border border-slate-200 bg-slate-50 p-8">
              <div className="mx-auto max-w-lg bg-white p-8 shadow-sm">
                <div className="border-b-2 border-slate-700 pb-5 text-center">
                  <FileCheck2 className="mx-auto mb-2 text-blue-600" />
                  <h3 className="font-serif text-xl font-bold">
                    {preview.name.replace(".pdf", "")}
                  </h3>
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">
                    Fictional document preview
                  </p>
                </div>
                <div className="my-8 space-y-4 text-sm leading-6 text-slate-500">
                  <div className="h-2 w-full rounded bg-slate-100" />
                  <div className="h-2 w-10/12 rounded bg-slate-100" />
                  <div className="h-2 w-11/12 rounded bg-slate-100" />
                  <div className="h-2 w-9/12 rounded bg-slate-100" />
                  {preview.issue && (
                    <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-4 text-rose-700">
                      <div className="flex gap-2 font-bold">
                        <FileSearch size={18} />
                        AI-detected issue
                      </div>
                      <p className="mt-1 text-xs">
                        {preview.issue}. Please verify against the original
                        document.
                      </p>
                    </div>
                  )}
                  <div className="h-2 w-full rounded bg-slate-100" />
                  <div className="h-2 w-7/12 rounded bg-slate-100" />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        open={upload}
        onClose={() => setUpload(false)}
        title="Add a sample document"
      >
        <p className="mb-4 text-sm text-slate-500">
          Choose a fictional file. AI will simulate classification and add it to
          the selected transaction.
        </p>
        <div className="space-y-2">
          {[
            "Updated Seller Disclosure.pdf",
            "Repair Addendum.pdf",
            "Appraisal Report.pdf",
          ].map((n) => (
            <button
              key={n}
              disabled={busy}
              onClick={() => add(n)}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-blue-300 hover:bg-blue-50"
            >
              <Plus size={17} className="text-blue-600" />
              <span className="flex-1 text-sm font-semibold">{n}</span>
              {busy && <Loader2 className="animate-spin" size={15} />}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
