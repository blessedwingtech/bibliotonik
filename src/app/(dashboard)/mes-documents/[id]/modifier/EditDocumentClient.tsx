"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Save, AlertTriangle, ShieldAlert } from "lucide-react";

interface EditDocumentProps {
  document: {
    id: string;
    permanentIdentifier: string;
    title: string;
    abstract: string;
    language: string;
    publicationYear: number;
    institutionName: string | null;
    defenseInstitution: string | null;
    accessLevel: string;
    status: string;
  };
}

export function EditDocumentClient({ document: initialDoc }: EditDocumentProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialDoc.title);
  const [abstract, setAbstract] = useState(initialDoc.abstract);
  const [language, setLanguage] = useState(initialDoc.language);
  const [publicationYear, setPublicationYear] = useState(initialDoc.publicationYear);
  const [institutionName, setInstitutionName] = useState(initialDoc.institutionName || "");
  const [defenseInstitution, setDefenseInstitution] = useState(initialDoc.defenseInstitution || "");
  const [accessLevel, setAccessLevel] = useState(initialDoc.accessLevel);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Withdrawal state
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [withdrawnReason, setWithdrawnReason] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch(`/api/documents/${initialDoc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          abstract,
          language,
          publicationYear: Number(publicationYear),
          institutionName: institutionName.trim() || null,
          defenseInstitution: defenseInstitution.trim() || null,
          accessLevel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de la mise à jour.");
      } else {
        setMessage("Métadonnées mises à jour avec succès.");
        setTimeout(() => {
          router.push("/mes-documents");
          router.refresh();
        }, 1200);
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setSaving(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawnReason.trim()) {
      setError("Veuillez indiquer le motif du retrait.");
      return;
    }

    setWithdrawing(true);
    setError(null);

    try {
      const res = await fetch(`/api/documents/${initialDoc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "WITHDRAWN",
          withdrawnReason: withdrawnReason.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors du retrait.");
      } else {
        router.push("/mes-documents");
        router.refresh();
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/mes-documents" className="text-slate-500 hover:text-slate-700">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Modifier les métadonnées
          </h1>
          <p className="text-xs font-mono text-slate-500">
            Identifiant pérenne : {initialDoc.permanentIdentifier} (immuable)
          </p>
        </div>
      </div>

      {message && (
        <div className="p-4 rounded-lg bg-emerald-50 text-emerald-800 text-sm border border-emerald-200">
          {message}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-800 text-sm border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            Titre de l&apos;œuvre <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            Résumé / Abstract <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={5}
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700 leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              Année de publication / soutenance <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              min={1804}
              max={new Date().getFullYear()}
              value={publicationYear}
              onChange={(e) => setPublicationYear(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              Langue principale du texte <span className="text-red-500">*</span>
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700 bg-white"
            >
              <option value="fra">Français (fra)</option>
              <option value="hat">Kreyòl ayisyen (hat)</option>
              <option value="eng">English (eng)</option>
              <option value="spa">Español (spa)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              Institution émettrice / affiliée
            </label>
            <input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="ex: Université d'État d'Haïti"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              Faculté ou institution de soutenance (thèses/mémoires)
            </label>
            <input
              type="text"
              value={defenseInstitution}
              onChange={(e) => setDefenseInstitution(e.target.value)}
              placeholder="ex: Faculté des Sciences (FDS-UEH)"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            Niveau d&apos;accès public
          </label>
          <select
            value={accessLevel}
            onChange={(e) => setAccessLevel(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700 bg-white"
          >
            <option value="OPEN_ACCESS">Libre accès total (Téléchargement & lecture intégrale en ligne)</option>
            <option value="ONLINE_READING_ONLY">Lecture en ligne seule (Téléchargement direct désactivé)</option>
            <option value="PREVIEW_ONLY">Extrait limité (5 premières pages)</option>
            <option value="METADATA_ONLY_EMBARGO">Notice bibliographique seule (Sous embargo)</option>
          </select>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/mes-documents")}
          >
            Annuler
          </Button>

          <Button
            type="submit"
            variant="primary"
            disabled={saving}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement..." : "Enregistrer les modifications"}
          </Button>
        </div>
      </form>

      {/* Danger Zone: Document Withdrawal (Tombstone Notice) */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-red-900">
              Procédure de retrait de l&apos;œuvre (Tombstone)
            </h3>
            <p className="text-xs text-red-700 leading-relaxed">
              Conformément aux normes archivistiques et académiques internationales, un document publié ne peut être supprimé sans laisser de trace afin de préserver l&apos;intégrité des citations savantes. En cas de retrait, le fichier PDF ne sera plus téléchargeable, et la notice publique affichera une mention explicative pérenne.
            </p>
          </div>
        </div>

        {!showWithdrawDialog ? (
          <div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowWithdrawDialog(true)}
              className="text-red-700 border-red-300 hover:bg-red-100 text-xs"
            >
              Demander le retrait de cette publication
            </Button>
          </div>
        ) : (
          <div className="bg-white border border-red-300 rounded-lg p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Motif public du retrait <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={withdrawnReason}
                onChange={(e) => setWithdrawnReason(e.target.value)}
                placeholder="ex: Retiré à la demande des auteurs suite à une révision majeure en cours de publication par un éditeur académique."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-red-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowWithdrawDialog(false)}
                className="text-xs"
              >
                Annuler
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={withdrawing}
                onClick={handleWithdraw}
                className="bg-red-700 hover:bg-red-800 text-white text-xs"
              >
                {withdrawing ? "Traitement..." : "Confirmer le retrait définitif"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
