import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";

const reviewSchema = z.object({
  status: z.enum(["PUBLISHED", "WITHDRAWN"]),
  withdrawnReason: z.string().max(500).optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user?.id || (role !== "ADMIN" && role !== "MODERATOR")) {
    return NextResponse.json(
      { error: "Accès réservé aux modérateurs et administrateurs." },
      { status: 403 },
    );
  }

  const { id } = await params;
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc) {
    return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Statut invalide.", details: parsed.error.format() },
      { status: 400 },
    );
  }

  const { status, withdrawnReason } = parsed.data;

  const updated = await prisma.$transaction(async (tx) => {
    const updatedDoc = await tx.document.update({
      where: { id },
      data: {
        status,
        withdrawnReason:
          status === "WITHDRAWN"
            ? withdrawnReason || "Non approuvé lors du contrôle du premier dépôt."
            : null,
      },
    });

    if (status === "PUBLISHED") {
      await tx.user.update({
        where: { id: doc.ownerId },
        data: { firstDepositApproved: true },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: session.user.id,
        action:
          status === "PUBLISHED"
            ? "ADMIN_FIRST_DEPOSIT_APPROVED"
            : "ADMIN_DOCUMENT_WITHDRAWN",
        entityType: "DOCUMENT",
        entityId: id,
        metadata: {
          previousStatus: doc.status,
          newStatus: status,
          withdrawnReason,
        },
      },
    });

    return updatedDoc;
  });

  return NextResponse.json({
    success: true,
    document: { id: updated.id, status: updated.status },
  });
}
