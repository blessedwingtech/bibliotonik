"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Menu, X, PlusCircle, Heart } from "lucide-react";
import { t } from "@/lib/i18n";

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-brand-900 hover:text-brand-700 transition-colors"
            >
              <div className="w-9 h-9 rounded bg-brand-900 text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs">
                B
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-xl tracking-tight text-brand-950">
                  BiblioTonik
                </span>
                <span className="text-[10px] text-slate-500 font-sans tracking-wide uppercase -mt-1 hidden sm:inline">
                  Dépôt Numérique Ouvert
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
            <Link href="/" className="hover:text-brand-900 transition-colors">
              {t("nav.home")}
            </Link>
            <Link
              href="/explorer"
              className="hover:text-brand-900 transition-colors"
            >
              {t("nav.explore")}
            </Link>
            <Link
              href="/disciplines"
              className="hover:text-brand-900 transition-colors"
            >
              {t("nav.disciplines")}
            </Link>
            <Link
              href="/institutions"
              className="hover:text-brand-900 transition-colors"
            >
              {t("nav.institutions")}
            </Link>
            <Link
              href="/numerisation"
              className="hover:text-brand-900 transition-colors flex items-center gap-1"
            >
              <span>Numériser</span>
            </Link>
            <Link
              href="/transparence"
              className="hover:text-brand-900 transition-colors"
            >
              {t("nav.transparency")}
            </Link>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="https://pay.bittonik.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-paper-100 hover:bg-paper-200 border border-paper-300 rounded transition-colors"
              title="Soutenir BiblioTonik via Pay Hub"
            >
              <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600/20" />
              <span>Soutenir</span>
            </Link>

            <Link
              href="/depot"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-brand-900 hover:bg-brand-800 rounded shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t("nav.deposit")}</span>
            </Link>

            <Link
              href="/connexion"
              className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1"
            >
              {t("nav.login")}
            </Link>
          </div>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/depot"
              className="p-1.5 text-white bg-brand-900 rounded"
              aria-label="Déposer un document"
            >
              <PlusCircle className="w-5 h-5" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded focus:outline-none"
              aria-label="Menu principal"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            {t("nav.home")}
          </Link>
          <Link
            href="/explorer"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            {t("nav.explore")}
          </Link>
          <Link
            href="/disciplines"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            {t("nav.disciplines")}
          </Link>
          <Link
            href="/institutions"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            {t("nav.institutions")}
          </Link>
          <Link
            href="/numerisation"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            Numériser un document (Scanner mobile)
          </Link>
          <Link
            href="/transparence"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            {t("nav.transparency")}
          </Link>
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="https://pay.bittonik.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-paper-100 border border-paper-300 rounded"
            >
              <Heart className="w-4 h-4 text-rose-600" />
              <span>Soutenir le projet (Pay Hub)</span>
            </Link>
            <Link
              href="/connexion"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded"
            >
              {t("nav.login")}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
