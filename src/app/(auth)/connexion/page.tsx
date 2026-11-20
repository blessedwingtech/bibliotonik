"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified");
  const registered = searchParams.get("registered");
  const callbackUrl = searchParams.get("callbackUrl") || "/depot";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Identifiants incorrects ou compte inexistant.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6 bg-white p-8 border border-slate-200 rounded shadow-xs">
      <div className="text-center space-y-2">
        <div className="w-10 h-10 rounded bg-brand-900 text-white font-serif text-xl font-bold flex items-center justify-center mx-auto">
          B
        </div>
        <h1 className="text-2xl font-serif font-bold text-slate-900">
          Connexion à BiblioTonik
        </h1>
        <p className="text-xs text-slate-500">
          Accédez à votre espace auteur pour déposer et gérer vos travaux.
        </p>
      </div>

      {verified && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>
            Votre adresse email a été vérifiée avec succès. Vous pouvez vous
            connecter.
          </span>
        </div>
      )}

      {registered && (
        <div className="p-3 bg-brand-50 border border-brand-200 text-brand-900 rounded text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>
            Compte créé ! Veuillez vérifier votre boîte de réception pour
            valider votre email.
          </span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Google OAuth Login Button */}
      <div>
        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl })}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-2xs"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continuer avec mon compte Google</span>
        </button>
      </div>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-slate-200 w-full" />
        <span className="bg-white px-3 text-[11px] text-slate-400 uppercase tracking-wider">
          ou par courriel
        </span>
        <div className="border-t border-slate-200 w-full" />
      </div>

      {/* Credentials Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Adresse email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre.nom@universite.edu"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-700">
              Mot de passe
            </label>
            <Link
              href="/mot-de-passe-oublie"
              className="text-[11px] text-brand-700 hover:text-brand-900"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
          />
        </div>

        <Button type="submit" disabled={loading} className="w-full py-2.5">
          <LogIn className="w-4 h-4 mr-1.5" />
          <span>{loading ? "Connexion en cours..." : "Se connecter"}</span>
        </Button>
      </form>

      <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
        Vous n&apos;avez pas encore de compte ?{" "}
        <Link
          href={`/inscription?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="text-brand-800 font-semibold hover:underline"
        >
          Créer un compte auteur
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <Suspense
        fallback={<div className="text-xs text-slate-500">Chargement...</div>}
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
