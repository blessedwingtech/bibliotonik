"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldAlert, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

function ReportForm() {
  const searchParams = useSearchParams();
  const docId = searchParams.get("docId") || "";
  const permanentId = searchParams.get("permanentId") || "";

  const [reason, setReason] = useState<string>("COPYRIGHT_INFRINGEMENT");
  const [details, setDetails] = useState<string>("");
  const [reporterEmail, setReporterEmail] = useState<string>("");
  const [targetId, setTargetId] = useState<string>(permanentId || docId);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: targetId,
          reason,
          details,
          reporterEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer le signalement.");
      } else {
        setSuccess(data.reportId);
      }
    } catch {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white border border-slate-200 rounded p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
          <CheckCircle className="w-6 h-6" />
        </div>
        <h2 className="font-serif font-bold text-xl text-slate-900">
          Signalement enregistré avec succès
        </h2>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          Votre signalement a été transmis à l&apos;équipe de modération.
          Conformément à notre procédure, un traitement contradictoire et une
          vérification conservatoire seront menés.
        </p>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded font-mono text-xs text-slate-700 max-w-xs mx-auto">
          Référence : {success}
        </div>
        <div className="pt-3">
          <Link
            href="/"
            className="inline-flex px-4 py-2 rounded bg-brand-900 text-white text-xs font-semibold"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded p-8 space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif font-bold text-xl text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-rose-700" />
          <span>Formulaire de signalement (Notice & Takedown)</span>
        </h2>
        <p className="text-xs text-slate-500">
          Signalez une atteinte au droit d&apos;auteur, une violation de la vie
          privée ou un contenu illicite.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Identifiant permanent du document concerné
          </label>
          <input
            type="text"
            required
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            placeholder="Ex. btk-2026-x9z4"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Motif principal du signalement
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none bg-white"
          >
            <option value="COPYRIGHT_INFRINGEMENT">
              Atteinte au droit d&apos;auteur / Contrefaçon
            </option>
            <option value="PRIVACY_VIOLATION">
              Atteinte à la vie privée / Données personnelles non autorisées
            </option>
            <option value="DEFAMATION_ILLEGAL">
              Diffamation, propos illicites ou haineux
            </option>
            <option value="SPAM_MISLEADING">
              Contenu publicitaire ou trompeur
            </option>
            <option value="OTHER">Autre motif sérieux</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Description détaillée des faits et éléments de preuve
          </label>
          <textarea
            required
            rows={5}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Précisez la nature de l'atteinte, les pages concernées, et fournissez les justificatifs de vos droits ou de votre qualité pour agir..."
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Votre adresse email de contact (pour le suivi et l&apos;accusé de
            réception)
          </label>
          <input
            type="email"
            required
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
            placeholder="votre.email@domaine.com"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Annuler</span>
          </Link>
          <Button
            type="submit"
            disabled={loading}
            className="bg-rose-700 hover:bg-rose-800 text-white text-xs"
          >
            <span>
              {loading
                ? "Envoi du signalement..."
                : "Transmettre le signalement"}
            </span>
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function ReportPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
      <Suspense
        fallback={<div className="text-xs text-slate-500">Chargement...</div>}
      >
        <ReportForm />
      </Suspense>
    </div>
  );
}
