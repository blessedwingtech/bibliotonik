import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth/config";
import { z } from "zod";

function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * GET /api/institutions
 * Public list of institutions with document count and alias lookup
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const all = searchParams.get("all") === "true"; // Include unverified if requested

  try {
    const institutions = await prisma.institution.findMany({
      where: all ? {} : { isVerified: true },
      include: {
        _count: {
          select: { documents: { where: { status: "PUBLISHED" } } },
        },
      },
      orderBy: [{ name: "asc" }],
    });

    // Format response
    let items = institutions.map((inst) => ({
      id: inst.id,
      name: inst.name,
      acronym: inst.acronym,
      city: inst.city,
      country: inst.country,
      websiteUrl: inst.websiteUrl,
      isVerified: inst.isVerified,
      aliases: inst.aliases,
      documentCount: inst._count.documents,
    }));

    // Filter by query (matches name, acronym, or any alias)
    if (q) {
      const normQ = normalizeString(q);
      items = items.filter(
        (inst) =>
          normalizeString(inst.name).includes(normQ) ||
          (inst.acronym && normalizeString(inst.acronym).includes(normQ)) ||
          inst.aliases.some((alias) => normalizeString(alias).includes(normQ))
      );
    }

    return NextResponse.json({ institutions: items });
  } catch (err: any) {
    console.warn("[API Institutions GET] DB error:", err);
    return NextResponse.json({ institutions: [] });
  }
}

const createSchema = z.object({
  name: z.string().min(3).max(250),
  acronym: z.string().max(30).optional(),
  city: z.string().max(100).optional(),
  country: z.string().length(2).default("HT"),
});

/**
 * POST /api/institutions
 * Suggest or register a new institution
 * Includes automatic deduplication against existing names and aliases
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Vous devez être connecté pour suggérer une institution." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Données invalides.", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { name, acronym, city, country } = parsed.data;
    const cleanName = name.trim();
    const normCleanName = normalizeString(cleanName);

    // Check all existing institutions to prevent near-duplicates or aliases
    const allExisting = await prisma.institution.findMany();

    const matchedExisting = allExisting.find((inst) => {
      if (normalizeString(inst.name) === normCleanName) return true;
      if (inst.acronym && normalizeString(inst.acronym) === normCleanName) return true;
      if (inst.aliases.some((alias) => normalizeString(alias) === normCleanName)) return true;
      return false;
    });

    if (matchedExisting) {
      // Return existing canonical institution to prevent duplicate!
      return NextResponse.json({
        existing: true,
        institution: matchedExisting,
        message: `L'institution correspondante existe déjà sous le nom officiel : "${matchedExisting.name}".`,
      });
    }

    const isAdmin = session.user.role === "ADMIN";

    const newInst = await prisma.institution.create({
      data: {
        name: cleanName,
        acronym: acronym ? acronym.trim().toUpperCase() : null,
        city: city ? city.trim() : null,
        country: country.toUpperCase(),
        isVerified: isAdmin, // Admins auto-verify, author suggestions are marked false for admin review
        aliases: acronym ? [acronym.trim().toUpperCase()] : [],
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "INSTITUTION_CREATED",
        entityType: "INSTITUTION" as any,
        entityId: newInst.id,
        metadata: {
          name: newInst.name,
          isVerified: newInst.isVerified,
          suggestedBy: session.user.email,
        },
      },
    }).catch(() => {});

    return NextResponse.json({
      existing: false,
      institution: newInst,
      message: isAdmin
        ? "Institution enregistrée et validée."
        : "Nouvelle institution ajoutée au catalogue (en attente de validation par les modérateurs).",
    });
  } catch (err: any) {
    console.error("[API Institutions POST Error]:", err);
    return NextResponse.json(
      { error: err.message || "Erreur lors de l'enregistrement de l'institution." },
      { status: 500 }
    );
  }
}
