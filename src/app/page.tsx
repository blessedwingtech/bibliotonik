import React from "react";
import Link from "next/link";
import {
  Search,
  PlusCircle,
  BookOpen,
  GraduationCap,
  Archive,
  FileText,
  ArrowRight,
  ShieldCheck,
  Heart,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AvisHubSection } from "@/components/reviews/AvisHubSection";

export default function HomePage() {
  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-coral-50 border border-coral-200/80 text-coral-700 text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
          <span>Dépôt institutionnel et patrimonial ouvert</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-slate-950 tracking-tight leading-tight">
          {t("home.heroTitle")}
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
          {t("home.heroSubtitle")}
        </p>

        {/* Central Search Bar */}
        <div className="max-w-3xl mx-auto mt-6">
          <form
            action="/recherche"
            method="GET"
            className="relative flex items-center shadow-sm"
          >
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              name="q"
              placeholder={t("common.searchPlaceholder")}
              className="w-full pl-11 pr-28 py-3.5 sm:py-4 rounded bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-brand-700 focus:border-brand-700"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2 sm:py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-medium text-xs sm:text-sm rounded-lg transition-colors"
            >
              {t("common.search")}
            </button>
          </form>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span>Suggestions :</span>
            <Link
              href="/recherche?q=histoire"
              className="hover:text-brand-900 underline underline-offset-2"
            >
              Histoire d&apos;Haïti
            </Link>
            <span>•</span>
            <Link
              href="/recherche?q=droit"
              className="hover:text-brand-900 underline underline-offset-2"
            >
              Droit constitutionnel
            </Link>
            <span>•</span>
            <Link
              href="/recherche?q=agronomie"
              className="hover:text-brand-900 underline underline-offset-2"
            >
              Agronomie & Environnement
            </Link>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/depot"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-brand-900 hover:bg-brand-800 border-l-[3px] border-l-coral-500 text-white font-medium text-sm shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-coral-400" />
            <span>{t("home.ctaDeposit")}</span>
          </Link>
          <Link
            href="/explorer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-paper-100 hover:bg-paper-200 border border-paper-300 text-slate-800 font-medium text-sm transition-colors"
          >
            <BookOpen className="w-4 h-4 text-slate-600" />
            <span>{t("home.ctaExplore")}</span>
          </Link>
        </div>
      </section>

      {/* Key Real Transparency Metrics (EF-45) */}
      <section className="bg-paper-50 border-y border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-brand-950">
                15
              </div>
              <div className="text-xs text-slate-600 font-medium">
                {t("home.statsPreserved")}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-brand-950">
                12
              </div>
              <div className="text-xs text-slate-600 font-medium">
                {t("home.statsAuthors")}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-brand-950">
                6
              </div>
              <div className="text-xs text-slate-600 font-medium">
                {t("home.statsInstitutions")}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-brand-950">
                68 Mo
              </div>
              <div className="text-xs text-slate-600 font-medium">
                {t("home.statsStorage")}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Typologies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-xl font-serif font-bold text-slate-900">
            Explorer par type d&apos;œuvre
          </h2>
          <Link
            href="/explorer"
            className="text-xs font-semibold text-brand-700 hover:text-brand-900 inline-flex items-center gap-1"
          >
            <span>Voir tout</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Card className="flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded bg-brand-50 text-brand-900 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">
                Thèses et mémoires
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Travaux universitaires de licence, master et doctorat issus des
                facultés haïtiennes et caribéennes.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <Badge variant="neutral">Licence / Master / Doc</Badge>
              <Link
                href="/explorer?type=THESIS_DISSERTATION"
                className="hover:text-brand-900 font-medium"
              >
                Consulter &rarr;
              </Link>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded bg-brand-50 text-brand-900 flex items-center justify-center">
                <Archive className="w-4 h-4" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">
                Archives et patrimoine
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Documents historiques, décrets, cartes, journaux d&apos;époque
                et manuscrits patrimoniaux numérisés.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <Badge variant="neutral">Domaine public</Badge>
              <Link
                href="/explorer?type=HISTORICAL_ARCHIVE"
                className="hover:text-brand-900 font-medium"
              >
                Consulter &rarr;
              </Link>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded bg-brand-50 text-brand-900 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">
                Rapports et études
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Diagnostics sectoriels, travaux d&apos;organisations de
                recherche, diagnostics économiques et environnementaux.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <Badge variant="neutral">Rapports techniques</Badge>
              <Link
                href="/explorer?type=REPORT_STUDY"
                className="hover:text-brand-900 font-medium"
              >
                Consulter &rarr;
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Avis-Hub Certified Reviews Section */}
      <AvisHubSection />

      {/* Independent Notice & Support Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-paper-100 border border-paper-300 rounded-lg p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-brand-900 tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Garantie d&apos;indépendance</span>
            </div>
            <h3 className="text-lg sm:text-xl font-serif font-bold text-slate-900">
              Soutenez le maintien d&apos;un patrimoine accessible à tous
            </h3>
            <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
              BiblioTonik est un service gratuit, souverain et sans publicité. Vos
              contributions citoyennes et mécénats financent l&apos;infrastructure, la sauvegarde
              multi-sites et la numérisation des œuvres rares d&apos;Haïti et de la Caraïbe.
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href="/soutenir"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Heart className="w-4 h-4 text-rose-400" />
              <span>Soutenir le projet</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
