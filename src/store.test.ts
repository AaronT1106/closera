import { describe, expect, it } from "vitest";
import { seedState } from "./mock/data";
import { reducer } from "./state/store";
describe("demo reducer", () => {
  it("reviews an alert", () => {
    const next = reducer(seedState, { type: "REVIEW_ALERT", id: "a1" });
    expect(next.alerts.find((a) => a.id === "a1")?.reviewed).toBe(true);
  });
  it("updates closing date everywhere on amendment approval", () => {
    const next = reducer(seedState, {
      type: "APPROVE_AMENDMENT",
      transactionId: "redwood",
      newDate: "2026-12-23",
    });
    expect(next.transactions.find((t) => t.id === "redwood")?.closingDate).toBe(
      "2026-12-23",
    );
    expect(
      next.deadlines.find(
        (d) => d.transactionId === "redwood" && d.title === "Closing date",
      )?.date,
    ).toBe("2026-12-23");
  });
  it("saves a generated offer", () => {
    const offer = { ...seedState.transactions[2].offer, generated: true };
    const next = reducer(seedState, {
      type: "SAVE_OFFER",
      transactionId: "pinecrest",
      offer,
    });
    expect(next.transactions[2].offer.generated).toBe(true);
  });
});
