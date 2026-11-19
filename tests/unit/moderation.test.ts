import { describe, it, expect } from "vitest";

describe("Moderation & Takedown Workflow (EF-28)", () => {
  interface Report {
    id: string;
    documentId: string;
    status: "PENDING" | "IN_REVIEW" | "RESOLVED" | "DISMISSED";
    adminNotes?: string;
  }

  interface Document {
    id: string;
    status: "PUBLISHED" | "WITHDRAWN";
    withdrawnReason?: string;
  }

  function moderateReport(
    report: Report,
    doc: Document,
    action: "DISMISS" | "WITHDRAW",
    withdrawnReason?: string
  ): { report: Report; doc: Document } {
    if (action === "DISMISS") {
      return {
        report: { ...report, status: "DISMISSED" },
        doc,
      };
    } else {
      return {
        report: { ...report, status: "RESOLVED" },
        doc: {
          ...doc,
          status: "WITHDRAWN",
          withdrawnReason: withdrawnReason || "Document retiré suite à modération.",
        },
      };
    }
  }

  it("should dismiss an unjustified report without modifying the document status", () => {
    const report: Report = { id: "rep-1", documentId: "doc-1", status: "PENDING" };
    const doc: Document = { id: "doc-1", status: "PUBLISHED" };

    const result = moderateReport(report, doc, "DISMISS");
    expect(result.report.status).toBe("DISMISSED");
    expect(result.doc.status).toBe("PUBLISHED");
  });

  it("should resolve report and withdraw document with tombstone explanation when justified", () => {
    const report: Report = { id: "rep-2", documentId: "doc-2", status: "PENDING" };
    const doc: Document = { id: "doc-2", status: "PUBLISHED" };

    const reason = "Retiré pour atteinte avérée aux droits d'auteur.";
    const result = moderateReport(report, doc, "WITHDRAW", reason);

    expect(result.report.status).toBe("RESOLVED");
    expect(result.doc.status).toBe("WITHDRAWN");
    expect(result.doc.withdrawnReason).toBe(reason);
  });
});
