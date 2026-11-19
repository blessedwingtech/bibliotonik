import { describe, it, expect, vi } from "vitest";

describe("Document Management & Authorization (EF-27, EF-31)", () => {
  function canEditDocument(user: { id: string; role: string }, doc: { ownerId: string }): boolean {
    return user.id === doc.ownerId || user.role === "ADMIN";
  }

  function canPhysicallyDelete(status: string, isAdmin: boolean): boolean {
    if (status === "DRAFT") return true;
    if (isAdmin) return true;
    return false;
  }

  it("should allow owner to edit their own document", () => {
    const user = { id: "user-123", role: "USER" };
    const doc = { ownerId: "user-123" };
    expect(canEditDocument(user, doc)).toBe(true);
  });

  it("should deny non-owner user from editing document", () => {
    const user = { id: "user-456", role: "USER" };
    const doc = { ownerId: "user-123" };
    expect(canEditDocument(user, doc)).toBe(false);
  });

  it("should allow admin to edit any document", () => {
    const admin = { id: "admin-999", role: "ADMIN" };
    const doc = { ownerId: "user-123" };
    expect(canEditDocument(admin, doc)).toBe(true);
  });

  it("should allow physical deletion of drafts for regular authors", () => {
    expect(canPhysicallyDelete("DRAFT", false)).toBe(true);
  });

  it("should forbid physical deletion of published documents for authors to enforce academic tombstone", () => {
    expect(canPhysicallyDelete("PUBLISHED", false)).toBe(false);
    expect(canPhysicallyDelete("PUBLISHED", true)).toBe(true);
  });
});
