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
      <div id="faire-un-don">
        <DonationSection />
      </div>

      {/* Security & Guarantee Box */}
      <div className="bg-gradient-to-br from-brand-950 via-brand-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md text-center space-y-4">
        <div className="max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Passerelle financière universelle BitTonik Pay-Hub</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold">
            Contributions 100% sécurisées &amp; reçus automatiques
          </h2>
          <p className="text-xs sm:text-sm text-brand-100 leading-relaxed">
            Vos contributions sont directement traitées par les protocoles bancaires certifiés (CB, Apple Pay, PayPal) et mobile money (MonCash). Aucune donnée financière n&apos;est stockée sur BiblioTonik.
          </p>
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
            <p className="font-bold text-slate-900 text-sm">Préservation & Numérisation</p>
            <p className="text-xs text-slate-600">
              Pour financer la capture haute résolution d&apos;archives et manuscrits anciens en péril.
            </p>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
            <p className="font-bold text-slate-900 text-sm">Mécénat institutionnel</p>
            <p className="text-xs text-slate-600">
              Pour les universités, laboratoires et fondations souhaitant valoriser leurs fonds documentaires.
            </p>
          </div>
        </div>

        <div className="text-center pt-2">
          <a
            href="#faire-un-don"
            className="text-brand-900 font-semibold text-xs underline inline-flex items-center gap-1"
          >
            Choisir mon don avec le formulaire Pay-Hub ci-dessus &uarr;
          </a>
        </div>
      </div>
    </div>
  );
}
