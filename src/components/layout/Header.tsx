"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  PlusCircle,
  Heart,
  ShieldCheck,
  User,
  LogOut,
  FolderOpen,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { BiblioLogo } from "@/components/ui/BiblioLogo";

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const isStaff = userRole === "ADMIN" || userRole === "MODERATOR";

  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/explorer", label: t("nav.explore") },
    { href: "/disciplines", label: t("nav.disciplines") },
    { href: "/institutions", label: t("nav.institutions") },
    { href: "/numerisation", label: "Numériser" },
    { href: "/transparence", label: t("nav.transparency") },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-paper-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo & Title */}
          <div className="flex items-center shrink-0">
            <Link
              href="/"
              className="group flex items-center gap-2.5 text-brand-900 transition-colors"
            >
              <BiblioLogo size="md" className="group-hover:scale-[1.03] transition-transform" />
              <div className="flex flex-col">
                <span className="font-serif font-bold text-lg sm:text-xl tracking-tight text-brand-950">
                  BiblioTonik
                </span>
                <span className="text-[10px] text-slate-500 font-sans tracking-wider uppercase -mt-1 hidden sm:inline">
                  Dépôt Numérique Ouvert
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links (lg+) */}
          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
                    active
                      ? "text-brand-950 font-semibold bg-paper-200/60"
                      : "text-slate-600 hover:text-brand-900 hover:bg-paper-100"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full bg-coral-500" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs (Desktop / Tablet) */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <Link
              href="/soutenir"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-coral-700 bg-coral-50 hover:bg-coral-100 border border-coral-200/80 rounded-lg transition-colors"
              title="Soutenir BiblioTonik"
            >
              <Heart className="w-3.5 h-3.5 text-coral-500 fill-coral-500/20" />
              <span>Soutenir</span>
            </Link>

            <Link
              href="/depot"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-brand-900 hover:bg-brand-800 border-l-[3px] border-l-coral-500 rounded-lg shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4 text-coral-400" />
              <span>{t("nav.deposit")}</span>
            </Link>

            {status === "authenticated" ? (
              <div className="flex items-center gap-1 pl-2 ml-0.5 border-l border-paper-300">
                {isStaff && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-brand-950 bg-white border border-paper-300 hover:border-coral-400 rounded-lg shadow-2xs transition-colors"
                    title="Console d'administration"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-coral-500" />
                    <span className="hidden xl:inline">Admin</span>
                  </Link>
                )}
                <Link
                  href="/mes-documents"
                  className="p-2 text-slate-600 hover:text-brand-900 rounded-lg hover:bg-paper-200/60 transition-colors"
                  title="Mes documents"
                >
                  <FolderOpen className="w-4 h-4" />
                </Link>
                <Link
                  href="/profil"
                  className="p-2 text-slate-600 hover:text-brand-900 rounded-lg hover:bg-paper-200/60 transition-colors"
                  title="Mon profil"
                >
                  <User className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="p-2 text-slate-500 hover:text-coral-600 rounded-lg hover:bg-coral-50 transition-colors"
                  title="Se déconnecter"
                  aria-label="Se déconnecter"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/connexion"
                className="text-xs font-medium text-slate-700 hover:text-brand-950 px-3 py-1.5 rounded-lg border border-paper-300 bg-white/80 hover:bg-white transition-colors"
              >
                {t("nav.login")}
              </Link>
            )}
          </div>

          {/* Mobile / Tablet hamburger button (< lg) */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/depot"
              className="sm:hidden p-2 text-white bg-brand-900 rounded-lg shadow-xs"
              aria-label="Déposer un document"
            >
              <PlusCircle className="w-4 h-4 text-coral-400" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:text-brand-950 rounded-lg hover:bg-paper-200/60 focus:outline-none"
              aria-label="Menu principal"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-paper-200 bg-[#FAF8F5] px-4 pt-3 pb-5 space-y-1">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-paper-200/70 text-brand-950 font-semibold border-l-[3px] border-l-coral-500"
                    : "text-slate-700 hover:bg-paper-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-3 mt-2 border-t border-paper-200 flex flex-col gap-2">
            <Link
              href="/soutenir"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-coral-700 bg-coral-50 border border-coral-200 rounded-lg"
            >
              <Heart className="w-4 h-4 text-coral-500" />
              <span>Soutenir le projet</span>
            </Link>

            {status === "authenticated" ? (
              <>
                {isStaff && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-brand-950 bg-white border border-paper-300 rounded-lg"
                  >
                    <ShieldCheck className="w-4 h-4 text-coral-500" />
                    <span>Administration</span>
                  </Link>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/mes-documents"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-paper-200 rounded-lg"
                  >
                    Mes documents
                  </Link>
                  <Link
                    href="/profil"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-paper-200 rounded-lg"
                  >
                    Mon profil
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="text-center px-4 py-2 text-sm font-medium text-coral-600 hover:bg-coral-50 rounded-lg"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <Link
                href="/connexion"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2.5 text-sm font-medium text-white bg-brand-900 rounded-lg"
              >
                {t("nav.login")}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
