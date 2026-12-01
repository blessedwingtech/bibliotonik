import prisma from "@/lib/db";

export const MAX_FILE_SIZE_BYTES = parseInt(
  process.env.MAX_FILE_SIZE_BYTES || "52428800",
  10,
); // 50 MB
export const MAX_WEEKLY_DEPOSITS = parseInt(
  process.env.MAX_WEEKLY_DEPOSITS_PER_USER || "10",
  10,
); // 10 dépôts par semaine
export const MAX_STORAGE_QUOTA_BYTES = parseInt(
  process.env.MAX_STORAGE_QUOTA_BYTES || "2147483648",
  10,
); // 2 Go
export const PAY_HUB_URL =
  process.env.NEXT_PUBLIC_PAY_HUB_URL || "https://pay.bittonik.com";

export interface QuotaCheckResult {
  allowed: boolean;
  reason?: string;
  weeklyDepositsCount: number;
  totalStorageBytes: bigint;
  payHubUrl: string;
}

/**
 * Validates author deposit limits (weekly count & storage volume).
 */
export async function checkAuthorQuotas(
  userId: string,
  newFileSizeBytes: number = 0,
  maxFileSizeBytesOverride?: number,
): Promise<QuotaCheckResult> {
  const effectiveMaxFileSizeBytes =
    maxFileSizeBytesOverride ?? MAX_FILE_SIZE_BYTES;

  // 1. Check individual file size limit
  if (newFileSizeBytes > effectiveMaxFileSizeBytes) {
    return {
      allowed: false,
      reason: `Le fichier dépasse la taille maximale autorisée de ${Math.round(effectiveMaxFileSizeBytes / (1024 * 1024))} Mo.`,
      weeklyDepositsCount: 0,
      totalStorageBytes: BigInt(0),
      payHubUrl: PAY_HUB_URL,
    };
  }

  // 2. Count deposits created by this author in the last 7 rolling days
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weeklyDepositsCount = await prisma.document.count({
    where: {
      ownerId: userId,
      createdAt: { gte: sevenDaysAgo },
      status: { not: "DRAFT" },
    },
  });

  if (weeklyDepositsCount >= MAX_WEEKLY_DEPOSITS) {
    return {
      allowed: false,
      reason: `Vous avez atteint le quota hebdomadaire de ${MAX_WEEKLY_DEPOSITS} dépôts par semaine.`,
      weeklyDepositsCount,
      totalStorageBytes: BigInt(0),
      payHubUrl: PAY_HUB_URL,
    };
  }

  // 3. Compute total cumulative storage used by this user's files
  const userFiles = await prisma.fileAsset.findMany({
    where: {
      version: {
        document: {
          ownerId: userId,
        },
      },
    },
    select: {
      sizeBytes: true,
    },
  });

  const totalBytes = userFiles.reduce((acc, f) => acc + f.sizeBytes, BigInt(0));

  if (totalBytes + BigInt(newFileSizeBytes) > BigInt(MAX_STORAGE_QUOTA_BYTES)) {
    return {
      allowed: false,
      reason: `Votre quota d'espace de stockage (${MAX_STORAGE_QUOTA_BYTES / (1024 * 1024)} Mo) est atteint.`,
      weeklyDepositsCount,
      totalStorageBytes: totalBytes,
      payHubUrl: PAY_HUB_URL,
    };
  }

  return {
    allowed: true,
    weeklyDepositsCount,
    totalStorageBytes: totalBytes,
    payHubUrl: PAY_HUB_URL,
  };
}

export async function getUserQuotaUsage(userId: string) {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weeklyDepositsCount = await prisma.document.count({
    where: {
      ownerId: userId,
      createdAt: { gte: sevenDaysAgo },
      status: { not: "DRAFT" },
    },
  });

  const userFiles = await prisma.fileAsset.findMany({
    where: {
      version: {
        document: {
          ownerId: userId,
        },
      },
    },
    select: {
      sizeBytes: true,
    },
  });

  const totalBytes = userFiles.reduce((acc, f) => acc + f.sizeBytes, BigInt(0));
  const usedMb = Number(totalBytes) / (1024 * 1024);
  const maxMb = MAX_STORAGE_QUOTA_BYTES / (1024 * 1024);
  const percentage = Math.min(100, Math.round((usedMb / maxMb) * 100));

  return {
    weeklyDepositsCount,
    maxWeeklyDeposits: MAX_WEEKLY_DEPOSITS,
    totalStorageBytes: totalBytes,
    usedMb: parseFloat(usedMb.toFixed(2)),
    maxMb,
    percentage,
    payHubUrl: PAY_HUB_URL,
  };
}
