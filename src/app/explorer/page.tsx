import React from "react";
import Link from "next/link";
import prisma from "@/lib/db";
import { getPlatformSettings } from "@/lib/services/settings/platformSettings";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BookOpen, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explorer le fonds documentaire",
  description:
    "Découvrez les thèses, mémoires, livres, rapports et archives historiques déposés en accès libre sur BiblioTonik.",
  alternates: {
    canonical: "/explorer",
  },
};

export default async function ExplorePage() {
  let documents: any[] = [];
  try {
    const settings = await getPlatformSettings();
    documents = await prisma.document.findMany({
      where: {
        status: "PUBLISHED",
        ...(settings.showSeedData ? {} : { isSeed: false }),
      },
      orderBy: { createdAt: "desc" },
      take: 24,
      include: {
        contributors: { orderBy: { order: "asc" } },
      },
    });
  } catch (err) {
    console.warn("[ExplorePage] Database unavailable, showing empty state:", err);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Explorer le fonds documentaire
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Découvrez les thèses, livres, archives et rapports déposés en accès
            libre.
          </p>
        </div>
        <Link
          href="/recherche"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand-900 bg-brand-50 border border-brand-200 rounded hover:bg-brand-100 transition-colors"
        >
          <span>Recherche avancée</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded p-8 space-y-3">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="font-serif font-bold text-base text-slate-800">
            Le catalogue s&apos;enrichit prochainement
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Soyez parmi les premiers auteurs à déposer et pérenniser vos travaux
            de recherche.
          </p>
          <div className="pt-2">
            <Link
              href="/depot"
              className="inline-flex px-4 py-2 bg-brand-900 text-white rounded text-xs font-medium"
            >
              Déposer un document
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc) => (
            <Card
              key={doc.id}
              className="flex flex-col justify-between p-5 space-y-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <Badge variant="default">{doc.type}</Badge>
                  <Badge variant="neutral">{doc.publicationYear}</Badge>
                </div>
                <h3 className="font-serif font-bold text-base text-slate-950 hover:text-brand-900 transition-colors leading-snug">
                  <Link
                    href={`/documents/${doc.slug || doc.permanentIdentifier}`}
                  >
                    {doc.title}
                  </Link>
                </h3>
                <p className="text-xs text-slate-600 font-medium">
                  {doc.contributors && doc.contributors.length > 0
                    ? doc.contributors.map((c: any) => c.name).join(", ")
                    : "Auteur"}
                  {doc.institutionName ? ` — ${doc.institutionName}` : ""}
                </p>
                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {doc.abstract}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-mono text-[10px] text-slate-400">
                  {doc.permanentIdentifier}
                </span>
                <Link
                  href={`/documents/${doc.slug || doc.permanentIdentifier}`}
                  className="font-semibold text-brand-900 hover:underline inline-flex items-center gap-1"
                >
                  <span>Consulter</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
