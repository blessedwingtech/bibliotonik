import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchReviews,
  fetchReviewStats,
  submitReview,
  AVIS_SITE_CODE,
} from "@/lib/avis-hub-client";

describe("Avis-Hub Client SDK", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("fetchReviews", () => {
    it("fetches reviews with specific source site parameter", async () => {
      const mockReviews = [
        {
          id: "rev-1",
          sourceSite: "BWT",
          userName: "Dr. Jean Fils-Aimé",
          rating: 5,
          comment: "Excellente plateforme de valorisation du savoir haïtien.",
          createdAt: "2026-03-10T12:00:00Z",
        },
      ];

      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => mockReviews,
      } as any);

      const result = await fetchReviews({ source: "BWT", limit: 5 });

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      const calledUrl = fetchSpy.mock.calls[0][0].toString();
      expect(calledUrl).toContain("source=BWT");
      expect(calledUrl).toContain("limit=5");
      expect(result).toHaveLength(1);
      expect(result[0].userName).toBe("Dr. Jean Fils-Aimé");
    });

    it("omits source param when source is 'ALL'", async () => {
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      } as any);

      await fetchReviews({ source: "ALL", limit: 10 });
      const calledUrl = fetchSpy.mock.calls[0][0].toString();
      expect(calledUrl).not.toContain("source=");
      expect(calledUrl).toContain("limit=10");
    });

    it("returns empty array gracefully on network error", async () => {
      vi.spyOn(global, "fetch").mockRejectedValueOnce(new Error("Network failed"));

      const result = await fetchReviews({ source: "BWT" });
      expect(result).toEqual([]);
    });
  });

  describe("fetchReviewStats", () => {
    it("returns stats when API call is successful", async () => {
      vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => ({ averageRating: 4.95, totalReviews: 42 }),
      } as any);

      const stats = await fetchReviewStats("BWT");
      expect(stats.averageRating).toBe(4.95);
      expect(stats.totalReviews).toBe(42);
    });

    it("returns default fallback stats when API call fails", async () => {
      vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: false,
        status: 500,
      } as any);

      const stats = await fetchReviewStats("BWT");
      expect(stats.averageRating).toBe(4.9);
      expect(stats.totalReviews).toBe(0);
    });
  });

  describe("submitReview", () => {
    it("submits review successfully", async () => {
      const mockCreatedReview = {
        id: "rev-new",
        sourceSite: "BWT",
        userName: "Marc-Arthur",
        rating: 5,
        comment: "Interface propre et rapide.",
        createdAt: "2026-03-12T10:00:00Z",
      };

      vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, review: mockCreatedReview }),
      } as any);

      const result = await submitReview({
        sourceSite: "BWT",
        userName: "Marc-Arthur",
        rating: 5,
        comment: "Interface propre et rapide.",
      });

      expect(result.success).toBe(true);
      expect(result.review?.id).toBe("rev-new");
    });

    it("returns error message when server responds with 400", async () => {
      vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: "Commentaire trop court." }),
      } as any);

      const result = await submitReview({
        sourceSite: "BWT",
        userName: "Marc-Arthur",
        rating: 5,
        comment: "Court",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Commentaire trop court.");
    });
  });
});
