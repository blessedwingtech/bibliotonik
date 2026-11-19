import React from "react";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/Badge";
import { ShieldCheck, History } from "lucide-react";

export const metadata = {
  title: "Journal d'audit — Administration BiblioTonik",
};

export default async function AdminAuditPage() {
  const auditLogs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      actor: {
        select: {
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-slate-900 flex items-center gap-2">
          <History className="w-6 h-6 text-primary-700" />
          Journal d&apos;audit & Traçabilité (RGPD & Intégrité)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Historique immuable des actions critiques (dépôts, versions, retraits, modérations, suppressions).
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Date & Heure</th>
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">Utilisateur</th>
                <th className="px-6 py-3">Entité & Réf</th>
                <th className="px-6 py-3">Détails de l&apos;opération</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-500 font-sans">
                    Aucun événement d&apos;audit enregistré pour le moment.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => {
                  let badgeVariant: "neutral" | "success" | "warning" | "danger" = "neutral";
                  if (log.action.includes("DEPOSIT") || log.action.includes("NEW_VERSION")) {
                    badgeVariant = "success";
                  } else if (log.action.includes("WITHDRAW") || log.action.includes("DELETE")) {
                    badgeVariant = "danger";
                  } else if (log.action.includes("MODERATION")) {
                    badgeVariant = "warning";
                  }

                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3 text-slate-600 whitespace-nowrap">
                        {log.createdAt.toISOString().replace("T", " ").slice(0, 19)}
                      </td>
                      <td className="px-6 py-3">
                        <Badge variant={badgeVariant}>{log.action}</Badge>
                      </td>
                      <td className="px-6 py-3 font-sans">
                        {log.actor ? (
                          <div>
                            <span className="font-semibold text-slate-900 block">
                              {log.actor.name || log.actor.email}
                            </span>
                            <span className="text-slate-400 text-xs">
                              {log.actor.email} ({log.actor.role})
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Système automatique</span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-slate-700">
                        <span className="text-slate-500">{log.entityType}</span>
                        {log.entityId && (
                          <span className="block text-slate-400 text-[10px] truncate max-w-[140px]">
                            {log.entityId}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-slate-600 font-mono text-[11px] max-w-xs truncate">
                        {log.metadata ? JSON.stringify(log.metadata) : "—"}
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
