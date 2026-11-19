import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import prisma from "@/lib/db";
import { getUserQuotaUsage } from "@/lib/services/quotas/quotaService";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  FileText,
  Upload,
  Eye,
  Download,
  Quote,
  HardDrive,
  Clock,
  ExternalLink,
  Edit,
  History,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

export const metadata = {
  title: "Mes dépôts académiques — Espace Auteur",
  description: "Gérez vos publications, versions et statistiques sur BiblioTonik.",
};

export default async function MesDocumentsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/connexion?callbackUrl=/mes-documents");
  }

  const userId = session.user.id;

  const [documents, quotaStats] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: userId },
      include: {
        versions: {
          orderBy: { versionNumber: "desc" },
          take: 1,
          include: { files: true },
        },
        stats: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    getUserQuotaUsage(userId),
  ]);

  // Compute aggregated engagement stats
  const totalViews = documents.reduce(
    (acc, doc) => acc + doc.stats.reduce((sAcc, s) => sAcc + s.viewsCount, 0),
    0
  );
  const totalDownloads = documents.reduce(
    (acc, doc) => acc + doc.stats.reduce((sAcc, s) => sAcc + s.downloadsCount, 0),
    0
  );
  const totalCitations = documents.reduce(
    (acc, doc) => acc + doc.stats.reduce((sAcc, s) => sAcc + s.citationsCount, 0),
    0
  );
  const publishedCount = documents.filter((d) => d.status === "PUBLISHED").length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Espace Auteur
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gérez vos dépôts, suivez l&apos;impact de vos travaux et déposez de nouvelles versions.
          </p>
        </div>
        <div>
          <Link href="/depot">
            <Button variant="primary" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Déposer un nouvel écrit
            </Button>
          </Link>
        </div>
      </div>

      {/* Quota & Capacity Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-primary-700" />
              Stockage utilisé ({quotaStats.usedMb} Mo / {quotaStats.maxMb} Mo)
            </span>
            <span className="text-xs font-bold text-slate-900">{quotaStats.percentage}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-2.5 rounded-full transition-all duration-300 ${
                quotaStats.percentage > 85 ? "bg-red-500" : "bg-primary-700"
              }`}
              style={{ width: `${quotaStats.percentage}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Plafond gratuit de 400 Mo par auteur.{" "}
            <a
              href={quotaStats.payHubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-700 font-medium underline inline-flex items-center gap-0.5"
            >
              Étendre mon quota sur le Hub
              <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary-700" />
              Dépôts cette semaine ({quotaStats.weeklyDepositsCount} / {quotaStats.maxWeeklyDeposits})
            </span>
            <span className="text-xs text-slate-500">Fenêtre glissante de 7 jours</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-2.5 rounded-full bg-primary-700 transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  (quotaStats.weeklyDepositsCount / quotaStats.maxWeeklyDeposits) * 100
                )}%`,
              }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Limite anti-abus pour garantir l&apos;équité des ressources serveur.
          </p>
        </div>
      </div>

      {/* Global Impact Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Écrits publiés</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{publishedCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-blue-600" /> Vues totales
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalViews}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Download className="w-3.5 h-3.5 text-emerald-600" /> Téléchargements
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalDownloads}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Quote className="w-3.5 h-3.5 text-purple-600" /> Citations copiées
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalCitations}</p>
        </div>
      </div>

      {/* Documents List */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">
            Tous mes écrits ({documents.length})
          </h2>
        </div>

        {documents.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <div className="max-w-md mx-auto">
              <p className="text-base font-semibold text-slate-700">
                Vous n&apos;avez encore déposé aucun travail
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Partagez votre thèse, mémoire, article ou rapport technique avec la communauté des chercheurs haïtiens et caribéens.
              </p>
            </div>
            <div>
              <Link href="/depot">
                <Button variant="primary" size="sm">
                  Commencer un premier dépôt
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {documents.map((doc) => {
              const latestVersion = doc.versions[0];
              const docViews = doc.stats.reduce((acc, s) => acc + s.viewsCount, 0);
              const docDownloads = doc.stats.reduce((acc, s) => acc + s.downloadsCount, 0);

              return (
                <div key={doc.id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">{doc.type}</Badge>
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {doc.permanentIdentifier}
                        </span>

                        {doc.status === "PUBLISHED" && (
                          <Badge variant="success">Publié</Badge>
                        )}
                        {doc.status === "PENDING_REVIEW" && (
                          <Badge variant="warning">Traitement en cours</Badge>
                        )}
                        {doc.status === "FLAGGED" && (
                          <Badge variant="warning">Signalé</Badge>
                        )}
                        {doc.status === "DRAFT" && (
                          <Badge variant="neutral">Brouillon</Badge>
                        )}
                        {doc.status === "WITHDRAWN" && (
                          <Badge variant="danger">Notice retirée</Badge>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-slate-900 leading-snug">
                        {doc.status === "PUBLISHED" ? (
                          <Link
                            href={`/documents/${doc.slug || doc.permanentIdentifier}`}
                            className="hover:text-primary-700 transition-colors"
                          >
                            {doc.title}
                          </Link>
                        ) : (
                          doc.title
                        )}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span>Année : {doc.publicationYear}</span>
                        {latestVersion && (
                          <span>Version : v{latestVersion.versionNumber}</span>
                        )}
                        {doc.status === "PUBLISHED" && (
                          <>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" /> {docViews} vues
                            </span>
                            <span className="flex items-center gap-1">
                              <Download className="w-3.5 h-3.5" /> {docDownloads} téléchargements
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0">
                      {doc.status === "PUBLISHED" && (
                        <>
                          <Link href={`/documents/${doc.slug || doc.permanentIdentifier}`}>
                            <Button variant="outline" size="sm" className="text-xs">
                              Consulter
                            </Button>
                          </Link>
                          <Link href={`/mes-documents/${doc.id}/modifier`}>
                            <Button variant="outline" size="sm" className="text-xs flex items-center gap-1">
                              <Edit className="w-3.5 h-3.5" />
                              Modifier
                            </Button>
                          </Link>
                          <Link href={`/mes-documents/${doc.id}/nouvelle-version`}>
                            <Button variant="secondary" size="sm" className="text-xs flex items-center gap-1">
                              <History className="w-3.5 h-3.5" />
                              Nouvelle version
                            </Button>
                          </Link>
                        </>
                      )}

                      {doc.status === "DRAFT" && (
                        <Link href={`/depot?draftId=${doc.id}`}>
                          <Button variant="primary" size="sm" className="text-xs">
                            Reprendre le dépôt
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
