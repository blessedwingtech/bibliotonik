import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { z } from "zod";

const moderationSchema = z.object({
  status: z.enum(["PENDING", "INVESTIGATING", "RESOLVED_MAINTAINED", "RESOLVED_WITHDRAWN", "DISMISSED"]),
  moderatorNote: z.string().optional(),
  withdrawDocument: z.boolean().optional(),
  withdrawnReason: z.string().optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  const user = session?.user;
  if (!user?.id || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès réservé aux administrateurs" }, { status: 403 });
  }

  const { id } = await params;
  const report = await prisma.report.findUnique({
    where: { id },
    include: { document: true },
  });

  if (!report) {
    return NextResponse.json({ error: "Signalement introuvable" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = moderationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides", details: parsed.error.format() },
      { status: 400 }
    );
  }

  const { status, moderatorNote, withdrawDocument, withdrawnReason } = parsed.data;

  // Execute in transaction
  await prisma.$transaction(async (tx) => {
    // Update Report
    await tx.report.update({
      where: { id },
      data: {
        status,
        moderatorNote: moderatorNote || undefined,
        resolvedById: user.id,
        resolvedAt: new Date(),
      },
    });

    // If decision requires withdrawing the document
    if (withdrawDocument && report.documentId) {
      await tx.document.update({
        where: { id: report.documentId },
        data: {
          status: "WITHDRAWN",
          withdrawnReason:
            withdrawnReason || `Document retiré suite au signalement ${report.id} pour motif : ${report.reason}`,
        },
      });
    }

    // Audit log
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "ADMIN_REPORT_MODERATION",
        entityType: "REPORT",
        entityId: id,
        metadata: {
          newStatus: status,
          moderatorNote,
          withdrawnDocument: Boolean(withdrawDocument),
          documentId: report.documentId,
        },
      },
    });
  });

  return NextResponse.json({ success: true, message: "Signalement mis à jour avec succès." });
}
