import React from "react";
import Link from "next/link";
import { ShieldCheck, Heart, ExternalLink, Globe } from "lucide-react";
import { BiblioLogo } from "@/components/ui/BiblioLogo";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Mission */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <BiblioLogo size="sm" />
              <span className="font-serif font-bold text-lg tracking-tight">
                BiblioTonik
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dépôt numérique indépendant, ouvert et gratuit. Préservation
              pérenne, diffusion libre et valorisation de la production
              intellectuelle et patrimoniale.
            </p>
            <div className="pt-2 text-[11px] text-slate-400">
              Un projet d&apos;intérêt général porté par{" "}
              <span className="text-slate-300 font-medium">
                Blessed Wing Technology
              </span>
              .
            </div>
          </div>

          {/* Col 2: Navigation & Découverte */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Exploration
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/explorer"
                  className="hover:text-white transition-colors"
                >
                  Tous les documents
                </Link>
              </li>
              <li>
                <Link
                  href="/disciplines"
                  className="hover:text-white transition-colors"
                >
                  Disciplines académiques
                </Link>
              </li>
              <li>
                <Link
                  href="/institutions"
                  className="hover:text-white transition-colors"
                >
                  Universités et centres d&apos;études
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-white transition-colors"
                >
                  Foire aux questions (FAQ)
                </Link>
              </li>
              <li>
                <Link
                  href="/api/oai?verb=Identify"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>Moissonneur OAI-PMH (oai_dc)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Déontologie & Droit */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Cadre & Déontologie
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/legal/charte"
                  className="hover:text-white transition-colors"
                >
                  Charte de diffusion libre
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/licences"
                  className="hover:text-white transition-colors"
                >
                  Licences Creative Commons & PDM
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/cgu"
                  className="hover:text-white transition-colors"
                >
                  Conditions d&apos;utilisation
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/retrait"
                  className="hover:text-white transition-colors"
                >
                  Procédure de signalement (Notice & Takedown)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Soutien & Transparence */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Soutien & Indépendance
            </h4>
            <p className="text-xs text-slate-400">
              BiblioTonik est 100% sans publicité ni frais de consultation. Vos
              contributions assurent la bande passante et le stockage.
            </p>
            <div className="pt-1">
              <Link
                href="/soutenir"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-brand-700 hover:bg-brand-600 rounded transition-colors"
              >
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                <span>Faire un don solidaire</span>
              </Link>
            </div>
            <div className="pt-2">
              <Link
                href="/transparence"
                className="text-xs text-slate-400 hover:text-slate-200 underline underline-offset-2"
              >
                Consulter la page de transparence
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>
            © {new Date().getFullYear()} BiblioTonik. Logiciels libres et
            standards ouverts.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <span>Français</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-500" title="Prévu en phase ultérieure">
              Kreyòl (bientôt)
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-500" title="Prévu en phase ultérieure">
              English (soon)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
