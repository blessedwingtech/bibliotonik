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

  private async ensureDir(filePath: string) {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
  }

  public async putObject({
    storageKey,
    buffer,
  }: UploadOptions): Promise<{
    storageKey: string;
    sha256: string;
    sizeBytes: number;
  }> {
    const fullPath = path.join(this.basePath, storageKey);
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
    const fullPath = path.join(this.basePath, storageKey);
    return fs.readFile(fullPath);
  }

  public async deleteObject(storageKey: string): Promise<boolean> {
    try {
      const fullPath = path.join(this.basePath, storageKey);
      await fs.unlink(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  public async getDownloadUrl(storageKey: string): Promise<string> {
    // In local mode, served via application route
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

    const stream = res.Body as any;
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
 * Storage Manager factory orchestrating primary R2 and VPS Local fallback
 */
export function getStorageProvider(): IStorageProvider {
  const mode = process.env.STORAGE_MODE || "local_only";
  if (mode === "r2_only" || (mode === "dual" && process.env.R2_ACCESS_KEY_ID)) {
    return new CloudflareR2StorageProvider();
  }
  return new LocalStorageProvider();
}

export const defaultStorage = getStorageProvider();
