import React from "react";
import prisma from "@/lib/db";
import { getPlatformSettings } from "@/lib/services/settings/platformSettings";
import { Badge } from "@/components/ui/Badge";
import {
  ShieldCheck,
  HardDrive,
  FileText,
  Building,
  Scale,
  Cpu,
  Layers,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Transparence & Statistiques publiques — BiblioTonik",
  description:
    "Données ouvertes, métriques de préservation et engagements éthiques de la plateforme.",
};

export default async function TransparencePage() {
  let publishedCount = 0;
  let files: { sizeBytes: bigint; pageCount: number | null }[] = [];
  let typeCounts: { type: string; _count: { id: number } }[] = [];
  let institutionCount = 0;

  try {
    const settings = await getPlatformSettings();
    const docSeedFilter = settings.showSeedData ? {} : { isSeed: false };
    [publishedCount, files, typeCounts, institutionCount] = await Promise.all([
      prisma.document.count({ where: { status: "PUBLISHED", ...docSeedFilter } }),
      prisma.fileAsset.findMany({
        where: {
          role: "MASTER",
          ...(settings.showSeedData ? {} : { version: { document: { isSeed: false } } }),
        },
        select: { sizeBytes: true, pageCount: true },
      }),
      prisma.document.groupBy({
        by: ["type"],
        where: { status: "PUBLISHED", ...docSeedFilter },
        _count: { id: true },
      }),
      prisma.institution.count(),
    ]);
  } catch (err) {
    console.warn("[TransparencePage] DB unavailable, showing fallback metrics:", err);
  }

  const totalMasterBytes = files.reduce((acc, f) => acc + f.sizeBytes, BigInt(0));
  const totalMasterMb = (Number(totalMasterBytes) / (1024 * 1024)).toFixed(1);
  const totalPages = files.reduce((acc, f) => acc + (f.pageCount || 0), 0);

  const typeLabels: Record<string, string> = {
    THESIS_DISSERTATION: "Thèses & Mémoires universitaires",
    BOOK_ESSAY: "Livres, Essais & Monographies",
    ARTICLE_PAPER: "Articles & Communications scientifiques",
    REPORT_STUDY: "Rapports techniques & Études institutionnelles",
    HISTORICAL_ARCHIVE: "Archives & Documents historiques",
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
          Transparence & Métriques de Préservation
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          BiblioTonik publie en toute transparence ses indicateurs d&apos;activité, ses choix d&apos;infrastructure et ses garanties de gouvernance ouverte.
        </p>
      </div>

      {/* Live Numbers */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
          <FileText className="w-6 h-6 text-primary-700 mx-auto mb-2" />
          <p className="text-3xl font-bold text-slate-900">{publishedCount}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Écrits préservés</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
          <Layers className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <p className="text-3xl font-bold text-slate-900">{totalPages || "—"}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Pages numérisées & indexées</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
          <HardDrive className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <p className="text-3xl font-bold text-slate-900">{totalMasterMb} Mo</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Volume d&apos;archives conservé</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-center">
          <Building className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <p className="text-3xl font-bold text-slate-900">{institutionCount || 1}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Institutions d&apos;affiliation</p>
        </div>
      </div>

      {/* Typology Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900">
          Répartition des fonds documentaires
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {typeCounts.map((tc) => (
            <div
              key={tc.type}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200"
            >
              <span className="text-xs font-semibold text-slate-800">
                {typeLabels[tc.type] || tc.type}
              </span>
              <span className="text-sm font-bold text-primary-700 font-mono">
                {tc._count.id}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Guarantees and Principles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-primary-700" />
            <h3 className="font-serif font-bold text-slate-900">
              Immuabilité du fichier Master
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Chaque PDF déposé est sanctuarisé avec son empreinte cryptographique SHA-256. Aucune modification n&apos;est jamais appliquée sur le master original. Les versions ultérieures ou les dérivés de consultation sont créés sous forme d&apos;artefacts distincts.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary-700" />
            <h3 className="font-serif font-bold text-slate-900">
              Souveraineté & Logiciel Libre
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            BiblioTonik repose sur une pile technologique 100% libre et permissive (Tesseract, OCRmyPDF, qpdf, Next.js, PostgreSQL). L&apos;ensemble de nos protocoles d&apos;échange respecte les standards ouverts du Web sémantique (OAI-PMH 2.0, Dublin Core, Highwire Press).
          </p>
        </div>
      </div>
    </div>
  );
}
