import { describe, it, expect, afterAll } from "vitest";
import {
  LocalStorageProvider,
  DualStorageProvider,
  type IStorageProvider,
} from "@/lib/services/storage/storageProvider";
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

  it("should block path traversal attempts", async () => {
    await expect(
      provider.putObject({
        storageKey: "../../escape.pdf",
        buffer: Buffer.from("%PDF-1.4"),
        mimeType: "application/pdf",
      }),
    ).rejects.toThrow("path traversal blocked");
  });
});

describe("DualStorageProvider", () => {
  const relayDir = "./tmp/test-dual-relay";
  const relay = new LocalStorageProvider(relayDir);

  afterAll(async () => {
    try {
      await fs.rm(path.resolve(relayDir), { recursive: true, force: true });
    } catch {}
  });

  it("should fall back to local relay when primary R2 fails", async () => {
    const failingPrimary: IStorageProvider = {
      putObject: async () => {
        throw new Error("R2 outage");
      },
      getObject: async () => {
        throw new Error("R2 outage");
      },
      deleteObject: async () => false,
      getDownloadUrl: async () => {
        throw new Error("R2 outage");
      },
    };

    const dual = new DualStorageProvider(failingPrimary, relay);
    const content = Buffer.from("%PDF-1.7 resilient relay payload");
    const key = "masters/btk-2026-dual/doc.pdf";

    const res = await dual.putObject({
      storageKey: key,
      buffer: content,
      mimeType: "application/pdf",
    });
    expect(res.storageKey).toBe(key);
    expect(res.sizeBytes).toBe(content.length);

    const readBack = await dual.getObject(key);
    expect(readBack.toString()).toBe(content.toString());

    const deleted = await dual.deleteObject(key);
    expect(deleted).toBe(true);
  });
});
