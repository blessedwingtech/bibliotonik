import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { HelpCircle, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Foire aux questions (FAQ)",
  description:
    "Réponses claires sur le fonctionnement de BiblioTonik : dépôt gratuit, identifiants pérennes, licences Creative Commons, préservation PDF/A, OAI-PMH et écosystème Blessed Wing Technology.",
  alternates: {
    canonical: "/faq",
  },
};

const FAQ_ITEMS = [
  {
    question: "Qu'est-ce que BiblioTonik ?",
    answer:
      "BiblioTonik est un dépôt numérique indépendant, ouvert et sans publicité, dédié à la conservation pérenne et à la diffusion des écrits intellectuels : thèses, mémoires, livres, essais, rapports d'études et archives historiques. Il est porté par Blessed Wing Technology (écosystème BitTonik).",
  },
  {
    question: "Le dépôt et la consultation de documents sont-ils gratuits ?",
    answer:
      "Oui. La consultation, la recherche plein texte et le dépôt de documents sont gratuits. Chaque compte auteur dispose par défaut d'un quota de 10 dépôts par semaine, jusqu'à 50 Mo par fichier PDF (paramétrable) et 2 Go d'espace de stockage.",
  },
  {
    question: "Quels formats et quelles licences sont acceptés ?",
    answer:
      "Les dépôts s'effectuent au format PDF. L'auteur choisit le niveau d'ouverture (accès libre, lecture en ligne seule, aperçu ou embargo/notice seule) ainsi que la licence de diffusion : Creative Commons (CC BY, CC BY-SA, CC BY-NC, CC BY-NC-SA, CC BY-ND, CC BY-NC-ND), CC0, Domaine public (PDM) ou Tous droits réservés.",
  },
  {
    question: "Comment les citations et la pérennité sont-elles garanties ?",
    answer:
      "Chaque œuvre reçoit un identifiant permanent (btk-AAAA-...) et des citations prêtes à copier aux formats APA, MLA, Chicago, Harvard, ISO 690, BibTeX et RIS. Le fichier maître est conservé intact avec empreinte SHA-256, accompagné de dérivés PDF/A + OCR et d'un point d'accès OAI-PMH.",
  },
  {
    question: "Puis-je numériser un document papier depuis mon téléphone ?",
    answer:
      "Oui. L'outil intégré /numerisation permet de photographier des pages depuis un smartphone, de les réorganiser et de générer directement un document PDF prêt pour le dépôt.",
  },
  {
    question: "Comment soutenir financièrement BiblioTonik ?",
    answer:
      "Les dons volontaires et contributions sont traités via BitTonik Pay-Hub (cartes bancaires, Apple Pay, PayPal, MonCash). Aucune donnée bancaire n'est stockée sur BiblioTonik.",
  },
];

export default function FaqPage() {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: appUrl },
      { "@type": "ListItem", position: 2, name: "FAQ", item: `${appUrl}/faq` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="space-y-3 border-b border-paper-200 pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-coral-600">
            <HelpCircle className="w-4 h-4" />
            <span>Questions fréquentes</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-slate-900">
            Foire aux questions — BiblioTonik
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Tout savoir sur le dépôt, la préservation numérique, les licences
            ouvertes et l&apos;accès aux travaux académiques sur BiblioTonik.
          </p>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <section
              key={item.question}
              className="bg-white border border-paper-200 border-l-[3px] border-l-coral-500 rounded-xl p-6 space-y-2 shadow-2xs"
            >
              <h2 className="font-serif font-bold text-base text-slate-900">
                {item.question}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.answer}
              </p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 bg-paper-100 border border-paper-200 rounded-xl p-6">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-900">
              Prêt à déposer ou explorer les travaux ?
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Consultez le fonds documentaire ou publiez votre manuscrit dès
              aujourd&apos;hui.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/explorer"
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-paper-300 rounded-lg hover:bg-paper-50 transition-colors"
            >
              Explorer
            </Link>
            <Link
              href="/depot"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-900 hover:bg-brand-800 border-l-[3px] border-l-coral-500 rounded-lg transition-colors"
            >
              <span>Déposer un document</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
