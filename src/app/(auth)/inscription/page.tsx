"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus, AlertCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/depot";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [institution, setInstitution] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!acceptTerms) {
      setError(
        "Vous devez accepter les conditions d'utilisation et la charte déontologique.",
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          institution: institution.trim() || undefined,
          discipline: discipline.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error || "Une erreur est survenue lors de l'inscription.",
        );
      } else {
        router.push(`/connexion?registered=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
      }
    } catch {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6 bg-white p-8 border border-slate-200 rounded shadow-xs">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded bg-brand-900 text-white font-serif text-xl font-bold flex items-center justify-center mx-auto">
            B
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900">
            Inscription Auteur
          </h1>
          <p className="text-xs text-slate-500">
            Rejoignez BiblioTonik pour déposer et préserver vos travaux de
            recherche.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nom complet ou d&apos;auteur{" "}
              <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Jean Jacques ou Marie Célestin"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Adresse email <span className="text-rose-600">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.adresse@institution.edu"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mot de passe <span className="text-rose-600">*</span>
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Au moins 8 caractères, 1 majuscule, 1 chiffre"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Haché avec l&apos;algorithme standardisé Argon2id (sécurité
              maximale).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution de rattachement (facultatif)
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Ex. Université d'État d'Haïti"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discipline principale (facultatif)
              </label>
              <input
                type="text"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                placeholder="Ex. Histoire, Droit, Agronomie"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-brand-900 focus:ring-brand-700"
              />
              <span>
                J&apos;accepte les{" "}
                <Link
                  href="/legal/cgu"
                  className="text-brand-900 underline underline-offset-2"
                >
                  conditions d&apos;utilisation
                </Link>{" "}
                et la{" "}
                <Link
                  href="/legal/charte"
                  className="text-brand-900 underline underline-offset-2"
                >
                  charte de diffusion libre
                </Link>
                . Aucun contenu illicite ou contrefaisant n&apos;est toléré.
              </span>
            </label>
          </div>

          <div className="p-3 bg-paper-100 rounded border border-paper-300 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-900 shrink-0 mt-0.5" />
            <span>
              <strong>Collecte minimale & vie privée :</strong> Vos données ne
              sont jamais vendues ni partagées à des tiers publicitaires. Vos
              fichiers sont protégés et conservés durablement.
            </span>
          </div>

          <Button type="submit" disabled={loading} className="w-full py-2.5">
            <UserPlus className="w-4 h-4 mr-1.5" />
            <span>
              {loading ? "Création du compte..." : "Créer mon compte auteur"}
            </span>
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Vous possédez déjà un compte ?{" "}
          <Link
            href={`/connexion?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            className="text-brand-800 font-semibold hover:underline"
          >
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] flex items-center justify-center text-xs text-slate-500">Chargement...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
