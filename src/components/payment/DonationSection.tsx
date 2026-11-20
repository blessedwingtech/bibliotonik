"use client";

import React, { useState, useEffect, useContext } from "react";
import { SessionContext } from "next-auth/react";
import { buildPayCheckoutUrl } from "@/lib/pay-hub-client";
import { Heart, ShieldCheck, ArrowRight, Sparkles, Lock } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";

// ─── Preset amounts ───────────────────────────────────────────────────────────

const PRESETS = {
  USD: [5, 15, 30, 50, 100],
  HTG: [500, 1500, 3000, 5000, 10000],
};

// ─── Amount Pill Button ───────────────────────────────────────────────────────

function AmountPill({
  value,
  currency,
  selected,
  onClick,
}: {
  value: number;
  currency: "USD" | "HTG";
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative py-3 rounded-xl border-2 font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 ${
        selected
          ? "border-brand-900 bg-brand-900 text-white shadow-md scale-[1.03]"
          : "border-slate-200 bg-white text-slate-700 hover:border-brand-400 hover:bg-brand-50"
      }`}
    >
      <span className={`block text-lg leading-none ${selected ? "text-white" : "text-slate-900"}`}>
        {currency === "USD" ? "$" : ""}
        {value.toLocaleString()}
      </span>
      <span className={`block text-[10px] font-normal mt-0.5 ${selected ? "text-blue-100" : "text-slate-400"}`}>
        {currency}
      </span>
    </button>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function DonationSection() {
  const sessionContext = useContext(SessionContext);
  const session = sessionContext?.data;

  const [currency, setCurrency] = useState<"USD" | "HTG">("USD");
  const [selectedPreset, setSelectedPreset] = useState<number>(15);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");
  const [redirecting, setRedirecting] = useState(false);

  // Pre-fill authenticated user
  useEffect(() => {
    if (session?.user) {
      if (session.user.name && !donorName) setDonorName(session.user.name);
      if (session.user.email && !donorEmail) setDonorEmail(session.user.email);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const currentAmount = customAmount
    ? Math.max(parseFloat(customAmount) || 1, currency === "USD" ? 1 : 50)
    : selectedPreset;

  const isCustomActive = !!customAmount;

  const handleCurrencySwitch = (c: "USD" | "HTG") => {
    setCurrency(c);
    setSelectedPreset(c === "USD" ? 15 : 1500);
    setCustomAmount("");
  };

  const handleContribute = () => {
    setRedirecting(true);
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://biblio.bittonik.com";

    const url = buildPayCheckoutUrl({
      userId: session?.user?.id || "ANONYMOUS",
      email:
        donorEmail.trim() ||
        session?.user?.email ||
        "contributeur@bittonik.com",
      fullName:
        donorName.trim() ||
        session?.user?.name ||
        "Contributeur BiblioTonik",
      amount: currentAmount,
      currency,
      sourceSite: "BIBLIOTONIK",
      type: "DONATION",
      siteName: "BiblioTonik",
      accentColor: "#1b3c56",
      logoText: "BT",
      description: `Contribution solidaire à la mémoire intellectuelle d'Haïti — ${currentAmount} ${currency}`,
      returnUrl: `${origin}/soutenir?merci=true`,
      cancelUrl: `${origin}/soutenir`,
      webhookUrl: `${origin}/api/webhooks/pay-hub`,
      metadata: {
        type: "DONATION",
        currency,
        amount: currentAmount,
        donorName: donorName.trim() || "Anonyme",
      },
    });

    window.location.href = url;
  };

  const isValidAmount = currentAmount >= (currency === "USD" ? 1 : 50);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

      {/* ── Header ── */}
      <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full mb-2">
            <Heart className="w-3.5 h-3.5 fill-rose-600/40" />
            Contribution solidaire
          </div>
          <h3 className="text-xl font-serif font-bold text-slate-900 leading-tight">
            Soutenir BiblioTonik
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            Cartes bancaires, Apple Pay, PayPal et{" "}
            <strong className="text-slate-700">MonCash (Haïti)</strong> —
            traitement sécurisé via BitTonik Pay-Hub.
          </p>
        </div>

        {/* Currency switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start shrink-0">
          {(["USD", "HTG"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handleCurrencySwitch(c)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                currency === c
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {c === "USD" ? "$ USD" : "HTG / MonCash"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Amount selector ── */}
      <div className="px-6 py-5 space-y-4">
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          Choisissez un montant
        </p>

        <div className="grid grid-cols-5 gap-2">
          {PRESETS[currency].map((val) => (
            <AmountPill
              key={val}
              value={val}
              currency={currency}
              selected={!isCustomActive && selectedPreset === val}
              onClick={() => {
                setSelectedPreset(val);
                setCustomAmount("");
              }}
            />
          ))}
        </div>

        {/* Custom amount */}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold pointer-events-none">
            {currency === "USD" ? "$" : "HTG"}
          </span>
          <input
            type="number"
            min={currency === "USD" ? 1 : 50}
            step={currency === "USD" ? 1 : 50}
            placeholder={`Ou entrez un autre montant… (min. ${currency === "USD" ? "1 $" : "50 HTG"})`}
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-700 transition-colors ${
              isCustomActive
                ? "border-brand-900 bg-brand-50 font-semibold"
                : "border-slate-200 bg-slate-50"
            }`}
          />
        </div>
      </div>

      {/* ── Donor info ── */}
      <div className="px-6 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Votre nom ou organisation{" "}
            <span className="font-normal text-slate-400">(optionnel)</span>
          </label>
          <input
            type="text"
            placeholder="Anonyme ou votre nom"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-700 bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Courriel pour reçu{" "}
            <span className="font-normal text-slate-400">(optionnel)</span>
          </label>
          <input
            type="email"
            placeholder="votre.email@exemple.com"
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-700 bg-slate-50"
          />
        </div>
      </div>

      {/* ── CTA row ── */}
      <div className="px-6 pb-6 border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">

        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            Chiffré et sécurisé via{" "}
            <strong className="text-slate-700">BitTonik Pay-Hub</strong>
          </span>
        </div>

        {/* Big CTA button */}
        <button
          type="button"
          onClick={handleContribute}
          disabled={redirecting || !isValidAmount}
          className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-800 hover:opacity-95 active:scale-[.98] transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed w-full sm:w-auto whitespace-nowrap min-w-[220px]"
        >
          {redirecting ? (
            <>
              <Spinner size="sm" className="text-white" />
              <span>Redirection…</span>
            </>
          ) : (
            <>
              <Heart className="w-4 h-4 fill-white/30 shrink-0" />
              <span>
                Contribuer{" "}
                <span className="font-bold">
                  {currency === "USD" ? "$" : ""}
                  {currentAmount.toLocaleString()}{" "}
                  {currency}
                </span>
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </>
          )}
        </button>
      </div>

      {/* ── Reassurance strip ── */}
      <div className="bg-slate-50 border-t border-slate-100 px-6 py-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] text-slate-500">
        <span className="flex items-center gap-1">
          <Lock className="w-3 h-3 text-emerald-500" /> Aucune donnée stockée sur BiblioTonik
        </span>
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" /> Reçu automatique par courriel
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-blue-500" /> CB · Apple Pay · PayPal · MonCash
        </span>
      </div>
    </div>
  );
}
