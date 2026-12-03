import { describe, expect, it } from "vitest";
import { cloneSeed, migrateState, reducer } from "./store";
import { suggestFollowUp } from "../utils/crm";
import type { ChatMessage, Reminder } from "../types";
describe("CRM state", () => {
  it("keeps composers and messages isolated, rejects blanks and duplicate sends", () => {
    let state = cloneSeed();
    const [a, b] = state.conversations;
    state = reducer(state, {
      type: "SET_COMPOSER",
      conversationId: a.id,
      body: "I'll follow up tomorrow",
    });
    state = reducer(state, {
      type: "SET_COMPOSER",
      conversationId: b.id,
      body: "Another client",
    });
    const message: ChatMessage = {
      id: "sent",
      conversationId: a.id,
      sender: "agent",
      body: state.composers[a.id],
      createdAt: new Date().toISOString(),
    };
    state = reducer(state, {
      type: "SEND_CHAT",
      message,
      suggestion: suggestFollowUp(message),
    });
    expect(state.composers[a.id]).toBe("");
    expect(state.composers[b.id]).toBe("Another client");
    expect(
      state.reminders.filter((r) => r.sourceMessageId === message.id),
    ).toHaveLength(1);
    expect(
      state.reminders.find((r) => r.sourceMessageId === message.id)?.status,
    ).toBe("suggested");
    expect(
      reducer(state, {
        type: "SEND_CHAT",
        message,
        suggestion: suggestFollowUp(message),
      }),
    ).toBe(state);
    expect(
      reducer(state, {
        type: "SEND_CHAT",
        message: { ...message, id: "blank", body: " " },
      }),
    ).toBe(state);
  });
  it("creates, edits, and deletes notes without changing another client", () => {
    let state = cloneSeed();
    const original = state.notes[0];
    const note = {
      id: "new-note",
      clientId: state.clients[1].id,
      body: "Prefers afternoon calls",
      createdAt: new Date().toISOString(),
    };
    state = reducer(state, { type: "SAVE_NOTE", note });
    state = reducer(state, {
      type: "SAVE_NOTE",
      note: { ...note, body: "Prefers morning calls" },
    });
    expect(state.notes.find((n) => n.id === note.id)?.body).toBe(
      "Prefers morning calls",
    );
    expect(state.notes.find((n) => n.id === original.id)).toEqual(original);
    state = reducer(state, { type: "DELETE_NOTE", id: note.id });
    expect(state.notes).toEqual([original]);
  });
  it("supports accepted, edited, completed, dismissed, and manual reminders", () => {
    let state = cloneSeed();
    const suggested = state.reminders.find((r) => r.status === "suggested")!;
    const active: Reminder = {
      ...suggested,
      status: "active",
      dueDate: "2027-01-03",
    };
    state = reducer(state, { type: "SAVE_REMINDER", reminder: active });
    expect(state.reminders.filter((r) => r.id === active.id)).toEqual([active]);
    state = reducer(state, {
      type: "SAVE_REMINDER",
      reminder: { ...active, status: "completed" },
    });
    expect(state.reminders.find((r) => r.id === active.id)?.status).toBe(
      "completed",
    );
    state = reducer(state, {
      type: "SAVE_REMINDER",
      reminder: { ...suggested, status: "dismissed" },
    });
    expect(state.reminders.find((r) => r.id === active.id)?.status).toBe(
      "dismissed",
    );
    state = reducer(state, {
      type: "SAVE_REMINDER",
      reminder: { ...active, id: "manual", sourceMessageId: undefined },
    });
    expect(state.reminders.find((r) => r.id === "manual")?.status).toBe(
      "active",
    );
  });
  it("resets new and old demo state", () => {
    let state = cloneSeed();
    state = reducer(state, {
      type: "SET_COMPOSER",
      conversationId: state.conversations[0].id,
      body: "test",
    });
    const reset = reducer(state, { type: "RESET" });
    expect(reset.composers).toEqual({});
    expect(reset.transactions).toHaveLength(6);
    expect(reset.clients).toHaveLength(7);
    expect(reset.summaries).toEqual([]);
  });
});
describe("persistence migration", () => {
  it("preserves legacy changes and initializes CRM", () => {
    const state = cloneSeed();
    const {
      clients,
      conversations,
      chatMessages,
      notes,
      summaries,
      reminders,
      composers,
      ...legacy
    } = state;
    legacy.transactions[0].offer.price = 123456;
    legacy.messages.push({
      id: "draft",
      transactionId: "redwood",
      type: "test",
      body: "Saved content",
      approved: true,
    });
    const migrated = migrateState(JSON.parse(JSON.stringify(legacy)));
    expect(migrated.transactions[0].offer.price).toBe(123456);
    expect(migrated.messages).toEqual(legacy.messages);
    expect(migrated.clients).toHaveLength(7);
  });
  it("round-trips CRM without losing dismissed reminders and notes", () => {
    const state = cloneSeed();
    state.reminders[0].status = "dismissed";
    state.composers[state.conversations[0].id] = "Unsent";
    expect(migrateState(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
  it("recovers from invalid records and CRM without discarding valid legacy state", () => {
    expect(migrateState(null).transactions).toHaveLength(6);
    expect(
      migrateState({ transactions: [{ id: "broken" }] }).transactions,
    ).toHaveLength(6);
    const state = cloneSeed();
    state.transactions[0].offer.price = 42;
    const fixed = migrateState({
      ...state,
      clients: [],
      conversations: [null],
    });
    expect(fixed.clients).toHaveLength(7);
    expect(fixed.transactions[0].offer.price).toBe(42);
  });
});
