import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth/config";
import { z } from "zod";

const mergeSchema = z.object({
  sourceId: z.string().min(1),
  targetId: z.string().min(1),
});

/**
 * POST /api/admin/institutions/merge
 * Admin tool to merge duplicates, typos or variants into a canonical institution.
 * 1. Reassigns all documents to target.
 * 2. Adds source name and source aliases to target aliases.
 * 3. Safely deletes source institution.
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = mergeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Paramètres de fusion invalides." }, { status: 400 });
    }

    const { sourceId, targetId } = parsed.data;

    if (sourceId === targetId) {
      return NextResponse.json(
        { error: "L'institution source et l'institution cible doivent être différentes." },
        { status: 400 }
      );
    }

    const [source, target] = await Promise.all([
      prisma.institution.findUnique({
        where: { id: sourceId },
        include: { _count: { select: { documents: true } } },
      }),
      prisma.institution.findUnique({
        where: { id: targetId },
        include: { _count: { select: { documents: true } } },
      }),
    ]);

    if (!source || !target) {
      return NextResponse.json({ error: "Institution source ou cible introuvable." }, { status: 404 });
    }

    // Compute updated aliases for target
    const currentAliases = new Set(target.aliases || []);
    currentAliases.add(source.name);
    if (source.acronym) currentAliases.add(source.acronym);
    (source.aliases || []).forEach((a) => currentAliases.add(a));
    // Remove target's own name from aliases if accidentally present
    currentAliases.delete(target.name);

    // Perform atomic transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Reassign all documents
      const updatedDocs = await tx.document.updateMany({
        where: { institutionId: sourceId },
        data: {
          institutionId: targetId,
          institutionName: target.name,
        },
      });

      // 2. Also update documents that matched by name string if any
      await tx.document.updateMany({
        where: {
          institutionId: null,
          institutionName: source.name,
        },
        data: {
          institutionId: targetId,
          institutionName: target.name,
        },
      });

      // 3. Update target aliases
      const updatedTarget = await tx.institution.update({
        where: { id: targetId },
        data: {
          aliases: Array.from(currentAliases),
        },
      });

      // 4. Delete source institution
      await tx.institution.delete({
        where: { id: sourceId },
      });

      // 5. Audit Log
      await tx.auditLog.create({
        data: {
          actorId: session.user.id,
          action: "INSTITUTION_MERGED",
          entityType: "INSTITUTION" as any,
          entityId: targetId,
          metadata: {
            mergedSourceId: sourceId,
            mergedSourceName: source.name,
            targetName: target.name,
            reassignedDocumentsCount: updatedDocs.count,
            newAliases: Array.from(currentAliases),
          },
        },
      });

      return {
        reassignedCount: updatedDocs.count,
        target: updatedTarget,
      };
    });

    return NextResponse.json({
      success: true,
      message: `Fusion réussie : "${source.name}" a été fusionné dans "${target.name}". ${result.reassignedCount} document(s) réaffecté(s).`,
      target: result.target,
    });
  } catch (err: any) {
    console.error("[API Admin Institutions Merge Error]:", err);
    return NextResponse.json(
      { error: err.message || "Erreur lors de la fusion des institutions." },
      { status: 500 }
    );
  }
}
