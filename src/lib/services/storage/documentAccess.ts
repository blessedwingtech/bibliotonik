import path from "path";

export interface AccessCheckSession {
  user?: {
    id?: string;
    role?: string;
  } | null;
}

/**
 * Checks whether a user/visitor is allowed to access a document given its moderation/publication status.
 */
export function canAccessByStatus(
  status: string,
  ownerId: string,
  session: AccessCheckSession | null | undefined,
): { allowed: boolean; reason?: string } {
  if (status === "PUBLISHED") {
    return { allowed: true };
  }

  if (status === "WITHDRAWN" || status === "FLAGGED") {
    const role = session?.user?.role;
    if (role === "ADMIN" || role === "MODERATOR") {
      return { allowed: true };
    }
    return {
      allowed: false,
      reason: "Ce document n'est pas disponible à la consultation.",
    };
  }

  // DRAFT or PENDING_REVIEW: owner, ADMIN, or MODERATOR only
  const role = session?.user?.role;
  if (
    (session?.user?.id && session.user.id === ownerId) ||
    role === "ADMIN" ||
    role === "MODERATOR"
  ) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: "Ce document est en cours d'examen ou en brouillon.",
  };
}

/**
 * Verifies the PDF magic header (%PDF-) to reject spoofed file extensions.
 */
export function isValidPdfBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) {
    return false;
  }
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

/**
 * Strips path segments and unsafe characters from uploaded filenames.
 */
export function sanitizeUploadFilename(filename: string): string {
  const base = path.basename(filename || "document.pdf");
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned || "document.pdf";
}
