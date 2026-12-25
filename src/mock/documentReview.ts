import type { Document } from "../types";

interface ReviewField {
  label: string;
  value: string;
  severity?: "Critical" | "Warning";
  issue?: string;
}

export interface ReviewPage {
  document: Document;
  page: number;
  heading: string;
  text: string;
  fields: ReviewField[];
}

// Findings live on the sample fields themselves so every issue has a visible target.
export function createReviewPages(documents: Document[]): ReviewPage[] {
  return documents.flatMap((document): ReviewPage[] => {
    const base = { document, page: 1 };
    switch (document.category) {
      case "Seller Disclosures":
        return [
          {
            ...base,
            page: 2,
            heading: "Property condition disclosure",
            text: "Seller must answer each property condition question to the best of their knowledge. Select Yes, No, or Unknown and explain any known defects.",
            fields: [
              { label: "Occupancy", value: "Owner occupied" },
              { label: "Known roof leaks", value: "No" },
              {
                label: "Known water intrusion or basement flooding (required)",
                value: "Yes ☐    No ☐    Unknown ☐ — no response selected",
                severity: "Critical",
                issue:
                  "Required water intrusion question has no selected response.",
              },
            ],
          },
          {
            ...base,
            page: 7,
            heading: "Seller certification and acknowledgment",
            text: "Seller certifies that the statements in this disclosure are accurate to the best of their knowledge. Each seller must sign and date this acknowledgment before delivery to the buyer.",
            fields: [
              {
                label: "Buyer acknowledgment",
                value: "Received electronically",
              },
              {
                label: "Seller signature (required)",
                value: "________________________________ (unsigned)",
                severity: "Critical",
                issue: "Seller signature missing on page 7.",
              },
              {
                label: "Date signed (required)",
                value: "____ / ____ / ______ (blank)",
                severity: "Critical",
                issue: "Required seller signing date is blank.",
              },
            ],
          },
        ];
      case "Inspection Reports":
        return [
          {
            ...base,
            page: 3,
            heading: "Summary of material findings",
            text: "Visual inspection of accessible areas only. The following observations should be evaluated by qualified contractors before the inspection contingency expires.",
            fields: [
              {
                label: "Roof / attic",
                value:
                  "Moisture staining observed at the north roof sheathing.",
                severity: "Warning",
                issue:
                  "Evidence of moisture requires roof contractor evaluation.",
              },
              {
                label: "Electrical panel",
                value:
                  "Two conductors share a breaker terminal not rated for two conductors.",
                severity: "Warning",
                issue: "Double-tapped breaker requires electrician review.",
              },
              {
                label: "Site drainage",
                value: "Soil slopes toward the foundation along the east wall.",
                severity: "Warning",
                issue:
                  "Negative grading may direct water toward the foundation.",
              },
            ],
          },
        ];
      case "Financing Documents":
        return [
          {
            ...base,
            heading: document.name.includes("Appraisal")
              ? "Appraisal reconciliation"
              : "Conditional loan pre-approval",
            text: "Financing remains subject to verification of income, assets, credit, and acceptable collateral. Confirm all conditions with the lender before removing contingencies.",
            fields: document.name.includes("Appraisal")
              ? [
                  {
                    label: "Comparable sale 1",
                    value:
                      "Closed sale; 0.4 miles from subject; similar condition.",
                  },
                  {
                    label: "Comparable sale 2",
                    value: "Active listing; sale has not closed.",
                    severity: "Warning",
                    issue:
                      "Comparable 2 is an active listing; confirm support for the valuation with the lender.",
                  },
                ]
              : [
                  {
                    label: "Loan program",
                    value: "Conventional / 30-year fixed",
                  },
                  {
                    label: "Conditions",
                    value: "Final underwriting and satisfactory appraisal",
                  },
                  {
                    label: "Approval expiration date (required)",
                    value: "____ / ____ / ______ (blank)",
                    severity: "Critical",
                    issue:
                      "Pre-approval expiration date is missing; validity cannot be confirmed.",
                  },
                ],
          },
        ];
      case "Title Documents":
        return [
          {
            ...base,
            page: 2,
            heading: "Schedule B — requirements and exceptions",
            text: "The following requirements must be satisfied before a final policy can be issued. The commitment is subject to recorded easements and matters shown in the public record.",
            fields: [
              { label: "Vesting", value: "Current owner of record confirmed" },
              {
                label: "Requirement 3 — existing mortgage",
                value: "Release of existing deed of trust: pending receipt.",
                severity: "Warning",
                issue:
                  "Mortgage release is pending; confirm payoff and release with escrow before closing.",
              },
            ],
          },
        ];
      case "Closing Documents":
        return [
          {
            ...base,
            page: 2,
            heading: "Settlement charges — buyer summary",
            text: "Review the itemized charges and confirm totals with the settlement agent. This fictional statement illustrates a reconciliation warning.",
            fields: [
              { label: "Loan origination fee", value: "$2,000.00" },
              { label: "Title and escrow fees", value: "$1,500.00" },
              { label: "Recording charges", value: "$250.00" },
              {
                label: "Total settlement charges",
                value: "$4,000.00",
                severity: "Warning",
                issue:
                  "Listed charges total $3,750.00, but the stated total is $4,000.00 ($250.00 difference).",
              },
            ],
          },
        ];
      case "Contracts and Amendments":
        return [
          {
            ...base,
            page: 4,
            heading: "Earnest money and delivery instructions",
            text: "Buyer shall deliver the earnest money deposit to the designated escrow holder within three business days of acceptance. Confirm delivery instructions directly with the escrow holder.",
            fields: [
              {
                label: "Deposit deadline",
                value: "Three business days after acceptance",
              },
              {
                label: "Delivery method",
                value: "Section 4: wire transfer. Exhibit A: personal check.",
                severity: "Warning",
                issue:
                  "Deposit delivery instructions conflict between Section 4 and Exhibit A.",
              },
              {
                label: "Execution",
                value: "Buyer and seller signatures on file",
              },
            ],
          },
        ];
      default:
        return [
          {
            ...base,
            heading: "Document summary",
            text: "No simulated findings are configured for this sample document type.",
            fields: [],
          },
        ];
    }
  });
}
