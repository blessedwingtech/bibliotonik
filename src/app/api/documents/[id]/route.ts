import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(5).max(500).optional(),
  abstract: z.string().min(20).optional(),
  language: z.string().min(2).max(5).optional(),
  publicationYear: z.number().int().min(1804).max(new Date().getFullYear()).optional(),
  institutionName: z.string().nullable().optional(),
  defenseInstitution: z.string().nullable().optional(),
  accessLevel: z.enum(["OPEN_ACCESS", "ONLINE_READING_ONLY", "PREVIEW_ONLY", "METADATA_ONLY_EMBARGO"]).optional(),
  status: z.enum(["PUBLISHED", "WITHDRAWN"]).optional(),
  withdrawnReason: z.string().optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
    include: {
      contributors: { orderBy: { order: "asc" } },
      subjects: { include: { subject: true } },
      versions: { orderBy: { versionNumber: "desc" } },
    },
  });

  if (!doc) {
    return NextResponse.json({ error: "Document introuvable" }, { status: 404 });
  }

  const isOwner = doc.ownerId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  return NextResponse.json({ document: doc });
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
  });

  if (!doc) {
    return NextResponse.json({ error: "Document introuvable" }, { status: 404 });
  }

  const isOwner = doc.ownerId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides", details: parsed.error.format() },
      { status: 400 }
    );
  }

  const dataToUpdate: any = {};
  if (parsed.data.title !== undefined) dataToUpdate.title = parsed.data.title;
  if (parsed.data.abstract !== undefined) dataToUpdate.abstract = parsed.data.abstract;
  if (parsed.data.language !== undefined) dataToUpdate.language = parsed.data.language;
  if (parsed.data.publicationYear !== undefined) dataToUpdate.publicationYear = parsed.data.publicationYear;
  if (parsed.data.institutionName !== undefined) dataToUpdate.institutionName = parsed.data.institutionName;
  if (parsed.data.defenseInstitution !== undefined) dataToUpdate.defenseInstitution = parsed.data.defenseInstitution;
  if (parsed.data.accessLevel !== undefined) dataToUpdate.accessLevel = parsed.data.accessLevel;

  // Withdrawal logic
  if (parsed.data.status === "WITHDRAWN") {
    dataToUpdate.status = "WITHDRAWN";
    dataToUpdate.withdrawnReason = parsed.data.withdrawnReason || "Retiré à la demande de l'auteur.";
  }

  const updated = await prisma.document.update({
    where: { id },
    data: dataToUpdate,
  });

  // Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: session.user.id,
      action: parsed.data.status === "WITHDRAWN" ? "DOCUMENT_WITHDRAW" : "DOCUMENT_UPDATE_METADATA",
      entityType: "DOCUMENT",
      entityId: id,
      metadata: {
        fieldsUpdated: Object.keys(dataToUpdate),
        withdrawnReason: parsed.data.withdrawnReason,
      },
    },
  });

  return NextResponse.json({ success: true, document: updated });
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
  });

  if (!doc) {
    return NextResponse.json({ error: "Document introuvable" }, { status: 404 });
  }

  const isOwner = doc.ownerId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  // Only DRAFT documents can be permanently deleted.
  // Published documents must use the tombstone withdrawal mechanism to preserve academic citations.
  if (doc.status !== "DRAFT" && !isAdmin) {
    return NextResponse.json(
      {
        error:
          "Un document publié ne peut pas être supprimé physiquement pour préserver l'intégrité des citations. Veuillez utiliser la procédure de retrait (notice conservée).",
      },
      { status: 400 }
    );
  }

  await prisma.document.delete({
    where: { id },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.user.id,
      action: "DOCUMENT_DELETE_DRAFT",
      entityType: "DOCUMENT",
      entityId: id,
    },
  });

  return NextResponse.json({ success: true, message: "Brouillon supprimé." });
}
