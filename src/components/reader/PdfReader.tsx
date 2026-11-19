"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  Moon,
  Sun,
  BookOpen,
  ArrowLeft,
  Smartphone,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface PdfReaderProps {
  documentTitle: string;
  permanentIdentifier: string;
  pdfUrl: string;
}

export const PdfReader: React.FC<PdfReaderProps> = ({
  documentTitle,
  permanentIdentifier,
  pdfUrl,
}) => {
  const [zoom, setZoom] = useState<number>(100);
  const [theme, setTheme] = useState<"light" | "sepia" | "night">("light");
  const [isMobileDerivative, setIsMobileDerivative] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const activePdfUrl = `${pdfUrl}${isMobileDerivative ? "?derivative=mobile" : ""}`;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        theme === "night"
          ? "bg-slate-950 text-slate-100"
          : theme === "sepia"
            ? "bg-[#F5EEDC] text-[#433422]"
            : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* Top Controls Bar */}
      <header
        className={`sticky top-0 z-50 px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 shadow-xs ${
          theme === "night"
            ? "bg-slate-900 border-slate-800"
            : theme === "sepia"
              ? "bg-[#EAE1CD] border-[#D9CEB5]"
              : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link
            href={`/documents/${permanentIdentifier}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-80 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Retour à la notice</span>
          </Link>
          <span className="text-slate-300">|</span>
          <span className="font-serif font-bold text-xs sm:text-sm truncate max-w-[200px] sm:max-w-md">
            {documentTitle}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 text-xs">
          {/* Zoom Buttons */}
          <div className="flex items-center bg-black/5 rounded p-0.5">
            <button
              onClick={() => setZoom((prev) => Math.max(50, prev - 15))}
              className="p-1.5 rounded hover:bg-black/10"
              title="Réduire"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[11px]">{zoom}%</span>
            <button
              onClick={() => setZoom((prev) => Math.min(200, prev + 15))}
              className="p-1.5 rounded hover:bg-black/10"
              title="Agrandir"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Theme Selector (Light, Sepia, Night) */}
          <div className="flex items-center bg-black/5 rounded p-0.5">
            <button
              onClick={() => setTheme("light")}
              className={`px-2 py-1 rounded text-[11px] font-semibold ${
                theme === "light"
                  ? "bg-white shadow-2xs text-slate-900"
                  : "opacity-70"
              }`}
            >
              Jour
            </button>
            <button
              onClick={() => setTheme("sepia")}
              className={`px-2 py-1 rounded text-[11px] font-semibold ${
                theme === "sepia"
                  ? "bg-[#DFD3BA] shadow-2xs text-amber-950"
                  : "opacity-70"
              }`}
            >
              Sépia
            </button>
            <button
              onClick={() => setTheme("night")}
              className={`px-2 py-1 rounded text-[11px] font-semibold ${
                theme === "night"
                  ? "bg-slate-800 text-white shadow-2xs"
                  : "opacity-70"
              }`}
            >
              Nuit
            </button>
          </div>

          {/* Low Bandwidth Mobile Toggle */}
          <button
            onClick={() => setIsMobileDerivative(!isMobileDerivative)}
            className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-medium transition-colors ${
              isMobileDerivative
                ? "bg-brand-900 text-white border-brand-900"
                : "border-slate-300 hover:bg-black/5"
            }`}
            title="Active la version allégée pour connexion 3G/faible débit"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>
              {isMobileDerivative ? "Mode Mobile 3G" : "Mode Standard"}
            </span>
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded hover:bg-black/10"
            title="Plein écran"
          >
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Virtualized Progressive Document Viewer Container */}
      <main className="flex-1 flex items-center justify-center p-2 sm:p-6 overflow-auto">
        <div
          style={{ width: `${zoom}%`, maxWidth: "1000px" }}
          className={`w-full aspect-[1/1.414] min-h-[85vh] rounded shadow-md border overflow-hidden transition-all ${
            theme === "night"
              ? "border-slate-800 bg-slate-900"
              : theme === "sepia"
                ? "border-[#D9CEB5] bg-[#FAF5E8]"
                : "border-slate-300 bg-white"
          }`}
        >
          <iframe
            src={`${activePdfUrl}#view=FitH&toolbar=0`}
            title={documentTitle}
            className="w-full h-full border-none"
          />
        </div>
      </main>
    </div>
  );
};
