import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, CheckCircle } from "lucide-react";

export const metadata = {
  title: "Politique de confidentialité (RGPD) — BiblioTonik",
  description:
    "Engagements de protection des données personnelles et droits des utilisateurs.",
};

export default function ConfidentialitePage() {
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
          Politique de Confidentialité & Protection des Données (RGPD)
        </h1>
        <p className="text-xs text-slate-500 mt-2">Dernière mise à jour : Novembre 2026</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-8 text-sm leading-relaxed text-slate-700">
        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary-700" />
            1. Principe fondamental : Zéro profilage et zéro cookie publicitaire
          </h2>
          <p>
            BiblioTonik respecte scrupuleusement la vie privée de ses utilisateurs et auteurs. Nous ne vendons, ne louons et ne transférons aucune donnée personnelle à des courtiers en données ou des tiers publicitaires.
          </p>
          <p>
            La consultation des notices et la lecture des documents en libre accès ne requièrent aucun compte utilisateur et ne déposent aucun cookie de traçage publicitaire.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            2. Données collectées lors de l&apos;inscription d&apos;un auteur
          </h2>
          <p>
            Lorsqu&apos;un chercheur ou un étudiant crée un compte auteur, nous collectons strictement :
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Nom et prénom de l&apos;auteur ;</li>
            <li>Adresse électronique de contact (vérifiée par courriel) ;</li>
            <li>Mot de passe (chiffré irréversiblement avec l&apos;algorithme hautement sécurisé Argon2id) ;</li>
            <li>Identifiant ORCID optionnel.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            3. Droit d&apos;accès, de portabilité et de suppression en libre-service
          </h2>
          <p>
            Conformément aux normes internationales de protection des données (RGPD) :
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Droit de portabilité :</strong> Vous pouvez à tout moment télécharger l&apos;intégralité de vos données personnelles au format JSON directement depuis votre page <Link href="/profil" className="text-primary-700 underline font-medium">Mon profil</Link> (endpoint <code>/api/user/export</code>).
            </li>
            <li>
              <strong>Droit à l&apos;effacement :</strong> Vous pouvez demander la suppression immédiate et définitive de votre compte depuis votre profil (endpoint <code>/api/user/delete</code>).
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            4. Hébergement et sécurité
          </h2>
          <p>
            Toutes les données sont hébergées sur des serveurs sécurisés avec pare-feu renforcé, certificat SSL/TLS Let&apos;s Encrypt et réplication chiffrée. Les analyses antivirales systématiques (ClamAV) garantissent la salubrité des dépôts.
          </p>
        </section>
      </div>
    </div>
  );
}
