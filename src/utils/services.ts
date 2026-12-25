import type { Offer, Transaction } from "../types";
const wait = (ms = 750) => new Promise((r) => setTimeout(r, ms));
export async function aiAutofill(t: Transaction) {
  await wait();
  return {
    ...t.offer,
    price: t.property.price - 10000,
    earnest: 7500,
    inspectionDays: 10,
    financingDays: 24,
    concessions: 5000,
    possession: "At closing",
    terms:
      "Buyer requests a one-year home warranty. Subject to inspection, appraisal, and financing.",
  };
}
export async function generateOffer(offer: Offer) {
  await wait(600);
  return { ...offer, generated: true };
}
export async function runDocumentCheck() {
  await wait(950);
  return { findings: 1 };
}
export async function classifyDocument(name: string) {
  await wait(700);
  if (name.includes("Addendum")) return "Contracts and Amendments";
  if (name.includes("Appraisal")) return "Financing Documents";
  return "Seller Disclosures";
}
export async function generateHandoff(t: Transaction) {
  await wait(800);
  return `TRANSACTION OVERVIEW\n${t.property.address} • ${t.status}\nPurchase price: ${money(t.offer.price)} • Closing: ${date(t.closingDate)}\n\nPARTIES\nBuyer: ${t.buyer.name}\nAgent: ${t.agent.name} • TC: ${t.tc.name}\n\nREADINESS\nPurchase agreement complete. Seller disclosure requires signature. Earnest money and inspection deadlines are upcoming.\n\nRECOMMENDED NEXT ACTIONS\n1. Obtain seller signature on disclosure.\n2. Confirm earnest money receipt.\n3. Notify all parties of approved date changes.`;
}
export async function generateMessage(t: Transaction, type: string) {
  await wait(550);
  const subjects: Record<string, string> = {
    "Request missing signatures": `Hi ${t.tc.name.split(" ")[0]},\n\nThe document review for ${t.property.address} found that the seller signature is still needed on the property disclosure. Could you coordinate the signature and upload the completed version?\n\nThank you,\n${t.agent.name}`,
    "Notify TC about amendment": `Hi ${t.tc.name.split(" ")[0]},\n\nThe closing date amendment for ${t.property.address} has been approved. The updated closing date is ${date(t.closingDate)}. Please update the transaction timeline and notify the relevant parties.\n\nThanks,\n${t.agent.name}`,
  };
  return (
    subjects[type] ||
    `Hi ${t.tc.name.split(" ")[0]},\n\nHere is a quick status update for ${t.property.address}. The transaction is currently in ${t.status.toLowerCase()} and closing is scheduled for ${date(t.closingDate)}.\n\nThanks,\n${t.agent.name}`
  );
}
export const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export const date = (s: string) =>
  new Date(`${s}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
