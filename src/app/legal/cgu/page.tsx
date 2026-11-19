import React from "react";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Conditions Générales d'Utilisation (CGU) — BiblioTonik",
  description:
    "Règles et conditions d'accès, de dépôt et de consultation sur BiblioTonik.",
};

export default function CguPage() {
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
          Conditions Générales d&apos;Utilisation (CGU)
        </h1>
        <p className="text-xs text-slate-500 mt-2">Dernière mise à jour : Novembre 2026</p>
      </div>

      {/* Mandatory Legal Review Disclaimer */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-amber-900 uppercase tracking-wider">
              Avis juridique préalable
            </p>
            <p className="text-xs text-amber-800 leading-relaxed">
              Ce texte constitue un modèle opérationnel de conditions générales d&apos;utilisation établi par l&apos;équipe technique. Il est explicitement marqué :{" "}
              <strong>« À faire valider par un juriste qualifié »</strong> en droit haïtien, caribéen et international avant toute utilisation formelle engageant la responsabilité statutaire de l&apos;éditeur.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-8 text-sm leading-relaxed text-slate-700">
        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            1. Objet et champ d&apos;application
          </h2>
          <p>
            Les présentes Conditions Générales d&apos;Utilisation (ci-après « CGU ») régissent l&apos;accès, la consultation et le dépôt de documents sur la plateforme BiblioTonik (accessible à l&apos;adresse biblio.bittonik.com), éditée par l&apos;entité Blessed Wing Technology (BWT).
          </p>
          <p>
            Toute utilisation de la plateforme emporte acceptation pleine et entière des présentes CGU.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            2. Compte utilisateur et responsabilités de l&apos;auteur
          </h2>
          <p>
            Pour déposer un document, l&apos;utilisateur doit créer un compte personnel. L&apos;auteur certifie sur l&apos;honneur :
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Être l&apos;auteur ou le coauteur légitime du document déposé, ou avoir reçu mandat exprès de le déposer ;</li>
            <li>Que le document ne viole aucun droit de propriété intellectuelle, droit d&apos;auteur, brevet ou secret d&apos;affaires tiers ;</li>
            <li>Que le document ne contient aucun propos diffamatoire, injurieux ou attentatoire à la vie privée ;</li>
            <li>Que le fichier transmis est exempt de virus ou de code malveillant (contrôlé automatiquement via ClamAV).</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            3. Procédure de retrait (Tombstone & Préservation)
          </h2>
          <p>
            Afin de préserver l&apos;intégrité des citations académiques et le travail des bibliothèques partenaires, un document publié ne peut pas faire l&apos;objet d&apos;une suppression anonyme ou silencieuse.
          </p>
          <p>
            En cas de retrait légitime (ordonnance judiciaire, signalement avéré ou demande motivée de l&apos;auteur), le fichier PDF est désactivé, et la notice publique conserve une mention explicative pérenne (« Notice retirée / Tombstone »).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            4. Procédure de signalement (Notice & Takedown)
          </h2>
          <p>
            Toute personne constatant une atteinte à ses droits peut soumettre une notification motivée via le formulaire public accessible à l&apos;adresse <code>/signaler</code>. Les administrateurs s&apos;engagent à examiner tout signalement dans les meilleurs délais et à appliquer, si nécessaire, les mesures conservatoires appropriées.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-serif font-bold text-slate-900">
            5. Quotas et contribution aux frais de stockage
          </h2>
          <p>
            L&apos;utilisation standard est entièrement gratuite, plafonnée à 5 dépôts par semaine et 400 Mo d&apos;espace de stockage par auteur. Tout besoin supérieur ou don volontaire s&apos;effectue de façon sécurisée via le portail de contribution unifié <code>pay.bittonik.com</code>.
          </p>
        </section>
      </div>
    </div>
  );
}
