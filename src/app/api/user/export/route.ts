import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const userId = session.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      institution: true,
      discipline: true,
      biography: true,
      orcid: true,
      createdAt: true,
      updatedAt: true,
      documents: {
        select: {
          id: true,
          permanentIdentifier: true,
          slug: true,
          type: true,
          title: true,
          abstract: true,
          publicationYear: true,
          accessLevel: true,
          license: true,
          status: true,
          createdAt: true,
        },
      },
      auditLogs: {
        select: {
          action: true,
          entityType: true,
          entityId: true,
          createdAt: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Utilisateur introuvable" },
      { status: 404 },
    );
  }

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    platform: "BiblioTonik",
    userData: user,
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="bibliotonik-export-${user.id}.json"`,
    },
  });
}
