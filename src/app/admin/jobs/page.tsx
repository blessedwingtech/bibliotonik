import React from "react";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/Badge";
import { Cpu, CheckCircle, Clock, AlertCircle } from "lucide-react";

export const metadata = {
  title: "Tâches d'arrière-plan — Administration BiblioTonik",
};

export default async function AdminJobsPage() {
  const jobs = await prisma.processingJob.findMany({
    orderBy: { id: "desc" },
    take: 50,
    include: {
      version: {
        include: {
          document: {
            select: {
              title: true,
              permanentIdentifier: true,
            },
          },
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-slate-900 flex items-center gap-2">
          <Cpu className="w-6 h-6 text-primary-700" />
          Tâches asynchrones & Pipeline de conversion
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          État des tâches d&apos;analyse antivirale ClamAV, conversion PDF/A OCRmyPDF et génération des dérivés.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">ID Tâche</th>
                <th className="px-6 py-3">Étape</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3">Document concerné</th>
                <th className="px-6 py-3">Tentatives</th>
                <th className="px-6 py-3">Durée</th>
                <th className="px-6 py-3">Message d&apos;erreur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-500 font-sans">
                    Aucune tâche de traitement enregistrée.
                  </td>
                </tr>
              ) : (
                jobs.map((job) => {
                  let statusBadge: "neutral" | "success" | "warning" | "danger" = "neutral";
                  if (job.status === "COMPLETED") statusBadge = "success";
                  else if (job.status === "PROCESSING") statusBadge = "warning";
                  else if (job.status === "FAILED") statusBadge = "danger";

                  return (
                    <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3 font-mono text-slate-500 truncate max-w-[120px]">
                        {job.id}
                      </td>
                      <td className="px-6 py-3 font-semibold text-slate-800">
                        {job.step}
                      </td>
                      <td className="px-6 py-3">
                        <Badge variant={statusBadge}>{job.status}</Badge>
                      </td>
                      <td className="px-6 py-3 font-sans">
                        {job.version?.document ? (
                          <div>
                            <span className="font-semibold text-slate-900 block truncate max-w-xs">
                              {job.version.document.title}
                            </span>
                            <span className="text-slate-400 font-mono text-[11px]">
                              {job.version.document.permanentIdentifier} (v{job.version.versionNumber})
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-3 font-mono text-slate-600">
                        {job.retryCount}
                      </td>
                      <td className="px-6 py-3 text-slate-600">
                        {job.durationMs ? `${(job.durationMs / 1000).toFixed(2)}s` : "—"}
                      </td>
                      <td className="px-6 py-3 text-red-600 font-mono text-[11px] max-w-xs truncate">
                        {job.errorMessage || "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
