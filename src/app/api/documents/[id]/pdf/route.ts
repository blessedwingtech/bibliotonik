import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { defaultStorage } from "@/lib/services/storage/storageProvider";
import { canAccessByStatus } from "@/lib/services/storage/documentAccess";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const preferMobile = searchParams.get("derivative") === "mobile";

  const doc = await prisma.document.findFirst({
    where: {
      OR: [{ id }, { slug: id }, { permanentIdentifier: id }],
    },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        include: { files: true },
      },
    },
  });

  if (!doc) {
    return NextResponse.json(
      { error: "Document introuvable." },
      { status: 404 },
    );
  }

  if (doc.status !== "PUBLISHED") {
    const session = await auth();
    const statusCheck = canAccessByStatus(doc.status, doc.ownerId, session as any);
    if (!statusCheck.allowed) {
      return NextResponse.json(
        { error: statusCheck.reason },
        { status: 403 },
      );
    }
  }

  // Access check: Reading online permitted for OPEN_ACCESS and ONLINE_READING_ONLY
  if (
    doc.accessLevel !== "OPEN_ACCESS" &&
    doc.accessLevel !== "ONLINE_READING_ONLY"
  ) {
    return NextResponse.json(
      { error: "Ce document est sous embargo ou notice seule." },
      { status: 403 },
    );
  }

  const currentVersion = doc.versions[0];
  if (!currentVersion) {
    return NextResponse.json(
      { error: "Aucun fichier disponible." },
      { status: 404 },
    );
  }

  // Choose appropriate derivative
  let fileAsset = preferMobile
    ? currentVersion.files.find((f) => f.role === "MOBILE")
    : currentVersion.files.find((f) => f.role === "READING");

  if (!fileAsset) {
    fileAsset = currentVersion.files.find((f) => f.role === "MASTER");
  }

  if (!fileAsset) {
    return NextResponse.json(
      { error: "Fichier source manquant." },
      { status: 404 },
    );
  }

  try {
    const buffer = await defaultStorage.getObject(fileAsset.storageKey);
    const totalSize = buffer.length;

    // Track read count statistic
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await prisma.documentDailyStat
      .upsert({
        where: {
          documentId_date_countryCode: {
            documentId: doc.id,
            date: today,
            countryCode: "XX",
          },
        },
        create: {
          documentId: doc.id,
          date: today,
          readsCount: 1,
        },
        update: {
          readsCount: { increment: 1 },
        },
      })
      .catch(() => {});

    // Handle Range Requests for PDF.js virtualization
    const rangeHeader = req.headers.get("range");
    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
      const chunkSize = end - start + 1;

      const subBuffer = buffer.subarray(start, end + 1);

      return new NextResponse(new Uint8Array(subBuffer), {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${totalSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunkSize.toString(),
          "Content-Type": "application/pdf",
        },
      });
    }

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": totalSize.toString(),
        "Accept-Ranges": "bytes",
        "Content-Disposition": `inline; filename="${doc.permanentIdentifier}.pdf"`,
      },
    });
  } catch (err) {
    console.error("[PDF Stream Error]:", err);
    return NextResponse.json(
      { error: "Erreur lors de la lecture du fichier." },
      { status: 500 },
    );
  }
}
