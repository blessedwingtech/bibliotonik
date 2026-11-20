import React from "react";
import prisma from "@/lib/db";
import { InstitutionsModerationClient, AdminInstitution } from "./InstitutionsModerationClient";

export const metadata = {
  title: "Gestion des Universités & Institutions — Administration BiblioTonik",
};

export default async function AdminInstitutionsPage() {
  let institutions: AdminInstitution[] = [];

  try {
    const list = await prisma.institution.findMany({
      include: {
        _count: {
          select: { documents: true },
        },
      },
      orderBy: [{ isVerified: "asc" }, { name: "asc" }],
    });

    institutions = list.map((item) => ({
      id: item.id,
      name: item.name,
      acronym: item.acronym,
      city: item.city,
      country: item.country,
      websiteUrl: item.websiteUrl,
      isVerified: item.isVerified,
      aliases: item.aliases || [],
      documentCount: item._count.documents,
      createdAt: item.createdAt.toISOString(),
    }));
  } catch (err) {
    console.warn("[AdminInstitutionsPage] DB error:", err);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <InstitutionsModerationClient initialInstitutions={institutions} />
    </div>
  );
}
