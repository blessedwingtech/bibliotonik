"use client";

import React, { useState } from "react";
import {
  Building,
  CheckCircle2,
  AlertCircle,
  GitMerge,
  Edit2,
  Trash2,
  PlusCircle,
  Search,
  ExternalLink,
  X,
  FileText,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export interface AdminInstitution {
  id: string;
  name: string;
  acronym?: string | null;
  city?: string | null;
  country: string;
  websiteUrl?: string | null;
  isVerified: boolean;
  aliases: string[];
  documentCount: number;
  createdAt: string;
}

interface Props {
  initialInstitutions: AdminInstitution[];
}

export function InstitutionsModerationClient({ initialInstitutions }: Props) {
  const [institutions, setInstitutions] = useState<AdminInstitution[]>(initialInstitutions);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"ALL" | "VERIFIED" | "PENDING">("ALL");

  // Merge modal state
  const [mergeModalOpen, setMergeModalOpen] = useState(false);
  const [sourceInst, setSourceInst] = useState<AdminInstitution | null>(null);
  const [targetId, setTargetId] = useState<string>("");
  const [merging, setMerging] = useState(false);

  // Edit / Create modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingInst, setEditingInst] = useState<AdminInstitution | null>(null);
  const [formName, setFormName] = useState("");
  const [formAcronym, setFormAcronym] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formAliases, setFormAliases] = useState("");
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Filtered institutions
  const filtered = institutions.filter((inst) => {
    if (tab === "VERIFIED" && !inst.isVerified) return false;
    if (tab === "PENDING" && inst.isVerified) return false;
    if (!search.trim()) return true;

    const q = search.toLowerCase();
    const matchName = inst.name.toLowerCase().includes(q);
    const matchAcronym = inst.acronym?.toLowerCase().includes(q) || false;
    const matchAlias = inst.aliases.some((a) => a.toLowerCase().includes(q));
    return matchName || matchAcronym || matchAlias;
  });

  const verifiedCount = institutions.filter((i) => i.isVerified).length;
  const pendingCount = institutions.filter((i) => !i.isVerified).length;

  // Handle Verify Toggle
  const handleVerify = async (id: string, newVerifiedState: boolean) => {
    try {
      const res = await fetch(`/api/admin/institutions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVerified: newVerifiedState }),
      });
      if (res.ok) {
        setInstitutions((prev) =>
          prev.map((i) => (i.id === id ? { ...i, isVerified: newVerifiedState } : i))
        );
        setMessage({
          type: "success",
          text: newVerifiedState
            ? "Institution validée et publiée dans le catalogue officiel."
            : "Institution marquée comme non validée.",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Erreur lors de la mise à jour." });
    }
  };

  // Handle Merge
  const handleMergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceInst || !targetId) return;

    setMerging(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/institutions/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId: sourceInst.id, targetId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur de fusion");
      }

      // Remove source and update target
      setInstitutions((prev) => {
        const withoutSource = prev.filter((i) => i.id !== sourceInst.id);
        return withoutSource.map((i) =>
          i.id === targetId
            ? {
                ...i,
                documentCount: i.documentCount + sourceInst.documentCount,
                aliases: data.target.aliases,
              }
            : i
        );
      });

      setMessage({ type: "success", text: data.message });
      setMergeModalOpen(false);
      setSourceInst(null);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setMerging(false);
    }
  };

  // Handle Save (Edit / Create)
  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const aliasesArray = formAliases
      .split(",")
      .map((a) => a.trim())
      .filter((a) => a.length > 0);

    try {
      if (editingInst) {
        // Edit existing
        const res = await fetch(`/api/admin/institutions/${editingInst.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName,
            acronym: formAcronym || null,
            city: formCity || null,
            aliases: aliasesArray,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        setInstitutions((prev) =>
          prev.map((i) =>
            i.id === editingInst.id
              ? {
                  ...i,
                  name: formName,
                  acronym: formAcronym || null,
                  city: formCity || null,
                  aliases: aliasesArray,
                }
              : i
          )
        );
        setMessage({ type: "success", text: "Institution mise à jour." });
      } else {
        // Create new
        const res = await fetch("/api/institutions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName,
            acronym: formAcronym || undefined,
            city: formCity || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        if (data.existing) {
          setMessage({ type: "error", text: data.message });
        } else {
          setInstitutions((prev) => [
            {
              id: data.institution.id,
              name: data.institution.name,
              acronym: data.institution.acronym,
              city: data.institution.city,
              country: data.institution.country,
              websiteUrl: data.institution.websiteUrl,
              isVerified: true,
              aliases: data.institution.aliases || [],
              documentCount: 0,
              createdAt: data.institution.createdAt,
            },
            ...prev,
          ]);
          setMessage({ type: "success", text: "Nouvelle institution créée." });
        }
      }
      setEditModalOpen(false);
      setEditingInst(null);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete
  const handleDelete = async (inst: AdminInstitution) => {
    if (!confirm(`Supprimer définitivement l'institution "${inst.name}" ?`)) return;

    try {
      const res = await fetch(`/api/admin/institutions/${inst.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setInstitutions((prev) => prev.filter((i) => i.id !== inst.id));
      setMessage({ type: "success", text: "Institution supprimée." });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    }
  };

  const openCreateModal = () => {
    setEditingInst(null);
    setFormName("");
    setFormAcronym("");
    setFormCity("");
    setFormAliases("");
    setEditModalOpen(true);
  };

  const openEditModal = (inst: AdminInstitution) => {
    setEditingInst(inst);
    setFormName(inst.name);
    setFormAcronym(inst.acronym || "");
    setFormCity(inst.city || "");
    setFormAliases((inst.aliases || []).join(", "));
    setEditModalOpen(true);
  };

  const openMergeModal = (inst: AdminInstitution) => {
    setSourceInst(inst);
    // Auto-select first other verified institution
    const other = institutions.find((i) => i.id !== inst.id);
    setTargetId(other ? other.id : "");
    setMergeModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Alert */}
      {message && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-sm ${
            message.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-xs font-bold px-2">
            ✕
          </button>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-slate-900">
            Harmonisation et gestion des universités
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Gérez les dénominations officielles, fusionnez les doublons et validez les institutions suggérées par les déposants.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-brand-900 text-white rounded-lg text-xs font-semibold hover:bg-brand-800 transition shadow-xs shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Nouvelle institution officielle</span>
        </button>
      </div>

      {/* Filters and search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        {/* Tabs */}
        <div className="flex items-center gap-2 border-b sm:border-b-0 pb-2 sm:pb-0 w-full sm:w-auto">
          <button
            onClick={() => setTab("ALL")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
              tab === "ALL"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Toutes ({institutions.length})
          </button>
          <button
            onClick={() => setTab("VERIFIED")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
              tab === "VERIFIED"
                ? "bg-emerald-700 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Validées ({verifiedCount})
          </button>
          <button
            onClick={() => setTab("PENDING")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
              tab === "PENDING"
                ? "bg-amber-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            À valider / Suggérées ({pendingCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher sigle, nom ou alias..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-700 focus:bg-white"
          />
        </div>
      </div>

      {/* List Table / Cards */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Établissement / Sigle</th>
                <th className="py-3 px-4">Localisation</th>
                <th className="py-3 px-4">Alias connus (variantes)</th>
                <th className="py-3 px-4 text-center">Documents</th>
                <th className="py-3 px-4 text-center">Statut</th>
                <th className="py-3 px-4 text-right">Actions de modération</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Aucune institution ne correspond à ces critères.
                  </td>
                </tr>
              ) : (
                filtered.map((inst) => (
                  <tr key={inst.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                        <span>{inst.name}</span>
                        {inst.acronym && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-brand-50 text-brand-900 font-mono">
                            {inst.acronym}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {inst.city ? `${inst.city}, ` : ""}{inst.country}
                    </td>

                    <td className="py-3.5 px-4">
                      {inst.aliases && inst.aliases.length > 0 ? (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {inst.aliases.map((a) => (
                            <span
                              key={a}
                              className="px-1.5 py-0.2 rounded text-[10px] bg-slate-100 text-slate-600 font-mono"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Aucun alias</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 text-[11px]">
                        <FileText className="w-3 h-3 text-slate-500" />
                        {inst.documentCount}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {inst.isVerified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-medium border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Validée
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium border border-amber-200">
                          <AlertCircle className="w-3 h-3" />
                          À valider
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      {/* Toggle Verify */}
                      {!inst.isVerified ? (
                        <button
                          onClick={() => handleVerify(inst.id, true)}
                          title="Valider l'institution"
                          className="px-2 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition text-[11px] font-medium"
                        >
                          Valider
                        </button>
                      ) : (
                        <button
                          onClick={() => handleVerify(inst.id, false)}
                          title="Retirer la validation"
                          className="px-2 py-1 bg-slate-100 text-slate-600 rounded hover:bg-slate-200 transition text-[11px]"
                        >
                          Dépublier
                        </button>
                      )}

                      {/* Merge Button */}
                      <button
                        onClick={() => openMergeModal(inst)}
                        title="Fusionner vers une institution canonique"
                        className="px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded transition text-[11px] font-medium inline-flex items-center gap-1"
                      >
                        <GitMerge className="w-3 h-3" />
                        Fusionner
                      </button>

                      {/* Edit Button */}
                      <button
                        onClick={() => openEditModal(inst)}
                        title="Modifier"
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100 transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={() => handleDelete(inst)}
                        disabled={inst.documentCount > 0}
                        title={
                          inst.documentCount > 0
                            ? "Fusionnez d'abord les documents avant de supprimer"
                            : "Supprimer"
                        }
                        className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50 transition disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MERGE MODAL */}
      {mergeModalOpen && sourceInst && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-indigo-900 font-serif font-bold text-base">
                <GitMerge className="w-5 h-5 text-indigo-600" />
                <span>Fusionner et harmoniser l&apos;institution</span>
              </div>
              <button
                onClick={() => setMergeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2 text-xs text-indigo-900">
              <p>
                Vous vous apprêtez à fusionner :
              </p>
              <div className="p-2 bg-white rounded border border-indigo-100 font-semibold">
                &laquo; {sourceInst.name} &raquo; ({sourceInst.documentCount} document{sourceInst.documentCount > 1 ? "s" : ""})
              </div>
              <p className="text-[11px] text-indigo-700">
                ⚡ <strong>Effet automatique :</strong> Tous les documents liés seront réaffectés à l&apos;institution cible. Le nom &laquo; {sourceInst.name} &raquo; et ses variantes seront ajoutés comme <strong>alias</strong> de l&apos;institution cible pour reconnaître automatiquement les futurs dépôts.
              </p>
            </div>

            <form onSubmit={handleMergeSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sélectionnez l&apos;institution canonique cible :
                </label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  required
                >
                  <option value="">-- Choisir l&apos;établissement officiel cible --</option>
                  {institutions
                    .filter((i) => i.id !== sourceInst.id)
                    .map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} {i.acronym ? `(${i.acronym})` : ""} — {i.documentCount} docs
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setMergeModalOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={merging || !targetId}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition disabled:opacity-50"
                >
                  {merging ? "Fusion en cours..." : "Confirmer la fusion définitive"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT / CREATE MODAL */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif font-bold text-base text-slate-900">
                {editingInst ? "Modifier l'institution" : "Ajouter une institution officielle"}
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nom officiel complet *
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex: Université d'État d'Haïti"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-700 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sigle / Acronyme
                  </label>
                  <input
                    type="text"
                    value={formAcronym}
                    onChange={(e) => setFormAcronym(e.target.value)}
                    placeholder="Ex: UEH"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ville / Campus
                  </label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="Ex: Port-au-Prince"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alias et variantes d&apos;écriture (séparés par des virgules)
                </label>
                <textarea
                  value={formAliases}
                  onChange={(e) => setFormAliases(e.target.value)}
                  placeholder="Ex: UEH, U.E.H., Universite d'Etat d'Haiti, FDSE, FAMV"
                  rows={2}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Ces variantes seront reconnues automatiquement lors des dépôts d&apos;auteurs pour éviter la création de doublons.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving || !formName.trim()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-brand-900 hover:bg-brand-800 rounded-lg transition disabled:opacity-50"
                >
                  {saving ? "Enregistrement..." : editingInst ? "Mettre à jour" : "Créer l'institution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
