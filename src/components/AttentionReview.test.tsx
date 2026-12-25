import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AttentionReview } from "./AttentionReview";
import { seedState } from "../mock/data";
import { date, money } from "../utils/services";

function renderAlert(id: string, state = seedState) {
  const alert = state.alerts.find((a) => a.id === id)!;
  return renderToStaticMarkup(<AttentionReview alert={alert} state={state} />);
}

describe("dashboard attention details", () => {
  it("opens the missing signature directly on page 7 instead of another disclosure issue", () => {
    const html = renderAlert("a1");
    expect(html).toContain("Seller certification and acknowledgment");
    expect(html).toContain("Selected: Seller signature (required)");
    expect(html).toContain("unsigned");
    expect(html).toContain("border-red-400");
    expect(html).not.toContain("Property condition disclosure");
    expect(html).not.toContain("Purchase Agreement.pdf");
  });

  it("uses the current inspection deadline from the matching transaction", () => {
    const state = structuredClone(seedState);
    const deadline = state.deadlines.find((d) => d.id === "dl4")!;
    deadline.date = "2027-02-12";
    const html = renderAlert("a2", state);
    expect(html).toContain(date(deadline.date));
    expect(html).toContain("Not completed");
    expect(html).toContain("border-yellow-400");
    expect(html).not.toContain("Earnest money deposit");
  });

  it("highlights the live seller concession amount for the incomplete offer", () => {
    const state = structuredClone(seedState);
    state.transactions.find((t) => t.id === "pinecrest")!.offer.concessions =
      8200;
    const html = renderAlert("a3", state);
    expect(html).toContain("Seller concessions");
    expect(html).toContain(money(8200));
    expect(html).toContain("flagged for review");
  });

  it("shows the missing final commitment rather than a different loan document issue", () => {
    const html = renderAlert("a4");
    expect(html).toContain("Not uploaded — required document missing");
    expect(html).toContain("Loan Pre-Approval.pdf");
    expect(html).not.toContain("Approval expiration date");
  });

  it("acknowledges when a previously missing loan commitment is now present", () => {
    const state = structuredClone(seedState);
    state.documents.push({
      ...state.documents[3],
      id: "commitment",
      name: "Final Loan Commitment.pdf",
      status: "Complete",
    });
    const html = renderAlert("a4", state);
    expect(html).toContain("Final Loan Commitment.pdf — Complete");
    expect(html).not.toContain("Not uploaded — required document missing");
  });

  it("shows the original alert details when no specific preview is available", () => {
    const html = renderToStaticMarkup(
      <AttentionReview
        alert={{
          ...seedState.alerts[0],
          title: "New custom warning",
          detail: "Confirm receipt of the revised escrow instructions.",
        }}
        state={seedState}
      />,
    );
    expect(html).toContain(
      "Confirm receipt of the revised escrow instructions.",
    );
    expect(html).toContain("Needs attention");
    expect(html).not.toContain("Seller certification");
  });
});
