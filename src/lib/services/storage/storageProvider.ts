import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export interface UploadOptions {
  storageKey: string;
  buffer: Buffer;
  mimeType: string;
}

export interface IStorageProvider {
  putObject(
    options: UploadOptions,
  ): Promise<{ storageKey: string; sha256: string; sizeBytes: number }>;
  getObject(storageKey: string): Promise<Buffer>;
  deleteObject(storageKey: string): Promise<boolean>;
  getDownloadUrl(
    storageKey: string,
    expiresInSeconds?: number,
  ): Promise<string>;
}

/**
 * Local Disk Storage Provider (VPS Disk / Development Fallback)
 */
export class LocalStorageProvider implements IStorageProvider {
  private basePath: string;

  constructor(
    basePath: string = process.env.LOCAL_STORAGE_PATH || "./data/storage",
  ) {
    this.basePath = path.resolve(basePath);
  }

  private resolveSafePath(storageKey: string): string {
    const normalizedKey = storageKey.replace(/\\/g, "/").replace(/^\/+/, "");
    const resolved = path.resolve(this.basePath, normalizedKey);
    const baseWithSep = this.basePath.endsWith(path.sep)
      ? this.basePath
      : this.basePath + path.sep;
    if (resolved !== this.basePath && !resolved.startsWith(baseWithSep)) {
      throw new Error(`Invalid storage key (path traversal blocked): ${storageKey}`);
    }
    return resolved;
  }

  private async ensureDir(filePath: string) {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
  }

  public async putObject({ storageKey, buffer }: UploadOptions): Promise<{
    storageKey: string;
    sha256: string;
    sizeBytes: number;
  }> {
    const fullPath = this.resolveSafePath(storageKey);
    await this.ensureDir(fullPath);
    await fs.writeFile(fullPath, buffer);

    const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
    return {
      storageKey,
      sha256,
      sizeBytes: buffer.length,
    };
  }

  public async getObject(storageKey: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(storageKey);
    return fs.readFile(fullPath);
  }

  public async deleteObject(storageKey: string): Promise<boolean> {
    try {
      const fullPath = this.resolveSafePath(storageKey);
      await fs.unlink(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  public async getDownloadUrl(storageKey: string): Promise<string> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return `${appUrl}/api/files/${encodeURIComponent(storageKey)}`;
  }
}

/**
 * Cloudflare R2 Storage Provider (S3-compatible)
 */
export class CloudflareR2StorageProvider implements IStorageProvider {
  private client: S3Client;
  private bucket: string;
  private publicUrl: string;

  constructor() {
    const accountId = process.env.R2_ACCOUNT_ID || "";
    this.bucket = process.env.R2_BUCKET_NAME || "bibliotonik-files";
    this.publicUrl = process.env.R2_PUBLIC_URL || "";

    this.client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
      },
    });
  }

  public async putObject({
    storageKey,
    buffer,
    mimeType,
  }: UploadOptions): Promise<{
    storageKey: string;
    sha256: string;
    sizeBytes: number;
  }> {
    const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Body: buffer,
        ContentType: mimeType,
      }),
    );

    return {
      storageKey,
      sha256,
      sizeBytes: buffer.length,
    };
  }

  public async getObject(storageKey: string): Promise<Buffer> {
    const res = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
      }),
    );

    const stream = res.Body as AsyncIterable<Uint8Array>;
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  public async deleteObject(storageKey: string): Promise<boolean> {
    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: storageKey,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }

  public async getDownloadUrl(
    storageKey: string,
    expiresInSeconds: number = 3600,
  ): Promise<string> {
    if (this.publicUrl) {
      return `${this.publicUrl}/${storageKey}`;
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: storageKey,
    });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }
}

/**
 * Dual Storage Provider:
 * Mirrors every object to Cloudflare R2 (primary) AND Local VPS disk (security relay).
 * If R2 experiences transient downtime, writes and reads seamlessly fall back to Local VPS disk.
 */
export class DualStorageProvider implements IStorageProvider {
  private primary: IStorageProvider;
  private relay: IStorageProvider;

  constructor(
    primary: IStorageProvider = new CloudflareR2StorageProvider(),
    relay: IStorageProvider = new LocalStorageProvider(),
  ) {
    this.primary = primary;
    this.relay = relay;
  }

  public async putObject(options: UploadOptions): Promise<{
    storageKey: string;
    sha256: string;
    sizeBytes: number;
  }> {
    let relayResult: { storageKey: string; sha256: string; sizeBytes: number } | null =
      null;
    let primaryResult: { storageKey: string; sha256: string; sizeBytes: number } | null =
      null;

    // 1. Write local VPS relay copy first so uploads never silently vanish
    try {
      relayResult = await this.relay.putObject(options);
    } catch (relayErr) {
      console.warn(
        `[DualStorage] Local relay write failed for ${options.storageKey}:`,
        relayErr,
      );
    }

    // 2. Write to primary Cloudflare R2 bucket
    try {
      primaryResult = await this.primary.putObject(options);
    } catch (primaryErr) {
      console.error(
        `[DualStorage] Primary R2 write failed for ${options.storageKey} (relay active=${Boolean(relayResult)}):`,
        primaryErr,
      );
      if (!relayResult) {
        throw primaryErr;
      }
    }

    return primaryResult || (relayResult as NonNullable<typeof relayResult>);
  }

  public async getObject(storageKey: string): Promise<Buffer> {
    try {
      return await this.primary.getObject(storageKey);
    } catch (primaryErr) {
      console.warn(
        `[DualStorage] Primary R2 read fallback to local relay for ${storageKey}:`,
        primaryErr instanceof Error ? primaryErr.message : primaryErr,
      );
      return await this.relay.getObject(storageKey);
    }
  }

  public async deleteObject(storageKey: string): Promise<boolean> {
    const [primaryOk, relayOk] = await Promise.all([
      this.primary.deleteObject(storageKey),
      this.relay.deleteObject(storageKey),
    ]);
    return primaryOk || relayOk;
  }

  public async getDownloadUrl(
    storageKey: string,
    expiresInSeconds: number = 3600,
  ): Promise<string> {
    try {
      return await this.primary.getDownloadUrl(storageKey, expiresInSeconds);
    } catch {
      return await this.relay.getDownloadUrl(storageKey, expiresInSeconds);
    }
  }
}

/**
 * Storage Manager factory orchestrating primary R2 and VPS Local fallback
 */
export function getStorageProvider(): IStorageProvider {
  const mode = process.env.STORAGE_MODE || "local_only";
  const hasR2Creds = Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY,
  );

  if (mode === "r2_only") {
    return new CloudflareR2StorageProvider();
  }
  if (mode === "dual" && hasR2Creds) {
    return new DualStorageProvider();
  }
  return new LocalStorageProvider();
}

export const defaultStorage = getStorageProvider();
