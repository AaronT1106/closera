import type {
  ChatMessage,
  Client,
  ConversationSummary,
  Reminder,
} from "../types";
import { localDate, offsetDate } from "./dates";
export function suggestFollowUp(message: ChatMessage): Reminder | undefined {
  if (
    message.sender !== "agent" ||
    !/\b(i['’]ll|i will|we['’]ll|we will)\b/i.test(message.body) ||
    !/follow up|send|confirm|call|check|share|update/i.test(message.body)
  )
    return;
  const base = new Date(message.createdAt);
  let dueDate: string | undefined;
  if (/tomorrow/i.test(message.body)) dueDate = offsetDate(1, base);
  else if (/today/i.test(message.body)) dueDate = localDate(base);
  else {
    const explicit = message.body.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    const named = message.body.match(
      /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:,?\s+(\d{4}))?\b/i,
    );
    if (explicit) {
      const parsed = new Date(`${explicit[1]}T12:00:00`);
      if (!isNaN(parsed.getTime()) && localDate(parsed) === explicit[1])
        dueDate = explicit[1];
    } else if (named) {
      const year = named[3] || String(base.getFullYear());
      const parsed = new Date(`${named[1]} ${named[2]}, ${year} 12:00:00`);
      if (!isNaN(parsed.getTime()) && parsed.getDate() === Number(named[2])) {
        if (!named[3] && localDate(parsed) < localDate(base))
          parsed.setFullYear(parsed.getFullYear() + 1);
        dueDate = localDate(parsed);
      }
    }
  }
  if (!dueDate) return;
  return {
    id: `suggestion-${message.id}`,
    conversationId: message.conversationId,
    title: message.body.trim().slice(0, 160),
    dueDate,
    status: "suggested",
    sourceMessageId: message.id,
  };
}
export function summarizeConversation(
  client: Client,
  messages: ChatMessage[],
): ConversationSummary {
  const incoming = messages.filter((m) => m.sender === "client");
  const commitments = messages.filter(
    (m) =>
      m.sender === "agent" &&
      /follow up|send|confirm|call|check|share/i.test(m.body),
  );
  return {
    conversationId: messages[0]?.conversationId || "",
    generatedAt: new Date().toISOString(),
    messageCount: messages.length,
    points: [
      `${client.role} · ${client.budget}. Preferences: ${client.preferences}`,
      `Latest client request: ${incoming.at(-1)?.body || "No client messages yet."}`,
      `Questions to resolve: ${incoming.filter((m) => m.body.includes("?")).at(-1)?.body || "No explicit questions recorded."}`,
      `Agreed next step: ${commitments.at(-1)?.body || "Confirm next steps with the client."}`,
    ],
  };
}
