import { describe, it, expect } from "vitest";
import { suggestFollowUp, summarizeConversation } from "./crm";
import {
  deadlineUrgency,
  localDate,
  offsetDate,
  reminderUrgency,
} from "./dates";
import { seedState } from "../mock/data";
import type { ChatMessage } from "../types";
const message = (
  body: string,
  sender: ChatMessage["sender"] = "agent",
): ChatMessage => ({
  id: "test",
  conversationId: "thread",
  body,
  sender,
  createdAt: "2026-12-31T10:00:00",
});
describe("local CRM automation", () => {
  it("suggests tomorrow across a year boundary without scheduling it", () => {
    expect(suggestFollowUp(message("I'll follow up tomorrow"))).toMatchObject({
      dueDate: "2027-01-01",
      status: "suggested",
      sourceMessageId: "test",
    });
  });
  it("recognizes named and ISO dates and rejects impossible dates", () => {
    expect(
      suggestFollowUp(message("I’ll send the report on January 3"))?.dueDate,
    ).toBe("2027-01-03");
    expect(
      suggestFollowUp(message("I will confirm on 2027-01-05"))?.dueDate,
    ).toBe("2027-01-05");
    expect(
      suggestFollowUp(message("I'll send it on February 30")),
    ).toBeUndefined();
    expect(
      suggestFollowUp(message("I'll send it on 2027-02-30")),
    ).toBeUndefined();
  });
  it("ignores client promises, casual replies, and undated commitments", () => {
    expect(
      suggestFollowUp(message("I'll follow up tomorrow", "client")),
    ).toBeUndefined();
    expect(
      suggestFollowUp(message("Thank you, tomorrow works")),
    ).toBeUndefined();
    expect(suggestFollowUp(message("I'll follow up soon"))).toBeUndefined();
  });
  it("summarizes only the provided client and conversation", () => {
    const client = seedState.clients[0];
    const messages = seedState.chatMessages.filter(
      (m) => m.conversationId === seedState.conversations[0].id,
    );
    const summary = summarizeConversation(client, messages);
    expect(summary.messageCount).toBe(messages.length);
    expect(summary.points.join(" ")).toContain(client.preferences);
    expect(summary.points.join(" ")).not.toContain("pre-approval");
    expect(summary.points).toHaveLength(4);
  });
});
describe("local dates and urgency", () => {
  it("uses local calendar dates", () => {
    expect(localDate(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
    expect(offsetDate(1, new Date(2026, 11, 31, 12))).toBe("2027-01-01");
  });
  it("compares dates including due today", () => {
    expect(reminderUrgency("2026-11-30", "2026-12-01")).toBe("Overdue");
    expect(reminderUrgency("2026-12-01", "2026-12-01")).toBe("Due today");
    expect(reminderUrgency("2026-12-02", "2026-12-01")).toBe("Upcoming");
    expect(deadlineUrgency("2026-11-30", false, "2026-12-01")).toBe("Overdue");
    expect(deadlineUrgency("2026-12-08", false, "2026-12-01")).toBe(
      "Approaching",
    );
    expect(deadlineUrgency("2026-12-09", false, "2026-12-01")).toBe("On Track");
    expect(deadlineUrgency("2026-11-30", true, "2026-12-01")).toBe("On Track");
  });
});
