import React from "react";
import prisma from "@/lib/db";
import { InstitutionsClient, InstitutionItem } from "./InstitutionsClient";

export const metadata = {
  title: "Institutions d'enseignement et de recherche — BiblioTonik",
  description:
    "Parcourez la production académique, les mémoires et thèses classés par université, faculté ou centre de recherche.",
};

const FALLBACK_INSTITUTIONS: InstitutionItem[] = [
  {
    id: "inst-ueh",
    name: "Université d'État d'Haïti (UEH)",
    acronym: "UEH",
    city: "Port-au-Prince",
    country: "HT",
    isVerified: true,
    aliases: ["FDSE", "FASV", "FAMV", "FMP", "ENS", "IERAH", "FDS"],
    documentCount: 6,
  },
  {
    id: "inst-uniq",
    name: "Université Quisqueya (UniQ)",
    acronym: "UniQ",
    city: "Port-au-Prince",
    country: "HT",
    isVerified: true,
    aliases: ["Sciences", "Agro", "Juridiques", "Médicales"],
    documentCount: 3,
  },
  {
    id: "inst-ctpea",
    name: "Centre de Techniques de Planification et d'Économie Appliquée (CTPEA)",
    acronym: "CTPEA",
    city: "Port-au-Prince",
    country: "HT",
    isVerified: true,
    aliases: ["Économie", "Statistiques"],
    documentCount: 2,
  },
  {
    id: "inst-undh",
    name: "Université Notre Dame d'Haïti (UNDH)",
    acronym: "UNDH",
    city: "Port-au-Prince / Cayes / Cap-Haïtien",
    country: "HT",
    isVerified: true,
    aliases: ["Sciences de la Santé", "Gestion"],
    documentCount: 1,
  },
  {
    id: "inst-anh",
    name: "Archives Nationales d'Haïti (ANH)",
    acronym: "ANH",
    city: "Port-au-Prince",
    country: "HT",
    isVerified: true,
    aliases: ["Manuscrits historiques", "Traités"],
    documentCount: 2,
  },
  {
    id: "inst-lnsp",
    name: "Laboratoire National de Santé Publique (LNSP)",
    acronym: "LNSP",
    city: "Port-au-Prince",
    country: "HT",
    isVerified: true,
    aliases: ["Santé Publique", "Épidémiologie"],
    documentCount: 1,
  },
];

export default async function InstitutionsPage() {
  let institutions: InstitutionItem[] = [];

  try {
    const dbInstitutions = await prisma.institution.findMany({
      include: {
        _count: {
          select: { documents: { where: { status: "PUBLISHED" } } },
        },
      },
      orderBy: [{ name: "asc" }],
    });

    if (dbInstitutions.length > 0) {
      institutions = dbInstitutions.map((inst) => ({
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
    } else {
      institutions = FALLBACK_INSTITUTIONS;
    }
  } catch (err) {
    console.warn("[InstitutionsPage] DB error, using fallback institutions list:", err);
    institutions = FALLBACK_INSTITUTIONS;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Institutions d&apos;enseignement et de recherche
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Parcourez la production académique par université, faculté ou organisme partenaire.
        </p>
      </div>

      <InstitutionsClient initialInstitutions={institutions} />
    </div>
  );
}
