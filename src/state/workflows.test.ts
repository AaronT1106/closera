import { describe, expect, it } from "vitest";
import { cloneSeed, migrateState, reducer } from "./store";
describe("existing transaction workflow regression", () => {
  it("preserves document, handoff, and approved draft changes across reload migration", () => {
    let state = cloneSeed();
    const originalMaple = state.transactions.find((t) => t.id === "maple");
    state = reducer(state, {
      type: "ADD_DOCUMENT",
      document: {
        id: "uploaded",
        transactionId: "redwood",
        name: "Updated Seller Disclosure.pdf",
        category: "Seller Disclosures",
        uploaded: "Dec 1, 2026",
        status: "Needs Review",
        signature: "Not verified",
        version: 2,
      },
    });
    state = reducer(state, {
      type: "CHECK_DOCUMENTS",
      transactionId: "redwood",
    });
    expect(state.documents.find((d) => d.id === "uploaded")?.status).toBe(
      "Needs Signature",
    );
    state = reducer(state, {
      type: "SAVE_HANDOFF",
      transactionId: "redwood",
      content: "A fictional briefing",
    });
    state = reducer(state, { type: "SHARE_HANDOFF", transactionId: "redwood" });
    state = reducer(state, {
      type: "SAVE_MESSAGE",
      message: {
        id: "draft",
        transactionId: "redwood",
        type: "Notify TC about amendment",
        body: "Updated closing date",
        approved: false,
      },
    });
    state = reducer(state, { type: "APPROVE_MESSAGE", id: "draft" });
    state = reducer(state, {
      type: "SET_TOUR",
      tour: { active: true, step: 5 },
    });
    const reloaded = migrateState(JSON.parse(JSON.stringify(state)));
    expect(reloaded.transactions.find((t) => t.id === "redwood")).toMatchObject(
      { handoff: "A fictional briefing", handoffShared: true },
    );
    expect(reloaded.transactions.find((t) => t.id === "maple")).toEqual(
      originalMaple,
    );
    expect(reloaded.messages).toHaveLength(1);
    expect(reloaded.messages[0].approved).toBe(true);
    expect(reloaded.chatMessages).toHaveLength(21);
    expect(reloaded.tour).toEqual({ active: true, step: 5 });
    expect(reloaded.documents.find((d) => d.id === "uploaded")?.version).toBe(
      2,
    );
  });
});
