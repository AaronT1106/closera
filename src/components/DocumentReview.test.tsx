import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DocumentReview } from "./DocumentReview";
import { seedState } from "../mock/data";
import { createReviewPages } from "../mock/documentReview";

describe("simulated document review", () => {
  it("keeps review findings scoped to the supplied documents", () => {
    const documents = seedState.documents.filter(
      (d) => d.transactionId === "redwood",
    );
    const html = renderToStaticMarkup(
      <DocumentReview
        documents={documents}
        transactions={seedState.transactions}
      />,
    );
    expect(html).toContain("Seller Property Disclosure.pdf");
    expect(html).not.toContain("Home Inspection Report.pdf");
    expect(html).not.toContain("Loan Pre-Approval.pdf");
  });

  it("locates the missing seller signature on the actual blank page 7 field", () => {
    const pages = createReviewPages(seedState.documents);
    const page = pages.find((p) => p.document.id === "d2" && p.page === 7)!;
    const signature = page.fields.find(
      (f) => f.label === "Seller signature (required)",
    )!;
    expect(signature.value).toContain("unsigned");
    expect(signature.severity).toBe("Critical");
    expect(signature.issue).toContain("signature missing on page 7");
    expect(pages.some((p) => p.document.id === "d2" && p.page === 2)).toBe(
      true,
    );
  });

  it("shows the settlement warning beside the visible mismatched total", () => {
    const documents = seedState.documents.filter(
      (d) => d.category === "Closing Documents",
    );
    const html = renderToStaticMarkup(
      <DocumentReview
        documents={documents}
        transactions={seedState.transactions}
      />,
    );
    expect(html).toContain("$2,000.00");
    expect(html).toContain("$1,500.00");
    expect(html).toContain("$250.00");
    expect(html).toContain("$4,000.00");
    expect(html).toContain("$3,750.00");
    expect(html).toContain("border-yellow-400");
    expect(html).toContain('aria-pressed="true"');
  });

  it("handles an empty filter result without inventing findings", () => {
    const html = renderToStaticMarkup(
      <DocumentReview documents={[]} transactions={seedState.transactions} />,
    );
    expect(html).toContain("No documents to review");
    expect(html).not.toContain("Detected issues");
  });
});
