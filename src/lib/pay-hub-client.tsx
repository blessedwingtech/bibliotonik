"use client";

import React, { useState } from "react";

export interface BuildCheckoutUrlParams {
  baseUrl?: string;
  userId: string;
  email: string;
  fullName?: string;
  amount: number;
  currency?: string; // "USD" | "EUR" | "HTG"
  sourceSite: string; // Ex: "BIBLIOTONIK", "PRESSTONIK", "MEMOTONIK"
  type?: "ONE_TIME" | "SUBSCRIPTION" | "DONATION";
  planId?: string;
  description?: string;
  returnUrl: string;
  cancelUrl?: string;
  webhookUrl?: string; // URL directe du webhook de ce satellite
  siteName?: string; // Nom affiché (ex: "BiblioTonik")
  accentColor?: string; // Hex (ex: "#0284c7")
  logoText?: string; // 2 initiales (ex: "BT")
  logoUrl?: string;
  metadata?: Record<string, any>;
}

export function buildPayCheckoutUrl(params: BuildCheckoutUrlParams): string {
  const host =
    params.baseUrl ||
    (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_PAY_HUB_URL) ||
    "https://pay.bittonik.com";

  const cleanHost = host.replace(/\/+$/, "");
  const url = new URL(`${cleanHost}/checkout`);

  url.searchParams.set("user_id", params.userId);
  url.searchParams.set("email", params.email);
  if (params.fullName) url.searchParams.set("full_name", params.fullName);
  url.searchParams.set("amount", params.amount.toString());
  url.searchParams.set("currency", params.currency || "USD");
  url.searchParams.set("source_site", params.sourceSite);
  url.searchParams.set("type", params.type || "ONE_TIME");
  if (params.planId) url.searchParams.set("plan_id", params.planId);
  if (params.description) url.searchParams.set("description", params.description);
  url.searchParams.set("return_url", params.returnUrl);
  if (params.cancelUrl) url.searchParams.set("cancel_url", params.cancelUrl);

  if (params.webhookUrl) url.searchParams.set("webhook_url", params.webhookUrl);
  if (params.siteName) url.searchParams.set("site_name", params.siteName);
  if (params.accentColor) url.searchParams.set("accent_color", params.accentColor);
  if (params.logoText) url.searchParams.set("logo_text", params.logoText);
  if (params.logoUrl) url.searchParams.set("logo_url", params.logoUrl);

  if (params.metadata) {
    url.searchParams.set("metadata", JSON.stringify(params.metadata));
  }

  return url.toString();
}

/**
 * Vérification de la signature HMAC-SHA256 envoyée par Pay-Hub
 */
export async function verifyPayHubWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): Promise<boolean> {
  if (!signatureHeader || !secret) return false;
  try {
    const crypto = await import("crypto");
    const expectedSig = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    const providedSig = signatureHeader.replace(/^sha256=/, "");
    return crypto.timingSafeEqual(Buffer.from(providedSig), Buffer.from(expectedSig));
  } catch {
    return false;
  }
}

export interface PayButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checkoutParams: BuildCheckoutUrlParams;
  label?: string;
  variant?: "primary" | "secondary" | "gradient" | "custom";
  loadingLabel?: string;
}

export const PayButton: React.FC<PayButtonProps> = ({
  checkoutParams,
  label = "Payer avec Pay-Hub",
  variant = "gradient",
  loadingLabel = "Redirection vers le paiement...",
  className = "",
  style,
  onClick,
  ...props
}) => {
  const [loading, setLoading] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick(e);
    if (!e.defaultPrevented) {
      setLoading(true);
      const url = buildPayCheckoutUrl(checkoutParams);
      window.location.href = url;
    }
  };

  const customStyle: React.CSSProperties =
    variant === "custom" && checkoutParams.accentColor
      ? {
          background: checkoutParams.accentColor,
          color: "#ffffff",
          ...style,
        }
      : { ...style };

  const variantStyles = {
    gradient:
      "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-90 text-white shadow-lg",
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-md",
    secondary: "bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700",
    custom: "shadow-lg text-white hover:opacity-90",
  }[variant];

  return (
    <button
      {...props}
      style={customStyle}
      disabled={loading || props.disabled}
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed ${variantStyles} ${className}`}
    >
      {loading ? (
        <>
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span>{loadingLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
};
