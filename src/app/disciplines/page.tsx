import React from "react";
import Link from "next/link";
import { BookOpen, ArrowRight, GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/Card";

export const metadata = {
  title: "Disciplines académiques",
  description:
    "Explorez les publications scientifiques, thèses et archives classées par domaine disciplinaire sur BiblioTonik.",
  alternates: {
    canonical: "/disciplines",
  },
};

const DISCIPLINES = [
  {
    name: "Droit & Sciences Juridiques",
    count: "Thèses & Codes",
    query: "droit",
  },
  {
    name: "Histoire & Patrimoine Caraïbéen",
    count: "Manuscrits & Essais",
    query: "histoire",
  },
  {
    name: "Sciences Économiques & Développement",
    count: "Études & Rapports",
    query: "economie",
  },
  {
    name: "Agronomie, Forêt & Environnement",
    count: "Diagnostics & Thèses",
    query: "agronomie",
  },
  {
    name: "Littérature, Philosophie & Linguistique",
    count: "Ouvrages & Corpus",
    query: "litterature",
  },
  {
    name: "Médecine & Santé Publique",
    count: "Mémoires & Recherches",
    query: "sante",
  },
  {
    name: "Sociologie & Sciences Humaines",
    count: "Études de terrain",
    query: "sociologie",
  },
  {
    name: "Sciences de l'Ingénieur & Technologie",
    count: "Rapports techniques",
    query: "ingenieur",
  },
];

export default function DisciplinesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Disciplines académiques
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Explorez les publications classées par domaines d&apos;enseignement et
          de recherche.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {DISCIPLINES.map((d) => (
          <Link
            key={d.name}
            href={`/recherche?q=${encodeURIComponent(d.query)}`}
            className="group"
          >
            <Card className="h-full flex flex-col justify-between p-5 group-hover:border-brand-700 transition-colors">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded bg-brand-50 text-brand-900 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-bold text-sm text-slate-900 group-hover:text-brand-900 transition-colors">
                  {d.name}
                </h3>
                <p className="text-xs text-slate-500">{d.count}</p>
              </div>
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-end text-xs font-semibold text-brand-900">
                <span>Parcourir &rarr;</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
