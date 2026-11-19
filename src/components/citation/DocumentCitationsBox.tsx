"use client";

import React, { useState } from "react";
import {
  CitationMetadata,
  formatAPA,
  formatMLA,
  formatChicago,
  formatHarvard,
  formatISO690,
  formatBibTeX,
  formatRIS,
} from "@/lib/citations/citationGenerator";
import { Copy, Check, Download, Quote } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface DocumentCitationsBoxProps {
  metadata: CitationMetadata;
}

export const DocumentCitationsBox: React.FC<DocumentCitationsBoxProps> = ({
  metadata,
}) => {
  const [style, setStyle] = useState<
    "apa" | "mla" | "chicago" | "harvard" | "iso"
  >("apa");
  const [copied, setCopied] = useState(false);

  const getCitationText = () => {
    switch (style) {
      case "apa":
        return formatAPA(metadata);
      case "mla":
        return formatMLA(metadata);
      case "chicago":
        return formatChicago(metadata);
      case "harvard":
        return formatHarvard(metadata);
      case "iso":
        return formatISO690(metadata);
      default:
        return formatAPA(metadata);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getCitationText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Could not copy text: ", err);
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportBibTeX = () => {
    const bib = formatBibTeX(metadata);
    downloadFile(
      bib,
      `${metadata.permanentIdentifier}.bib`,
      "application/x-bibtex",
    );
  };

  const handleExportRIS = () => {
    const ris = formatRIS(metadata);
    downloadFile(
      ris,
      `${metadata.permanentIdentifier}.ris`,
      "application/x-research-info-systems",
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded p-5 space-y-4 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
          <Quote className="w-4 h-4 text-brand-900" />
          <span>Citer ce document</span>
        </h3>

        {/* Style Selector */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded text-xs">
          {(["apa", "mla", "chicago", "harvard", "iso"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStyle(s)}
              className={`px-2.5 py-1 rounded uppercase font-semibold transition-colors ${
                style === s
                  ? "bg-white text-brand-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Formatted Citation Output */}
      <div className="p-3.5 bg-paper-50 rounded border border-paper-300/80 font-sans text-xs text-slate-800 leading-relaxed select-all">
        {getCitationText()}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          className="gap-1.5 text-xs font-semibold"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Citation copiée !</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copier la citation</span>
            </>
          )}
        </Button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportBibTeX}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded transition-colors"
          >
            <Download className="w-3 h-3 text-slate-500" />
            <span>BibTeX (.bib)</span>
          </button>
          <button
            onClick={handleExportRIS}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded transition-colors"
          >
            <Download className="w-3 h-3 text-slate-500" />
            <span>RIS (.ris)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
