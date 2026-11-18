import { describe, it, expect, afterAll } from "vitest";
import { LocalStorageProvider } from "@/lib/services/storage/storageProvider";
import fs from "fs/promises";
import path from "path";

describe("LocalStorageProvider", () => {
  const testDir = "./tmp/test-storage";
  const provider = new LocalStorageProvider(testDir);

  afterAll(async () => {
    try {
      await fs.rm(path.resolve(testDir), { recursive: true, force: true });
    } catch {}
  });

  it("should store a file, compute its SHA-256 and retrieve it intact", async () => {
    const content = Buffer.from("BiblioTonik test file content for master immutability.");
    const key = "masters/btk-2026-test/test.pdf";

    const uploadRes = await provider.putObject({
      storageKey: key,
      buffer: content,
      mimeType: "application/pdf",
    });

    expect(uploadRes.storageKey).toBe(key);
    expect(uploadRes.sizeBytes).toBe(content.length);
    expect(uploadRes.sha256).toBeDefined();

    const retrieved = await provider.getObject(key);
    expect(retrieved.toString()).toBe(content.toString());

    const deleted = await provider.deleteObject(key);
    expect(deleted).toBe(true);
  });
});
