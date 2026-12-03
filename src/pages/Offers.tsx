import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { aiAutofill, date, generateOffer, money } from "../utils/services";
import { useDemo } from "../state/store";
import type { Offer } from "../types";
import { AiNote, PageHeader, useToast } from "../components/ui";
export function Offers() {
  const { transactionId } = useParams();
  const { state, dispatch } = useDemo();
  const nav = useNavigate();
  const toast = useToast();
  const t =
    state.transactions.find((x) => x.id === (transactionId || "pinecrest")) ||
    state.transactions[0];
  const [offer, setOffer] = useState<Offer>(t.offer);
  const [busy, setBusy] = useState<"fill" | "generate" | null>(null);
  const [highlight, setHighlight] = useState(false);
  const [preview, setPreview] = useState(t.offer.generated);
  useEffect(() => {
    setOffer(t.offer);
    setPreview(t.offer.generated);
  }, [t.id]);
  const set = <K extends keyof Offer>(k: K, v: Offer[K]) =>
    setOffer((o) => ({ ...o, [k]: v }));
  const fill = async () => {
    setBusy("fill");
    setOffer(await aiAutofill(t));
    setHighlight(true);
    setBusy(null);
    toast("AI populated 8 offer terms");
    setTimeout(() => setHighlight(false), 2200);
  };
  const generate = async () => {
    setBusy("generate");
    const o = await generateOffer(offer);
    setOffer(o);
    dispatch({ type: "SAVE_OFFER", transactionId: t.id, offer: o });
    setPreview(true);
    setBusy(null);
    toast("Draft offer generated and saved");
  };
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="AI offer studio"
        title="Prepare a purchase offer"
        subtitle="Build an accurate first draft in minutes, then review every term before use."
        action={
          <select
            aria-label="Select transaction"
            className="input min-w-64"
            value={t.id}
            onChange={(e) => nav(`/offers/${e.target.value}`)}
          >
            {state.transactions.map((x) => (
              <option key={x.id} value={x.id}>
                {x.property.address} — {x.buyer.name}
              </option>
            ))}
          </select>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <span className="label">Property</span>
          <b className="text-sm">{t.property.address}</b>
          <p className="mt-1 text-xs text-slate-400">
            Listed at {money(t.property.price)}
          </p>
        </div>
        <div className="card p-4">
          <span className="label">Buyer</span>
          <b className="text-sm">{t.buyer.name}</b>
          <p className="mt-1 text-xs text-slate-400">
            Pre-approved • Conventional
          </p>
        </div>
        <div className="card p-4">
          <span className="label">Representing agent</span>
          <b className="text-sm">{t.agent.name}</b>
          <p className="mt-1 text-xs text-slate-400">Northstar Realty Group</p>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]">
        <section className="card p-5 sm:p-6">
          <div className="mb-6 flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold">Offer terms</h2>
              <p className="text-xs text-slate-400">
                Editable before and after AI assistance
              </p>
            </div>
            <button
              id="tour-autofill"
              onClick={fill}
              disabled={!!busy}
              className="btn bg-blue-600 text-white disabled:opacity-60"
            >
              {busy === "fill" ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <WandSparkles size={16} />
              )}
              AI Auto-Fill
            </button>
          </div>
          <div
            className={`grid gap-4 sm:grid-cols-2 transition ${highlight ? "rounded-xl bg-teal-50 p-3 ring-2 ring-teal-200" : ""}`}
          >
            <Field
              label="Offer price"
              value={offer.price}
              onChange={(v) => set("price", +v)}
              type="number"
            />
            <Field
              label="Earnest money deposit"
              value={offer.earnest}
              onChange={(v) => set("earnest", +v)}
              type="number"
            />
            <Field
              label="Closing date"
              value={offer.closingDate}
              onChange={(v) => set("closingDate", v)}
              type="date"
            />
            <Field
              label="Inspection contingency (days)"
              value={offer.inspectionDays}
              onChange={(v) => set("inspectionDays", +v)}
              type="number"
            />
            <Field
              label="Financing contingency (days)"
              value={offer.financingDays}
              onChange={(v) => set("financingDays", +v)}
              type="number"
            />
            <Field
              label="Seller concessions"
              value={offer.concessions}
              onChange={(v) => set("concessions", +v)}
              type="number"
            />
            <label>
              <span className="label">Possession</span>
              <select
                className="input"
                value={offer.possession}
                onChange={(e) => set("possession", e.target.value)}
              >
                <option>At closing</option>
                <option>3 days after closing</option>
                <option>Negotiable</option>
              </select>
            </label>
            <label className="flex items-center gap-3 self-end rounded-xl border border-slate-200 p-3 text-sm font-semibold">
              <input
                type="checkbox"
                checked={offer.appraisal}
                onChange={(e) => set("appraisal", e.target.checked)}
                className="accent-blue-600"
              />
              Appraisal contingency
            </label>
            <label className="sm:col-span-2">
              <span className="label">Additional terms</span>
              <textarea
                className="input min-h-24"
                value={offer.terms}
                onChange={(e) => set("terms", e.target.value)}
              />
            </label>
          </div>
          {highlight && (
            <div className="mt-4">
              <AiNote>
                <b>AI suggestions applied.</b> Offer positioned $10,000 below
                list with a strong earnest deposit. Confirm seller concessions
                and closing date before generating.
              </AiNote>
            </div>
          )}
          <button
            id="tour-generate"
            onClick={generate}
            disabled={!!busy || !offer.price || !offer.closingDate}
            className="btn btn-primary mt-5 w-full"
          >
            {busy === "generate" ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <FileText size={16} />
            )}
            Generate Draft Offer
          </button>
        </section>
        <section className="card overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/60 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold">Document preview</h2>
                <p className="text-xs text-slate-400">
                  Fictional purchase offer summary
                </p>
              </div>
              {preview && (
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                  <CheckCircle2 size={15} />
                  Saved
                </span>
              )}
            </div>
          </div>
          {preview ? (
            <div className="m-5 min-h-[560px] border border-slate-200 bg-white p-8 shadow-sm">
              <div className="border-b-2 border-slate-800 pb-5 text-center">
                <div className="text-xs font-bold tracking-[.25em] text-slate-400">
                  NORTHSTAR REALTY GROUP
                </div>
                <h2 className="mt-2 text-xl font-serif font-bold">
                  OFFER TO PURCHASE — DRAFT
                </h2>
              </div>
              <div className="space-y-5 py-6 text-sm leading-6 text-slate-700">
                <p>
                  This fictional offer is made by <b>{t.buyer.name}</b> for the
                  property located at{" "}
                  <b>
                    {t.property.address}, {t.property.city}, {t.property.state}
                  </b>
                  .
                </p>
                <DocRow label="Purchase price" value={money(offer.price)} />
                <DocRow label="Earnest money" value={money(offer.earnest)} />
                <DocRow
                  label="Proposed closing"
                  value={date(offer.closingDate)}
                />
                <DocRow
                  label="Inspection period"
                  value={`${offer.inspectionDays} days`}
                />
                <DocRow
                  label="Financing period"
                  value={`${offer.financingDays} days`}
                />
                <DocRow
                  label="Seller concessions"
                  value={money(offer.concessions)}
                />
                <div>
                  <b>Additional terms</b>
                  <p className="mt-1 text-slate-600">{offer.terms}</p>
                </div>
              </div>
              <div className="mt-8 border-t border-slate-200 pt-5 text-[10px] leading-4 text-slate-400">
                DEMO DOCUMENT — NOT A LEGALLY BINDING AGREEMENT. All terms
                require review by a licensed real estate professional and legal
                counsel where appropriate.
              </div>
            </div>
          ) : (
            <div className="flex min-h-[590px] flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 rounded-full bg-blue-50 p-4 text-blue-500">
                <Sparkles size={25} />
              </div>
              <h3 className="font-bold">Your draft will appear here</h3>
              <p className="mt-2 max-w-xs text-sm text-slate-400">
                Complete the terms or let AI prepare a first pass, then generate
                a professional summary.
              </p>
            </div>
          )}
        </section>
      </div>
      <div className="mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
        <AlertCircle size={18} className="shrink-0" />
        <span>
          <b>Human review required.</b> AI Acquisition does not generate legally
          binding agreements or provide legal advice. All information in this
          prototype is fictional.
        </span>
      </div>
    </div>
  );
}
function Field({
  label,
  value,
  onChange,
  type,
}: {
  label: string;
  value: string | number;
  onChange: (s: string) => void;
  type: string;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      <input
        className="input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
function DocRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-dotted border-slate-300 pb-2">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}
