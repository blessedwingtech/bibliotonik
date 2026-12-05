import prisma from "@/lib/db";

export interface PlatformSettings {
  maxFileSizeBytes: number;
  maxFileSizeMb: number;
  firstDepositApprovedDefault: boolean;
  showSeedData: boolean;
}

const DEFAULT_MAX_FILE_SIZE_BYTES = parseInt(
  process.env.MAX_FILE_SIZE_BYTES || "52428800",
  10,
); // 50 Mo
const DEFAULT_FIRST_DEPOSIT_APPROVED =
  process.env.FIRST_DEPOSIT_APPROVED_DEFAULT !== "false";
const DEFAULT_SHOW_SEED_DATA = process.env.SHOW_SEED_DATA !== "false";

export const MIN_FILE_SIZE_MB = 5;
export const MAX_ALLOWED_FILE_SIZE_MB = 200;

export async function getPlatformSettings(): Promise<PlatformSettings> {
  let maxFileSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES;
  let firstDepositApprovedDefault = DEFAULT_FIRST_DEPOSIT_APPROVED;
  let showSeedData = DEFAULT_SHOW_SEED_DATA;

  try {
    const rows = await prisma.platformSetting.findMany({
      where: {
        key: {
          in: [
            "MAX_FILE_SIZE_BYTES",
            "FIRST_DEPOSIT_APPROVED_DEFAULT",
            "SHOW_SEED_DATA",
          ],
        },
      },
    });

    for (const row of rows) {
      if (row.key === "MAX_FILE_SIZE_BYTES") {
        const parsed = parseInt(row.value, 10);
        if (
          Number.isFinite(parsed) &&
          parsed >= MIN_FILE_SIZE_MB * 1024 * 1024 &&
          parsed <= MAX_ALLOWED_FILE_SIZE_MB * 1024 * 1024
        ) {
          maxFileSizeBytes = parsed;
        }
      } else if (row.key === "FIRST_DEPOSIT_APPROVED_DEFAULT") {
        firstDepositApprovedDefault = row.value === "true";
      } else if (row.key === "SHOW_SEED_DATA") {
        showSeedData = row.value === "true";
      }
    }
  } catch {
    // Graceful fallback to env defaults if DB/table is unavailable
  }

  return {
    maxFileSizeBytes,
    maxFileSizeMb: Math.round(maxFileSizeBytes / (1024 * 1024)),
    firstDepositApprovedDefault,
    showSeedData,
  };
}

export async function updatePlatformSettings(input: {
  maxFileSizeMb?: number;
  firstDepositApprovedDefault?: boolean;
  showSeedData?: boolean;
}): Promise<PlatformSettings> {
  const ops: Promise<unknown>[] = [];

  if (typeof input.maxFileSizeMb === "number") {
    const clampedMb = Math.min(
      Math.max(Math.round(input.maxFileSizeMb), MIN_FILE_SIZE_MB),
      MAX_ALLOWED_FILE_SIZE_MB,
    );
    const bytes = String(clampedMb * 1024 * 1024);
    ops.push(
      prisma.platformSetting.upsert({
        where: { key: "MAX_FILE_SIZE_BYTES" },
        create: { key: "MAX_FILE_SIZE_BYTES", value: bytes },
        update: { value: bytes },
      }),
    );
  }

  if (typeof input.firstDepositApprovedDefault === "boolean") {
    const val = input.firstDepositApprovedDefault ? "true" : "false";
    ops.push(
      prisma.platformSetting.upsert({
        where: { key: "FIRST_DEPOSIT_APPROVED_DEFAULT" },
        create: { key: "FIRST_DEPOSIT_APPROVED_DEFAULT", value: val },
        update: { value: val },
      }),
    );
  }

  if (typeof input.showSeedData === "boolean") {
    const val = input.showSeedData ? "true" : "false";
    ops.push(
      prisma.platformSetting.upsert({
        where: { key: "SHOW_SEED_DATA" },
        create: { key: "SHOW_SEED_DATA", value: val },
        update: { value: val },
      }),
    );
  }

  await Promise.all(ops);
  return getPlatformSettings();
}
