"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Upload, FileText, CheckCircle, AlertTriangle } from "lucide-react";

interface NewVersionClientProps {
  document: {
    id: string;
    permanentIdentifier: string;
    title: string;
    latestVersionNumber: number;
  };
}

export function NewVersionClient({ document: doc }: NewVersionClientProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [changelog, setChangelog] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const newVersionNumber = doc.latestVersionNumber + 1;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
        setError("Seuls les fichiers PDF sont acceptés.");
        setFile(null);
        return;
      }
      if (selected.size > 8 * 1024 * 1024) {
        setError("Le fichier dépasse la taille maximale autorisée de 8 Mo.");
        setFile(null);
        return;
      }
      setError(null);
      setFile(selected);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Veuillez sélectionner un fichier PDF.");
      return;
    }
    if (!changelog.trim()) {
      setError("Veuillez renseigner une brève note explicative des modifications.");
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("changelog", changelog.trim());

      const res = await fetch(`/api/documents/${doc.id}/version`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors du téléversement de la nouvelle version.");
      } else {
        setSuccess(`La version v${newVersionNumber} a été enregistrée avec succès. Traitement des dérivés en cours.`);
        setTimeout(() => {
          router.push("/mes-documents");
          router.refresh();
        }, 1500);
      }
    } catch {
      setError("Erreur réseau lors de l'envoi.");
    } finally {
      setUploading(false);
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
            Déposer une nouvelle version (v{newVersionNumber})
          </h1>
          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
            Pour l&apos;œuvre : <span className="font-semibold text-slate-700">{doc.title}</span>
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 leading-relaxed">
        <p className="font-semibold mb-1">Principe de préservation et d&apos;immuabilité :</p>
        La version précédente (v{doc.latestVersionNumber}) restera consultable dans l&apos;historique public de l&apos;œuvre avec son fichier PDF original inchangé. La nouvelle version (v{newVersionNumber}) deviendra la version principale affichée.
      </div>

      {success && (
        <div className="p-4 rounded-lg bg-emerald-50 text-emerald-800 text-sm border border-emerald-200 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-800 text-sm border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Nouveau fichier PDF Master <span className="text-red-500">*</span>
          </label>
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-primary-600 transition-colors bg-slate-50">
            <input
              type="file"
              accept=".pdf,application/pdf"
              id="file-version-input"
              className="hidden"
              onChange={handleFileChange}
            />
            <label htmlFor="file-version-input" className="cursor-pointer block space-y-2">
              <Upload className="w-8 h-8 text-primary-700 mx-auto" />
              {file ? (
                <div className="text-sm font-semibold text-slate-900 flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} Mo)
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-800">
                    Cliquez pour choisir le PDF de la version v{newVersionNumber}
                  </p>
                  <p className="text-xs text-slate-500">PDF standard, taille maximale 8 Mo</p>
                </>
              )}
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            Note de version / Changelog <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={changelog}
            onChange={(e) => setChangelog(e.target.value)}
            placeholder="Ex : Correction de coquilles dans le chapitre 2, ajout d'une annexe statistique et mise à jour de la bibliographie."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-700 leading-relaxed"
          />
          <p className="text-xs text-slate-500 mt-1">
            Cette explication sera visible dans l&apos;historique public des versions de la notice.
          </p>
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
            disabled={uploading || !file}
            className="flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            {uploading ? "Téléversement..." : `Publier la version v${newVersionNumber}`}
          </Button>
        </div>
      </form>
    </div>
  );
}
