"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Building, Search, ArrowRight, PlusCircle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export interface InstitutionItem {
  id: string;
  name: string;
  acronym?: string | null;
  city?: string | null;
  country: string;
  websiteUrl?: string | null;
  isVerified?: boolean;
  aliases?: string[];
  documentCount: number;
}

interface InstitutionsClientProps {
  initialInstitutions: InstitutionItem[];
}

export function InstitutionsClient({ initialInstitutions }: InstitutionsClientProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return initialInstitutions;
    const q = search
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

    return initialInstitutions.filter((inst) => {
      const matchName = inst.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(q);
      const matchAcronym = inst.acronym
        ? inst.acronym.toLowerCase().includes(q)
        : false;
      const matchCity = inst.city
        ? inst.city.toLowerCase().includes(q)
        : false;
      const matchAlias = (inst.aliases || []).some((a) =>
        a
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .includes(q)
      );
      return matchName || matchAcronym || matchCity || matchAlias;
    });
  }, [initialInstitutions, search]);

  return (
    <div className="space-y-8">
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une université, un sigle (ex: UEH, UniQ, FAMV)..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-700 focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <span className="text-xs text-slate-500 font-medium">
            {filtered.length} institution{filtered.length > 1 ? "s" : ""}
          </span>
          <Link
            href="/depot"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-brand-900 rounded-lg hover:bg-brand-800 transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Déposer sous votre institution</span>
          </Link>
        </div>
      </div>

      {/* Grid of Institutions */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <Building className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-serif font-bold text-base text-slate-800">
            Aucune institution trouvée pour &laquo; {search} &raquo;
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Votre établissement n&apos;est pas encore répertorié ? Vous pouvez l&apos;ajouter
            directement lors du dépôt de votre premier document.
          </p>
          <div className="pt-2">
            <Link
              href="/depot"
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand-900 text-white rounded-lg text-xs font-semibold hover:bg-brand-800 transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ajouter une institution lors du dépôt</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((inst) => (
            <Link
              key={inst.id}
              href={`/recherche?institution=${encodeURIComponent(inst.name)}`}
              className="group"
            >
              <Card className="h-full flex flex-col justify-between p-5 group-hover:border-brand-700 transition-all hover:shadow-md">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-900 flex items-center justify-center font-bold text-xs shadow-xs">
                      {inst.acronym || <Building className="w-5 h-5 text-brand-900" />}
                    </div>
                    {inst.isVerified && (
                      <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Validée
                      </Badge>
                    )}
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-sm text-slate-900 group-hover:text-brand-900 transition-colors leading-snug">
                      {inst.name}
                    </h3>
                    {inst.city && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        📍 {inst.city} ({inst.country})
                      </p>
                    )}
                  </div>

                  {inst.aliases && inst.aliases.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {inst.aliases.slice(0, 3).map((alias) => (
                        <span
                          key={alias}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-mono"
                        >
                          {alias}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500 font-normal text-[11px]">
                    <strong className="text-brand-950 font-semibold">{inst.documentCount}</strong> document{inst.documentCount > 1 ? "s" : ""}
                  </span>
                  <span className="text-brand-900 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 text-xs">
                    Consulter <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Dynamic Institution Discovery Footer Banner */}
      <div className="p-6 bg-gradient-to-r from-brand-950 via-brand-900 to-slate-900 text-white rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <h4 className="font-serif font-bold text-lg">
            Vous ne trouvez pas votre université ou centre de recherche ?
          </h4>
          <p className="text-xs text-brand-100 max-w-xl">
            BiblioTonik est un dépôt contributif ouvert. Lorsque vous déposez un travail académique,
            vous pouvez renseigner librement votre institution. Notre équipe éditoriale la valide et
            l&apos;intègre automatiquement à cet index.
          </p>
        </div>
        <Link
          href="/depot"
          className="shrink-0 px-4 py-2.5 rounded-xl bg-white text-brand-950 font-semibold text-xs hover:bg-brand-50 transition shadow-md"
        >
          Déposer et référencer mon institution &rarr;
        </Link>
      </div>
    </div>
  );
}
