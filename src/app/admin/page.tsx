import React from "react";
import Link from "next/link";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/Badge";
import { getPlatformSettings } from "@/lib/services/settings/platformSettings";
import { AdminDashboardControls } from "./AdminDashboardControls";
import {
  FileText,
  Users,
  HardDrive,
  Flag,
  ArrowUpRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [
    totalDocs,
    publishedDocs,
    draftDocs,
    pendingDocsCount,
    totalUsers,
    pendingReports,
    files,
    recentDocs,
    pendingReviewDocs,
    settings,
  ] = await Promise.all([
    prisma.document.count(),
    prisma.document.count({ where: { status: "PUBLISHED" } }),
    prisma.document.count({ where: { status: "DRAFT" } }),
    prisma.document.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.user.count(),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.fileAsset.findMany({ select: { sizeBytes: true } }),
    prisma.document.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        owner: { select: { name: true, email: true } },
      },
    }),
    prisma.document.findMany({
      where: { status: "PENDING_REVIEW" },
      orderBy: { createdAt: "asc" },
      take: 20,
      include: {
        owner: { select: { name: true, email: true } },
      },
    }),
    getPlatformSettings(),
  ]);

  const totalStorageBytes = files.reduce(
    (acc, f) => acc + f.sizeBytes,
    BigInt(0),
  );
  const totalStorageMb = (Number(totalStorageBytes) / (1024 * 1024)).toFixed(1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-serif text-slate-900">
          Vue d&apos;ensemble du dépôt
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Statistiques opérationnelles et état de santé de BiblioTonik.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Publications
            </span>
            <FileText className="w-5 h-5 text-primary-700" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {publishedDocs}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Sur {totalDocs} documents totaux ({draftDocs} brouillons,{" "}
            {pendingDocsCount} en examen)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Auteurs inscrits
            </span>
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">{totalUsers}</p>
          <p className="text-xs text-slate-500 mt-1">
            Comptes chercheurs et institutions
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Volume de stockage
            </span>
            <HardDrive className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {totalStorageMb} Mo
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {files.length} fichiers préservés (masters + dérivés)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Signalements en attente
            </span>
            <Flag
              className={`w-5 h-5 ${pendingReports > 0 ? "text-red-600" : "text-slate-400"}`}
            />
          </div>
          <p
            className={`text-3xl font-bold mt-2 ${pendingReports > 0 ? "text-red-600" : "text-slate-900"}`}
          >
            {pendingReports}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {pendingReports > 0 ? (
              <Link
                href="/admin/signalements"
                className="text-red-700 underline font-medium"
              >
                Traiter les signalements
              </Link>
            ) : (
              "Aucun signalement en attente"
            )}
          </p>
        </div>
      </div>

      {/* Interactive Operational Controls & First-Deposit Review Queue */}
      <AdminDashboardControls
        initialMaxFileSizeMb={settings.maxFileSizeMb}
        initialFirstDepositApprovedDefault={
          settings.firstDepositApprovedDefault
        }
        initialShowSeedData={settings.showSeedData}
        pendingDocs={pendingReviewDocs.map((d) => ({
          id: d.id,
          permanentIdentifier: d.permanentIdentifier,
          title: d.title,
          type: d.type,
          ownerLabel: d.owner.name || d.owner.email,
          createdAtIso: d.createdAt.toISOString(),
        }))}
      />

      {/* Recent Deposits Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Derniers dépôts enregistrés
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Identifiant</th>
                <th className="px-6 py-3">Titre & Typologie</th>
                <th className="px-6 py-3">Auteur</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">
                    {doc.permanentIdentifier}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900 line-clamp-1">
                      {doc.title}
                    </p>
                    <span className="text-xs text-slate-500">{doc.type}</span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">
                    {doc.owner.name || doc.owner.email}
                  </td>
                  <td className="px-6 py-4">
                    {doc.status === "PUBLISHED" && (
                      <Badge variant="success">Publié</Badge>
                    )}
                    {doc.status === "PENDING_REVIEW" && (
                      <Badge variant="warning">En examen</Badge>
                    )}
                    {doc.status === "FLAGGED" && (
                      <Badge variant="warning">Signalé</Badge>
                    )}
                    {doc.status === "DRAFT" && (
                      <Badge variant="neutral">Brouillon</Badge>
                    )}
                    {doc.status === "WITHDRAWN" && (
                      <Badge variant="danger">Retiré</Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {doc.createdAt.toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {(doc.status === "PUBLISHED" ||
                      doc.status === "PENDING_REVIEW") && (
                      <Link
                        href={`/documents/${doc.slug || doc.permanentIdentifier}`}
                        target="_blank"
                        className="text-primary-700 hover:text-primary-800 font-medium text-xs inline-flex items-center gap-1"
                      >
                        Consulter
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
