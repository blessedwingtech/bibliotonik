import React from "react";
import Link from "next/link";
import { BookOpen, ShieldCheck, Scale, Globe, ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Charte éthique et scientifique — BiblioTonik",
  description:
    "Principes directeurs pour la conservation ouverte et souveraine du patrimoine intellectuel haïtien.",
};

export default function ChartePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <Link
          href="/"
          className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Retour à l&apos;accueil
        </Link>
        <h1 className="text-3xl font-serif font-bold text-slate-900">
          Charte éthique et scientifique de conservation numérique
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Adoptée pour garantir l&apos;indépendance, la rigueur et la pérennité de l&apos;archive ouverte BiblioTonik.
        </p>
      </div>

      <div className="prose prose-slate max-w-none text-sm leading-relaxed space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3">
          <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary-700" />
            Article 1 — Mission de service public et bien commun
          </h2>
          <p className="text-slate-700">
            BiblioTonik a pour vocation première de collecter, préserver, valoriser et diffuser librement la production intellectuelle, scientifique, juridique et culturelle issue d&apos;Haïti, de la Caraïbe et de leurs diasporas. La plateforme est conçue comme un bien commun numérique pérenne, indépendant de toute ingérence marchande.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3">
          <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-5 h-5 text-primary-700" />
            Article 2 — Respect strict de la propriété intellectuelle et du droit moral
          </h2>
          <p className="text-slate-700">
            Tout auteur déposant un travail conserve l&apos;intégralité de ses droits moraux et patrimoniaux. En déposant son œuvre, il accorde à BiblioTonik une licence non exclusive de diffusion et d&apos;archivage selon la modalité choisie (Creative Commons ou consultation restreinte). L&apos;auteur garantit détenir les droits nécessaires ou agir avec l&apos;accord explicite des coauteurs et de l&apos;institution de soutenance.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3">
          <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary-700" />
            Article 3 — Intégrité scientifique et authenticité des documents
          </h2>
          <p className="text-slate-700">
            BiblioTonik garantit la traçabilité intégrale et l&apos;immuabilité des manuscrits originaux grâce à l&apos;empreinte cryptographique SHA-256. Aucune altération éditoriale du contenu déposé n&apos;est tolérée. En cas d&apos;évolution d&apos;une recherche, un système strict de versionnage est mis à la disposition des chercheurs afin de documenter historiquement les révisions.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3">
          <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary-700" />
            Article 4 — Accessibilité universelle et sobriété numérique
          </h2>
          <p className="text-slate-700">
            Consciente des contraintes de connectivité et de bande passante dans les Caraïbes et en Haïti, la plateforme applique des critères stricts de sobriété numérique : streaming partiel des documents par pages, génération de dérivés allégés pour téléphones mobiles et temps de chargement ultra-rapides.
          </p>
        </section>
      </div>
    </div>
  );
}
