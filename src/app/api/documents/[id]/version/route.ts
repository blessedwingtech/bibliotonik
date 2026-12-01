import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { getStorageProvider } from "@/lib/services/storage/storageProvider";
import { isValidPdfBuffer } from "@/lib/services/storage/documentAccess";
import { getPlatformSettings } from "@/lib/services/settings/platformSettings";
import { checkAuthorQuotas } from "@/lib/services/quotas/quotaService";
import { enqueueDocumentProcessing } from "@/lib/services/queue/jobQueue";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        include: { files: true },
      },
    },
  });

  if (!doc) {
    return NextResponse.json({ error: "Document introuvable" }, { status: 404 });
  }

  const isOwner = doc.ownerId === user.id;
  const isAdmin = user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  if (doc.status === "WITHDRAWN") {
    return NextResponse.json(
      { error: "Impossible d'ajouter une version sur un document retiré." },
      { status: 400 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const changelog = (formData.get("changelog") as string) || "Nouvelle version déposée.";

  if (!file) {
    return NextResponse.json({ error: "Aucun fichier transmis." }, { status: 400 });
  }

  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json(
      { error: "Le fichier doit impérativement être au format PDF." },
      { status: 400 }
    );
  }

  const settings = await getPlatformSettings();
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!isValidPdfBuffer(buffer)) {
    return NextResponse.json(
      { error: "Le fichier fourni n'est pas un document PDF valide (%PDF- manquant)." },
      { status: 400 }
    );
  }

  if (buffer.length > settings.maxFileSizeBytes) {
    return NextResponse.json(
      { error: `Le fichier dépasse la limite autorisée de ${settings.maxFileSizeMb} Mo.` },
      { status: 413 }
    );
  }

  // Quota verification
  const quota = await checkAuthorQuotas(
    user.id,
    buffer.length,
    settings.maxFileSizeBytes,
  );
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason }, { status: 403 });
  }

  // Calculate SHA-256
  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");

  // Check if identical to latest version master
  const latestVersion = doc.versions[0];
  const latestMaster = latestVersion?.files.find((f) => f.role === "MASTER");
  if (latestMaster && latestMaster.sha256 === sha256) {
    return NextResponse.json(
      { error: "Le fichier téléversé est identique à la version actuelle." },
      { status: 400 }
    );
  }

  const newVersionNumber = (latestVersion?.versionNumber || 1) + 1;
  const storageKey = `documents/${doc.permanentIdentifier}/v${newVersionNumber}/master.pdf`;

  // Upload to storage
  const storage = getStorageProvider();
  await storage.putObject({
    storageKey,
    buffer,
    mimeType: "application/pdf",
  });

  // Transaction to update versions and file assets
  const result = await prisma.$transaction(async (tx) => {
    // Unmark existing current versions
    await tx.documentVersion.updateMany({
      where: { documentId: id },
      data: { isCurrent: false },
    });

    // Create new version
    const newVersion = await tx.documentVersion.create({
      data: {
        documentId: id,
        versionNumber: newVersionNumber,
        changelog,
        isCurrent: true,
      },
    });

    // Create FileAsset for MASTER
    const fileAsset = await tx.fileAsset.create({
      data: {
        versionId: newVersion.id,
        role: "MASTER",
        storageKey,
        storageBackend: process.env.CLOUDFLARE_R2_BUCKET ? "CLOUDFLARE_R2" : "VPS_LOCAL",
        sizeBytes: BigInt(buffer.length),
        mimeType: "application/pdf",
        sha256,
      },
    });

    // Create ProcessingJob
    const job = await tx.processingJob.create({
      data: {
        versionId: newVersion.id,
        step: "ALL_PIPELINE",
        status: "QUEUED",
      },
    });

    // Audit Log
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "DOCUMENT_NEW_VERSION",
        entityType: "DOCUMENT_VERSION",
        entityId: newVersion.id,
        metadata: {
          versionNumber: newVersionNumber,
          storageKey,
          sha256,
          changelog,
        },
      },
    });

    return { newVersion, fileAsset, job };
  });

  // Enqueue background processing
  try {
    await enqueueDocumentProcessing({
      versionId: result.newVersion.id,
      documentId: id,
      permanentIdentifier: doc.permanentIdentifier,
    });
  } catch (err) {
    console.warn("Queue publish warning:", err);
  }

  return NextResponse.json({
    success: true,
    message: `Version v${newVersionNumber} créée avec succès. Traitement des dérivés initié.`,
    versionNumber: newVersionNumber,
  });
}
