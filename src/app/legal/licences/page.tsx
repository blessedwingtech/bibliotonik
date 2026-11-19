import React from "react";
import Link from "next/link";
import { ArrowLeft, Scale, CheckCircle, ExternalLink } from "lucide-react";

export const metadata = {
  title: "Guide des Licences ouvertes — BiblioTonik",
  description:
    "Comprendre les licences Creative Commons et le droit d'auteur appliqués aux travaux académiques.",
};

export default function LicencesPage() {
  const licenses = [
    {
      code: "CC BY 4.0",
      name: "Attribution 4.0 International",
      recommended: true,
      desc: "Autorise tout type d'utilisation (y compris commerciale) et la création d'œuvres dérivées, à la seule condition de citer convenablement l'auteur.",
      url: "https://creativecommons.org/licenses/by/4.0/",
    },
    {
      code: "CC BY-SA 4.0",
      name: "Attribution - Partage dans les Mêmes Conditions",
      recommended: false,
      desc: "Autorise toute exploitation sous réserve de citer l'auteur et de diffuser toute œuvre dérivée sous la même licence (licence virale).",
      url: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    {
      code: "CC BY-NC 4.0",
      name: "Attribution - Pas d'Utilisation Commerciale",
      recommended: false,
      desc: "Permet la réutilisation et la modification à des fins non commerciales uniquement, avec citation de l'auteur.",
      url: "https://creativecommons.org/licenses/by-nc/4.0/",
    },
    {
      code: "CC0 / PDM",
      name: "Domaine Public / Renonciation aux droits",
      recommended: false,
      desc: "L'auteur place volontairement son œuvre dans le domaine public mondial ou s'applique aux archives historiques libres de droits.",
      url: "https://creativecommons.org/publicdomain/zero/1.0/",
    },
  ];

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
          Guide des Licences & Propriété Intellectuelle
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Comment choisir la licence adaptée pour protéger et diffuser vos écrits académiques.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-serif font-bold text-slate-900 flex items-center gap-2">
          <Scale className="w-5 h-5 text-primary-700" />
          Pourquoi choisir une licence Creative Commons ?
        </h2>
        <p>
          En droit d&apos;auteur classique, le principe « tous droits réservés » bloque par défaut la réutilisation scientifique. En appliquant une licence Creative Commons à votre thèse, mémoire ou article, vous accordez d&apos;avance au public le droit de lire, télécharger et citer légalement votre travail, tout en restant reconnu comme l&apos;auteur légitime et exclusif.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900">
          Les licences disponibles sur BiblioTonik
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {licenses.map((lic) => (
            <div
              key={lic.code}
              className={`bg-white border rounded-xl p-5 shadow-sm space-y-3 relative ${
                lic.recommended ? "border-primary-500 ring-1 ring-primary-500" : "border-slate-200"
              }`}
            >
              {lic.recommended && (
                <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider bg-primary-100 text-primary-800 px-2 py-0.5 rounded-full">
                  Recommandé Science Ouverte
                </span>
              )}
              <h3 className="font-bold text-slate-900 text-base">{lic.code}</h3>
              <p className="text-xs font-semibold text-slate-500">{lic.name}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{lic.desc}</p>
              <a
                href={lic.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary-700 font-semibold underline inline-flex items-center gap-1"
              >
                Consulter le texte légal officiel
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
