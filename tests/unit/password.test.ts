import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("Argon2id Password Security", () => {
  it("should hash a password and verify it successfully", async () => {
    const password = "SuperSecretPassword123!";
    const hashed = await hashPassword(password);

    expect(hashed).toBeDefined();
    expect(hashed).toContain("$argon2id$");

    const isMatch = await verifyPassword(password, hashed);
    expect(isMatch).toBe(true);
  });

  it("should reject an invalid password", async () => {
    const password = "CorrectPassword123!";
    const wrongPassword = "WrongPassword!";
    const hashed = await hashPassword(password);

    const isMatch = await verifyPassword(wrongPassword, hashed);
    expect(isMatch).toBe(false);
  });
});
