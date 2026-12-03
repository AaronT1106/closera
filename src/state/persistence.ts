import type { DemoState } from "../types";
// Check the fields consumed by the UI before trusting browser-owned JSON.
export function validCollections(
  value: unknown,
  defaults: DemoState,
): value is Partial<DemoState> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const saved = value as Record<string, unknown>;
  const matches = (sample: unknown, candidate: unknown): boolean => {
    if (sample === null) return candidate === null;
    if (Array.isArray(sample))
      return (
        Array.isArray(candidate) &&
        (!sample.length || candidate.every((item) => matches(sample[0], item)))
      );
    if (typeof sample === "object") {
      if (!candidate || typeof candidate !== "object") return false;
      return Object.entries(sample as Record<string, unknown>).every(
        ([key, field]) =>
          matches(field, (candidate as Record<string, unknown>)[key]),
      );
    }
    return typeof sample === typeof candidate;
  };
  const required = [
    "transactions",
    "documents",
    "deadlines",
    "alerts",
    "activities",
    "messages",
  ] as const;
  if (
    !required.every(
      (key) => Array.isArray(saved[key]) && matches(defaults[key], saved[key]),
    )
  )
    return false;
  const transactions = saved.transactions as DemoState["transactions"];
  if (!transactions.length) return false;
  const transactionIds = new Set(transactions.map((t) => t.id));
  for (const key of [
    "documents",
    "deadlines",
    "alerts",
    "activities",
    "messages",
  ] as const) {
    const rows = saved[key] as Array<{ transactionId: string }>;
    if (!rows.every((row) => row && transactionIds.has(row.transactionId)))
      return false;
  }
  const drafts = saved.messages as DemoState["messages"];
  if (
    !drafts.every(
      (m) =>
        typeof m.id === "string" &&
        typeof m.type === "string" &&
        typeof m.body === "string" &&
        typeof m.approved === "boolean",
    )
  )
    return false;
  return true;
}
export function validCrm(saved: Partial<DemoState>): boolean {
  const records = (rows: unknown, fields: string[]) =>
    Array.isArray(rows) &&
    rows.every(
      (row) =>
        row &&
        typeof row === "object" &&
        fields.every((key) => typeof row[key] === "string"),
    );
  if (
    !records(saved.clients, [
      "id",
      "name",
      "email",
      "phone",
      "role",
      "budget",
      "preferences",
    ]) ||
    !saved.clients?.length ||
    !saved.clients.every(
      (c) =>
        ["Buyer", "Seller"].includes(c.role) &&
        (!c.transactionId ||
          saved.transactions?.some((t) => t.id === c.transactionId)),
    )
  )
    return false;
  if (
    !records(saved.conversations, ["id", "clientId"]) ||
    !saved.conversations?.length ||
    !saved.conversations.every((c) =>
      saved.clients!.some((p) => p.id === c.clientId),
    )
  )
    return false;
  const threadExists = (id: string) =>
    saved.conversations!.some((c) => c.id === id);
  if (
    !records(saved.chatMessages, [
      "id",
      "conversationId",
      "sender",
      "body",
      "createdAt",
    ]) ||
    !saved.chatMessages!.every(
      (m) =>
        threadExists(m.conversationId) &&
        ["client", "agent"].includes(m.sender) &&
        !isNaN(Date.parse(m.createdAt)),
    )
  )
    return false;
  if (
    !records(saved.notes, ["id", "clientId", "body", "createdAt"]) ||
    !saved.notes!.every(
      (n) =>
        saved.clients!.some((c) => c.id === n.clientId) &&
        !isNaN(Date.parse(n.createdAt)),
    )
  )
    return false;
  if (
    !records(saved.reminders, [
      "id",
      "conversationId",
      "title",
      "dueDate",
      "status",
    ]) ||
    !saved.reminders!.every(
      (r) =>
        threadExists(r.conversationId) &&
        ["suggested", "active", "dismissed", "completed"].includes(r.status) &&
        /^\d{4}-\d{2}-\d{2}$/.test(r.dueDate),
    )
  )
    return false;
  if (
    !records(saved.summaries, ["conversationId", "generatedAt"]) ||
    !saved.summaries!.every(
      (s) =>
        threadExists(s.conversationId) &&
        typeof s.messageCount === "number" &&
        Array.isArray(s.points) &&
        s.points.every((p) => typeof p === "string"),
    )
  )
    return false;
  return true;
}
