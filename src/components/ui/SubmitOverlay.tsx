"use client";

import React from "react";
import { Spinner } from "./Spinner";

interface SubmitOverlayProps {
  visible: boolean;
  title?: string;
  description?: string;
}

/**
 * Full-screen overlay shown during long async operations (file upload, submission).
 * Prevents "frozen page" perception.
 */
export function SubmitOverlay({
  visible,
  title = "Publication en cours…",
  description = "Veuillez patienter, ne fermez pas cette page.",
}: SubmitOverlayProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-5 max-w-xs text-center px-6">
        {/* Animated logo mark */}
        <div className="w-14 h-14 rounded-full bg-brand-900 flex items-center justify-center shadow-lg animate-pulse">
          <span className="text-white font-serif text-xl font-bold">B</span>
        </div>

        <Spinner size="lg" className="text-brand-900" />

        <div className="space-y-1">
          <p className="font-semibold text-slate-900 text-sm">{title}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>

        {/* Progress bar animation */}
        <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand-900 rounded-full animate-[progress_2s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
}
