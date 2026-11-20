import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth/config";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(2).max(250).optional(),
  acronym: z.string().max(30).nullable().optional(),
  city: z.string().max(100).nullable().optional(),
  country: z.string().length(2).optional(),
  websiteUrl: z.string().url().nullable().optional(),
  isVerified: z.boolean().optional(),
  aliases: z.array(z.string()).optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides.", details: parsed.error.format() }, { status: 400 });
    }

    const updated = await prisma.institution.update({
      where: { id },
      data: parsed.data,
    });

    // Also sync document.institutionName if name changed
    if (parsed.data.name) {
      await prisma.document.updateMany({
        where: { institutionId: id },
        data: { institutionName: parsed.data.name },
      });
    }

    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "INSTITUTION_UPDATED",
        entityType: "INSTITUTION" as any,
        entityId: id,
        metadata: { updates: parsed.data },
      },
    }).catch(() => {});

    return NextResponse.json({ success: true, institution: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Erreur de mise à jour." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  const { id } = await params;

  try {
    const inst = await prisma.institution.findUnique({
      where: { id },
      include: { _count: { select: { documents: true } } },
    });

    if (!inst) {
      return NextResponse.json({ error: "Institution introuvable." }, { status: 404 });
    }

    if (inst._count.documents > 0) {
      return NextResponse.json(
        {
          error: `Impossible de supprimer : cette institution est liée à ${inst._count.documents} document(s). Utilisez l'outil de fusion (Merge) pour réaffecter les documents d'abord.`,
        },
        { status: 400 }
      );
    }

    await prisma.institution.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "INSTITUTION_DELETED",
        entityType: "INSTITUTION" as any,
        entityId: id,
        metadata: { name: inst.name },
      },
    }).catch(() => {});

    return NextResponse.json({ success: true, message: "Institution supprimée avec succès." });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Erreur lors de la suppression." }, { status: 500 });
  }
}
