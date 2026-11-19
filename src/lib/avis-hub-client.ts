export interface Review {
  id: string;
  sourceSite: string;
  userId?: string | null;
  userName: string;
  userEmail?: string | null;
  avatarUrl?: string | null;
  location?: string | null;
  rating: number; // 1 to 5
  comment: string;
  isPublic?: boolean;
  createdAt: string;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
}

export interface CreateReviewPayload {
  sourceSite: string; // e.g. "BWT", "BITTONIK", "PRESSTONIK", etc.
  userId?: string | null;
  userName: string;
  userEmail?: string | null;
  avatarUrl?: string | null;
  location?: string | null;
  rating: number; // 1 to 5
  comment: string;
  isPublic?: boolean;
}

const DEFAULT_AVIS_API_BASE = "https://avis.bittonik.com/api/reviews";
export const AVIS_SITE_CODE = process.env.NEXT_PUBLIC_AVIS_HUB_SOURCE || "BWT";

/**
 * Fetch reviews from Avis-Hub
 */
export async function fetchReviews(options: {
  source?: string;
  limit?: number;
}): Promise<Review[]> {
  const url = new URL(DEFAULT_AVIS_API_BASE);
  if (options.source && options.source !== "ALL") {
    url.searchParams.set("source", options.source);
  }
  url.searchParams.set("limit", (options.limit || 6).toString());

  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.warn(`[Avis-Hub] HTTP error ${res.status} fetching reviews`);
      return [];
    }

    const data = await res.json();
    return Array.isArray(data) ? data : data.reviews || [];
  } catch (err) {
    console.warn("[Avis-Hub] Failed to fetch reviews:", err);
    return [];
  }
}

/**
 * Fetch certified average rating and count
 */
export async function fetchReviewStats(source?: string): Promise<ReviewStats> {
  const url = new URL(`${DEFAULT_AVIS_API_BASE}/stats`);
  if (source && source !== "ALL") {
    url.searchParams.set("source", source);
  }

  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return { averageRating: 4.9, totalReviews: 0 };
    }

    const data = await res.json();
    return {
      averageRating: typeof data.averageRating === "number" ? data.averageRating : 4.9,
      totalReviews: typeof data.totalReviews === "number" ? data.totalReviews : 0,
    };
  } catch (err) {
    console.warn("[Avis-Hub] Failed to fetch review stats:", err);
    return { averageRating: 4.9, totalReviews: 0 };
  }
}

/**
 * Submit a verified review directly from the client modal
 */
export async function submitReview(
  payload: CreateReviewPayload
): Promise<{ success: boolean; review?: Review; error?: string }> {
  try {
    const res = await fetch(DEFAULT_AVIS_API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: data.error || data.message || "Impossible de publier l'avis.",
      };
    }

    return {
      success: true,
      review: data.review || data,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Erreur de connexion au serveur d'avis.",
    };
  }
}
