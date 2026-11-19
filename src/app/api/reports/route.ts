import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { z } from "zod";

const reportSchema = z.object({
  documentId: z.string().min(1),
  reason: z.enum([
    "COPYRIGHT_INFRINGEMENT",
    "PRIVACY_VIOLATION",
    "DEFAMATION_ILLEGAL",
    "SPAM_MISLEADING",
    "OTHER",
  ]),
  details: z
    .string()
    .min(
      10,
      "Veuillez fournir une description détaillée d'au moins 10 caractères.",
    ),
  reporterEmail: z
    .string()
    .email("Adresse email valide requise pour le suivi du signalement."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = reportSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 },
      );
    }

    const { documentId, reason, details, reporterEmail } = result.data;

    // Verify document exists
    const document = await prisma.document.findFirst({
      where: {
        OR: [{ id: documentId }, { permanentIdentifier: documentId }],
      },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Document introuvable." },
        { status: 404 },
      );
    }

    // Create Report
    const report = await prisma.report.create({
      data: {
        documentId: document.id,
        reason,
        details,
        reporterEmail,
        status: "PENDING",
      },
    });

    // Record AuditLog
    await prisma.auditLog.create({
      data: {
        action: "REPORT_FILED",
        entityType: "REPORT",
        entityId: report.id,
        metadata: {
          documentId: document.id,
          permanentIdentifier: document.permanentIdentifier,
          reason,
        },
      },
    });

    return NextResponse.json({
      success: true,
      reportId: report.id,
      message:
        "Votre signalement a été enregistré. Un accusé de réception a été généré.",
    });
  } catch (err: any) {
    console.error("[Report API Error]:", err);
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement du signalement." },
      { status: 500 },
    );
  }
}
