import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const draft = await prisma.document.findFirst({
    where: {
      ownerId: session.user.id,
      status: "DRAFT",
    },
    orderBy: { updatedAt: "desc" },
    include: {
      contributors: true,
    },
  });

  return NextResponse.json({ draft });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = session.user.id;
  const body = await req.json();
  const {
    title,
    abstract,
    type,
    language,
    publicationYear,
    accessLevel,
    license,
  } = body;

  const existingDraft = await prisma.document.findFirst({
    where: {
      ownerId: userId,
      status: "DRAFT",
    },
  });

  if (existingDraft) {
    const updated = await prisma.document.update({
      where: { id: existingDraft.id },
      data: {
        title: title || existingDraft.title,
        abstract: abstract || existingDraft.abstract,
        type: type || existingDraft.type,
        language: language || existingDraft.language,
        publicationYear: publicationYear
          ? parseInt(publicationYear, 10)
          : existingDraft.publicationYear,
        accessLevel: accessLevel || existingDraft.accessLevel,
        license: license || existingDraft.license,
      },
    });
    return NextResponse.json({ success: true, draftId: updated.id });
  }

  const slug = `draft-${Date.now()}`;
  const permanentIdentifier = `draft-${Date.now()}`;

  const created = await prisma.document.create({
    data: {
      slug,
      permanentIdentifier,
      title: title || "Brouillon sans titre",
      abstract: abstract || "Brouillon en cours de rédaction",
      type: type || "OTHER_INTELLECTUAL",
      language: language || "fr",
      publicationYear: publicationYear
        ? parseInt(publicationYear, 10)
        : new Date().getFullYear(),
      accessLevel: accessLevel || "OPEN_ACCESS",
      license: license || "CC_BY",
      status: "DRAFT",
      ownerId: userId,
    },
  });

  return NextResponse.json({ success: true, draftId: created.id });
}
