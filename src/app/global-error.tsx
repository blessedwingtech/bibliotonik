"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center space-y-6">
          <h1 className="text-xl font-bold font-serif text-slate-900">
            Une erreur critique est survenue
          </h1>
          <p className="text-xs text-slate-600">
            L&apos;application a rencontré un problème inattendu lors du chargement.
          </p>
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 rounded bg-[#1b3c56] text-white font-medium text-xs hover:bg-[#102538] transition-colors"
          >
            Recharger l&apos;application
          </button>
        </div>
      </body>
    </html>
  );
}
