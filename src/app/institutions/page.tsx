import React from "react";
import Link from "next/link";
import { Building, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";

const INSTITUTIONS = [
  {
    name: "Université d'État d'Haïti (UEH)",
    faculties: "FDSE, FASV, FAMV, FMP, ENS, IERAH",
    query: "UEH",
  },
  {
    name: "Université Quisqueya (UniQ)",
    faculties: "Sciences, Agro, Juridiques, Médicales",
    query: "Quisqueya",
  },
  {
    name: "Centre de Techniques de Planification et d'Économie Appliquée (CTPEA)",
    faculties: "Économie, Statistiques",
    query: "CTPEA",
  },
  {
    name: "Université Notre Dame d'Haïti (UNDH)",
    faculties: "Sciences de la Santé, Gestion",
    query: "UNDH",
  },
  {
    name: "Sociétés savantes et Archives Nationales",
    faculties: "Manuscrits historiques, traités",
    query: "Archives",
  },
  {
    name: "Centres de Recherche et Organisations Régionales",
    faculties: "Études sectorielles caribéennes",
    query: "Recherche",
  },
];

export default function InstitutionsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Institutions d&apos;enseignement et de recherche
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Parcourez la production académique par université, faculté ou
          organisme partenaire.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {INSTITUTIONS.map((inst) => (
          <Link
            key={inst.name}
            href={`/recherche?q=${encodeURIComponent(inst.query)}`}
            className="group"
          >
            <Card className="h-full flex flex-col justify-between p-5 group-hover:border-brand-700 transition-colors">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded bg-brand-50 text-brand-900 flex items-center justify-center">
                  <Building className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-bold text-sm text-slate-900 group-hover:text-brand-900 transition-colors">
                  {inst.name}
                </h3>
                <p className="text-xs text-slate-500">{inst.faculties}</p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-end text-xs font-semibold text-brand-900">
                <span>Voir les documents &rarr;</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
