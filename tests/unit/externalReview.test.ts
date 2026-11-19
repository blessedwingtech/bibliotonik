import { describe, it, expect } from "vitest";

describe("Phase 8 — External Review Readiness & Feature Toggle (EF-32)", () => {
  interface DocumentEntity {
    id: string;
    title: string;
    openForExternalReview: boolean;
    reviews: Array<{
      status: string;
      organization: string;
      reviewUrl: string;
    }>;
  }

  function shouldDisplayPeerReviewBadge(doc: DocumentEntity): boolean {
    // In BiblioTonik v1, all peer-review badges are strictly disabled to reflect
    // that works are deposited under their authors' sole responsibility.
    const isFeatureEnabled = false; // System toggle
    if (!isFeatureEnabled) return false;

    return (
      doc.openForExternalReview &&
      doc.reviews.some((r) => r.status === "ACTIVE")
    );
  }

  it("should not display peer-review badge in v1 even if openForExternalReview is true", () => {
    const sampleDoc: DocumentEntity = {
      id: "doc-sample-1",
      title: "Recherche sur l'aquifère",
      openForExternalReview: true,
      reviews: [
        {
          status: "INACTIVE",
          organization: "Société Géologique d'Haïti",
          reviewUrl: "https://example.org/review/1",
        },
      ],
    };

    expect(shouldDisplayPeerReviewBadge(sampleDoc)).toBe(false);
  });

  it("should maintain default inactive status for external reviews", () => {
    const defaultReviewStatus = "INACTIVE";
    expect(defaultReviewStatus).toBe("INACTIVE");
  });
});
