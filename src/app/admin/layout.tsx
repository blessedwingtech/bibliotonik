import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import { ShieldCheck, LayoutDashboard, Flag, FileText, Cpu, Building, AlertTriangle } from "lucide-react";

export const metadata = {
  title: "Administration — BiblioTonik",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/connexion?callbackUrl=/admin");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Admin Bar */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="font-semibold text-sm tracking-wide">
                BiblioTonik — Console d&apos;Administration
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Connecté en tant que <span className="text-white font-medium">{session.user.email}</span> (ADMIN)
            </div>
          </div>
        </div>
      </div>

      {/* Admin Subnav */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-6 overflow-x-auto py-3 text-sm font-medium">
            <Link
              href="/admin"
              className="flex items-center gap-2 text-slate-700 hover:text-primary-700 whitespace-nowrap pb-1"
            >
              <LayoutDashboard className="w-4 h-4" />
              Vue générale
            </Link>
            <Link
              href="/admin/signalements"
              className="flex items-center gap-2 text-slate-700 hover:text-primary-700 whitespace-nowrap pb-1"
            >
              <Flag className="w-4 h-4" />
              Modération des signalements
            </Link>
            <Link
              href="/admin/institutions"
              className="flex items-center gap-2 text-slate-700 hover:text-primary-700 whitespace-nowrap pb-1"
            >
              <Building className="w-4 h-4" />
              Universités & Institutions
            </Link>
            <Link
              href="/admin/audit"
              className="flex items-center gap-2 text-slate-700 hover:text-primary-700 whitespace-nowrap pb-1"
            >
              <FileText className="w-4 h-4" />
              Journal d&apos;audit
            </Link>
            <Link
              href="/admin/jobs"
              className="flex items-center gap-2 text-slate-700 hover:text-primary-700 whitespace-nowrap pb-1"
            >
              <Cpu className="w-4 h-4" />
              Tâches d&apos;arrière-plan
            </Link>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </div>
    </div>
  );
}
