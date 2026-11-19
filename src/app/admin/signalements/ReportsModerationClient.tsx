"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Flag,
  ExternalLink,
  ShieldAlert,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
} from "lucide-react";

interface ReportItem {
  id: string;
  reason: string;
  explanation: string;
  reporterEmail: string | null;
  reporterName: string | null;
  status: "PENDING" | "INVESTIGATING" | "RESOLVED_MAINTAINED" | "RESOLVED_WITHDRAWN" | "DISMISSED";
  adminNotes: string | null;
  createdAt: string;
  document: {
    id: string;
    permanentIdentifier: string;
    title: string;
    status: string;
    slug: string;
    owner: {
      name: string | null;
      email: string;
    };
  } | null;
}

interface Props {
  initialReports: ReportItem[];
}

export function ReportsModerationClient({ initialReports }: Props) {
  const [reports, setReports] = useState<ReportItem[]>(initialReports);
  const [filter, setFilter] = useState<string>("ALL");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredReports = reports.filter((r) => {
    if (filter === "ALL") return true;
    return r.status === filter;
  });

  const handleUpdateStatus = async (
    reportId: string,
    newStatus: "PENDING" | "INVESTIGATING" | "RESOLVED_MAINTAINED" | "RESOLVED_WITHDRAWN" | "DISMISSED",
    withdrawDocument: boolean = false
  ) => {
    setProcessingId(reportId);
    setActionError(null);

    let withdrawnReason = "";
    if (withdrawDocument) {
      const promptReason = window.prompt(
        "Indiquez le motif public du retrait (tombstone) affiché sur la notice :"
      );
      if (!promptReason) {
        setProcessingId(null);
        return;
      }
      withdrawnReason = promptReason;
    }

    try {
      const res = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          withdrawDocument,
          withdrawnReason,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Erreur lors de la modération.");
      } else {
        setReports((prev) =>
          prev.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  status: newStatus,
                  document:
                    withdrawDocument && r.document
                      ? { ...r.document, status: "WITHDRAWN" }
                      : r.document,
                }
              : r
          )
        );
      }
    } catch {
      setActionError("Erreur réseau.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            Modération des signalements (Notice & Takedown)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Traitement contradictoire et transparent des signalements de contenu ou de droit d&apos;auteur.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-slate-200 text-xs font-medium">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              filter === "ALL" ? "bg-primary-700 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tous ({reports.length})
          </button>
          <button
            onClick={() => setFilter("PENDING")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              filter === "PENDING" ? "bg-red-600 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            En attente ({reports.filter((r) => r.status === "PENDING").length})
          </button>
          <button
            onClick={() => setFilter("RESOLVED_WITHDRAWN")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              filter === "RESOLVED_WITHDRAWN" ? "bg-emerald-600 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Retirés ({reports.filter((r) => r.status === "RESOLVED_WITHDRAWN").length})
          </button>
          <button
            onClick={() => setFilter("DISMISSED")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              filter === "DISMISSED" ? "bg-slate-600 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Classés ({reports.filter((r) => r.status === "DISMISSED").length})
          </button>
        </div>
      </div>

      {actionError && (
        <div className="p-4 rounded-lg bg-red-50 text-red-800 text-sm border border-red-200">
          {actionError}
        </div>
      )}

      {filteredReports.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 text-sm">
          Aucun signalement ne correspond au filtre sélectionné.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Badge variant={report.status === "PENDING" ? "danger" : "neutral"}>
                    {report.reason}
                  </Badge>
                  <span className="text-xs text-slate-500">
                    Signalé le {new Date(report.createdAt).toLocaleDateString("fr-FR")}
                  </span>
                  {report.reporterEmail && (
                    <span className="text-xs text-slate-500">
                      par {report.reporterName || report.reporterEmail}
                    </span>
                  )}
                </div>

                <div>
                  {report.status === "PENDING" && <Badge variant="danger">À traiter</Badge>}
                  {report.status === "INVESTIGATING" && <Badge variant="warning">En examen</Badge>}
                  {report.status === "RESOLVED_WITHDRAWN" && <Badge variant="success">Résolu (Retiré)</Badge>}
                  {report.status === "RESOLVED_MAINTAINED" && <Badge variant="success">Maintenu</Badge>}
                  {report.status === "DISMISSED" && <Badge variant="neutral">Classé sans suite</Badge>}
                </div>
              </div>

              {/* Justification */}
              <div>
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Explication du signalement :
                </p>
                <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-800 border border-slate-200 whitespace-pre-wrap">
                  {report.explanation}
                </div>
              </div>

              {/* Document details */}
              {report.document && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-900 line-clamp-1">
                      Œuvre ciblée : {report.document.title}
                    </p>
                    <p className="text-slate-600 font-mono">
                      {report.document.permanentIdentifier} — Auteur : {report.document.owner.name || report.document.owner.email}
                    </p>
                    <p className="text-slate-500">
                      Statut actuel du document : <span className="font-bold">{report.document.status}</span>
                    </p>
                  </div>
                  <Link
                    href={`/documents/${report.document.slug || report.document.permanentIdentifier}`}
                    target="_blank"
                    className="text-primary-700 hover:text-primary-800 font-medium inline-flex items-center gap-1 self-start sm:self-auto"
                  >
                    Voir la notice publique
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              {/* Actions */}
              {report.status === "PENDING" && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={processingId === report.id}
                    onClick={() => handleUpdateStatus(report.id, "DISMISSED")}
                    className="text-xs"
                  >
                    Classer sans suite (Non fondé)
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={processingId === report.id}
                    onClick={() => handleUpdateStatus(report.id, "INVESTIGATING")}
                    className="text-xs"
                  >
                    Mettre en cours d&apos;examen
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={processingId === report.id}
                    onClick={() => handleUpdateStatus(report.id, "RESOLVED_WITHDRAWN", true)}
                    className="bg-red-700 hover:bg-red-800 text-white text-xs"
                  >
                    Retirer le document (Tombstone)
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
