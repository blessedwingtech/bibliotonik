"use client";

import React, { useState, useEffect, useContext } from "react";
import { SessionContext } from "next-auth/react";
import { PayButton } from "@/lib/pay-hub-client";
import { Heart, ShieldCheck, Sparkles } from "lucide-react";

export function DonationSection() {
  const sessionContext = useContext(SessionContext);
  const session = sessionContext?.data;

  const [currency, setCurrency] = useState<"USD" | "HTG">("USD");
  const [amount, setAmount] = useState<number>(15);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");

  // Pre-fill with authenticated user details if logged in
  useEffect(() => {
    if (session?.user) {
      if (session.user.name && !donorName) setDonorName(session.user.name);
      if (session.user.email && !donorEmail) setDonorEmail(session.user.email);
    }
  }, [session]);

  const presetsUSD = [5, 15, 30, 50, 100];
  const presetsHTG = [500, 1500, 3000, 5000, 10000];
  const activePresets = currency === "USD" ? presetsUSD : presetsHTG;

  const currentAmount = customAmount ? parseFloat(customAmount) || 1 : amount;

  const returnUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/soutenir?merci=true`
      : "https://biblio.bittonik.com/soutenir?merci=true";

  const cancelUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/soutenir`
      : "https://biblio.bittonik.com/soutenir";

  const webhookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/webhooks/pay-hub`
      : "https://biblio.bittonik.com/api/webhooks/pay-hub";

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-600 fill-rose-600/20" />
            Faire un don solidaire immédiat
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Cartes bancaires, Apple Pay, PayPal et <strong>MonCash (Haïti)</strong> unifiés via BitTonik Pay-Hub.
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setCurrency("USD");
              setAmount(15);
              setCustomAmount("");
            }}
            className={`px-3 py-1.5 rounded-md transition-all ${
              currency === "USD" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            USD ($)
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrency("HTG");
              setAmount(1500);
              setCustomAmount("");
            }}
            className={`px-3 py-1.5 rounded-md transition-all ${
              currency === "HTG" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            HTG (Gourdes / MonCash)
          </button>
        </div>
      </div>

      {/* Preset Amounts */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700">
          Choisissez un montant :
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          {activePresets.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setAmount(val);
                setCustomAmount("");
              }}
              className={`py-2.5 rounded-xl text-sm font-bold border transition-all ${
                !customAmount && amount === val
                  ? "bg-primary-50 border-primary-600 text-primary-900 ring-2 ring-primary-600/20"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {val} {currency}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Amount */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Ou montant libre ({currency}) :
          </label>
          <input
            type="number"
            min={currency === "USD" ? 1 : 50}
            step={currency === "USD" ? 1 : 50}
            placeholder={`ex: ${currency === "USD" ? "25" : "2500"}`}
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-700"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Votre nom ou organisation (optionnel) :
          </label>
          <input
            type="text"
            placeholder="Anonyme ou votre nom"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-700"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Votre courriel pour reçu (optionnel) :
          </label>
          <input
            type="email"
            placeholder="votre.email@exemple.com"
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-700"
          />
        </div>
      </div>

      {/* Action Pay Button */}
      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Paiement chiffré et sécurisé via <strong>BitTonik Pay-Hub</strong>
        </div>

        <PayButton
          label={`Soutenir avec Pay-Hub (${currentAmount} ${currency})`}
          variant="gradient"
          checkoutParams={{
            userId: session?.user?.id || "ANONYMOUS",
            email: donorEmail.trim() || session?.user?.email || "contributeur@bittonik.com",
            fullName: donorName.trim() || session?.user?.name || "Contributeur BiblioTonik",
            amount: currentAmount,
            currency: currency,
            sourceSite: "BIBLIOTONIK",
            type: "DONATION",
            siteName: "BiblioTonik",
            accentColor: "#0284c7",
            logoText: "BT",
            description: `Don de soutien à la mémoire intellectuelle d'Haïti (${currentAmount} ${currency})`,
            returnUrl,
            cancelUrl,
            webhookUrl,
            metadata: {
              type: "DONATION",
              currency,
              amount: currentAmount,
              donorName: donorName.trim() || "Anonyme",
            },
          }}
        />
      </div>
    </div>
  );
}
