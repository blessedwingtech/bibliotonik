"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { CheckCircle, Settings, ShieldAlert, XCircle } from "lucide-react";

interface PendingDocItem {
  id: string;
  permanentIdentifier: string;
  title: string;
  type: string;
  ownerLabel: string;
  createdAtIso: string;
}

interface AdminDashboardControlsProps {
  initialMaxFileSizeMb: number;
  initialFirstDepositApprovedDefault: boolean;
  initialShowSeedData: boolean;
  pendingDocs: PendingDocItem[];
}

export function AdminDashboardControls({
  initialMaxFileSizeMb,
  initialFirstDepositApprovedDefault,
  initialShowSeedData,
  pendingDocs: initialPendingDocs,
}: AdminDashboardControlsProps) {
  const router = useRouter();
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(initialMaxFileSizeMb);
  const [firstDepositApprovedDefault, setFirstDepositApprovedDefault] =
    useState(initialFirstDepositApprovedDefault);
  const [showSeedData, setShowSeedData] = useState(initialShowSeedData);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [pendingDocs, setPendingDocs] = useState(initialPendingDocs);
  const [busyDocId, setBusyDocId] = useState<string | null>(null);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMessage(null);
    setSettingsError(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maxFileSizeMb: Number(maxFileSizeMb),
          firstDepositApprovedDefault,
          showSeedData,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSettingsError(data.error || "Impossible d'enregistrer les réglages.");
      } else {
        setSettingsMessage("Paramètres mis à jour et appliqués immédiatement.");
        router.refresh();
      }
    } catch {
      setSettingsError("Erreur réseau lors de la sauvegarde.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleReviewDocument(
    docId: string,
    status: "PUBLISHED" | "WITHDRAWN",
  ) {
    setBusyDocId(docId);
    try {
      const res = await fetch(`/api/admin/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setPendingDocs((prev) => prev.filter((d) => d.id !== docId));
        router.refresh();
      }
    } finally {
      setBusyDocId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Global Platform Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-primary-700" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Paramètres opérationnels du dépôt
              </h2>
              <p className="text-xs text-slate-500">
                Ajustables à chaud sans redémarrer le serveur.
              </p>
            </div>
          </div>
          <Button type="submit" disabled={savingSettings} size="sm">
            {savingSettings ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="maxFileSizeMb"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Taille maximale par fichier PDF (Mo)
            </label>
            <input
              id="maxFileSizeMb"
              type="number"
              min={5}
              max={200}
              value={maxFileSizeMb}
              onChange={(e) => setMaxFileSizeMb(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
            <p className="text-xs text-slate-500 mt-1.5">
              Défaut recommandé : 50 Mo (plage autorisée : 5 à 200 Mo).
            </p>
          </div>

          <div className="flex flex-col justify-center">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                id="firstDepositApprovedDefault"
                type="checkbox"
                checked={firstDepositApprovedDefault}
                onChange={(e) =>
                  setFirstDepositApprovedDefault(e.target.checked)
                }
                className="mt-1 h-4 w-4 text-primary-700 focus:ring-primary-600 border-slate-300 rounded"
              />
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  Publication directe du premier dépôt (sans attente)
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Activé au lancement. Décochez pour placer automatiquement le
                  premier dépôt d&apos;un nouvel auteur en file d&apos;examen
                  (EF-41).
                </span>
              </div>
            </label>
          </div>

          <div className="md:col-span-2 pt-2 border-t border-slate-100">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                id="showSeedData"
                type="checkbox"
                checked={showSeedData}
                onChange={(e) => setShowSeedData(e.target.checked)}
                className="mt-1 h-4 w-4 text-primary-700 focus:ring-primary-600 border-slate-300 rounded"
              />
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  Afficher les données de démonstration (seed) sur le site public
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Décochez dès que vos premiers vrais dépôts sont en ligne pour
                  masquer les 15 notices fictives de démonstration sur
                  l&apos;accueil, l&apos;explorateur, la recherche, la transparence
                  et le sitemap.
                </span>
              </div>
            </label>
          </div>
        </div>

        {settingsMessage && (
          <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            {settingsMessage}
          </p>
        )}
        {settingsError && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {settingsError}
          </p>
        )}
      </form>

      {/* Pending First-Deposit Moderation Queue */}
      {pendingDocs.length > 0 && (
        <div className="bg-amber-50/60 border border-amber-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-200 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-700" />
            <h2 className="text-base font-semibold text-amber-950">
              Premiers dépôts en attente de validation ({pendingDocs.length})
            </h2>
          </div>

          <div className="divide-y divide-amber-200/70 bg-white">
            {pendingDocs.map((doc) => (
              <div
                key={doc.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {doc.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    <span className="font-mono">{doc.permanentIdentifier}</span>{" "}
                    · {doc.type} · par {doc.ownerLabel} ·{" "}
                    {new Date(doc.createdAtIso).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    disabled={busyDocId === doc.id}
                    onClick={() => handleReviewDocument(doc.id, "PUBLISHED")}
                  >
                    <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                    Publier
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyDocId === doc.id}
                    onClick={() => handleReviewDocument(doc.id, "WITHDRAWN")}
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1.5 text-red-600" />
                    Refuser
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
