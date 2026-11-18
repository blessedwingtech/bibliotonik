"use client";

import React, { useState } from "react";
import { Download, Trash2, ShieldAlert, CheckCircle, User } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function ProfilePage() {
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExportData = () => {
    window.location.href = "/api/user/export";
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/user/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passwordConfirm }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible de supprimer le compte.");
      } else {
        setMessage("Votre compte a été supprimé. Redirection...");
        setTimeout(() => {
          window.location.href = "/";
        }, 2000);
      }
    } catch {
      setError("Erreur réseau lors de la suppression.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-serif font-bold text-slate-900">
          Mon profil auteur
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Gérez vos données personnelles, vos préférences et la réversibilité de
          vos informations.
        </p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* GDPR Data Export Box (EF-04) */}
      <div className="bg-white border border-slate-200 rounded p-6 space-y-3">
        <h3 className="font-serif font-bold text-base text-slate-900">
          Export de mes données personnelles (RGPD)
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Téléchargez une copie intégrale de vos informations au format JSON
          standardisé : profil, historique de vos dépôts, métadonnées associées
          et journaux d&apos;activité.
        </p>
        <div className="pt-2">
          <Button
            variant="outline"
            onClick={handleExportData}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Exporter mes données personnelles (JSON)</span>
          </Button>
        </div>
      </div>

      {/* Account Deletion Box (EF-04) */}
      <div className="bg-white border border-rose-200 rounded p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="font-serif font-bold text-base text-rose-950 flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-rose-700" />
            <span>Supprimer définitivement mon compte</span>
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            La suppression de votre compte supprime vos informations
            d&apos;authentification et vos sessions. Conformément aux standards
            de préservation numérique, les notices des documents déjà publiés
            peuvent rester conservées sous mention « Retiré » pour garantir la
            stabilité des citations bibliographiques existantes.
          </p>
        </div>

        {!deleteConfirm ? (
          <button
            onClick={() => setDeleteConfirm(true)}
            className="px-4 py-2 bg-rose-50 border border-rose-300 text-rose-800 hover:bg-rose-100 rounded text-xs font-semibold transition-colors"
          >
            Engager la procédure de suppression
          </button>
        ) : (
          <div className="p-4 bg-rose-50 border border-rose-300 rounded space-y-3 max-w-md">
            <p className="text-xs font-medium text-rose-900">
              Veuillez confirmer votre mot de passe pour valider la suppression
              définitive :
            </p>
            <input
              type="password"
              placeholder="Votre mot de passe actuel"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-rose-300 rounded focus:ring-2 focus:ring-rose-700 focus:outline-none bg-white"
            />
            <div className="flex items-center gap-2 pt-1">
              <Button
                variant="primary"
                disabled={deleting || !passwordConfirm}
                onClick={handleDeleteAccount}
                className="bg-rose-700 hover:bg-rose-800 text-white text-xs"
              >
                {deleting
                  ? "Suppression en cours..."
                  : "Confirmer la suppression"}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setDeleteConfirm(false)}
                className="text-xs"
              >
                Annuler
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
