import React from "react";
import Link from "next/link";
import { FileQuestion, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-brand-50 text-brand-900 flex items-center justify-center mx-auto border border-brand-100">
          <FileQuestion className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700">Erreur 404</span>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Document ou page introuvable
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            La ressource académique ou la page demandée n&apos;existe pas ou a été déplacée.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/explorer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-brand-900 text-white font-medium text-xs sm:text-sm hover:bg-brand-800 transition-colors shadow-sm"
          >
            <Search className="w-4 h-4" />
            <span>Explorer le fonds</span>
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm border border-slate-300 rounded hover:bg-slate-50 text-slate-700 font-medium transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Retour à l&apos;accueil</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
