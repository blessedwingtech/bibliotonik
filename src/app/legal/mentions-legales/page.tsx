import React from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Server, Mail, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Mentions Légales — BiblioTonik",
  description: "Informations éditoriales, hébergement et coordonnées légales de BiblioTonik.",
};

export default function MentionsLegalesPage() {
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
          Mentions Légales
        </h1>
        <p className="text-xs text-slate-500 mt-2">Dernière mise à jour : Novembre 2026</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-8 text-sm leading-relaxed text-slate-700">
        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary-700" />
            1. Éditeur de la plateforme
          </h2>
          <div className="space-y-1">
            <p>
              Le site <strong>biblio.bittonik.com</strong> est édité et administré par :
            </p>
            <p className="font-semibold text-slate-900">Blessed Wing Technology (BWT)</p>
            <p className="text-xs text-slate-600">
              Initiative technologique et académique pour la valorisation du patrimoine caribéen.
            </p>
            <p className="text-xs text-slate-600 flex items-center gap-1 pt-1">
              <Mail className="w-3.5 h-3.5 text-primary-700" /> Contact : contact@bittonik.com
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900 flex items-center gap-2">
            <Server className="w-5 h-5 text-primary-700" />
            2. Hébergement de l&apos;infrastructure
          </h2>
          <div className="space-y-1">
            <p>
              La plateforme est hébergée sur des serveurs virtuels privés (VPS) haute performance et sécurisés, administrés par Blessed Wing Technology.
            </p>
            <p className="text-xs text-slate-600">
              Sous-domaine applicatif : <code>https://biblio.bittonik.com</code>
            </p>
            <p className="text-xs text-slate-600">
              Hub de paiement et contribution externe : <code>https://pay.bittonik.com</code>
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-primary-700" />
            3. Limitation de responsabilité
          </h2>
          <p>
            Les œuvres académiques et manuscrits historiques publiés sur BiblioTonik sont déposés par leurs auteurs sous leur seule et entière responsabilité. Blessed Wing Technology n&apos;effectue aucune altération du contenu scientifique des travaux.
          </p>
          <p>
            En cas de contestation ou de litige sur les droits d&apos;un document, la procédure de signalement (Notice & Takedown) accessible via <code>/signaler</code> permet le traitement contradictoire et le retrait conservatoire rapide des documents litigieux.
          </p>
        </section>
      </div>
    </div>
  );
}
