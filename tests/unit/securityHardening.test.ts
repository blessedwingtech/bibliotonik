import { describe, it, expect } from "vitest";
import {
  canAccessByStatus,
  isValidPdfBuffer,
  sanitizeUploadFilename,
} from "@/lib/services/storage/documentAccess";

describe("Document Access & Upload Security Hardening", () => {
  it("allows anyone to view PUBLISHED documents", () => {
    expect(canAccessByStatus("PUBLISHED", "owner-1", null).allowed).toBe(true);
  });

  it("blocks public visitors from WITHDRAWN, FLAGGED, DRAFT, and PENDING_REVIEW documents", () => {
    expect(canAccessByStatus("WITHDRAWN", "owner-1", null).allowed).toBe(false);
    expect(canAccessByStatus("FLAGGED", "owner-1", null).allowed).toBe(false);
    expect(canAccessByStatus("DRAFT", "owner-1", null).allowed).toBe(false);
    expect(canAccessByStatus("PENDING_REVIEW", "owner-1", null).allowed).toBe(false);
  });

  it("allows owner to view own PENDING_REVIEW/DRAFT but not FLAGGED/WITHDRAWN", () => {
    const ownerSession = { user: { id: "owner-1", role: "AUTHOR" } };
    expect(canAccessByStatus("PENDING_REVIEW", "owner-1", ownerSession).allowed).toBe(true);
    expect(canAccessByStatus("DRAFT", "owner-1", ownerSession).allowed).toBe(true);
    expect(canAccessByStatus("FLAGGED", "owner-1", ownerSession).allowed).toBe(false);
    expect(canAccessByStatus("WITHDRAWN", "owner-1", ownerSession).allowed).toBe(false);
  });

  it("allows ADMIN and MODERATOR to review PENDING_REVIEW and FLAGGED documents", () => {
    const modSession = { user: { id: "mod-1", role: "MODERATOR" } };
    expect(canAccessByStatus("PENDING_REVIEW", "owner-1", modSession).allowed).toBe(true);
    expect(canAccessByStatus("FLAGGED", "owner-1", modSession).allowed).toBe(true);
  });

  it("validates PDF magic bytes", () => {
    expect(isValidPdfBuffer(Buffer.from("%PDF-1.7\n..."))).toBe(true);
    expect(isValidPdfBuffer(Buffer.from("#!/bin/sh\nrm -rf /"))).toBe(false);
    expect(isValidPdfBuffer(Buffer.from("abc"))).toBe(false);
  });

  it("sanitizes filenames against path traversal and special characters", () => {
    expect(sanitizeUploadFilename("../../etc/passwd.pdf")).toBe("passwd.pdf");
    expect(sanitizeUploadFilename("mon mémoire 2026!.pdf")).toBe("mon_m_moire_2026_.pdf");
  });
});
