import prisma from "@/lib/db";

export interface DuplicateCheckResult {
  isExactDuplicate: boolean;
  isProbableDuplicate: boolean;
  duplicateDocumentId?: string;
  duplicatePermanentId?: string;
  duplicateTitle?: string;
}

/**
 * Checks for duplicates by exact SHA-256 hash or similar title & author.
 */
export async function checkForDuplicates(
  sha256: string,
  title: string,
  authorName: string,
): Promise<DuplicateCheckResult> {
  // 1. Exact SHA-256 hash collision on master files
  const existingFile = await prisma.fileAsset.findFirst({
    where: {
      sha256,
      role: "MASTER",
    },
    include: {
      version: {
        include: {
          document: true,
        },
      },
    },
  });

  if (existingFile) {
    const doc = existingFile.version.document;
    return {
      isExactDuplicate: true,
      isProbableDuplicate: true,
      duplicateDocumentId: doc.id,
      duplicatePermanentId: doc.permanentIdentifier,
      duplicateTitle: doc.title,
    };
  }

  // 2. Similar title & author match
  const cleanTitle = title.trim().toLowerCase();
  const probableDoc = await prisma.document.findFirst({
    where: {
      title: {
        mode: "insensitive",
        equals: cleanTitle,
      },
      status: { not: "WITHDRAWN" },
      contributors: {
        some: {
          name: {
            mode: "insensitive",
            contains: authorName.trim().toLowerCase(),
          },
        },
      },
    },
  });

  if (probableDoc) {
    return {
      isExactDuplicate: false,
      isProbableDuplicate: true,
      duplicateDocumentId: probableDoc.id,
      duplicatePermanentId: probableDoc.permanentIdentifier,
      duplicateTitle: probableDoc.title,
    };
  }

  return {
    isExactDuplicate: false,
    isProbableDuplicate: false,
  };
}
