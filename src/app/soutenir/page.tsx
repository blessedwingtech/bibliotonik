import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { DonationSection } from "@/components/payment/DonationSection";
import {
  Heart,
  ShieldCheck,
  Server,
  HardDrive,
  Users,
  ExternalLink,
  Lock,
  Sparkles,
} from "lucide-react";

export const metadata = {
  title: "Soutenir BiblioTonik — Don et préservation du patrimoine intellectuel",
  description:
    "Contribuez à la pérennité de l'archive ouverte académique haïtienne et caribéenne.",
};

export default function SoutenirPage() {
  const payHubUrl = process.env.NEXT_PUBLIC_PAY_HUB_URL || "https://pay.bittonik.com";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-xs font-semibold">
          <Heart className="w-4 h-4 fill-current" />
          Pérennité & Indépendance
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 leading-tight">
          Soutenir la mémoire intellectuelle d&apos;Haïti et des Caraïbes
        </h1>
        <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          BiblioTonik est un dépôt numérique ouvert, souverain et gratuit porté par{" "}
          <strong className="text-slate-900 font-semibold">Blessed Wing Technology (BWT)</strong>.
          Vos contributions garantissent la sauvegarde durable de travaux de recherche uniques.
        </p>
      </div>

      {/* Interactive Pay-Hub Donation Section */}
      <DonationSection />

      {/* Primary CTA Box */}
      <div className="bg-gradient-to-br from-primary-900 via-primary-800 to-slate-900 text-white rounded-2xl p-8 sm:p-10 shadow-lg text-center space-y-6">
        <div className="max-w-xl mx-auto space-y-3">
          <h2 className="text-2xl font-serif font-bold">
            Faire un don ou étendre son quota de stockage
          </h2>
          <p className="text-sm text-primary-100 leading-relaxed">
            Toutes les contributions financières et les extensions de quota s&apos;effectuent de manière sécurisée via notre hub dédié unifié.
          </p>
        </div>

        <div>
          <a
            href={payHubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white text-primary-900 font-semibold text-sm shadow-md hover:bg-primary-50 transition-all transform hover:-translate-y-0.5"
          >
            <span>Accéder au Hub de contribution</span>
            <ExternalLink className="w-4 h-4 text-primary-700" />
          </a>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-primary-200">
          <Lock className="w-3.5 h-3.5" />
          <span>
            Aucune donnée bancaire ou transactionnelle n&apos;est collectée ni stockée sur BiblioTonik.
          </span>
        </div>
      </div>

      {/* Transparency: Where do the funds go? */}
      <div className="space-y-6">
        <h2 className="text-xl font-serif font-bold text-slate-900">
          Où vont vos contributions ?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
            <Server className="w-6 h-6 text-primary-700" />
            <h3 className="font-semibold text-slate-900 text-sm">
              Infrastructure & Serveurs
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Hébergement VPS haute disponibilité, processeurs pour le moteur OCR et bande passante optimisée pour les réseaux mobiles haïtiens (3G/4G).
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
            <HardDrive className="w-6 h-6 text-emerald-600" />
            <h3 className="font-semibold text-slate-900 text-sm">
              Stockage & Sauvegardes redondantes
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Préservation permanente des fichiers PDF originaux (Master), format d&apos;archivage PDF/A-2b, et réplication chiffrée multi-sites.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            <h3 className="font-semibold text-slate-900 text-sm">
              Indépendance & Logiciel Libre
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Garantie d&apos;un accès public perpétuel, sans publicité commerciale ni revente de données personnelles ou métadonnées universitaires.
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Contribution Options */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Formes de soutien possibles
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
            <p className="font-bold text-slate-900 text-sm">Don ponctuel</p>
            <p className="text-xs text-slate-600">
              Pour soutenir les frais d&apos;hébergement courants et les sauvegardes du dépôt.
            </p>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
            <p className="font-bold text-slate-900 text-sm">Extension de quota auteur</p>
            <p className="text-xs text-slate-600">
              Pour les chercheurs prolifiques souhaitant dépasser la limite gratuite de 400 Mo.
            </p>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
            <p className="font-bold text-slate-900 text-sm">Mécénat institutionnel</p>
            <p className="text-xs text-slate-600">
              Pour les universités, laboratoires et fondations souhaitant numériser et verser des corpus entiers.
            </p>
          </div>
        </div>

        <div className="text-center pt-2">
          <a
            href={payHubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-700 font-semibold text-xs underline inline-flex items-center gap-1"
          >
            Choisir votre formule de soutien sur pay.bittonik.com
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
