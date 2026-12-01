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

  // Strict server-side access enforcement (EF-12)
  if (doc.accessLevel !== "OPEN_ACCESS") {
    return NextResponse.json(
      {
        error:
          "Le téléchargement de ce document est restreint par l'auteur (Lecture en ligne seule ou embargo).",
      },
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

  // Prefer reading or master asset
  const fileAsset =
    currentVersion.files.find((f) => f.role === "READING") ||
    currentVersion.files.find((f) => f.role === "MASTER");

  if (!fileAsset) {
    return NextResponse.json(
      { error: "Fichier source manquant." },
      { status: 404 },
    );
  }

  try {
    const buffer = await defaultStorage.getObject(fileAsset.storageKey);

    // Track aggregate download statistic (EF-36)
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
          downloadsCount: 1,
        },
        update: {
          downloadsCount: { increment: 1 },
        },
      })
      .catch(() => {});

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${doc.permanentIdentifier}.pdf"`,
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (err) {
    console.error("[Download Error]:", err);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du fichier." },
      { status: 500 },
    );
  }
}
